-- The whole schema, from scratch: reel likes, comments with replies, likes
-- per visitor and moderation, locked to the server.
-- Rollback: supabase/rollbacks/20261211000000_init.down.sql
--
-- Access: the site only talks to the database from its server, with the
-- service_role key, which bypasses row level security. RLS is on with no
-- policies and the public roles get no grants, so the public `anon` key (and
-- `authenticated`) can't read, write or call anything here through the API.

create extension if not exists pgcrypto;

-- Likes per reel ---------------------------------------------------------

create table public.reel_likes (
  reel_id text primary key,
  count integer not null default 0 check (count >= 0)
);

create function public.increment_like(p_reel_id text)
returns void
language plpgsql
set search_path = ''
as $$
begin
  insert into public.reel_likes (reel_id, count) values (p_reel_id, 1)
  on conflict (reel_id) do update set count = public.reel_likes.count + 1;
end;
$$;

create function public.decrement_like(p_reel_id text)
returns void
language plpgsql
set search_path = ''
as $$
begin
  insert into public.reel_likes (reel_id, count) values (p_reel_id, 0)
  on conflict (reel_id) do update set count = greatest(public.reel_likes.count - 1, 0);
end;
$$;

-- Comments -----------------------------------------------------------------

-- `parent_id` makes a reply (one level deep, same reel: see the trigger).
-- `is_author`, `pinned` and `hidden` are set by hand in the dashboard.
create table public.reel_comments (
  id uuid primary key default gen_random_uuid(),
  reel_id text not null,
  parent_id uuid references public.reel_comments (id) on delete cascade,
  username text,
  content text not null,
  like_count integer not null default 0 check (like_count >= 0),
  is_author boolean not null default false,
  pinned boolean not null default false,
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  constraint reel_comments_not_own_parent check (parent_id is distinct from id)
);

create index reel_comments_reel_id_created_at_idx on public.reel_comments (reel_id, created_at);
create index reel_comments_parent_id_idx on public.reel_comments (parent_id) where parent_id is not null;

create function public.reel_comments_check_parent()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  parent record;
begin
  if new.parent_id is null then
    return new;
  end if;
  select reel_id, parent_id into parent from public.reel_comments where id = new.parent_id;
  if found and (parent.parent_id is not null or parent.reel_id <> new.reel_id) then
    raise exception 'replies go one level deep, on the same reel' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create trigger reel_comments_check_parent
  before insert or update of parent_id, reel_id on public.reel_comments
  for each row execute function public.reel_comments_check_parent();

-- What readers can see: visible comments, and visible replies to visible
-- comments. Grouped in the database, so no row cap applies.
create function public.visible_comment_counts(p_reel_ids text[])
returns table (reel_id text, count bigint)
language sql
stable
set search_path = ''
as $$
  select c.reel_id, count(*)
    from public.reel_comments c
    left join public.reel_comments p on p.id = c.parent_id
   where c.reel_id = any (p_reel_ids)
     and not c.hidden
     and (c.parent_id is null or not p.hidden)
   group by c.reel_id;
$$;

-- Comment likes ------------------------------------------------------------

-- `voter` is a salted hash of the visitor's IP (no account, no raw IP), so
-- liking twice does nothing and unliking only removes your own like.
create table public.reel_comment_likes (
  comment_id uuid not null references public.reel_comments (id) on delete cascade,
  voter text not null,
  created_at timestamptz not null default now(),
  primary key (comment_id, voter)
);

-- Both return the comment's new like count, or no row when the comment
-- doesn't exist or is hidden.
create function public.like_comment(p_comment_id uuid, p_voter text)
returns integer
language plpgsql
set search_path = ''
as $$
declare
  result integer;
begin
  if not exists (select 1 from public.reel_comments where id = p_comment_id and not hidden) then
    return null;
  end if;
  insert into public.reel_comment_likes (comment_id, voter) values (p_comment_id, p_voter)
  on conflict do nothing;
  update public.reel_comments
     set like_count = (select count(*) from public.reel_comment_likes where comment_id = p_comment_id)
   where id = p_comment_id
  returning like_count into result;
  return result;
end;
$$;

create function public.unlike_comment(p_comment_id uuid, p_voter text)
returns integer
language plpgsql
set search_path = ''
as $$
declare
  result integer;
begin
  if not exists (select 1 from public.reel_comments where id = p_comment_id and not hidden) then
    return null;
  end if;
  delete from public.reel_comment_likes where comment_id = p_comment_id and voter = p_voter;
  update public.reel_comments
     set like_count = (select count(*) from public.reel_comment_likes where comment_id = p_comment_id)
   where id = p_comment_id
  returning like_count into result;
  return result;
end;
$$;

-- Access -------------------------------------------------------------------
-- (Every function above sets an empty search_path and names its tables in
-- full, so a caller's search_path can't swap what they touch.)

alter table public.reel_likes enable row level security;
alter table public.reel_comments enable row level security;
alter table public.reel_comment_likes enable row level security;

revoke all on public.reel_likes, public.reel_comments, public.reel_comment_likes from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;

-- New tables and functions in this schema start closed too.
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;

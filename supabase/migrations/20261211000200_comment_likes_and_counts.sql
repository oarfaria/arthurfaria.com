-- One like per visitor per comment, visible-only counts, and the reply rules
-- in the database (issue #19).
-- Rollback: supabase/rollbacks/20261211000200_comment_likes_and_counts.down.sql

-- Who liked what. `voter` is a salted hash of the visitor's IP (no account,
-- no raw IP stored), so liking twice does nothing and unliking only removes
-- your own like.
create table if not exists public.reel_comment_likes (
  comment_id uuid not null references public.reel_comments (id) on delete cascade,
  voter text not null,
  created_at timestamptz not null default now(),
  primary key (comment_id, voter)
);

-- Replace the counters from 20261211000100 with per-visitor versions. Both
-- return the comment's new like count, or no row when the comment doesn't
-- exist or is hidden.
drop function if exists public.increment_comment_like(uuid);
drop function if exists public.decrement_comment_like(uuid);

create or replace function public.like_comment(p_comment_id uuid, p_voter text)
returns integer
language plpgsql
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

create or replace function public.unlike_comment(p_comment_id uuid, p_voter text)
returns integer
language plpgsql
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

-- What readers can see: visible comments, and visible replies to visible
-- comments. Grouped in the database, so no row cap applies.
create or replace function public.visible_comment_counts(p_reel_ids text[])
returns table (reel_id text, count bigint)
language sql
stable
as $$
  select c.reel_id, count(*)
    from public.reel_comments c
    left join public.reel_comments p on p.id = c.parent_id
   where c.reel_id = any (p_reel_ids)
     and not c.hidden
     and (c.parent_id is null or not p.hidden)
   group by c.reel_id;
$$;

-- Replies go one level deep and stay on their comment's reel, whoever
-- writes them.
create or replace function public.reel_comments_check_parent()
returns trigger
language plpgsql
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

drop trigger if exists reel_comments_check_parent on public.reel_comments;
create trigger reel_comments_check_parent
  before insert or update of parent_id, reel_id on public.reel_comments
  for each row execute function public.reel_comments_check_parent();

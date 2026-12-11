-- Comments get replies, likes, an author badge, pinning and moderation
-- (issue #18). Existing comments keep their data and get the defaults: no
-- parent, 0 likes, not by the author, not pinned, visible.
-- Rollback: supabase/rollbacks/20261211000100_comment_threads.down.sql

alter table public.reel_comments
  add column if not exists parent_id uuid references public.reel_comments (id) on delete cascade,
  add column if not exists like_count integer not null default 0,
  add column if not exists is_author boolean not null default false,
  add column if not exists pinned boolean not null default false,
  add column if not exists hidden boolean not null default false;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'reel_comments_like_count_nonnegative') then
    alter table public.reel_comments
      add constraint reel_comments_like_count_nonnegative check (like_count >= 0);
  end if;
  -- A comment can't reply to itself.
  if not exists (select 1 from pg_constraint where conname = 'reel_comments_not_own_parent') then
    alter table public.reel_comments
      add constraint reel_comments_not_own_parent check (parent_id is distinct from id);
  end if;
end $$;

-- Listing a reel's comments, and a comment's replies.
create index if not exists reel_comments_reel_id_created_at_idx on public.reel_comments (reel_id, created_at);
create index if not exists reel_comments_parent_id_idx on public.reel_comments (parent_id) where parent_id is not null;

-- Comment likes, atomic like reel likes. Return the new count.
create or replace function public.increment_comment_like(p_comment_id uuid)
returns integer
language sql
as $$
  update public.reel_comments set like_count = like_count + 1 where id = p_comment_id returning like_count;
$$;

create or replace function public.decrement_comment_like(p_comment_id uuid)
returns integer
language sql
as $$
  update public.reel_comments set like_count = greatest(like_count - 1, 0) where id = p_comment_id returning like_count;
$$;

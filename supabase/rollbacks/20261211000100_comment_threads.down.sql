-- Reverts 20261211000100_comment_threads.sql. Comments themselves are kept;
-- replies become top-level comments again (their parent link is dropped),
-- and likes, author badges, pins and hidden flags are lost.

drop function if exists public.decrement_comment_like(uuid);
drop function if exists public.increment_comment_like(uuid);

drop index if exists public.reel_comments_parent_id_idx;
drop index if exists public.reel_comments_reel_id_created_at_idx;

alter table public.reel_comments
  drop constraint if exists reel_comments_not_own_parent,
  drop constraint if exists reel_comments_like_count_nonnegative,
  drop column if exists hidden,
  drop column if exists pinned,
  drop column if exists is_author,
  drop column if exists like_count,
  drop column if exists parent_id;

-- Reverts 20261211000200_comment_likes_and_counts.sql: drops per-visitor
-- likes (like_count keeps its last value) and restores the plain counters.

drop trigger if exists reel_comments_check_parent on public.reel_comments;
drop function if exists public.reel_comments_check_parent();
drop function if exists public.visible_comment_counts(text[]);
drop function if exists public.unlike_comment(uuid, text);
drop function if exists public.like_comment(uuid, text);
drop table if exists public.reel_comment_likes;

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

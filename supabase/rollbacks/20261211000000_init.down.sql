-- Drops everything 20261211000000_init.sql creates. All likes and comments
-- are lost: take a backup first (supabase db dump --linked --data-only).

drop table if exists public.reel_comment_likes;
drop table if exists public.reel_comments;
drop table if exists public.reel_likes;

drop function if exists public.like_comment(uuid, text);
drop function if exists public.unlike_comment(uuid, text);
drop function if exists public.visible_comment_counts(text[]);
drop function if exists public.reel_comments_check_parent();
drop function if exists public.increment_like(text);
drop function if exists public.decrement_like(text);

alter default privileges in schema public grant all on tables to anon, authenticated;
alter default privileges in schema public grant execute on functions to public, anon, authenticated;

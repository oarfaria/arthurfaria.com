-- Baseline: the schema as it already exists in production (likes and
-- comments per reel), versioned for the first time. Written to be safe to run
-- against the live database: it only creates what is missing.

create extension if not exists pgcrypto;

create table if not exists public.reel_likes (
  reel_id text primary key,
  count integer not null default 0
);

create table if not exists public.reel_comments (
  id uuid primary key default gen_random_uuid(),
  reel_id text not null,
  username text,
  content text not null,
  created_at timestamptz not null default now()
);

-- Likes go through functions so concurrent clicks don't race. Created only
-- when missing, so the live versions are never replaced by this file.
do $$
begin
  if to_regprocedure('public.increment_like(text)') is null then
    create function public.increment_like(p_reel_id text)
    returns void
    language sql
    as $fn$
      update public.reel_likes set count = count + 1 where reel_id = p_reel_id;
      insert into public.reel_likes (reel_id, count)
        select p_reel_id, 1
        where not exists (select 1 from public.reel_likes where reel_id = p_reel_id);
    $fn$;
  end if;
  if to_regprocedure('public.decrement_like(text)') is null then
    create function public.decrement_like(p_reel_id text)
    returns void
    language sql
    as $fn$
      update public.reel_likes set count = greatest(count - 1, 0) where reel_id = p_reel_id;
    $fn$;
  end if;
end $$;

-- Saved items move from content/saved.yaml to the database, edited from the
-- site's /admin panel, plus what that panel needs to sign its owner in.
-- Rollback: supabase/rollbacks/20261214000000_saved_items.down.sql
--
-- Access is as in 20261211000000_init.sql: the site reads and writes from its
-- server with the service_role key. RLS is on with no policies and the public
-- roles get nothing, so the anon key can't reach any of it.

-- Categories ---------------------------------------------------------------

-- The filters of the saved items, in `position` order. `color` is one of the
-- site's palette (lib/categories.ts), picked in order when a category is made.
create table public.saved_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (length(btrim(name)) between 1 and 40),
  color text not null check (color ~ '^#[0-9a-f]{6}$'),
  position integer not null default 0,
  created_at timestamptz not null default now()
);

-- Saved items ---------------------------------------------------------------

-- What used to be one entry of saved.yaml. `id` keeps its 10-hex form (a hash
-- of the link): visitors' browsers remember opened items by it.
create table public.saved_items (
  id text primary key check (id ~ '^[0-9a-f]{10}$'),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  source text not null check (source in ('x', 'youtube', 'instagram', 'tiktok', 'linkedin', 'web')),
  source_url text not null unique,
  author text,
  author_url text,
  kind text check (kind in ('post', 'thread', 'video', 'image', 'article')),
  media_url text,
  poster_url text,
  media_count integer not null default 0 check (media_count >= 0),
  title text not null default '',
  insight text not null default '',
  original_text text,
  colors text[] check (colors is null or array_length(colors, 1) between 1 and 3),
  -- A category in use can't be deleted: move its items first.
  category_id uuid references public.saved_categories (id) on delete restrict,
  status text not null default 'draft' check (status in ('draft', 'published')),
  saved_at date not null default current_date,
  updated_at timestamptz not null default now(),
  -- What the site shows needs words of mine and a kind to draw it with.
  constraint published_is_complete check (
    status = 'draft' or (length(btrim(title)) > 0 and length(btrim(insight)) > 0 and kind is not null)
  )
);

create index saved_items_published on public.saved_items (saved_at desc) where status = 'published';

-- The owner's sign-in --------------------------------------------------------

-- One-time links sent by email. Only a hash of the token is kept.
create table public.admin_login_tokens (
  token_hash text primary key,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

-- Signed-in browsers. The cookie holds the token; the table, its hash.
create table public.admin_sessions (
  token_hash text primary key,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

-- Locked to the server ---------------------------------------------------------

alter table public.saved_categories enable row level security;
alter table public.saved_items enable row level security;
alter table public.admin_login_tokens enable row level security;
alter table public.admin_sessions enable row level security;

revoke all on public.saved_categories, public.saved_items, public.admin_login_tokens, public.admin_sessions
  from anon, authenticated;

-- The site's server uses the service_role key. Granted by name: the CLI
-- applies migrations as its own login role, so the project's default
-- privileges (which cover tables created by postgres) don't reach these.
grant select, insert, update, delete
  on public.saved_categories, public.saved_items, public.admin_login_tokens, public.admin_sessions
  to service_role;

-- What was in saved.yaml ---------------------------------------------------------

insert into public.saved_categories (name, color, position) values ('Growth', '#2f9e44', 0);

insert into public.saved_items (
  id, slug, source, source_url, author, author_url, kind, media_url, poster_url, media_count,
  title, insight, original_text, colors, category_id, status, saved_at
) values (
  '68f03e195c',
  'post-bridge-growth-guide',
  'web',
  'https://www.post-bridge.com/growth-guide/start-here',
  'post bridge',
  'https://www.post-bridge.com',
  'article',
  null,
  'https://www.post-bridge.com/growth-guide/growth-guide-og-image.png',
  1,
  'The Growth Guide, start here',
  'Achei um guia completo sobre aquecimento de conta. Todo mundo fala que é importante, mas pouca gente fala sobre como aquecer.',
  'Start Here - Free Growth Guide — Learn the viral growth system that got 30,000+ downloads in 30 days. Complete organic growth strategy overview.',
  array['#8fd1a6', '#8fd0d1', '#a4d18f'],
  (select id from public.saved_categories where name = 'Growth'),
  'published',
  '2026-12-13'
);

# Database

The Supabase schema is versioned here as plain SQL, one migration per change.

| File | What it does |
|---|---|
| `migrations/20261211000000_init.sql` | Everything: `reel_likes` with `increment_like` / `decrement_like`; `reel_comments` with replies (`parent_id`, one level deep, enforced by a trigger), `like_count`, `is_author`, `pinned` and `hidden`; `reel_comment_likes` (one like per visitor) with `like_comment` / `unlike_comment`; and `visible_comment_counts`. |
| `rollbacks/20261211000000_init.down.sql` | Drops all of it, data included. Back up first. |
| `migrations/20261214000000_saved_items.sql` | The saved items and their categories (`saved_items`, `saved_categories`, edited at `/admin`), seeded with what `content/saved.yaml` had; and the admin's sign-in (`admin_login_tokens`, `admin_sessions`, hashes only). |
| `rollbacks/20261214000000_saved_items.down.sql` | Drops those four tables, data included. Back up first. |
| `migrations/20261215000000_publish_as_is.sql` | Drops `published_is_complete`: a saved item publishes without a title or a why. |
| `rollbacks/20261215000000_publish_as_is.down.sql` | Puts the check back (fails while a published item lacks them). |

## Access

The site only talks to the database from its server (`lib/supabase.ts`, with
`SUPABASE_SERVICE_ROLE_KEY`), and the `service_role` bypasses row level
security. So the migration turns RLS on in every table with **no policies**
and revokes everything from `anon` and `authenticated`: the public `anon` key
can't read, write or call anything through the Supabase API. Functions pin an
empty `search_path` and name their tables in full.

If the browser ever needs to read something directly, add a narrow policy for
that case (for example, `anon` may select comments where `not hidden`) in a new
migration; don't grant the tables back.

## Changing the schema

Add a new file to `migrations/` (`<yyyymmddhhmmss>_<name>.sql`) and its
`rollbacks/` counterpart, then, with the [Supabase CLI](https://supabase.com/docs/guides/cli)
logged in and linked (`supabase link --project-ref <ref>`):

```bash
supabase db push --remote --dry-run   # what would run
supabase db push --remote             # apply and record it
supabase db advisors --remote --type security
```

Run a migration **before** deploying code that needs it.

## History

On 2026-12-11 the production database was backed up, dropped and recreated
from `20261211000000_init.sql`, then its data (10 comments, 9 like counters)
was restored. Earlier, the schema had never been versioned.

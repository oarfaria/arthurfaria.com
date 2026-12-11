# Database migrations

The Supabase schema (likes and comments) is versioned here as plain SQL.

| File | What it does |
|---|---|
| `migrations/20261211000000_baseline.sql` | The schema as it already exists: `reel_likes`, `reel_comments`, `increment_like`, `decrement_like`. Only creates what is missing, so it is safe to run against the live database. |
| `migrations/20261211000100_comment_threads.sql` | Adds `parent_id` (replies), `like_count`, `is_author`, `pinned` and `hidden` to `reel_comments`, indexes on `(reel_id, created_at)` and `parent_id`, and the `increment_comment_like` / `decrement_comment_like` functions. Existing comments get the defaults. |
| `rollbacks/20261211000100_comment_threads.down.sql` | Reverts the above. Comments are kept; replies become top-level again and likes/pins/hidden flags are lost. |
| `migrations/20261211000200_comment_likes_and_counts.sql` | `reel_comment_likes` (one like per visitor), `like_comment` / `unlike_comment` (replacing the plain counters), `visible_comment_counts`, and a trigger that keeps replies one level deep and on their comment's reel. |
| `rollbacks/20261211000200_comment_likes_and_counts.down.sql` | Reverts the above; `like_count` keeps its last value. |

The baseline was reconstructed from the README, not dumped from production. Before the first run, compare it with the live schema (Dashboard → Database → Tables, or `supabase db dump --schema public`).

## Running a migration

Every file is idempotent (`if not exists`), so re-running one is harmless.

**Dashboard:** open **SQL Editor**, paste the file, **Run**. Run them in order, baseline first.

**CLI** (with the [Supabase CLI](https://supabase.com/docs/guides/cli) linked to the project):

```bash
supabase link --project-ref <project-ref>
supabase db push          # applies migrations/ in order and records them
```

**psql:**

```bash
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/migrations/20261211000100_comment_threads.sql
```

To roll back, run the matching file in `rollbacks/` the same way (and, if the CLI recorded the migration, `supabase migration repair --status reverted 20261211000100`).

## Order with deploys

Run a migration **before** deploying code that needs it. The comments API from issue #19 on needs both `20261211000100` and `20261211000200`; the API before it selects explicit columns, so it keeps working once they're applied.

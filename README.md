# arthurfaria.com

A "brainrot portfolio" — a personal portfolio built as an Instagram Reels-style vertical feed. Each section (Welcome, Work Experience, Projects, etc.) is a full-screen snap-scroll reel with looping background videos playing underneath the content.

Built with **Next.js 16**, **React 19**, and **Tailwind CSS 4**.

## Project Structure

```
arthurfaria.com/
├── app/
│   ├── page.tsx              # `/` — profile (header, highlights, tabbed grid)
│   ├── reels/page.tsx        # `/reels` — the reels feed
│   ├── r/[slug]/page.tsx     # `/r/<slug>` — feed opened on one reel (deep link)
│   ├── p/[slug]/page.tsx     # `/p/<slug>` — a project post as a page
│   ├── @modal/               # parallel slot: `/p/<slug>` as a modal over the page
│   ├── _feed/FeedPage.tsx    # builds the feed's reels from content
│   ├── layout.tsx            # root layout — messages panel, modal slot, font
│   └── api/
│       ├── send/route.ts     # POST /api/send — validated, forwarded to Resend
│       ├── likes/[reelId]/   # GET / POST / DELETE — like counts via Supabase
│       └── comments/[reelId]/# GET / POST — comments via Supabase
├── content/                  # all site content, typed and validated at load
│   ├── experiences.ts, projects.ts, education.ts, profile.ts, media.ts
│   ├── saved.yaml            # saved items (reposts) — see "Saved Items"
│   ├── saved-schema.mjs      # saved.yaml schema, shared with bin/import_saved
│   └── index.ts              # feed, grid and post helpers
├── components/
│   ├── profile/              # profile header, tabs and post grid
│   ├── post/                 # post carousel, details column, view and modal
│   ├── messages/             # DM-style contact panel and pill
│   ├── ReelsFeed.tsx         # snap-scroll feed, active reel, URL sync, ↑↓/J/K
│   ├── Reel.tsx              # reel shell: caption column, sound, actions, comments
│   ├── ReelActions.tsx       # like, comment, repost, send, save, more
│   ├── ReelCaption.tsx       # desktop caption beside the reel
│   ├── ReelVideo.tsx         # autoplaying looped <video> with progress bar
│   ├── ReelExperience.tsx    # experience reel content
│   ├── CommentSection.tsx    # comments sheet (mobile) / panel (desktop)
│   └── Sidebar.tsx           # sidebar and mobile nav
├── lib/
│   ├── supabase.ts           # Supabase client (service role, server-side only)
│   ├── substack.ts           # Substack feed for the profile grid
│   └── site.ts               # site URL and Open Graph defaults
└── bin/
    ├── download_video        # Python script to download & trim background videos
    └── import_saved          # adds/enriches saved items in content/saved.yaml
```

## Environment Variables

Copy `.env.example` to `.env` and fill in the values:

```bash
cp .env.example .env
```

| Variable | Description |
|---|---|
| `RESEND_API_KEY` | API key from [resend.com](https://resend.com) |
| `PERSONAL_EMAIL` | Email address that receives contact form submissions |
| `SUPABASE_URL` | Your Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server-side only, never exposed to the client) |
| `COMMENT_VOTER_SALT` | Any long random string. Salts the hashed IP that makes comment likes one-per-visitor (no raw IP is stored) |

## Getting Started

### Prerequisites

- Node.js 20+
- npm (or yarn / pnpm / bun)

### Install & Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Other Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |

## How Background Videos Work

Each experience reel has a looping background video sourced from `public/reels/brainrot/`. At request time, `app/page.tsx` reads that directory, shuffles all `.mp4` files, and picks 3 at random — one per experience reel. Videos in this folder are gitignored and must be added locally (for now).

## Adding Background Videos

Use the `bin/download_video` script to download a clip from any URL (YouTube, Instagram, etc.), trim it to the segment you want, and drop it directly into `public/reels/brainrot/`.

### Requirements

Install the two system dependencies before running the script:

```bash
# macOS
brew install yt-dlp ffmpeg

# Ubuntu / Debian
sudo apt install yt-dlp ffmpeg
```

### Usage

```bash
./bin/download_video URL [OUTPUT_FILENAME] [START] [END] [--dest DIR]
```

| Argument | Required | Default | Description |
|---|---|---|---|
| `URL` | yes | — | Video URL to download |
| `OUTPUT_FILENAME` | no | `output.mp4` | Name of the trimmed output file |
| `START` | no | `00:00:00` | Trim start timestamp (`HH:MM:SS` or `MM:SS`) |
| `END` | no | `00:00:30` | Trim end timestamp (`HH:MM:SS` or `MM:SS`) |
| `--dest DIR` | no | `public/reels/brainrot/` | Output directory (absolute or relative to project root) |

### Examples

Download the first 30 seconds into the default folder:

```bash
./bin/download_video "https://youtube.com/watch?v=xxx"
```

Download a specific segment with a custom filename:

```bash
./bin/download_video "https://youtube.com/watch?v=xxx" subway_surfers.mp4 00:01:00 00:02:30
```

Save to a different directory:

```bash
./bin/download_video "https://youtube.com/watch?v=xxx" clip.mp4 00:00:10 00:01:10 --dest public/reels/custom
```

### What the script does

1. Downloads the best quality `.mp4` available via `yt-dlp`
2. Trims between `START` and `END` using `ffmpeg -c copy` (fast, no re-encode)
3. Saves the trimmed file to the destination directory
4. Deletes the original full download

After running, the trimmed `.mp4` is immediately available as a reel background on the next page load (if the dest was public/reels/brainrot).

## Saved Items (Reposts)

Posts I saved on X and around the web live in `content/saved.yaml`, each with my own title and take ("insight"). The file is versioned with the code: edit it, commit, push, and the next deploy publishes it.

### Workflow

```bash
# 1. Add one or more links (new items start as drafts)
./bin/import_saved "https://x.com/someone/status/123" "https://example.com/article"

# 2. Open content/saved.yaml, write `title` and `insight`, set `status: published`

# 3. Check it locally (`npm run dev` → profile → Reposts tab), then commit and push
```

`./bin/import_saved` with no links fills in missing details for existing items; `--refresh` re-fetches them for every item; `--dry-run` prints the result without writing.

### What the script does

- Fetches author, original text and thumbnail via **oEmbed** (X, YouTube) or the page's **Open Graph** tags (everything else).
- Is **idempotent**: items are keyed by `source_url` (tracking params dropped, `twitter.com` = `x.com`), so running it twice never duplicates.
- **Never writes `title` or `insight`** — those are yours.
- **Never downloads media**: only remote URLs (e.g. thumbnails) are stored.

### Rules the site enforces

- Only `status: published` items **with an insight** are shown.
- `content/saved.yaml` is validated at build time (`content/saved-schema.mjs`): a bad edit fails the build with the list of problems instead of shipping broken items.

| Field | Written by | Notes |
|---|---|---|
| `id`, `slug`, `source`, `source_url`, `saved_at` | script (on add) | `slug` can be renamed by hand (kebab-case, unique) |
| `author`, `author_url`, `kind`, `poster_url`, `media_url`, `media_count`, `original_text` | script | filled when empty; `--refresh` overwrites |
| `title`, `insight`, `category`, `show_in_feed`, `status` | you | `status: draft` → `published` |

## How Email Sending Works

Contact messages (the DM panel, `components/messages/MessagesPanel.tsx`) are delivered via **[Resend](https://resend.com)**, a transactional email API.

### Flow

```
User fills form → POST /api/send → Resend API → your inbox
```

1. The Messages panel (`components/messages/MessagesPanel.tsx`) collects `name`, `email`, and `message` from the user.
2. On submit it calls `POST /api/send` with those fields as JSON.
3. `app/api/send/route.ts` instantiates the Resend client with `RESEND_API_KEY`, then calls `resend.emails.send()`.
4. The email lands in the inbox configured by `PERSONAL_EMAIL`.
5. On success the form shows a confirmation. On failure it falls back to a LinkedIn link so the user always has a way to reach out.

### API route (`app/api/send/route.ts`)

- Parses the JSON body (400 if it isn't JSON) and validates `name` (≤80), `email` (valid format, ≤120) and `message` (≤4000); anything missing or invalid → **400**.
- Sends with `resend.emails.send()` to `PERSONAL_EMAIL`, with **`replyTo` set to the sender**, so replying to the email answers them directly. The sender's name and address are also appended to the body.
- Resend errors → **500** with the error message.

The sender domain (`onboarding@resend.dev`) is Resend's shared sandbox domain. To send from a custom domain, verify it in the Resend dashboard and update the `from` field.

## How Supabase Is Used

**[Supabase](https://supabase.com)** provides the PostgreSQL database that stores likes and comments for each reel. All database access happens server-side via the service role key — it is never exposed to the browser.

### Client setup (`lib/supabase.ts`)

```ts
import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);
```

### Database schema

Two tables are required:

**`reel_likes`**

| Column | Type | Notes |
|---|---|---|
| `reel_id` | `text` | Primary key — matches the reel's identifier |
| `count` | `integer` | Current like count |

Incrementing and decrementing are done through two Supabase RPC functions to avoid race conditions:

```sql
-- increment_like
UPDATE reel_likes SET count = count + 1 WHERE reel_id = p_reel_id;
INSERT INTO reel_likes (reel_id, count)
  SELECT p_reel_id, 1
  WHERE NOT EXISTS (SELECT 1 FROM reel_likes WHERE reel_id = p_reel_id);

-- decrement_like
UPDATE reel_likes SET count = GREATEST(count - 1, 0) WHERE reel_id = p_reel_id;
```

**`reel_comments`**

| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` | Primary key, auto-generated |
| `reel_id` | `text` | Associated reel |
| `username` | `text` | Optional — `null` for anonymous comments |
| `content` | `text` | Comment body |
| `created_at` | `timestamptz` | Auto-set on insert |
| `parent_id` | `uuid` | Reply to this comment (`null` = top level); deleting a comment deletes its replies |
| `like_count` | `integer` | Comment likes, changed via `increment_comment_like` / `decrement_comment_like` |
| `is_author` | `boolean` | Written by me (author badge) |
| `pinned` | `boolean` | Shown first |
| `hidden` | `boolean` | Moderated: not shown |

The schema is versioned in [`supabase/`](supabase/README.md), with instructions for running migrations.

### API routes

| Route | Method | What it does |
|---|---|---|
| `/api/likes/[reelId]` | `GET` | Returns `{ count }` from `reel_likes` |
| `/api/likes/[reelId]` | `POST` | Calls `increment_like` RPC |
| `/api/likes/[reelId]` | `DELETE` | Calls `decrement_like` RPC |
| `/api/comments/[reelId]` | `GET` | Visible comments as threads: pinned, then most liked, then newest; replies (oldest first) under `replies`. `?count=1` returns the visible count |
| `/api/comments/[reelId]` | `POST` | New comment `{ content, username?, parent_id? }`. Replies go one level deep (400 otherwise). A filled `website` honeypot is accepted and dropped. 5 per minute per IP (429 + `Retry-After`) |
| `/api/comments?ids=a,b` | `GET` | Visible comment counts for up to 50 reels (`visible_comment_counts`) |
| `/api/comment-likes/[commentId]` | `POST` / `DELETE` | Like / unlike a comment, once per visitor (salted IP hash in `reel_comment_likes`); returns `{ count }`. 404 for hidden comments. 30 per minute per IP |

Comment rules (threading, validation, honeypot, rate limit) live in `lib/comments.ts`. The rate limit is in memory, per server instance: enough to keep casual spam out. Hidden comments (`hidden = true`, set in the Supabase dashboard) are never returned or counted.

### Client-side like persistence

To avoid a round-trip on every page load, the `LikeButton` component stores whether the current user has liked a reel in `localStorage` under the key `liked_{reelId}`. The actual count is always fetched from Supabase; localStorage only tracks the liked/not-liked toggle state per device.
<p align="center">
  <img src="docs/assets/logo.svg" alt="arthurfaria.com" width="640">
</p>

<p align="center">
  <b>My portfolio, built as an Instagram profile.</b><br>
  Experience as reels over brainrot videos, projects as posts, comments on everything, and a DM box that lands in my inbox.
</p>

<p align="center">
  <a href="https://www.arthurfaria.com"><img src="https://img.shields.io/badge/live-arthurfaria.com-0095f6?style=flat-square" alt="Live site"></a>
  <img src="https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs" alt="Next.js 16">
  <img src="https://img.shields.io/badge/React-19-149eca?style=flat-square&logo=react&logoColor=white" alt="React 19">
  <img src="https://img.shields.io/badge/Tailwind-4-38bdf8?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4">
  <img src="https://img.shields.io/badge/Supabase-Postgres-3ecf8e?style=flat-square&logo=supabase&logoColor=white" alt="Supabase">
  <img src="https://img.shields.io/badge/deployed%20on-Vercel-000000?style=flat-square&logo=vercel" alt="Vercel">
</p>

<p align="center">
  <img src="docs/assets/demo.gif" alt="arthurfaria.com demo" width="100%">
</p>

<p align="center"><sub>Comments and saved posts in the screenshots are mock data.</sub></p>

## Elevator Pitch

Minor rant incoming: portfolios are boring. A white page, a hero with a headshot, three cards of projects nobody clicks, and a contact form that feels like filing a support ticket. Recruiters skim it in ten seconds and close the tab.

Meanwhile, everyone already knows how to read one app without thinking: Instagram. You know the profile tells you who someone is, the grid is what they make, reels are where you lose an hour, and the DM button is how you say hi.

So this portfolio *is* that. My experience is a reel feed playing over Subway Surfers and slime videos. My projects are posts with a carousel and comments. Things I saved around the web live in a Saved board, each with why it stuck with me. And the DM box sends me an email.

## Table of contents

- [Features](#features)
- [Keyboard shortcuts](#keyboard-shortcuts)
- [Getting started](#getting-started)
- [Editing the content](#editing-the-content)
- [How it works](#how-it-works)
- [Project structure](#project-structure)
- [Q&A](#qa)

## Features

### A profile you already know how to read

Bio, stats, links, highlights and a tabbed grid: posts, reels, reposts, saved and tagged. Every highlight and tile opens the right reel or post.

<p align="center">
  <img src="docs/assets/profile.png" alt="Profile page" width="100%">
</p>

### Experience as reels

Each job is a full-screen reel with a looping brainrot video underneath, a caption with the role, dates and stack, and the usual action bar: like, comment, repost, send, save. Scroll, swipe, or use `J`/`K` and the arrows. Every reel has its own link (`/r/<slug>`), so you can send someone straight to one.

<p align="center">
  <img src="docs/assets/reel-comments.png" alt="Reel with the comments panel open" width="100%">
</p>

### Projects as posts

Projects open as an Instagram post: a carousel on the left, caption and comments on the right. From the grid they open as a modal over the profile; shared as a link (`/p/<slug>`) they're a full page.

<p align="center">
  <img src="docs/assets/post.png" alt="Project post modal" width="100%">
</p>

### Comments on everything

Reels and posts take comments (saved items too, when they show up in the reel feed as reposts): replies one level deep, likes (one per visitor, no account needed), my replies marked as the author, a pinned comment on top, and sorting by most relevant or newest. No sign-up: you can comment as anonymous or pick a name.

### A Saved board

Threads, videos and articles I saved around the web, each with a short take on why it stuck with me. Browse them as a board, a feed or a list, filter by category, and open any one for the original post and my notes.

<p align="center">
  <img src="docs/assets/saved.png" alt="Saved board" width="100%">
</p>

<p align="center">
  <img src="docs/assets/saved-detail.png" alt="A saved item with my insight" width="100%">
</p>

### Search everything with `Ctrl` + `K`

Projects, experience and saved posts in one search box, keyboard first.

<p align="center">
  <img src="docs/assets/search.gif" alt="Searching with Ctrl+K" width="100%">
</p>

### DMs that land in my inbox

The Messages panel looks like a DM thread, but it sends me an email (through [Resend](https://resend.com)), with your address as the reply-to.

<p align="center">
  <img src="docs/assets/messages.png" alt="Messages panel" width="100%">
</p>

### Made for your phone

On mobile it's the app: bottom tab bar, swipeable reels, and comments in a bottom sheet.

<p align="center">
  <img src="docs/assets/mobile.png" alt="Profile, reel and comments on mobile" width="100%">
</p>

### Looks good when shared

Every page has a 1200×630 share card for WhatsApp, X and LinkedIn, generated at build time, plus an outlined `af` favicon.

<p align="center">
  <img src="docs/assets/share-card.png" alt="Share card" width="600">
</p>

## Keyboard shortcuts

| Where | Key | Action |
| --- | --- | --- |
| Anywhere | `Ctrl` / `⌘` + `K` | Search |
| Reels | `J` / `↓`, `K` / `↑` | Next / previous reel |
| Post | `←` / `→` | Previous / next post |
| Saved item | `J` / `↓`, `K` / `↑` | Next / previous item |
| Search | `↑` / `↓`, `Enter` | Pick a result |
| Overlays | `Esc` | Close (in a comment field, the first `Esc` just leaves it) |

## Getting started

### Requirements

- [Node.js](https://nodejs.org) 20 or newer
- A [Supabase](https://supabase.com) project, for likes and comments
- A [Resend](https://resend.com) API key, for the DM box

The site runs without them, but likes, comments and messages won't work.

### Install and run

```sh
git clone https://github.com/oarfaria/arthurfaria.com.git
cd arthurfaria.com
npm install
cp .env.example .env   # then fill it in
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment variables

| Variable | What it's for |
| --- | --- |
| `SUPABASE_URL` | Your Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key. Server-side only, never sent to the browser |
| `RESEND_API_KEY` | API key from [resend.com](https://resend.com) |
| `PERSONAL_EMAIL` | Where DMs are delivered |
| `COMMENT_VOTER_SALT` | Any long random string (`openssl rand -hex 32`). Salts the IP hash that keeps comment likes one per visitor |

### Database

The schema is a single migration in [`supabase/`](supabase/README.md). With the [Supabase CLI](https://supabase.com/docs/guides/cli) logged in:

```sh
supabase link --project-ref <your-project-ref>
supabase db push --remote
```

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | Type check |

## Editing the content

Everything on the site lives in [`content/`](content), typed and validated when it loads. Edit, commit, push: the next deploy publishes it.

| File | What's in it |
| --- | --- |
| `profile.ts` | Name, handle, bio, stats and links |
| `experiences.ts` | Jobs, shown as reels |
| `projects.ts` | Projects, shown as posts |
| `education.ts` | The education reel |
| `media.ts` | The pool of background videos |
| `saved.yaml` | Saved items (see below) |
| `updates.ts` | What's new, shown in the Updates panel |
| `now.ts` | Stories behind the profile photo, or the link it opens |

### Saved items

```sh
# 1. Add one or more links (they start as drafts)
./bin/import_saved "https://x.com/someone/status/123" "https://example.com/article"

# 2. In content/saved.yaml, write `title` and `insight`, set `status: published`

# 3. Check it locally (profile → Reposts, or /saved), then commit and push
```

The script fetches the author, original text and thumbnail (oEmbed for X and YouTube, Open Graph tags for everything else). It never writes `title` or `insight`, and running it twice never duplicates an item. Only `published` items with an insight show up, and a bad edit fails the build with a list of what's wrong.

<details>
<summary><b>Fields and script options</b></summary>

`./bin/import_saved` with no links fills in missing details for existing items; `--refresh` re-fetches them for every item; `--dry-run` prints the result without writing.

| Field | Written by | Notes |
| --- | --- | --- |
| `id`, `slug`, `source`, `source_url`, `saved_at` | script, on add | `slug` can be renamed by hand (kebab-case, unique) |
| `author`, `author_url`, `kind`, `poster_url`, `media_url`, `media_count`, `original_text` | script | filled when empty; `--refresh` overwrites |
| `title`, `insight`, `category`, `show_in_feed`, `status` | you | `status: draft` → `published` |

</details>

### Background videos

Reel backgrounds are short clips hosted on Cloudinary and listed in `content/media.ts`; each reel picks one. To add a clip, cut it with `bin/download_video`, upload it to Cloudinary and add its URL to the list:

```sh
./bin/download_video "https://youtube.com/watch?v=xxx" subway_surfers.mp4 00:01:00 00:01:30
```

<details>
<summary><b>Options</b></summary>

Needs `yt-dlp` and `ffmpeg` (`brew install yt-dlp ffmpeg`, or `sudo apt install yt-dlp ffmpeg`).

```sh
./bin/download_video URL [OUTPUT_FILENAME] [START] [END] [--dest DIR]
```

| Argument | Default | Description |
| --- | --- | --- |
| `URL` | (required) | Video URL |
| `OUTPUT_FILENAME` | `output.mp4` | Name of the trimmed file |
| `START` | `00:00:00` | Trim start (`HH:MM:SS` or `MM:SS`) |
| `END` | `00:00:30` | Trim end |
| `--dest DIR` | `public/reels/brainrot/` | Output directory (local only, gitignored) |

It downloads the best `.mp4`, trims it with `ffmpeg -c copy` (no re-encode) and deletes the full download.

</details>

## How it works

<details>
<summary><b>Implementation notes</b></summary>

- **Framework**: Next.js 16 App Router with React 19 and Tailwind CSS 4. The profile is static and revalidated hourly (so new Substack posts show up); reels, posts and saved items are rendered from `content/`.
- **Routes**: `/` profile, `/reels` feed, `/r/<slug>` feed opened on one reel, `/p/<slug>` post, `/saved` and `/saved/<slug>`. Posts opened from the grid use a parallel route slot (`app/@modal`), so they're a modal over the profile and a full page when shared.
- **Data**: likes and comments live in Supabase Postgres. The site only talks to it from the server, with the service role key. Row level security is on in every table with no policies and the public roles have no grants, so the public `anon` key can't read or write anything. See [`supabase/README.md`](supabase/README.md).
- **Comments**: threads, validation, a honeypot field and a per-IP rate limit live in `lib/comments.ts`. Comment likes are one per visitor, keyed by a salted hash of the IP (no raw IP is stored). Hidden comments are never returned or counted.
- **Email**: `POST /api/send` validates the message and sends it with [Resend](https://resend.com), with `replyTo` set to the sender.
- **Share card and icons**: `app/opengraph-image.tsx` draws the card with `next/og` at build time; the `af` favicon and Apple icon are outlined paths, so they don't depend on a font.

</details>

<details>
<summary><b>API routes</b></summary>

| Route | Method | What it does |
| --- | --- | --- |
| `/api/likes/[reelId]` | `GET` / `POST` / `DELETE` | Read, add or remove a reel like |
| `/api/likes?ids=a,b` | `GET` | Like counts for several reels |
| `/api/comments/[reelId]` | `GET` | Visible comments as threads (pinned, then most liked, then newest). `?count=1` returns just the count |
| `/api/comments/[reelId]` | `POST` | New comment `{ content, username?, parent_id? }`. 5 per minute per IP |
| `/api/comments?ids=a,b` | `GET` | Visible comment counts for up to 50 reels |
| `/api/comment-likes/[commentId]` | `POST` / `DELETE` | Like or unlike a comment, once per visitor. 30 per minute per IP |
| `/api/send` | `POST` | Send a DM `{ name, email, message }` as an email |

</details>

## Project structure

```
arthurfaria.com/
├── app/                  # routes, API, share image and icons
│   ├── @modal/           # posts as a modal over the current page
│   ├── r/  p/  saved/    # reel, post and saved item pages
│   └── api/              # likes, comments, comment likes, send
├── components/           # profile, reels, posts, comments, saved, search, messages
├── content/              # everything the site shows (see "Editing the content")
├── lib/                  # Supabase client, comment rules, search, site metadata
├── supabase/             # schema migration and rollback
├── bin/                  # import_saved, download_video
└── docs/assets/          # README images
```

## Q&A

**Is this affiliated with Instagram or Meta?**
No. It's a personal portfolio that borrows Instagram's layout because everyone already knows how to read it.

**Why brainrot videos?**
Because a list of job titles doesn't hold anyone's attention, and Subway Surfers does.

**Do I need an account to comment or like?**
No. Comments are anonymous unless you pick a name, and likes are counted once per visitor without an account.

**Where do my messages go?**
Straight to my email. Leave your address if you want a reply.

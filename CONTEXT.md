# arthurfaria.com

AF's thought wall: a personal site presented as an Instagram Reels-style feed (first called the "brainrot portfolio"). This glossary covers vocabulary specific to that concept, not general Next.js/React terms.

## Language

**Reel**:
The atomic, full-bleed swipeable unit of the feed. Always presented in Instagram's native vertical proportions — edge-to-edge on mobile, a narrow centered ~9:16 card on desktop (never a wide arbitrary rectangle). Content inside a Reel must fit without internal scrolling, matching how a real Reels app never lets you scroll inside a single video. Every Reel is something I saved around the web (saved_items in Supabase, edited at /admin), with my take on it; the feed shuffles them on each visit.
_Avoid_: Section, slide, page

**Project Post**:
A job is a post on the profile grid, pinned to the top, not a Reel. Opening it from the grid shows a modal (media carousel on the left, caption, comments and actions on the right, like Instagram web); its own URL `/p/[slug]` renders the same post as a page. The carousel opens on a 3D cover, and its slides animate in, in the company's colours.

**Highlight Story**:
Projects and education live in the profile's highlights, played like Instagram stories at `/stories/<highlight>/<slug>`. Each project is a group of stories (its 3D cover, then its slides) with its own progress bar; the end of one runs into the next project, then into Education.
_Avoid_: Projects Pagination, projects reel, project cards

// Content models for the feed and (later) the profile grid. Every item has a
// stable `slug` for URLs and a `reelId` — the key likes and comments are
// stored under in Supabase. Never change an existing reelId: it would orphan
// that reel's likes and comments.

export interface Experience {
  reelId: string;
  slug: string;
  label: string;
  role: string;
  company: string;
  period: string;
  highlights: string[];
  stack: string[];
  // A post like a project's (`/p/[slug]`), pinned to the top of the grid:
  // animated slides in the company's own colours. `cover` is the grid tile.
  website?: string;
  theme: Project["theme"];
  cover: ProjectCover;
  coverScene: SceneId;
  slides: ProjectSlide[];
}

export interface Project {
  // Each project is a post (`/p/[slug]`) with its own likes and comments.
  reelId: string;
  slug: string;
  name: string;
  description: string;
  language: string;
  // Where the post links out: the repo (projects) or the company's site.
  github?: string;
  linkLabel?: string;
  // The post's colours: the cover, and the slides drawn in HTML.
  theme: { background: string; foreground: string };
  cover: ProjectCover;
  // A square mark for the round picture by its name in the stories; without
  // one, the name's initial in the post's colours.
  avatar?: ProjectImage;
  // An animated scene in the carousel's first place; the grid keeps `cover`.
  coverScene?: SceneId;
  // After the cover, in order. Media lives in public/projects/<slug>/.
  slides: ProjectSlide[];
}

// The animated slides that exist (components/post/scenes/Scene.tsx).
export type SceneId =
  | "fit-cover"
  | "fit-promoted"
  | "fit-referrals"
  | "fit-memory"
  | "fit-idor"
  | "fit-invoices"
  | "fit-also"
  | "pingback-cover"
  | "pingback-analytics"
  | "pingback-leads"
  | "freelance-cover"
  | "freelance-landing"
  | "freelance-real-estate"
  | "arthurfaria-cover"
  | "briques-cover"
  | "lazycanvas-cover"
  | "rently-cover"
  | "ipfas-cover"
  | "iceibank-cover"
  | "photon-cover"
  | "smoni-cover";

export interface ProjectImage {
  src: string;
  alt: string;
}

// The first slide, which is also the project's tile in the profile grid.
export type ProjectCover =
  // A logo in the middle, optionally with a picture framed under it.
  | { layout: "logo"; logo: ProjectImage; invertLogo?: boolean; title?: string; tagline: string; framed?: ProjectImage }
  // A picture filling the slide, faded into the theme so the words read.
  // whiteLogo: draw a coloured logo in plain white, for contrast on the fade.
  | { layout: "backdrop"; image: ProjectImage; imageOpacity?: number; position?: string; logo?: ProjectImage; whiteLogo?: boolean; title?: string; tagline: string }
  // For repos without any art: a real command and its output.
  | { layout: "terminal"; lines: string[]; tagline: string };

export type ProjectSlide =
  // A GIF converted to a muted looping video; plays only while visible.
  | { kind: "video"; src: string; poster: string; alt: string }
  | { kind: "image"; src: string; alt: string; background?: string }
  | { kind: "phone"; src: string; alt: string }
  // A product screen with what it does: a short title and one sentence above it.
  // With a poster, src is a video (muted, looping, played while on screen).
  | { kind: "screen"; src: string; alt: string; title: string; caption: string; poster?: string }
  | { kind: "terminal"; title: string; lines: string[] }
  // An animated slide, drawn in code (components/post/scenes).
  | { kind: "scene"; scene: SceneId }
  | { kind: "flow"; title: string; steps: string[] }
  | { kind: "list"; title: string; items: string[] }
  | { kind: "link"; label: string; href: string };

export interface Education {
  reelId: string;
  slug: string;
  label: string;
  description: string;
  videoUrl: string;
}

// Someone else's post I saved (saved_items, edited at /admin), ready to render: plain
// data, so client components never import the fs-based loader.
export interface Repost {
  title: string;
  insight: string;
  originalText: string | null;
  authorName: string;
  // "@handle" when the source has one (X), else null.
  handle: string | null;
  sourceUrl: string;
  // "X", "YouTube", … or the site's host for web pages.
  sourceLabel: string;
  // "Open on X", or "Open original" for web pages.
  cta: string;
  kind: "post" | "thread" | "video" | "image" | "article";
  kindLabel: string;
  category: string | null;
  posterUrl: string | null;
  // The background's colours, from the thumbnail (lib/saved/import.ts).
  colors: string[] | null;
  // Shown full-bleed (video/image with a thumbnail); otherwise a quote card.
  isMedia: boolean;
  // "2 days ago", computed on the server.
  savedAgo: string;
}

// A card on the saved board (/saved).
export interface SavedCard {
  id: string;
  slug: string;
  repost: Repost;
  // ▶ (video), 1/n (several media), IMG, X or WEB.
  badge: string;
  savedAt: string;
  // Likes, comments and the browser-local save use the repost reel's id.
  reelId: string;
  mediaCount: number;
}

// One saved item opened from the board (/saved/[slug]), with its place in it.
export interface SavedDetail {
  card: SavedCard;
  index: number;
  total: number;
  prevSlug: string | null;
  nextSlug: string | null;
  // The scrubber: every item, in board order.
  items: { slug: string; title: string }[];
}

export interface SavedBoard {
  cards: SavedCard[];
  // Categories in use, most used first, each with its dot colour.
  categories: { name: string; color: string }[];
  // Latest saved_at, or null when nothing is published.
  updatedAt: string | null;
}

// A reel: something I saved.
export type FeedEntry = { kind: "repost"; reelId: string; slug: string; label: string; repost: Repost };

// The profile's highlights (/stories/<slug>), like Instagram's: each opens
// a story viewer that plays its groups in turn, then the next highlight's.
export type HighlightSlug = "projects" | "education";

export interface Highlight {
  slug: HighlightSlug;
  label: string;
  groups: StoryGroup[];
}

// One project (or my education) inside a highlight: a run of stories with
// its own progress bar, like one account's stories on Instagram.
export interface StoryGroup {
  highlight: HighlightSlug;
  // /stories/<highlight>/<slug> opens straight on it.
  slug: string;
  // Likes on the stories (the heart) are stored under it.
  reelId: string;
  name: string;
  subtitle: string;
  // The round picture by the name; null draws the name's initial.
  avatar: ProjectImage | null;
  theme: Project["theme"];
  // The project the slides belong to (they draw in its colours).
  project: Project | null;
  items: StoryItem[];
  // The button under the stories (the repo).
  link: { label: string; href: string } | null;
}

export type StoryItem =
  | { kind: "slide"; slide: PostSlide }
  // A video with sound, shown for as long as it plays.
  | { kind: "video"; src: string; poster: string; caption: string };

export type PostSlide = { kind: "cover" } | ProjectSlide;

// A project as a carousel post, with its neighbours for ‹ › navigation.
export interface ProjectPost {
  project: Project;
  slides: PostSlide[];
  prevSlug: string | null;
  nextSlug: string | null;
}

export interface SubstackPost {
  title: string;
  link: string;
  image: string | null;
}

export type GridTileKind = "reel" | "project" | "article";

// One square (3:4) of the profile grid.
export interface GridTile {
  key: string;
  href: string;
  external: boolean;
  kind: GridTileKind;
  title: string;
  caption: string;
  image: string | null;
  // Experiences: pinned to the top of the grid (getGridTiles puts them first).
  pinned?: boolean;
  // Projects: the tile is the post's cover (only what the cover draws).
  project?: Pick<Project, "name" | "theme" | "cover">;
  // Reels: whose content it is.
  author?: string | null;
}

// The home mural: what I saved, my projects and my Substack posts, mixed.
export type MuralKind = "saved" | "project" | "post";

export interface MuralCard {
  key: string;
  kind: MuralKind;
  href: string;
  external: boolean;
  title: string;
  // Under the title: who made it and where (saved), or what it is.
  meta: string;
  image: string | null;
  // Projects draw their cover instead of a picture.
  project?: Pick<Project, "name" | "theme" | "cover">;
  // Saved in the last NEW_DAYS days: glows until this browser opens it.
  // The value keys what was opened.
  newKey?: string;
  // Saved items only: what the mural's category filter matches.
  category?: string;
}

// A category in the mural's filter: its panel colour and how many
// published saved items it has.
export interface MuralCategory {
  name: string;
  color: string;
  count: number;
}

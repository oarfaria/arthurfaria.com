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
}

export interface Project {
  // Each project is a post (`/p/[slug]`) with its own likes and comments.
  reelId: string;
  slug: string;
  name: string;
  description: string;
  language: string;
  github: string;
  // Screenshots for the post carousel, after the cover. Without them the
  // carousel shows the repo's GitHub preview card.
  images?: string[];
}

export interface Education {
  reelId: string;
  slug: string;
  label: string;
  description: string;
  videoUrl: string;
}

// Someone else's post I saved (content/saved.yaml), ready to render: plain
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
  inFeed: boolean;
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

export type FeedEntry =
  | { kind: "experience"; reelId: string; slug: string; label: string; experience: Experience }
  | { kind: "education"; reelId: string; slug: string; label: string; education: Education }
  | { kind: "repost"; reelId: string; slug: string; label: string; repost: Repost };

export type PostSlide = { kind: "cover" } | { kind: "image"; src: string; alt: string };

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

export type GridTileKind = "reel" | "project" | "article" | "repost";

// One square (3:4) of the profile grid.
export interface GridTile {
  key: string;
  href: string;
  external: boolean;
  kind: GridTileKind;
  title: string;
  caption: string;
  image: string | null;
  language?: string;
  // Reposts: whose content it is.
  author?: string | null;
}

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

export type FeedEntry =
  | { kind: "experience"; reelId: string; slug: string; label: string; experience: Experience }
  | { kind: "education"; reelId: string; slug: string; label: string; education: Education };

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

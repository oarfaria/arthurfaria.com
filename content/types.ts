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
  slug: string;
  name: string;
  description: string;
  language: string;
  github: string;
}

export interface ProjectsPage {
  reelId: string;
  slug: string;
  title: string;
  projectSlugs: string[];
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
  | { kind: "projects"; reelId: string; slug: string; label: string; title: string; projects: Project[] }
  | { kind: "education"; reelId: string; slug: string; label: string; education: Education }
  | { kind: "contact"; reelId: string; slug: string; label: string };

export type PostKind = "experience" | "project" | "education";

// A grid-ready summary of anything that can be shown as a post.
export interface PostSummary {
  kind: PostKind;
  slug: string;
  title: string;
  subtitle: string;
  // The feed reel this post lives in, for likes/comments and deep links.
  reelId: string;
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
  language?: string;
}

import { readFileSync } from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import { DEFAULT_KIND, validateSavedItems } from "./saved-schema.mjs";

export type SavedSource = "x" | "youtube" | "instagram" | "tiktok" | "linkedin" | "web";
export type SavedKind = "post" | "thread" | "video" | "image" | "article";

// One entry of content/saved.yaml (see content/saved-schema.mjs).
export interface SavedItem {
  id: string;
  slug: string;
  source: SavedSource;
  source_url: string;
  author: string | null;
  author_url: string | null;
  kind: SavedKind;
  // Remote media only: third-party videos are embedded or linked, never downloaded.
  media_url: string | null;
  poster_url: string | null;
  media_count: number;
  title: string;
  insight: string;
  original_text: string | null;
  // The thumbnail's vivid colours, for the reel's moving background.
  colors: string[] | null;
  category: string | null;
  status: "draft" | "published";
  saved_at: string;
}

function load(): SavedItem[] {
  const file = path.join(process.cwd(), "content", "saved.yaml");
  const data = parse(readFileSync(file, "utf8")) ?? [];
  // Fails the build on a bad edit instead of rendering broken items.
  const errors = validateSavedItems(data);
  if (errors.length) throw new Error(`content/saved.yaml is invalid:\n- ${errors.join("\n- ")}`);
  return (data as Partial<SavedItem>[]).map((item) => ({
    author: null,
    author_url: null,
    media_url: null,
    poster_url: null,
    media_count: 0,
    title: "",
    insight: "",
    original_text: null,
    colors: null,
    category: null,
    ...item,
    kind: item.kind ?? DEFAULT_KIND[item.source as SavedSource],
  })) as SavedItem[];
}

// Loaded once, on first use. In development it is re-read on every call, so
// edits to saved.yaml show up on reload (the dev server doesn't watch it).
let cache: SavedItem[] | null = null;

// What the site shows: published items with an insight, newest first.
export function getPublishedSaved(): SavedItem[] {
  const items = process.env.NODE_ENV === "development" ? load() : (cache ??= load());
  return items
    .filter((item) => item.status === "published" && item.insight.trim())
    .sort((a, b) => b.saved_at.localeCompare(a.saved_at));
}

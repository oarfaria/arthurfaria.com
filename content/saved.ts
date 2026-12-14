import { unstable_cache } from "next/cache";
import { supabase } from "@/lib/supabase";

export const SOURCES = ["x", "youtube", "instagram", "tiktok", "linkedin", "web"] as const;
export const KINDS = ["post", "thread", "video", "image", "article"] as const;

export type SavedSource = (typeof SOURCES)[number];
export type SavedKind = (typeof KINDS)[number];

// One saved item, a row of saved_items (supabase/migrations), edited at /admin.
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
  category_color: string | null;
  status: "draft" | "published";
  saved_at: string;
}

export interface SavedCategory {
  id: string;
  name: string;
  color: string;
  position: number;
}

// Every read of saved items is cached under this tag; the panel expires it on
// each change, so the site shows the change at once.
export const SAVED_TAG = "saved";

// Default kind per source, for items whose details could not be fetched.
export const DEFAULT_KIND: Record<SavedSource, SavedKind> = { x: "post", youtube: "video", instagram: "post", tiktok: "video", linkedin: "post", web: "article" };

export const SAVED_COLUMNS =
  "id, slug, source, source_url, author, author_url, kind, media_url, poster_url, media_count, title, insight, original_text, colors, status, saved_at, category:saved_categories(name, color)";

type Row = Omit<SavedItem, "category" | "category_color" | "kind"> & {
  kind: SavedKind | null;
  category: { name: string; color: string } | null;
};

export function toSavedItem(row: Row): SavedItem {
  return {
    ...row,
    // Published as it is: no title falls back to the link's site.
    title: row.title.trim() || new URL(row.source_url).hostname.replace(/^www\./, ""),
    kind: row.kind ?? DEFAULT_KIND[row.source],
    category: row.category?.name ?? null,
    category_color: row.category?.color ?? null,
  };
}

// unstable_cache, not "use cache": the replacement needs cacheComponents,
// which this app doesn't enable (it would change how every route renders).

// What the site shows: everything published, newest first.
export const getPublishedSaved = unstable_cache(
  async (): Promise<SavedItem[]> => {
    const { data, error } = await supabase
      .from("saved_items")
      .select(SAVED_COLUMNS)
      .eq("status", "published")
      .order("saved_at", { ascending: false })
      .order("updated_at", { ascending: false });
    if (error) throw new Error(`Couldn't read saved items: ${error.message}`);
    return (data as unknown as Row[]).map(toSavedItem);
  },
  ["saved-published"],
  { tags: [SAVED_TAG] },
);

// The categories, in the panel's order.
export const getSavedCategories = unstable_cache(
  async (): Promise<SavedCategory[]> => {
    const { data, error } = await supabase.from("saved_categories").select("id, name, color, position").order("position").order("name");
    if (error) throw new Error(`Couldn't read categories: ${error.message}`);
    return data;
  },
  ["saved-categories"],
  { tags: [SAVED_TAG] },
);

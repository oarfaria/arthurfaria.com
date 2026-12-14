import "server-only";
import { SAVED_COLUMNS, toSavedItem, type SavedItem } from "@/content/saved";
import { supabase } from "@/lib/supabase";
import { requireAdmin } from "./auth";

// The panel's reads: every item, drafts included, never cached.

export type AdminItem = SavedItem & { category_id: string | null; updated_at: string };

export interface AdminCategory {
  id: string;
  name: string;
  color: string;
  position: number;
  count: number;
}

const COLUMNS = `${SAVED_COLUMNS}, category_id, updated_at`;

export async function listSaved(): Promise<AdminItem[]> {
  await requireAdmin();
  const { data, error } = await supabase.from("saved_items").select(COLUMNS).order("saved_at", { ascending: false }).order("updated_at", { ascending: false });
  if (error) throw new Error(error.message);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (data as any[]).map((row) => ({ ...toSavedItem(row), category_id: row.category_id, updated_at: row.updated_at }));
}

export async function getSaved(id: string): Promise<AdminItem | null> {
  await requireAdmin();
  const { data } = await supabase.from("saved_items").select(COLUMNS).eq("id", id).maybeSingle();
  if (!data) return null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const row = data as any;
  return { ...toSavedItem(row), category_id: row.category_id, updated_at: row.updated_at };
}

export async function listCategories(): Promise<AdminCategory[]> {
  await requireAdmin();
  const [{ data: categories, error }, { data: items }] = await Promise.all([
    supabase.from("saved_categories").select("id, name, color, position").order("position").order("name"),
    supabase.from("saved_items").select("category_id"),
  ]);
  if (error) throw new Error(error.message);
  const counts = new Map<string, number>();
  for (const item of items ?? []) if (item.category_id) counts.set(item.category_id, (counts.get(item.category_id) ?? 0) + 1);
  return categories.map((c) => ({ ...c, count: counts.get(c.id) ?? 0 }));
}

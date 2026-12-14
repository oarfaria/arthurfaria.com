"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { SAVED_TAG } from "@/content/saved";
import { isPaletteColor, nextCategoryColor } from "@/lib/categories";
import { supabase } from "@/lib/supabase";
import { requireAdmin, sendLoginLink, signIn, signOut } from "./auth";
import { fetchLinkDetails, idFor, normalizeUrl, sourceOf, type LinkDetails } from "@/lib/saved/import";

// The panel's actions. Every one that changes something checks the session
// first, then expires the saved items' cache, so the site shows the change
// on its next visit.

export type FormState = { error?: string; ok?: string } | null;

function refreshSite() {
  updateTag(SAVED_TAG);
  revalidatePath("/", "layout");
}

const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();

// ---------------------------------------------------------------- sign-in

export async function requestLink(_: FormState, form: FormData): Promise<FormState> {
  await sendLoginLink(text(form, "email"));
  return { ok: "Se esse for o email do painel, o link chegou. Ele vale 15 minutos." };
}

export async function enter(_: FormState, form: FormData): Promise<FormState> {
  if (!(await signIn(text(form, "token")))) return { error: "Esse link já foi usado ou expirou. Peça outro." };
  redirect("/admin");
}

export async function leave(): Promise<void> {
  await signOut();
  redirect("/admin/entrar");
}

// ---------------------------------------------------------------- saved items

export type Preview = { ok: true; url: string; existing: string | null; details: LinkDetails } | { ok: false; error: string };

// What a link will fill in, shown before saving it.
export async function previewLink(raw: string): Promise<Preview> {
  await requireAdmin();
  let url: string;
  try {
    url = normalizeUrl(raw);
  } catch {
    return { ok: false, error: "Isso não parece um link." };
  }
  const { data } = await supabase.from("saved_items").select("id").eq("source_url", url).maybeSingle();
  const details = await fetchLinkDetails(url, sourceOf(url));
  return { ok: true, url, existing: data?.id ?? null, details };
}

function editorial(form: FormData) {
  const status = text(form, "status") === "published" ? "published" : "draft";
  const category = text(form, "category_id");
  return { title: text(form, "title"), insight: text(form, "insight"), category_id: category || null, status } as const;
}

function checkPublishable(fields: ReturnType<typeof editorial>): string | null {
  if (fields.status === "published" && (!fields.title || !fields.insight)) return "Para publicar, preencha o título e o porquê de ter salvado.";
  return null;
}

function slugFor(title: string, id: string): string {
  const base = title
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
  return base ? `${base}-${id.slice(0, 4)}` : `saved-${id}`;
}

export async function createSaved(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  let url: string;
  try {
    url = normalizeUrl(text(form, "url"));
  } catch {
    return { error: "Cole um link válido." };
  }
  const fields = editorial(form);
  const problem = checkPublishable(fields);
  if (problem) return { error: problem };

  const id = idFor(url);
  const { data: existing } = await supabase.from("saved_items").select("id").eq("source_url", url).maybeSingle();
  if (existing) return { error: "Esse link já está salvo." };

  const source = sourceOf(url);
  const details = await fetchLinkDetails(url, source);
  const { suggested_title, ...enriched } = details;
  const title = fields.title || suggested_title;
  const { error } = await supabase.from("saved_items").insert({
    id,
    slug: slugFor(title, id),
    source,
    source_url: url,
    ...enriched,
    ...fields,
    title,
    // Without a kind it can't be drawn: it waits as a draft until a fetch works.
    status: enriched.kind ? fields.status : "draft",
  });
  if (error) return { error: `Não deu para salvar: ${error.message}` };
  refreshSite();
  redirect(`/admin/${id}?salvo=1`);
}

export async function updateSaved(id: string, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const fields = editorial(form);
  const problem = checkPublishable(fields);
  if (problem) return { error: problem };
  const { error } = await supabase
    .from("saved_items")
    .update({ ...fields, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) return { error: error.message.includes("published_is_complete") ? "Esse item ainda não tem os dados do link: busque de novo antes de publicar." : `Não deu para salvar: ${error.message}` };
  refreshSite();
  return { ok: fields.status === "published" ? "Salvo e publicado." : "Salvo como rascunho." };
}

export async function refetchSaved(id: string): Promise<FormState> {
  await requireAdmin();
  const { data: item } = await supabase.from("saved_items").select("source, source_url").eq("id", id).single();
  if (!item) return { error: "Item não encontrado." };
  const fetched: Partial<LinkDetails> = await fetchLinkDetails(item.source_url, item.source);
  delete fetched.suggested_title;
  const details = fetched as Omit<LinkDetails, "suggested_title">;
  if (!details.kind) return { error: "O link não respondeu. Tente de novo mais tarde." };
  const { error } = await supabase
    .from("saved_items")
    .update({ ...details, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) return { error: error.message };
  refreshSite();
  return { ok: "Dados do link atualizados." };
}

export async function deleteSaved(id: string): Promise<void> {
  await requireAdmin();
  await supabase.from("saved_items").delete().eq("id", id);
  refreshSite();
  redirect("/admin");
}

// ---------------------------------------------------------------- categories

export async function createCategory(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const name = text(form, "name");
  if (!name || name.length > 40) return { error: "Dê um nome de até 40 letras." };
  const { data: all } = await supabase.from("saved_categories").select("color, position");
  const position = Math.max(-1, ...(all ?? []).map((c) => c.position)) + 1;
  const color = nextCategoryColor((all ?? []).map((c) => c.color));
  const { error } = await supabase.from("saved_categories").insert({ name, color, position });
  if (error) return { error: error.code === "23505" ? "Já existe uma categoria com esse nome." : error.message };
  refreshSite();
  return { ok: `Categoria ${name} criada.` };
}

export async function renameCategory(id: string, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const name = text(form, "name");
  if (!name || name.length > 40) return { error: "Dê um nome de até 40 letras." };
  const { error } = await supabase.from("saved_categories").update({ name }).eq("id", id);
  if (error) return { error: error.code === "23505" ? "Já existe uma categoria com esse nome." : error.message };
  refreshSite();
  return { ok: "Renomeada." };
}

export async function setCategoryColor(id: string, color: string): Promise<void> {
  await requireAdmin();
  if (!isPaletteColor(color)) return;
  await supabase.from("saved_categories").update({ color }).eq("id", id);
  refreshSite();
}

// Moves a category one place up or down: the order of the site's filters.
export async function moveCategory(id: string, direction: -1 | 1): Promise<void> {
  await requireAdmin();
  const { data } = await supabase.from("saved_categories").select("id, position").order("position").order("name");
  if (!data) return;
  const index = data.findIndex((c) => c.id === id);
  const other = data[index + direction];
  if (index === -1 || !other) return;
  // Renumber in order first, so equal positions can't stall a swap.
  const order = data.map((c) => c.id);
  [order[index], order[index + direction]] = [order[index + direction], order[index]];
  await Promise.all(order.map((cid, position) => supabase.from("saved_categories").update({ position }).eq("id", cid)));
  refreshSite();
}

export async function deleteCategory(id: string): Promise<FormState> {
  await requireAdmin();
  const { count } = await supabase.from("saved_items").select("id", { count: "exact", head: true }).eq("category_id", id);
  if (count) return { error: "Essa categoria ainda tem itens. Mude a categoria deles antes de apagar." };
  const { error } = await supabase.from("saved_categories").delete().eq("id", id);
  if (error) return { error: error.message };
  refreshSite();
  return { ok: "Categoria apagada." };
}

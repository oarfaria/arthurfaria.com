// Site search: a small index built at build time, matched in the browser.

export type SearchKind = "post" | "reel" | "saved";

export interface SearchItem {
  kind: SearchKind;
  title: string;
  subtitle: string;
  href: string;
  // Extra words that match but aren't shown (stack, category, author…).
  keywords: string;
}

export const GROUP_LABELS: Record<SearchKind, string> = { post: "Posts", reel: "Reels", saved: "Saved" };
const GROUP_ORDER: SearchKind[] = ["post", "reel", "saved"];
export const PER_GROUP = 6;

// Lowercase, no accents: "Educação" matches "educacao".
export function normalize(text: string): string {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

// Every word of the query must appear somewhere; titles that start with or
// contain the query rank first.
function score(item: SearchItem, words: string[], phrase: string): number {
  const title = normalize(item.title);
  const haystack = `${title} ${normalize(item.subtitle)} ${normalize(item.keywords)}`;
  if (!words.every((word) => haystack.includes(word))) return 0;
  if (title.startsWith(phrase)) return 3;
  if (title.includes(phrase)) return 2;
  return 1;
}

export function searchItems(items: SearchItem[], query: string): { kind: SearchKind; items: SearchItem[] }[] {
  const phrase = normalize(query.trim());
  if (!phrase) return [];
  const words = phrase.split(/\s+/);
  const scored = items
    .map((item, i) => ({ item, i, s: score(item, words, phrase) }))
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s || a.i - b.i);
  return GROUP_ORDER.map((kind) => ({
    kind,
    items: scored.filter((r) => r.item.kind === kind).slice(0, PER_GROUP).map((r) => r.item),
  })).filter((group) => group.items.length > 0);
}

import type { SubstackPost } from "@/content/types";

const FEED_URL = "https://afaaafa.substack.com/feed";
const FALLBACK_LINK = "https://afaaafa.substack.com/";

// Named entities Substack titles actually use, plus numeric/hex escapes.
function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(Number(dec)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

export async function getSubstackPosts(count: number): Promise<SubstackPost[]> {
  // Note: the home page is force-dynamic (for the random video pick), which
  // forces every fetch on that route to no-store regardless of `next.revalidate`
  // — so this genuinely re-fetches on every request. Keep it fast and safe
  // with a hard timeout rather than pretending it's cached.
  try {
    const res = await fetch(FEED_URL, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) throw new Error(`Substack feed responded ${res.status}`);
    const xml = await res.text();
    const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, count);
    return items.map(([, block]) => ({
      title: decodeHtmlEntities(block.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>/)?.[1] ?? "Untitled"),
      link: block.match(/<link>(.*?)<\/link>/)?.[1] ?? FALLBACK_LINK,
      image: block.match(/<enclosure[^>]*url="([^"]+)"/)?.[1] ?? null,
    }));
  } catch {
    return [];
  }
}

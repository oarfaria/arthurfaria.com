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

// `onError: "throw"` is for ISR pages: a failed background regeneration then
// keeps serving the last good page instead of caching one with no articles.
export async function getSubstackPosts(
  count: number,
  { onError = "empty" }: { onError?: "empty" | "throw" } = {},
): Promise<SubstackPost[]> {
  // Cached for an hour (the profile page revalidates on the same cadence),
  // with a hard timeout so a slow Substack never blocks a render.
  try {
    const res = await fetch(FEED_URL, { signal: AbortSignal.timeout(4000), next: { revalidate: 3600 } });
    if (!res.ok) throw new Error(`Substack feed responded ${res.status}`);
    const xml = await res.text();
    const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, count);
    return items.map(([, block]) => ({
      title: decodeHtmlEntities(block.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>/)?.[1] ?? "Untitled"),
      link: block.match(/<link>(.*?)<\/link>/)?.[1] ?? FALLBACK_LINK,
      image: block.match(/<enclosure[^>]*url="([^"]+)"/)?.[1] ?? null,
    }));
  } catch (error) {
    if (onError === "throw") throw error;
    return [];
  }
}

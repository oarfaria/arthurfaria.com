import "server-only";
import crypto from "node:crypto";
import type { SavedKind, SavedSource } from "@/content/saved";

// What the panel fills in from a link: author, original text and thumbnail,
// via oEmbed (X, YouTube) or the page's Open Graph tags (everything else),
// plus a palette read from the thumbnail. Ported from bin/import_saved.

const TIMEOUT_MS = 8000;
const USER_AGENT = "Mozilla/5.0 (compatible; saved-importer/1.0)";

export interface LinkDetails {
  author: string | null;
  author_url: string | null;
  kind: SavedKind | null;
  poster_url: string | null;
  media_count: number;
  original_text: string | null;
  colors: string[] | null;
  // A title to start from: the page's own, or the start of the post.
  suggested_title: string;
}

export function sourceOf(url: string): SavedSource {
  const host = new URL(url).hostname.replace(/^www\.|^mobile\./, "");
  if (host === "x.com" || host === "twitter.com") return "x";
  if (host === "youtube.com" || host === "youtu.be" || host === "m.youtube.com") return "youtube";
  if (host === "instagram.com") return "instagram";
  if (host === "tiktok.com") return "tiktok";
  if (host === "linkedin.com") return "linkedin";
  return "web";
}

// Same link, same key: drop tracking params and fragments, and use one host
// for X so twitter.com and x.com links match. Throws on anything that isn't
// an http(s) link.
export function normalizeUrl(raw: string): string {
  const url = new URL(String(raw).trim());
  if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error("Not a web link");
  url.hash = "";
  for (const key of [...url.searchParams.keys()]) {
    if (/^utm_|^(ref|ref_src|si|igsh|fbclid|gclid)$/.test(key)) url.searchParams.delete(key);
  }
  const source = sourceOf(url.href);
  if (source === "x") {
    // X share params (s, t) are tracking; the post is the user + status id.
    const match = url.pathname.match(/^\/([^/]+)\/status(?:es)?\/(\d+)/);
    if (match) return `https://x.com/${match[1]}/status/${match[2]}`;
    url.hostname = "x.com";
    url.searchParams.delete("s");
    url.searchParams.delete("t");
  }
  if (source === "youtube") {
    // youtu.be/ID, m.youtube.com/watch?v=ID, /shorts/ID → one canonical form
    // (keeping a start time).
    const id =
      url.hostname === "youtu.be"
        ? url.pathname.slice(1)
        : url.searchParams.get("v") || url.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]+)/)?.[1];
    if (id) {
      const canonical = new URL(`https://www.youtube.com/watch?v=${id}`);
      const t = url.searchParams.get("t");
      if (t) canonical.searchParams.set("t", t);
      return canonical.href;
    }
  }
  return url.href;
}

// The item's id: a hash of its link, as the importer made them.
export function idFor(url: string): string {
  return crypto.createHash("sha1").update(url).digest("hex").slice(0, 10);
}

// The named entities pages put in titles and descriptions. &amp; goes last,
// so "&amp;mdash;" stays the text "&mdash;".
const ENTITIES: Record<string, string> = {
  quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " ",
  mdash: "—", ndash: "–", hellip: "…", middot: "·", bull: "•",
  lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”", laquo: "«", raquo: "»",
  copy: "©", reg: "®", trade: "™",
};

function decodeEntities(text: string): string {
  return text
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (match, name: string) => (name.toLowerCase() === "amp" ? match : ENTITIES[name.toLowerCase()] ?? match))
    .replace(/&amp;/g, "&");
}

const stripTags = (html: string) => decodeEntities(html.replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "")).trim();

async function get(url: string, accept: string): Promise<Response> {
  const res = await fetch(url, {
    headers: { "User-Agent": USER_AGENT, Accept: accept },
    redirect: "follow",
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res;
}

function metaTags(html: string): Record<string, string> {
  const tags: Record<string, string> = {};
  for (const [tag] of html.matchAll(/<meta\b[^>]*>/gi)) {
    // Match the closing quote of the same kind, so "Arthur's post" survives.
    const keyMatch = tag.match(/\b(?:property|name)\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    const valueMatch = tag.match(/\bcontent\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    const key = (keyMatch?.[1] ?? keyMatch?.[2])?.toLowerCase();
    const value = valueMatch ? (valueMatch[1] ?? valueMatch[2]) : undefined;
    if (key && value !== undefined && !(key in tags)) tags[key] = decodeEntities(value).trim();
  }
  return tags;
}

type Fetched = Omit<LinkDetails, "colors">;

async function fromX(url: string): Promise<Fetched> {
  const endpoint = `https://publish.twitter.com/oembed?url=${encodeURIComponent(url)}&omit_script=true&dnt=true`;
  const data = await (await get(endpoint, "application/json")).json();
  const quote = (data.html || "").match(/<p\b[^>]*>([\s\S]*?)<\/p>/i)?.[1] ?? "";
  // pic.twitter.com links in the embed mean the post carries media.
  const media = (data.html || "").match(/pic\.twitter\.com\/\w+/g) || [];
  const text = stripTags(quote.replace(/<a\b[^>]*>(pic\.twitter\.com\/\w+)<\/a>/gi, ""));
  const handle = data.author_url ? `@${new URL(data.author_url).pathname.replace(/\//g, "")}` : null;
  return {
    author: [data.author_name, handle && `(${handle})`].filter(Boolean).join(" ") || null,
    author_url: data.author_url || null,
    kind: "post",
    poster_url: null,
    original_text: text || null,
    media_count: media.length,
    suggested_title: text.split("\n")[0].slice(0, 90),
  };
}

async function fromYouTube(url: string): Promise<Fetched> {
  const endpoint = `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`;
  const data = await (await get(endpoint, "application/json")).json();
  return {
    author: data.author_name || null,
    author_url: data.author_url || null,
    kind: "video",
    poster_url: data.thumbnail_url || null,
    original_text: data.title || null,
    media_count: 1,
    suggested_title: data.title || "",
  };
}

// Relative og:image values ("/cover.png") are resolved against the page.
function absoluteUrl(value: string | undefined, base: string): string | null {
  if (!value) return null;
  try {
    const url = new URL(value, base);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

async function fromOpenGraph(url: string): Promise<Fetched> {
  const res = await get(url, "text/html,application/xhtml+xml");
  const html = await res.text();
  const meta = metaTags(html.slice(0, 500_000));
  const type = meta["og:type"] || "";
  const image = absoluteUrl(meta["og:image"] || meta["twitter:image"], res.url || url);
  const kind: SavedKind = /video/.test(type) ? "video" : image && !meta["og:description"] ? "image" : "article";
  // metaTags already decoded its values; only the <title> fallback needs it.
  const title = meta["og:title"] || decodeEntities(html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] ?? "").trim();
  const text = [title, meta["og:description"] || meta.description].filter(Boolean).join(" — ");
  return {
    author: meta.author || meta["article:author"] || meta["twitter:creator"] || meta["og:site_name"] || null,
    author_url: null,
    kind,
    poster_url: image,
    original_text: text || null,
    media_count: image ? 1 : 0,
    suggested_title: title,
  };
}

// Everything that can be fetched about a link. A source that can't be
// reached gives empty details, never an error: the item is saved anyway
// and its details can be fetched again later.
export async function fetchLinkDetails(url: string, source: SavedSource): Promise<LinkDetails> {
  let details: Fetched;
  try {
    details = source === "x" ? await fromX(url) : source === "youtube" ? await fromYouTube(url) : await fromOpenGraph(url);
  } catch {
    details = { author: null, author_url: null, kind: null, poster_url: null, original_text: null, media_count: 0, suggested_title: "" };
  }
  return { ...details, colors: await paletteOf(details.poster_url) };
}

// ---------------------------------------------------------------- palette

const hex = (rgb: number[]) => `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;

function hsl([r, g, b]: number[]): [number, number, number] {
  const [R, G, B] = [r / 255, g / 255, b / 255];
  const max = Math.max(R, G, B),
    min = Math.min(R, G, B),
    l = (max + min) / 2,
    d = max - min;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === R ? ((G - B) / d) % 6 : max === G ? (B - R) / d + 2 : (R - G) / d + 4;
  return [(h * 60 + 360) % 360, s, l];
}

function rgbOf([h, s, l]: number[]): number[] {
  const c = (1 - Math.abs(2 * l - 1)) * s,
    x = c * (1 - Math.abs(((h / 60) % 2) - 1)),
    m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return [r, g, b].map((v) => (v + m) * 255);
}

// The thumbnail's three most vivid colours, for the reel's moving background
// (white, black and greys are skipped). A picture with fewer than three gets
// neighbours of its main hue; one with none gets no palette (null).
async function paletteOf(url: string | null): Promise<string[] | null> {
  if (!url) return null;
  try {
    const { default: sharp } = await import("sharp");
    const input = Buffer.from(await (await get(url, "image/*")).arrayBuffer());
    const { data } = await sharp(input).removeAlpha().resize(32, 32, { fit: "cover" }).raw().toBuffer({ resolveWithObject: true });
    const buckets = new Map<number, { weight: number; sum: number[]; n: number }>();
    for (let i = 0; i < data.length; i += 3) {
      const rgb = [data[i], data[i + 1], data[i + 2]];
      const [h, s, l] = hsl(rgb);
      if (s < 0.3 || l < 0.15 || l > 0.85) continue;
      const key = Math.round(h / 30) % 12;
      const bucket = buckets.get(key) ?? { weight: 0, sum: [0, 0, 0], n: 0 };
      bucket.weight += s;
      bucket.n += 1;
      bucket.sum = bucket.sum.map((v, j) => v + rgb[j]);
      buckets.set(key, bucket);
    }
    const top = [...buckets.values()].filter((b) => b.n >= 3).sort((a, b) => b.weight - a.weight).slice(0, 3);
    if (!top.length) return null;
    const colors = top.map((b) => b.sum.map((v) => v / b.n));
    const [h, s, l] = hsl(colors[0]);
    for (const shift of [40, -40]) if (colors.length < 3) colors.push(rgbOf([(h + shift + 360) % 360, s, l]));
    return colors.map(hex);
  } catch {
    return null;
  }
}

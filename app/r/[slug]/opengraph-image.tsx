import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getFeedEntryBySlug } from "@/content";
import { profile } from "@/content/profile";
import { AF_PATH, BRAND_INK } from "@/lib/brand";

export const alt = "Saved by Arthur Faria";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const MUTED = "#A8B3BE";
const IG_GRADIENT = "linear-gradient(45deg, #f9ce34, #ee2a7b, #6228d7)";

// The original's own picture, inlined so a slow or missing one can't break
// the card: without it, the card shows the source's name instead.
async function posterData(url: string | null): Promise<string | null> {
  if (!url) return null;
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(4000) });
    const type = response.headers.get("content-type") ?? "";
    if (!response.ok || !/^image\/(png|jpe?g|gif)/.test(type)) return null;
    return `data:${type};base64,${Buffer.from(await response.arrayBuffer()).toString("base64")}`;
  } catch {
    return null;
  }
}

function clip(text: string, max: number) {
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

// A saved item's share card (X, WhatsApp…): the original on the left, my
// take on the right, so the link says what it is before anyone opens it.
export default async function SavedImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const repost = getFeedEntryBySlug(slug)?.repost;
  const [black, regular, poster] = await Promise.all([
    readFile(join(process.cwd(), "assets/fonts/Roboto-Black.ttf")),
    readFile(join(process.cwd(), "assets/fonts/Roboto-Regular.ttf")),
    posterData(repost?.posterUrl ?? null),
  ]);
  const title = repost?.title ?? "Saved by Arthur Faria";
  const from = repost ? (repost.handle ? `${repost.authorName} · ${repost.handle}` : repost.authorName) : "";

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", gap: 56, padding: 56, background: BRAND_INK, color: "#FFFFFF", fontFamily: "Roboto" }}>
        <div
          style={{
            display: "flex",
            width: 520,
            flexShrink: 0,
            borderRadius: 28,
            overflow: "hidden",
            background: "#1B2228",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {poster ? (
            <img src={poster} alt="" width={520} height={518} style={{ width: 520, height: 518, objectFit: "cover" }} />
          ) : (
            <span style={{ fontSize: 44, fontWeight: 900, color: MUTED, padding: 40, textAlign: "center" }}>{repost?.sourceLabel ?? "arthurfaria.com"}</span>
          )}
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ display: "flex", width: 64, height: 64, borderRadius: 32, padding: 3, background: IG_GRADIENT }}>
                <div style={{ display: "flex", flex: 1, borderRadius: 32, background: "#FFFFFF", alignItems: "center", justifyContent: "center" }}>
                  <svg width="48" height="48" viewBox="0 0 64 64">
                    <path d={AF_PATH} fill={BRAND_INK} />
                  </svg>
                </div>
              </div>
              <span style={{ fontSize: 28, fontWeight: 900 }}>{profile.username}</span>
              <span style={{ fontSize: 28, color: MUTED }}>saved</span>
            </div>
            <span style={{ fontSize: 54, fontWeight: 900, lineHeight: 1.1, letterSpacing: -1 }}>{clip(title, 70)}</span>
            {repost?.insight ? (
              <span style={{ fontSize: 27, lineHeight: 1.4, color: "#D9E0E6" }}>{`“${clip(repost.insight, 150)}”`}</span>
            ) : null}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, borderTop: "1px solid #232A31", paddingTop: 22 }}>
            <span style={{ fontSize: 22, color: MUTED }}>{clip(`From ${repost?.sourceLabel ?? ""}${from ? ` · ${from}` : ""}`, 56)}</span>
            <span style={{ fontSize: 24, fontWeight: 900 }}>arthurfaria.com</span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Roboto", data: black, weight: 900, style: "normal" },
        { name: "Roboto", data: regular, weight: 400, style: "normal" },
      ],
    },
  );
}

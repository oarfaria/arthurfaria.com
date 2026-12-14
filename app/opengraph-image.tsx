import { ImageResponse } from "next/og";
import { getMuralCards } from "@/content";
import type { MuralCard } from "@/content/types";
import { profile } from "@/content/profile";
import { AF_PATH, BRAND_INK } from "@/lib/brand";
import { localImage, ogFonts, remoteImage } from "@/lib/og";
import { OG_ALT } from "@/lib/site";
import { getSubstackPosts } from "@/lib/substack";

export const alt = OG_ALT;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const W = 1200;
const H = 630;
const MUTED = "#A8B3BE";
const IG_GRADIENT = "linear-gradient(45deg, #f9ce34, #ee2a7b, #6228d7)";
const COLUMNS = 6;
const GAP = 14;
const BLEED = 20;
const COLUMN_WIDTH = (W + 2 * BLEED - (COLUMNS - 1) * GAP) / COLUMNS;
// Columns start at different heights, like the mural's.
const OFFSETS = [-30, 20, -15, 50, -30, 10];

type Placed = { card: MuralCard; picture: string | null; x: number; y: number; h: number };

function cardHeight(card: MuralCard, picture: string | null): number {
  if (card.project) return COLUMN_WIDTH * 1.25;
  if (picture) return COLUMN_WIDTH * (card.kind === "saved" ? 0.62 : 0.66);
  return COLUMN_WIDTH * 0.8;
}

// The mural's cards, repeated until every column runs off the bottom. The
// first ones land on the right, the side the text doesn't cover.
function layOut(cards: { card: MuralCard; picture: string | null }[]): Placed[] {
  const bottoms = OFFSETS.slice();
  const placed: Placed[] = [];
  for (let i = 0; cards.length && Math.min(...bottoms) < H + 20; i++) {
    const { card, picture } = cards[i % cards.length];
    let column = COLUMNS - 1;
    for (let c = COLUMNS - 1; c >= 0; c--) if (bottoms[c] < bottoms[column]) column = c;
    const h = cardHeight(card, picture);
    placed.push({ card, picture, x: -BLEED + column * (COLUMN_WIDTH + GAP), y: bottoms[column], h });
    bottoms[column] += h + GAP;
  }
  return placed;
}

// next/og draws no 3D: the wall's curve becomes cards that shrink towards
// the top and the bottom.
function curve(y: number, h: number): number {
  const distance = Math.min(1, Math.abs(y + h / 2 - H / 2) / (H / 2));
  return 1 - 0.12 * distance * distance;
}

function CardBody({ card, picture, h }: { card: MuralCard; picture: string | null; h: number }) {
  if (card.project) {
    const { theme } = card.project;
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, width: "100%", height: "100%", background: theme.background, color: theme.foreground, padding: 16 }}>
        {picture ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={picture} alt="" width={COLUMN_WIDTH * 0.62} height={COLUMN_WIDTH * 0.36} style={{ objectFit: "contain" }} />
        ) : (
          <span style={{ fontSize: 24, fontWeight: 900 }}>{card.title}</span>
        )}
      </div>
    );
  }
  if (picture) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={picture} alt="" width={COLUMN_WIDTH} height={h} style={{ objectFit: "cover" }} />;
  }
  return (
    <div style={{ display: "flex", alignItems: "center", width: "100%", height: "100%", background: "#25292E", color: "#FFFFFF", padding: 16, fontSize: 18, fontWeight: 900, lineHeight: 1.25 }}>
      {card.title.length > 60 ? `${card.title.slice(0, 59).trimEnd()}…` : card.title}
    </div>
  );
}

// The site's share card: the home mural as a wall behind the handle and a
// line. Prerendered at build, from the same cards the mural shows.
export default async function OpengraphImage() {
  const articles = await getSubstackPosts(12);
  const cards = getMuralCards(articles);
  const [fonts, pictures] = await Promise.all([
    ogFonts(),
    Promise.all(
      cards.map((card) => {
        if (card.project) {
          const { cover } = card.project;
          return cover.layout === "terminal" || !cover.logo ? null : localImage(cover.logo.src);
        }
        return remoteImage(card.image);
      }),
    ),
  ]);
  const placed = layOut(cards.map((card, i) => ({ card, picture: pictures[i] })));
  const count = (kind: MuralCard["kind"], prefix: string = kind) => cards.filter((c) => c.kind === kind && c.key.startsWith(prefix)).length;
  const summary = [
    [count("saved"), "saved"],
    [count("project", "project-"), "projects"],
    [count("post"), "posts"],
  ]
    .filter(([n]) => Number(n) > 0)
    .map(([n, label]) => `${n} ${label}`)
    .join(" · ");

  return new ImageResponse(
    (
      <div style={{ display: "flex", position: "relative", width: "100%", height: "100%", background: BRAND_INK, color: "#FFFFFF", fontFamily: "Roboto" }}>
        {placed.map(({ card, picture, x, y, h }, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              position: "absolute",
              left: x,
              top: y,
              width: COLUMN_WIDTH,
              height: h,
              borderRadius: 16,
              overflow: "hidden",
              border: "1px solid #2B3036",
              transform: `scale(${curve(y, h).toFixed(3)})`,
            }}
          >
            <CardBody card={card} picture={picture} h={h} />
          </div>
        ))}
        <div
          style={{
            display: "flex",
            position: "absolute",
            left: 0,
            top: 0,
            width: W,
            height: H,
            background: "linear-gradient(90deg, rgba(12,16,20,0.97) 0%, rgba(12,16,20,0.9) 40%, rgba(12,16,20,0.2) 68%, rgba(12,16,20,0) 100%)",
          }}
        />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 26, position: "absolute", left: 72, top: 0, bottom: 0, width: 540 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ display: "flex", width: 84, height: 84, borderRadius: 42, padding: 4, background: IG_GRADIENT }}>
              <div style={{ display: "flex", flex: 1, borderRadius: 40, padding: 3, background: BRAND_INK }}>
                <div style={{ display: "flex", flex: 1, borderRadius: 40, background: "#FFFFFF", alignItems: "center", justifyContent: "center" }}>
                  <svg width="64" height="64" viewBox="0 0 64 64">
                    <path d={AF_PATH} fill={BRAND_INK} />
                  </svg>
                </div>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <span style={{ fontSize: 34, fontWeight: 900 }}>{profile.username}</span>
              <span style={{ fontSize: 24, color: MUTED }}>{profile.name}</span>
            </div>
          </div>
          <span style={{ fontSize: 74, fontWeight: 900, lineHeight: 1.02, letterSpacing: -2 }}>A wall worth the scroll.</span>
          <span style={{ fontSize: 28, color: MUTED }}>{summary}</span>
          <span style={{ fontSize: 28, fontWeight: 900 }}>arthurfaria.com</span>
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}

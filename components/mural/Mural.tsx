"use client";

import Link from "next/link";
import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import type { MuralCard, MuralKind } from "@/content/types";
import { ProjectCover } from "../post/ProjectSlides";
import { GlassCard, GlassLens } from "@/components/liquid-glass";
import { GLASS_BLUR, GLASS_OPTICS, GLASS_PILL, GLASS_TINT } from "../glass";

const FILTERS: { key: MuralKind | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "saved", label: "Saved" },
  { key: "project", label: "Projects" },
  { key: "post", label: "Posts" },
];

function CardBody({ card }: { card: MuralCard }) {
  if (card.project) {
    return (
      <div className="aspect-[4/5]">
        <ProjectCover project={card.project} asTile />
      </div>
    );
  }
  if (card.image) {
    // Remote thumbnails at their own height; plain img keeps hosts out of next.config.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={card.image} alt="" loading="lazy" className="block h-auto w-full" />;
  }
  return (
    <div className="flex min-h-40 items-center bg-linear-to-br from-surface to-highlight p-5">
      <p className="line-clamp-5 text-lg font-bold leading-snug text-foreground">“{card.title}”</p>
    </div>
  );
}

// What this browser opened from the mural, so new items stop glowing.
const SEEN_KEY = "mural_seen";

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

// The stored string itself, so the snapshot only changes when it does.
const readSeen = () => localStorage.getItem(SEEN_KEY) ?? "[]";

function parseSeen(raw: string): Set<string> {
  try {
    return new Set(JSON.parse(raw));
  } catch {
    return new Set();
  }
}

function useSeen() {
  // null on the server and while hydrating: nothing glows in the HTML.
  const raw = useSyncExternalStore(subscribe, readSeen, () => null);
  const seen = useMemo(() => (raw === null ? null : parseSeen(raw)), [raw]);
  const markSeen = useCallback((key: string) => {
    const next = parseSeen(readSeen());
    if (next.has(key)) return;
    next.add(key);
    localStorage.setItem(SEEN_KEY, JSON.stringify([...next]));
    listeners.forEach((l) => l());
  }, []);
  return { seen, markSeen };
}

function Card({ card, isNew, onOpen }: { card: MuralCard; isNew: boolean; onOpen: () => void }) {
  const className =
    "mural-card group relative block overflow-hidden rounded-2xl bg-surface";
  const inner = (
    <>
      <CardBody card={card} />
      {/* Over the picture: a thin line so dark covers keep their edge, and
          a glow in the accent colour on what is new to this browser. */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 rounded-2xl border border-separator ${
          isNew ? "shadow-[inset_0_0_22px_-6px_color-mix(in_srgb,var(--accent)_55%,transparent)]" : ""
        }`}
      />
      {/* Phones: under the picture (a project's cover already names it).
          Desktop: over the picture, on hover or keyboard focus. */}
      <span
        className={`${card.project ? "hidden md:flex" : "flex"} flex-col gap-0.5 px-3 pb-2.5 pt-2 text-left md:absolute md:inset-x-0 md:bottom-0 md:bg-linear-to-t md:from-black/80 md:to-transparent md:pt-10 md:opacity-0 md:transition-opacity md:group-hover:opacity-100 md:group-focus-visible:opacity-100`}
      >
        <span className="line-clamp-2 text-[13px] font-bold leading-tight text-foreground md:text-sm md:text-white">{card.title}</span>
        <span className="truncate text-[11px] text-muted md:text-xs md:text-white/80">{card.meta}</span>
      </span>
    </>
  );
  const label = `${isNew ? "New: " : ""}${card.title}, ${card.meta}`;
  return card.external ? (
    <a href={card.href} target="_blank" rel="noopener noreferrer" aria-label={label} className={className} onClick={onOpen}>
      {inner}
    </a>
  ) : (
    <Link href={card.href} aria-label={label} className={className} onClick={onOpen}>
      {inner}
    </Link>
  );
}

// Rough height per unit of width, to put each card in the shortest column.
function estimatedHeight(card: MuralCard): number {
  if (card.project) return 1.25;
  if (card.image) return card.kind === "saved" ? 0.53 : 0.62;
  return 0.6;
}

function toColumns(cards: MuralCard[], count: number): MuralCard[][] {
  const columns: MuralCard[][] = Array.from({ length: count }, () => []);
  const heights = new Array<number>(count).fill(0);
  for (const card of cards) {
    const shortest = heights.indexOf(Math.min(...heights));
    columns[shortest].push(card);
    heights[shortest] += estimatedHeight(card) + 0.05;
  }
  return columns;
}

// One layout per breakpoint, laid out on the server, so nothing jumps once
// the page loads; the hidden ones are display: none (and their images lazy).
const LAYOUTS = [
  { count: 2, className: "flex md:hidden" },
  { count: 3, className: "hidden md:flex lg:hidden" },
  { count: 4, className: "hidden lg:flex 2xl:hidden" },
  { count: 5, className: "hidden 2xl:flex" },
];

export function Mural({ cards }: { cards: MuralCard[] }) {
  const [filter, setFilter] = useState<MuralKind | "all">("all");
  // Unknown until mounted: nothing glows in the server's HTML.
  const { seen, markSeen } = useSeen();
  const shown = filter === "all" ? cards : cards.filter((c) => c.kind === filter);

  return (
    <>
      <div className="sticky top-0 z-20 flex justify-center px-3 pb-3 pt-3 md:pt-4">
        {/* The same glass as the phone's bar, the filter travelling as a lens. */}
        <GlassCard tint={GLASS_TINT} blur={GLASS_BLUR} optics={GLASS_OPTICS} className="relative rounded-full p-1">
          <div role="radiogroup" aria-label="Filter the mural" data-glass-host className="relative isolate flex items-center gap-1">
            <GlassLens value={filter} />
            {FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                role="radio"
                aria-checked={filter === f.key}
                onClick={() => setFilter(f.key)}
                className="relative h-9 shrink-0 rounded-full px-4 text-[13px] font-semibold text-foreground"
              >
                {filter === f.key && <span data-glass-highlight aria-hidden="true" className={`absolute inset-0 ${GLASS_PILL}`} />}
                <span className="relative z-20">{f.label}</span>
              </button>
            ))}
            <span className="shrink-0 px-3 text-xs text-muted">{shown.length}</span>
          </div>
        </GlassCard>
      </div>
      {LAYOUTS.map(({ count, className }) => (
        <div key={count} className={`${className} items-start gap-3 px-3 md:gap-4 md:px-6`}>
          {toColumns(shown, count).map((column, i) => (
            <ul key={i} className="flex min-w-0 flex-1 flex-col gap-3 md:gap-4">
              {column.map((card) => (
                <li key={card.key}>
                  <Card
                    card={card}
                    isNew={Boolean(card.newKey && seen && !seen.has(card.newKey))}
                    onOpen={() => card.newKey && markSeen(card.newKey)}
                  />
                </li>
              ))}
            </ul>
          ))}
        </div>
      ))}
    </>
  );
}

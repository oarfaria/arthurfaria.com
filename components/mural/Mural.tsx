"use client";

import Link from "next/link";
import { useState } from "react";
import type { MuralCard, MuralKind } from "@/content/types";
import { ProjectCover } from "../post/ProjectSlides";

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

function Card({ card }: { card: MuralCard }) {
  const className =
    "mural-card group relative block overflow-hidden rounded-2xl bg-surface";
  const inner = (
    <>
      <CardBody card={card} />
      {/* Over the picture: a thin line so dark covers keep their edge, and
          for saved items a faint glow in the picture's own colour. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-2xl border border-separator"
        style={card.glow ? { boxShadow: `inset 0 0 12px -6px color-mix(in srgb, ${card.glow} 45%, transparent)` } : undefined}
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
  const label = `${card.title}, ${card.meta}`;
  return card.external ? (
    <a href={card.href} target="_blank" rel="noopener noreferrer" aria-label={label} className={className}>
      {inner}
    </a>
  ) : (
    <Link href={card.href} aria-label={label} className={className}>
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
  const shown = filter === "all" ? cards : cards.filter((c) => c.kind === filter);

  return (
    <>
      <div className="sticky top-0 z-20 flex justify-center px-3 pb-3 pt-3 md:pt-4">
        <div
          role="group"
          aria-label="Filter the mural"
          className="flex items-center gap-1 overflow-x-auto rounded-full border border-separator bg-background/80 p-1 shadow-lg backdrop-blur-md"
        >
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              aria-pressed={filter === f.key}
              onClick={() => setFilter(f.key)}
              className={`h-9 shrink-0 rounded-full px-4 text-[13px] font-semibold transition ${
                filter === f.key ? "bg-foreground text-background" : "text-foreground hover:bg-hover"
              }`}
            >
              {f.label}
            </button>
          ))}
          <span className="shrink-0 px-3 text-xs text-muted">{shown.length}</span>
        </div>
      </div>
      {LAYOUTS.map(({ count, className }) => (
        <div key={count} className={`${className} items-start gap-3 px-3 md:gap-4 md:px-6`}>
          {toColumns(shown, count).map((column, i) => (
            <ul key={i} className="flex min-w-0 flex-1 flex-col gap-3 md:gap-4">
              {column.map((card) => (
                <li key={card.key}>
                  <Card card={card} />
                </li>
              ))}
            </ul>
          ))}
        </div>
      ))}
    </>
  );
}

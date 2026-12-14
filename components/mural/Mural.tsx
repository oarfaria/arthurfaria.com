"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import type { MuralCard, MuralCategory, MuralKind } from "@/content/types";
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

const OVERLAY = "md:absolute md:inset-x-0 md:bottom-0 md:bg-linear-to-t md:from-black/80 md:to-transparent md:pt-10";
const HOVER_ONLY = "md:opacity-0 md:transition-opacity md:group-hover:opacity-100 md:group-focus-visible:opacity-100";

function Card({ card, isNew, onOpen }: { card: MuralCard; isNew: boolean; onOpen: () => void }) {
  const overlay = Boolean(card.image || card.project);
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
          Desktop: over a picture, always; over a project's cover only on
          hover or focus, as the cover names it; under a card that is only
          its title in quotes, so the quote isn't covered. */}
      <span
        className={`${card.project ? "hidden md:flex" : "flex"} flex-col gap-0.5 px-3 pb-2.5 pt-2 text-left ${overlay ? OVERLAY : ""} ${card.project ? HOVER_ONLY : ""}`}
      >
        <span className={`line-clamp-2 text-[13px] font-bold leading-tight text-foreground md:text-sm ${overlay ? "md:text-white" : ""}`}>{card.title}</span>
        <span className={`truncate text-[11px] text-muted md:text-xs ${overlay ? "md:text-white/80" : ""}`}>{card.meta}</span>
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

// The categories' filter: a button at the end of the bar that opens a glass
// panel (a sheet from the bottom on phones). Several can be picked; with any
// picked, the mural shows only the saved items in them.
function CategoryFilter({ categories, picked, onChange }: { categories: MuralCategory[]; picked: string[]; onChange: (picked: string[]) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  // Desktop: the panel hangs under the button, measured when it opens.
  const [spot, setSpot] = useState({ top: 0, right: 0 });

  // Measured again while open: picking widens the button, and windows resize.
  useLayoutEffect(() => {
    if (!open) return;
    const measure = () => {
      const r = buttonRef.current?.getBoundingClientRect();
      if (r) setSpot({ top: r.bottom + 8, right: window.innerWidth - r.right });
    };
    measure();
    const observer = new ResizeObserver(measure);
    if (buttonRef.current) observer.observe(buttonRef.current);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [open]);

  // Into the panel when it opens, so keyboards and screen readers follow.
  useEffect(() => {
    if (open) panelRef.current?.querySelector<HTMLElement>("[role=checkbox]")?.focus();
  }, [open]);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: PointerEvent) {
      const target = e.target as Node;
      if (!ref.current?.contains(target) && !panelRef.current?.contains(target)) setOpen(false);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const toggle = (name: string) => onChange(picked.includes(name) ? picked.filter((p) => p !== name) : [...picked, name]);
  const pickedCategories = categories.filter((c) => picked.includes(c.name));

  return (
    <div ref={ref} className="flex items-center">
      <span aria-hidden="true" className="mx-1 h-5 w-px shrink-0 bg-separator" />
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={picked.length ? `Categories, ${picked.length} picked` : "Categories"}
        onClick={() => setOpen(!open)}
        className={`relative flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold text-foreground transition-colors hover:bg-hover ${open ? "bg-hover" : ""}`}
      >
        {pickedCategories.length > 0 && (
          <span aria-hidden="true" className="flex">
            {pickedCategories.slice(0, 3).map((c, i) => (
              <span key={c.name} className={`h-2.5 w-2.5 rounded-full ring-[1.5px] ring-background ${i ? "-ml-1" : ""}`} style={{ background: c.color }} />
            ))}
          </span>
        )}
        {/* Phones: an icon, so the bar fits; the picked dots replace it. */}
        {pickedCategories.length === 0 && (
          <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4 md:hidden">
            <path d="M2 4h12M4.5 8h7M7 12h2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        )}
        <span className="hidden md:inline">Categories</span>
        {picked.length > 0 && (
          <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-foreground px-1 text-[10px] font-bold text-background">{picked.length}</span>
        )}
        <svg aria-hidden="true" viewBox="0 0 10 6" className={`h-1.5 w-2.5 text-muted transition-transform ${open ? "rotate-180" : ""}`}>
          <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {/* On the page's body: inside the bar's glass, a fixed panel would be
          placed against the bar (its backdrop-filter) instead of the screen. */}
      {open &&
        createPortal(
        <div ref={panelRef} className="relative z-50">
          {/* Phones: the mural dims behind the sheet. */}
          <div aria-hidden="true" onClick={() => setOpen(false)} className="fixed inset-0 bg-black/30 md:hidden" />
          <GlassCard
            tint={GLASS_TINT}
            blur={GLASS_BLUR}
            optics={GLASS_OPTICS}
            role="dialog"
            aria-label="Categories"
            style={{ "--top": `${spot.top}px`, "--right": `${spot.right}px` } as CSSProperties}
            className="fixed inset-x-2 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] rounded-3xl p-2 md:inset-x-auto md:bottom-auto md:right-(--right) md:top-(--top) md:w-64"
          >
            <p className="px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-wider text-muted">Categories</p>
            <ul>
              {categories.map((c) => {
                const on = picked.includes(c.name);
                return (
                  <li key={c.name}>
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={on}
                      onClick={() => toggle(c.name)}
                      className="flex h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-[15px] font-semibold text-foreground transition-colors hover:bg-hover"
                    >
                      <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: c.color }} />
                      <span className="flex-1 truncate">{c.name}</span>
                      <span className="text-xs font-medium text-muted">{c.count}</span>
                      <span
                        aria-hidden="true"
                        className={`flex h-[18px] w-[18px] items-center justify-center rounded-md border-[1.5px] ${on ? "border-foreground bg-foreground text-background" : "border-stroke"}`}
                      >
                        {on && (
                          <svg viewBox="0 0 12 10" className="h-2.5 w-2.5">
                            <path d="M1 5l3.5 3.5L11 1" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="mx-2 my-1 h-px bg-separator" />
            <button
              type="button"
              disabled={!picked.length}
              onClick={() => onChange([])}
              className="flex h-10 w-full items-center rounded-xl px-3 text-sm font-semibold text-muted transition-colors hover:bg-hover disabled:opacity-40"
            >
              Clear
            </button>
          </GlassCard>
        </div>,
        document.body,
      )}
    </div>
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

export function Mural({ cards, categories }: { cards: MuralCard[]; categories: MuralCategory[] }) {
  const [filter, setFilter] = useState<MuralKind | "all">("all");
  const [picked, setPicked] = useState<string[]>([]);
  // Unknown until mounted: nothing glows in the server's HTML.
  const { seen, markSeen } = useSeen();
  const ofKind = filter === "all" ? cards : cards.filter((c) => c.kind === filter);
  // Only saved items have a category: picking one narrows to those.
  const shown = picked.length ? ofKind.filter((c) => c.category && picked.includes(c.category)) : ofKind;

  return (
    <>
      <div className="sticky top-0 z-20 flex justify-center px-3 pb-3 pt-3 md:pt-4">
        {/* The same glass as the phone's bar, the filter travelling as a lens. */}
        <GlassCard tint={GLASS_TINT} blur={GLASS_BLUR} optics={GLASS_OPTICS} className="relative rounded-full p-1">
          <div className="flex items-center">
          <div role="radiogroup" aria-label="Filter the mural" data-glass-host className="relative isolate flex items-center gap-1">
            <GlassLens value={filter} />
            {FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                role="radio"
                aria-checked={filter === f.key}
                onClick={() => {
                  setFilter(f.key);
                  // Only saved items have a category.
                  if (f.key !== "saved") setPicked([]);
                }}
                className="relative h-9 shrink-0 rounded-full px-3 text-[13px] font-semibold text-foreground max-[359px]:px-2 md:px-4"
              >
                {filter === f.key && <span data-glass-highlight aria-hidden="true" className={`absolute inset-0 ${GLASS_PILL}`} />}
                <span className="relative z-20">{f.label}</span>
              </button>
            ))}
          </div>
            {categories.length > 0 && (
              <CategoryFilter
                categories={categories}
                picked={picked}
                onChange={(next) => {
                  setPicked(next);
                  if (next.length) setFilter("saved");
                }}
              />
            )}
            <span className="shrink-0 px-3 text-xs text-muted max-[359px]:hidden">{shown.length}</span>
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

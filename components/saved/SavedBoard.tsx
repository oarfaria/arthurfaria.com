"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { SavedBoard as Board, SavedCard } from "@/content/types";

// The saved board: view switcher, category pills and search (all reflected
// in the URL, so a reload or a shared link keeps them), over a masonry of
// mixed media.

const VIEWS = [
  { key: "board", label: "Board" },
  // Feed (#16) and List (#17) land in their own issues.
  { key: "feed", label: "Feed" },
  { key: "list", label: "List" },
] as const;

function matches(card: SavedCard, category: string | null, query: string): boolean {
  if (category && card.repost.category?.toLowerCase() !== category.toLowerCase()) return false;
  if (!query) return true;
  const haystack = [card.repost.title, card.repost.authorName, card.repost.handle ?? ""].join(" ").toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => haystack.includes(word));
}

function SearchIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className={className} aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function Card({ card }: { card: SavedCard }) {
  const { repost } = card;
  const meta = [repost.handle ?? repost.authorName, repost.sourceLabel, repost.category].filter(Boolean).join(" · ");
  return (
    <li className="mb-2 break-inside-avoid md:mb-3">
      <Link
        href={`/saved/${card.slug}`}
        aria-label={`${repost.title} — ${repost.kindLabel.toLowerCase()} by ${repost.authorName} on ${repost.sourceLabel}`}
        className="group block overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] transition hover:border-white/25"
      >
        <div className="relative">
          {repost.posterUrl ? (
            // Remote thumbnail only; natural height makes the mosaic.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={repost.posterUrl} alt="" loading="lazy" className="block h-auto w-full transition group-hover:opacity-90" />
          ) : (
            <p className="line-clamp-6 whitespace-pre-line bg-white/[0.06] px-3 pb-3 pt-9 text-[13px] leading-snug text-white/80">
              {repost.originalText ?? repost.insight}
            </p>
          )}
          <span className="absolute right-2 top-2 rounded-md bg-white px-1.5 py-0.5 text-[10px] font-bold text-black">
            {card.badge}
          </span>
        </div>
        <div className="flex flex-col gap-0.5 px-3 py-2.5">
          <span className="text-[13px] font-bold leading-snug text-white">{repost.title}</span>
          <span className="truncate text-[11px] text-white/50">{meta}</span>
        </div>
      </Link>
    </li>
  );
}

// The masonry itself; also the server-rendered fallback (all cards) while
// the client reads the filters.
export function SavedGrid({ cards }: { cards: SavedCard[] }) {
  return (
    <ul className="columns-2 gap-2 md:columns-3 md:gap-3 xl:columns-4">
      {cards.map((card) => (
        <Card key={card.id} card={card} />
      ))}
    </ul>
  );
}

export function SavedBoard({ board }: { board: Board }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const category = params.get("category");
  const q = params.get("q") ?? "";
  // The input is local so typing is instant; the URL follows it.
  const [query, setQuery] = useState(q);

  // Back/forward (or a pill link) changed the URL: show its query.
  const [lastQ, setLastQ] = useState(q);
  if (q !== lastQ) {
    setLastQ(q);
    setQuery(q);
  }

  useEffect(() => {
    if (query.trim() === q) return;
    const timer = setTimeout(() => {
      const next = new URLSearchParams(params);
      if (query.trim()) next.set("q", query.trim());
      else next.delete("q");
      const qs = next.toString();
      setLastQ(query.trim());
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    }, 250);
    return () => clearTimeout(timer);
  }, [query, q, params, pathname, router]);

  const hrefFor = (name: string | null) => {
    const next = new URLSearchParams(params);
    if (name) next.set("category", name);
    else next.delete("category");
    const qs = next.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  };

  const visible = board.cards.filter((card) => matches(card, category, q));
  const activeCategory = board.categories.find((c) => c.name.toLowerCase() === category?.toLowerCase())?.name ?? null;

  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <div className="flex flex-col gap-2.5 md:flex-row md:flex-wrap md:items-center md:gap-2 md:rounded-full md:bg-white/[0.06] md:p-2">
        <nav aria-label="View" className="grid grid-cols-3 rounded-full bg-white/[0.08] p-[3px] md:flex md:bg-black/40">
          {VIEWS.map(({ key, label }) =>
            key === "board" ? (
              <span key={key} aria-current="page" className="flex h-9 items-center justify-center rounded-full bg-white px-4 text-[13px] font-bold text-black">
                {label}
              </span>
            ) : (
              <span
                key={key}
                aria-disabled="true"
                title={`${label} · coming soon`}
                className="flex h-9 cursor-not-allowed items-center justify-center rounded-full px-4 text-[13px] font-semibold text-white/35"
              >
                {label}
              </span>
            ),
          )}
        </nav>

        <nav aria-label="Categories" className="-mx-4 flex gap-1.5 overflow-x-auto px-4 scrollbar-hide md:mx-0 md:px-0">
          {[{ name: null, color: "#ffffff" }, ...board.categories].map(({ name, color }) => {
            const active = name === activeCategory;
            return (
              <Link
                key={name ?? "all"}
                href={hrefFor(name)}
                replace
                scroll={false}
                aria-current={active ? "true" : undefined}
                className={`flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[13px] font-semibold transition md:h-9 ${
                  active ? "border-white bg-white text-black" : "border-white/15 text-white/80 hover:border-white/40"
                }`}
              >
                <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: active && !name ? "#000" : color }} />
                {name ?? "All"}
              </Link>
            );
          })}
        </nav>

        <label className="flex h-9 items-center gap-2 rounded-full bg-white/[0.08] px-3.5 text-white/60 focus-within:ring-1 focus-within:ring-white/40 md:ml-auto md:min-w-[220px] md:bg-black/40">
          <SearchIcon />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search saved"
            aria-label="Search saved by title or author"
            className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/40"
          />
        </label>
      </div>

      <p className="sr-only" role="status">
        {visible.length} of {board.cards.length} saved items
      </p>

      {visible.length > 0 ? (
        <SavedGrid cards={visible} />
      ) : (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <p className="text-lg font-bold text-white">
            {board.cards.length ? "Nothing matches" : "Nothing saved yet"}
          </p>
          {board.cards.length > 0 && (
            <Link href={pathname} replace scroll={false} onClick={() => setQuery("")} className="text-sm font-semibold text-sky-400 hover:text-sky-300">
              Clear filters
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

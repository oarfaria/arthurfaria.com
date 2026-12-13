"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { SavedBoard as Board, SavedCard } from "@/content/types";

// The saved board: view switcher, category pills and search (all reflected
// in the URL, so a reload or a shared link keeps them), over a masonry of
// mixed media.

type View = "board" | "list";
// `?sort=`: newest first by default.
type Sort = "date" | "date-asc" | "category";

function isSort(value: string | null): value is Sort {
  return value === "date" || value === "date-asc" || value === "category";
}

function sortCards(cards: SavedCard[], sort: Sort): SavedCard[] {
  // Cards arrive newest first.
  if (sort === "date") return cards;
  if (sort === "date-asc") return [...cards].reverse();
  return [...cards].sort(
    (a, b) => (a.repost.category ?? "\uffff").localeCompare(b.repost.category ?? "\uffff") || b.savedAt.localeCompare(a.savedAt),
  );
}

function formatDate(date: string): string {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  );
}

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
        className="group block overflow-hidden rounded-xl border border-separator bg-surface/50 transition hover:border-focus"
      >
        <div className="relative">
          {repost.posterUrl ? (
            // Remote thumbnail only; natural height makes the mosaic.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={repost.posterUrl} alt="" loading="lazy" className="block h-auto w-full transition group-hover:opacity-90" />
          ) : (
            <p className="line-clamp-6 whitespace-pre-line bg-surface px-3 pb-3 pt-9 text-[13px] leading-snug text-foreground">
              {repost.originalText ?? repost.insight}
            </p>
          )}
          <span className="absolute right-2 top-2 rounded-md bg-foreground px-1.5 py-0.5 text-[10px] font-bold text-background">
            {card.badge}
          </span>
        </div>
        <div className="flex flex-col gap-0.5 px-3 py-2.5">
          <span className="text-[13px] font-bold leading-snug text-foreground">{repost.title}</span>
          <span className="truncate text-[11px] text-muted">{meta}</span>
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

// List mode: a table to scan, sortable by date or category.
function SavedTable({
  cards,
  numbers,
  sort,
  sortHref,
}: {
  cards: SavedCard[];
  numbers: Map<string, number>;
  sort: Sort;
  sortHref: (sort: Sort) => string;
}) {
  const TH = "px-3.5 py-3 text-left text-[11px] font-bold uppercase tracking-widest text-muted";
  const TD = "px-3.5 py-2.5 text-[13px] text-foreground";
  const dateSort = sort === "date" ? "descending" : sort === "date-asc" ? "ascending" : undefined;
  return (
    <div className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
      <table className="w-full min-w-[720px] border-separate border-spacing-0 overflow-hidden rounded-xl border border-separator">
        <caption className="sr-only">Saved items</caption>
        <thead className="bg-surface/50">
          <tr>
            <th scope="col" className={`${TH} w-[6%]`}>No.</th>
            <th scope="col" className={`${TH} w-[44%]`}>Reference</th>
            <th scope="col" className={`${TH} w-[16%]`} aria-sort={sort === "category" ? "ascending" : undefined}>
              <Link href={sortHref("category")} replace scroll={false} className={`hover:text-foreground ${sort === "category" ? "text-foreground" : ""}`}>
                Category{sort === "category" ? " ↑" : ""}
              </Link>
            </th>
            <th scope="col" className={`${TH} w-[10%]`}>Type</th>
            <th scope="col" className={`${TH} w-[10%]`}>Source</th>
            <th scope="col" className={`${TH} w-[14%] text-right`} aria-sort={dateSort}>
              <Link
                href={sortHref(sort === "date" ? "date-asc" : "date")}
                replace
                scroll={false}
                className={`hover:text-foreground ${dateSort ? "text-foreground" : ""}`}
              >
                Saved on{sort === "date" ? " ↓" : sort === "date-asc" ? " ↑" : ""}
              </Link>
            </th>
          </tr>
        </thead>
        <tbody>
          {cards.map((card) => {
            const { repost } = card;
            return (
              <tr key={card.id} className="group [&>*]:border-t [&>*]:border-separator hover:bg-hover">
                <td className={`${TD} tabular-nums text-muted`}>{String(numbers.get(card.id)).padStart(2, "0")}</td>
                <th scope="row" className={`${TD} text-left font-normal`}>
                  <Link href={`/saved/${card.slug}`} className="flex items-center gap-3">
                    {repost.posterUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={repost.posterUrl} alt="" loading="lazy" className="h-10 w-10 shrink-0 rounded-lg object-cover" />
                    ) : (
                      <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface text-[10px] font-bold text-muted">
                        {card.badge}
                      </span>
                    )}
                    <span className="flex min-w-0 flex-col">
                      <b className="truncate font-bold text-foreground group-hover:underline">{repost.title}</b>
                      <span className="truncate text-xs text-muted">{repost.handle ?? repost.authorName}</span>
                    </span>
                  </Link>
                </th>
                <td className={TD}>{repost.category ?? "—"}</td>
                <td className={TD}>{card.mediaCount > 1 && repost.kind === "image" ? "Carousel" : repost.kindLabel}</td>
                <td className={TD}>{repost.sourceLabel}</td>
                <td className={`${TD} whitespace-nowrap text-right`}>{formatDate(card.savedAt)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function SavedBoard({ board }: { board: Board }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const category = params.get("category");
  const q = params.get("q") ?? "";
  const view: View = params.get("view") === "list" ? "list" : "board";
  const sortParam = params.get("sort");
  const sort: Sort = isSort(sortParam) ? sortParam : "date";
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

  // The current URL with some params changed (null removes one).
  const withParams = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    const qs = next.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  };
  const hrefFor = (name: string | null) => withParams({ category: name });

  const visible = board.cards.filter((card) => matches(card, category, q));
  // No. counts from the oldest item, so it stays the same when sorting.
  const numbers = new Map(board.cards.map((card, i) => [card.id, board.cards.length - i]));
  const views = [
    { key: "board", label: "Board", href: withParams({ view: null, sort: null }), current: view === "board" },
    // Feed is the one-at-a-time detail view.
    { key: "feed", label: "Feed", href: visible[0] ? `/saved/${visible[0].slug}` : null, current: false },
    { key: "list", label: "List", href: withParams({ view: "list" }), current: view === "list" },
  ];
  const activeCategory = board.categories.find((c) => c.name.toLowerCase() === category?.toLowerCase())?.name ?? null;

  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <div className="flex flex-col gap-2.5 md:flex-row md:flex-wrap md:items-center md:gap-2 md:rounded-full md:bg-surface md:p-2">
        <nav aria-label="View" className="grid grid-cols-3 rounded-full bg-surface p-[3px] md:flex md:bg-background">
          {views.map(({ key, label, href, current }) =>
            href ? (
              <Link
                key={key}
                href={href}
                replace={key !== "feed"}
                scroll={false}
                aria-current={current ? "page" : undefined}
                className={`flex h-9 items-center justify-center rounded-full px-4 text-[13px] transition ${
                  current ? "bg-foreground font-bold text-background" : "font-semibold text-muted hover:text-foreground"
                }`}
              >
                {label}
              </Link>
            ) : (
              <span key={key} aria-disabled="true" className="flex h-9 items-center justify-center rounded-full px-4 text-[13px] font-semibold text-muted">
                {label}
              </span>
            ),
          )}
        </nav>

        <nav aria-label="Categories" className="-mx-4 flex gap-1.5 overflow-x-auto px-4 scrollbar-hide md:mx-0 md:px-0">
          {[{ name: null, color: "var(--foreground)" }, ...board.categories].map(({ name, color }) => {
            const active = name === activeCategory;
            return (
              <Link
                key={name ?? "all"}
                href={hrefFor(name)}
                replace
                scroll={false}
                aria-current={active ? "true" : undefined}
                className={`flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[13px] font-semibold transition md:h-9 ${
                  active ? "border-foreground bg-foreground text-background" : "border-separator text-foreground hover:border-focus"
                }`}
              >
                <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: active && !name ? "var(--background)" : color }} />
                {name ?? "All"}
              </Link>
            );
          })}
        </nav>

        <label className="flex h-9 items-center gap-2 rounded-full bg-surface px-3.5 text-muted focus-within:ring-1 focus-within:ring-focus md:ml-auto md:min-w-[220px] md:bg-background">
          <SearchIcon />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search saved"
            aria-label="Search saved by title or author"
            className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted"
          />
        </label>
      </div>

      <p className="sr-only" role="status">
        {visible.length} of {board.cards.length} saved items
      </p>

      {visible.length > 0 ? (
        view === "list" ? (
          <SavedTable cards={sortCards(visible, sort)} numbers={numbers} sort={sort} sortHref={(s) => withParams({ sort: s === "date" ? null : s })} />
        ) : (
          <SavedGrid cards={visible} />
        )
      ) : (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <p className="text-lg font-bold text-foreground">
            {board.cards.length ? "Nothing matches" : "Nothing saved yet"}
          </p>
          {board.cards.length > 0 && (
            <Link
              href={withParams({ category: null, q: null })}
              replace
              scroll={false}
              onClick={() => setQuery("")}
              className="text-sm font-semibold text-accent hover:text-accent-hover"
            >
              Clear filters
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { GROUP_LABELS, searchItems, type SearchItem } from "@/lib/search";
import { useSearch } from "./SearchContext";

const KIND_ICON: Record<SearchItem["kind"], string> = { post: "▦", reel: "▶", saved: "🔖" };

// Search over posts, reels and saved items. A combobox: typing filters,
// ↑/↓ move, Enter opens, Esc closes; the mouse is optional.
export function SearchPanel() {
  const { open, closeSearch } = useSearch();
  if (!open) return null;
  return <Panel onClose={closeSearch} />;
}

function Panel({ onClose }: { onClose: (options?: { restoreFocus?: boolean }) => void }) {
  const { items } = useSearch();
  const router = useRouter();
  const pathname = usePathname();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const id = useId();

  const groups = useMemo(() => searchItems(items, query), [items, query]);
  const flat = useMemo(() => groups.flatMap((g) => g.items), [groups]);
  const current = Math.min(active, Math.max(0, flat.length - 1));
  const optionId = (i: number) => `${id}-opt-${i}`;

  useEffect(() => {
    inputRef.current?.focus();
    // Lock scrolling only if nothing else (a post modal) already has: then
    // only this panel unlocks it, whatever order overlays close in.
    if (document.body.style.overflow === "hidden") return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  // Esc closes search and nothing under it: handled on window, before the
  // document listeners of menus, the DM panel and the post modal.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopImmediatePropagation();
      onClose();
    }
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onClose]);

  useEffect(() => {
    document.getElementById(optionId(current))?.scrollIntoView({ block: "nearest" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current]);

  function go(item: SearchItem) {
    onClose({ restoreFocus: false });
    // Inside a post modal, closing goes back in history: replace so it
    // returns to the page under the modal, like prev/next do.
    if (pathname.startsWith("/p/")) router.replace(item.href);
    else router.push(item.href);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown" && flat.length) {
      e.preventDefault();
      setActive((a) => (Math.min(a, flat.length - 1) + 1) % flat.length);
    } else if (e.key === "ArrowUp" && flat.length) {
      e.preventDefault();
      setActive((a) => (Math.min(a, flat.length - 1) - 1 + flat.length) % flat.length);
    } else if (e.key === "Enter" && flat[current]) {
      e.preventDefault();
      go(flat[current]);
    } else if (e.key === "Tab") {
      // Results are reached with the arrows; Tab only moves between the
      // field and Cancel, staying inside the dialog.
      e.preventDefault();
      (document.activeElement === inputRef.current ? cancelRef.current : inputRef.current)?.focus();
    }
  }

  let index = -1;
  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center md:pt-[12vh]" onKeyDown={onKeyDown}>
      <div className="absolute inset-0 bg-black/60" onClick={() => onClose()} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search"
        className="relative flex h-full w-full flex-col bg-[#0C1014] text-white md:h-auto md:max-h-[70vh] md:max-w-xl md:rounded-2xl md:border md:border-white/10 md:shadow-[0_8px_40px_rgba(0,0,0,0.6)]"
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
          <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-white/50" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            ref={inputRef}
            role="combobox"
            aria-expanded={flat.length > 0}
            aria-controls={`${id}-list`}
            aria-activedescendant={flat.length ? optionId(current) : undefined}
            aria-autocomplete="list"
            aria-label="Search posts, reels and saved"
            placeholder="Search posts, reels and saved"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            className="h-10 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-white/40"
          />
          <button ref={cancelRef} type="button" onClick={() => onClose()} className="text-sm font-semibold text-white/60 hover:text-white">
            <span className="md:hidden">Cancel</span>
            <kbd className="hidden rounded border border-white/20 px-1.5 py-0.5 text-[11px] md:inline">Esc</kbd>
          </button>
        </div>

        <div ref={listRef} id={`${id}-list`} role="listbox" aria-label="Results" className="min-h-0 flex-1 overflow-y-auto py-2">
          {!query.trim() && <p className="px-4 py-6 text-center text-sm text-white/40">Type to search projects, experience and saved posts.</p>}
          {query.trim() && flat.length === 0 && (
            <p className="px-4 py-6 text-center text-sm text-white/40">No results for “{query.trim()}”.</p>
          )}
          {groups.map((group) => (
            <div key={group.kind} role="group" aria-labelledby={`${id}-${group.kind}`} className="py-1">
              <p id={`${id}-${group.kind}`} className="px-4 pb-1 pt-2 text-[11px] font-bold uppercase tracking-widest text-white/40">
                {GROUP_LABELS[group.kind]}
              </p>
              {group.items.map((item) => {
                index += 1;
                const i = index;
                const selected = i === current;
                return (
                  <div
                    key={item.href}
                    id={optionId(i)}
                    role="option"
                    aria-selected={selected}
                    onMouseMove={() => setActive(i)}
                    onClick={() => go(item)}
                    className={`mx-2 flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 ${selected ? "bg-white/10" : ""}`}
                  >
                    <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-white/10 text-sm">
                      {KIND_ICON[item.kind]}
                    </span>
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate text-sm font-semibold">{item.title}</span>
                      <span className="truncate text-xs text-white/50">{item.subtitle}</span>
                    </span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

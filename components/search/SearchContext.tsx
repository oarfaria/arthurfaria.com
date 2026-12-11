"use client";

import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useMessages } from "../messages/MessagesContext";
import type { SearchItem } from "@/lib/search";

interface SearchContextValue {
  open: boolean;
  items: SearchItem[];
  openSearch: () => void;
  closeSearch: (options?: { restoreFocus?: boolean }) => void;
  toggleSearch: () => void;
}

const SearchContext = createContext<SearchContextValue | null>(null);

// One search panel for the whole site, opened from the nav or Ctrl/Cmd+K.
export function SearchProvider({ items, children }: { items: SearchItem[]; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const openerRef = useRef<HTMLElement | null>(null);
  const { open: messagesOpen, closeMessages } = useMessages();

  // One overlay at a time: search replaces the DM panel.
  const openSearch = useCallback(() => {
    if (messagesOpen) closeMessages({ restoreFocus: false });
    if (document.activeElement instanceof HTMLElement) openerRef.current = document.activeElement;
    setOpen(true);
  }, [messagesOpen, closeMessages]);

  // Any navigation (a result, Back/Forward) closes it.
  const pathname = usePathname();
  const [shownPath, setShownPath] = useState(pathname);
  if (pathname !== shownPath) {
    setShownPath(pathname);
    if (open) setOpen(false);
  }
  const closeSearch = useCallback(({ restoreFocus = true }: { restoreFocus?: boolean } = {}) => {
    setOpen(false);
    const opener = openerRef.current;
    openerRef.current = null;
    if (restoreFocus) requestAnimationFrame(() => opener?.isConnected && opener.focus());
  }, []);
  const toggleSearch = useCallback(() => (open ? closeSearch() : openSearch()), [open, openSearch, closeSearch]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        toggleSearch();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [toggleSearch]);

  const value = useMemo(
    () => ({ open, items, openSearch, closeSearch, toggleSearch }),
    [open, items, openSearch, closeSearch, toggleSearch],
  );
  return <SearchContext.Provider value={value}>{children}</SearchContext.Provider>;
}

export function useSearch(): SearchContextValue {
  const ctx = useContext(SearchContext);
  if (!ctx) throw new Error("useSearch must be used inside <SearchProvider>");
  return ctx;
}

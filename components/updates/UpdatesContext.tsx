"use client";

import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { hasUnread, parseSeen, type UpdateItem } from "@/lib/updates";
import { useSearch } from "../search/SearchContext";

const SEEN_KEY = "updates_seen";
const SEEN_EVENT = "updates-seen-change";

// Storage can be blocked (site data off, some webviews): never let that
// break the page, which this provider wraps entirely.
function readSeen(): string | null {
  try {
    return localStorage.getItem(SEEN_KEY);
  } catch {
    return null;
  }
}

function writeSeen(ids: string[]) {
  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify(ids));
    window.dispatchEvent(new Event(SEEN_EVENT));
  } catch {
    // Not remembered: the dot comes back next visit.
  }
}

function subscribeSeen(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(SEEN_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(SEEN_EVENT, callback);
  };
}

interface UpdatesContextValue {
  open: boolean;
  items: UpdateItem[];
  unread: boolean;
  // What had been seen before this opening: the rest is marked new.
  previouslySeen: Set<string> | null;
  toggleUpdates: () => void;
  closeUpdates: (options?: { restoreFocus?: boolean }) => void;
}

const UpdatesContext = createContext<UpdatesContextValue | null>(null);

export function UpdatesProvider({ items, children }: { items: UpdateItem[]; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [previouslySeen, setPreviouslySeen] = useState<Set<string> | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  // On the server nothing is unread, so the dot never flashes in.
  const seenRaw = useSyncExternalStore(subscribeSeen, readSeen, () => JSON.stringify(items.map((i) => i.id)));
  const unread = useMemo(() => hasUnread(items, parseSeen(seenRaw)), [items, seenRaw]);

  const closeUpdates = useCallback(({ restoreFocus = true }: { restoreFocus?: boolean } = {}) => {
    setOpen(false);
    const opener = openerRef.current;
    openerRef.current = null;
    if (restoreFocus) requestAnimationFrame(() => opener?.isConnected && opener.focus());
  }, []);

  // Opening marks everything as seen; the dot goes away.
  const openUpdates = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) openerRef.current = document.activeElement;
    const seen = parseSeen(readSeen());
    setPreviouslySeen(seen);
    writeSeen([...new Set([...seen, ...items.map((i) => i.id)])].slice(-200));
    setOpen(true);
  }, [items]);

  const toggleUpdates = useCallback(() => (open ? closeUpdates() : openUpdates()), [open, openUpdates, closeUpdates]);

  // Navigation, or search opening on top, closes it.
  const pathname = usePathname();
  const { open: searchOpen } = useSearch();
  const [shown, setShown] = useState({ pathname, searchOpen });
  if (pathname !== shown.pathname || searchOpen !== shown.searchOpen) {
    setShown({ pathname, searchOpen });
    if (open && (pathname !== shown.pathname || searchOpen)) setOpen(false);
  }

  const value = useMemo(
    () => ({ open, items, unread, previouslySeen, toggleUpdates, closeUpdates }),
    [open, items, unread, previouslySeen, toggleUpdates, closeUpdates],
  );
  return <UpdatesContext.Provider value={value}>{children}</UpdatesContext.Provider>;
}

export function useUpdates(): UpdatesContextValue {
  const ctx = useContext(UpdatesContext);
  if (!ctx) throw new Error("useUpdates must be used inside <UpdatesProvider>");
  return ctx;
}

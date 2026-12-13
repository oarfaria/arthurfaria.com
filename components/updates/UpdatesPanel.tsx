"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import type { UpdateItem } from "@/lib/updates";
import { useUpdates } from "./UpdatesContext";

function formatDate(date: string): string {
  const d = new Date(date.length === 10 ? `${date}T12:00:00` : date);
  return d.toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" });
}

// What's new: a drawer next to the sidebar (full screen on mobile), like
// Instagram's notifications.
export function UpdatesPanel() {
  const { open, items, previouslySeen, closeUpdates } = useUpdates();
  const pathname = usePathname();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    panelRef.current?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      // Search on top handles its own Esc.
      if (document.querySelector('[role="dialog"][aria-label="Search"]')) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      closeUpdates();
    }
    function onPointer(e: PointerEvent) {
      const target = e.target as HTMLElement;
      if (panelRef.current?.contains(target) || target.closest("[data-updates-opener]")) return;
      closeUpdates({ restoreFocus: false });
    }
    window.addEventListener("keydown", onKey, true);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open, closeUpdates]);

  if (!open) return null;

  const isNew = (item: UpdateItem) => !previouslySeen?.has(item.id);

  return (
    <div
      ref={panelRef}
      tabIndex={-1}
      role="dialog"
      aria-label="Updates"
      className="fixed inset-0 z-[55] flex flex-col bg-background text-foreground outline-none md:inset-auto md:left-[76px] md:top-0 md:h-screen md:w-[400px] md:rounded-r-2xl md:border-r md:border-separator md:shadow-[8px_0_40px_var(--shadow)]"
    >
      <div className="flex items-center justify-between px-6 pb-4 pt-6">
        <h2 className="text-2xl font-bold">Updates</h2>
        <button type="button" onClick={() => closeUpdates()} aria-label="Close updates" className="flex h-9 w-9 items-center justify-center text-muted hover:text-foreground">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
      {items.length === 0 ? (
        <p className="px-6 text-sm text-muted">Nothing new yet.</p>
      ) : (
        <ul className="min-h-0 flex-1 overflow-y-auto px-3 pb-6">
          {items.map((item) => {
            const content = (
              <>
                <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-highlight text-lg">
                  {item.kind === "site" ? "✦" : "🔖"}
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-sm">
                    <b>{item.title}</b>
                    {isNew(item) && <span className="ml-2 rounded bg-accent px-1.5 py-px text-[10px] font-bold uppercase text-white">New</span>}
                  </span>
                  {item.body && <span className="text-[13px] leading-snug text-muted">{item.body}</span>}
                  <time dateTime={item.date} className="text-xs text-muted">
                    {item.kind === "site" ? "Site update" : "Saved"} · {formatDate(item.date)}
                  </time>
                </span>
              </>
            );
            return (
              <li key={item.id}>
                {item.href ? (
                  <Link
                    href={item.href}
                    // Inside a post modal, replace like prev/next and search do.
                    replace={pathname.startsWith("/p/")}
                    // Also closes when the link is the current page.
                    onClick={() => closeUpdates({ restoreFocus: false })}
                    className="flex gap-3 rounded-xl px-3 py-3 hover:bg-hover"
                  >
                    {content}
                  </Link>
                ) : (
                  <div className="flex gap-3 px-3 py-3">{content}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

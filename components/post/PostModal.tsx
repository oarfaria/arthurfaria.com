"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";

// The grid thumbnail that opened the modal. Module-level so it survives
// ‹ › navigation, which remounts the modal for each post (focus is then on
// <body>, so it is not overwritten); any focused element outside the dialog
// means a fresh open and replaces it.
let opener: HTMLElement | null = null;

const FOCUSABLE = 'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

function isTyping(target: EventTarget | null) {
  return target instanceof HTMLElement && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT");
}

function Arrow({ direction }: { direction: "prev" | "next" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
      <path d={direction === "prev" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
    </svg>
  );
}

// Post modal over the profile (intercepted `/p/[slug]`): Esc, the backdrop
// or ✕ close it (history back), ← → and the side arrows move between posts
// without stacking history, and focus stays inside until it closes.
export function PostModal({
  children,
  prevSlug,
  nextSlug,
}: {
  children: React.ReactNode;
  prevSlug: string | null;
  nextSlug: string | null;
}) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => {
    const target = opener;
    opener = null;
    router.back();
    // The profile stays mounted behind the modal, so the thumbnail is still there.
    setTimeout(() => target?.isConnected && target.focus(), 50);
  }, [router]);

  useEffect(() => {
    const dialog = dialogRef.current;
    const active = document.activeElement;
    if (active instanceof HTMLElement && active !== document.body && !dialog?.contains(active)) opener = active;
    dialog?.focus();
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const dialog = dialogRef.current;
      if (!dialog) return;
      if (e.key === "Escape") {
        e.preventDefault();
        // First Esc leaves the comment field (keeping the draft), the next closes.
        if (isTyping(e.target)) (e.target as HTMLElement).blur();
        else close();
      } else if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && !isTyping(e.target)) {
        const slug = e.key === "ArrowLeft" ? prevSlug : nextSlug;
        if (slug) router.replace(`/p/${slug}`, { scroll: false });
      } else if (e.key === "Tab") {
        const items = [...dialog.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.getClientRects().length > 0);
        if (items.length === 0) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [close, prevSlug, nextSlug, router]);

  const sideButton =
    "absolute top-1/2 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white text-black shadow-lg transition hover:bg-white/80 md:flex";

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Post"
      tabIndex={-1}
      className="fixed inset-0 z-50 overflow-y-auto bg-black/75 pt-14 outline-none md:flex md:items-center md:justify-center md:overflow-hidden md:pt-0"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <button
        type="button"
        onClick={close}
        aria-label="Close"
        className="fixed right-2 top-2 z-10 flex h-10 w-10 items-center justify-center rounded-full text-white transition hover:bg-white/10 md:right-5 md:top-5"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" className="h-6 w-6" aria-hidden="true">
          <path d="M5 5l14 14M19 5 5 19" />
        </svg>
      </button>

      {prevSlug && (
        <Link href={`/p/${prevSlug}`} replace scroll={false} aria-label="Previous post" className={`${sideButton} left-5`}>
          <Arrow direction="prev" />
        </Link>
      )}
      {nextSlug && (
        <Link href={`/p/${nextSlug}`} replace scroll={false} aria-label="Next post" className={`${sideButton} right-5`}>
          <Arrow direction="next" />
        </Link>
      )}

      {children}
    </div>
  );
}

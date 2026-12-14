"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { CommentButton } from "./CommentSection";
import { SITE_URL } from "@/lib/site";
import { LikeButton } from "./LikeButton";

// Saved reels persist per browser (no account), like liked ones.
export function useSaved(reelId: string) {
  const key = `saved_${reelId}`;
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    setSaved(localStorage.getItem(key) === "1");
  }, [key]);
  const toggle = useCallback(() => {
    setSaved((prev) => {
      const next = !prev;
      if (next) localStorage.setItem(key, "1");
      else localStorage.removeItem(key);
      return next;
    });
  }, [key]);
  return { saved, toggle };
}

// A transient message ("Link copied"). Each show gets a fresh id, so
// repeating the same text restarts the timer.
export function useToast(duration = 2000) {
  const [toast, setToast] = useState<{ text: string; id: number } | null>(null);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), duration);
    return () => clearTimeout(t);
  }, [toast, duration]);
  const show = useCallback((text: string) => setToast((prev) => ({ text, id: (prev?.id ?? 0) + 1 })), []);
  return [toast?.text ?? null, show] as const;
}

// Mounted only while there is a message, so a feed of reels doesn't keep
// one empty live region per reel.
export function Toast({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-[#262626] px-4 py-3 text-sm text-white shadow-2xl md:bottom-8"
    >
      {message}
    </div>
  );
}

// A shadow on each icon (not on the whole column: Safari draws boxes around
// images under a parent's drop-shadow) keeps them readable over light content.
const ICON = "h-7 w-7 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] md:drop-shadow-none";
const BUTTON = "flex min-h-11 min-w-11 flex-col items-center justify-center gap-1 text-foreground transition hover:scale-105";

function RepostIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" className={ICON} aria-hidden="true">
      <path d="M17 2l3 3-3 3M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3M20 13v2a4 4 0 0 1-4 4H4" />
    </svg>
  );
}

function SendIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinejoin="round" className={ICON} aria-hidden="true">
      <path d="M22 3 9.2 10.1M22 3l-7 18-3.8-8.9L2 8.6 22 3Z" />
    </svg>
  );
}

function SaveIcon({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.9} strokeLinejoin="round" className={ICON} aria-hidden="true">
      <path d="M19 21 12 15.5 5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17Z" />
    </svg>
  );
}

function MoreIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={ICON} aria-hidden="true">
      <circle cx="5" cy="12" r="1.8" />
      <circle cx="12" cy="12" r="1.8" />
      <circle cx="19" cy="12" r="1.8" />
    </svg>
  );
}

function reelUrl(slug: string) {
  return `${window.location.origin}/r/${slug}`;
}

export async function copy(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

function MoreMenu({ slug, onToast }: { slug: string; onToast: (m: string) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const item = "block w-full px-4 py-3 text-left text-sm text-foreground hover:bg-highlight";
  return (
    <div ref={ref} className="relative">
      <button ref={buttonRef} type="button" aria-label="More options" aria-expanded={open} onClick={() => setOpen((o) => !o)} className={BUTTON}>
        <MoreIcon />
      </button>
      {open && (
        // Opens up and to the left: the column is the row's right edge.
        <div className="absolute bottom-full right-0 z-30 mb-2 w-48 overflow-hidden rounded-xl bg-elevated py-1 shadow-[0_4px_12px_var(--shadow)]">
          <button
            type="button"
            className={item}
            onClick={async () => {
              setOpen(false);
              onToast((await copy(reelUrl(slug))) ? "Link copied" : "Couldn't copy the link");
            }}
          >
            Copy link
          </button>
          <Link href="/profile" className={item} onClick={() => setOpen(false)}>
            Go to profile
          </Link>
        </div>
      )}
    </div>
  );
}

interface ReelActionsProps {
  slug: string;
  label: string;
  liked: boolean;
  likeCount: number | null;
  onToggleLike: () => void;
  reelId: string;
  commentCount: number | null;
  onComment: () => void;
  saved: boolean;
  onToggleSave: () => void;
  hasAudio: boolean;
  onToast: (message: string) => void;
}

// The reel's action column: like, comment, repost, send, save, more and the
// audio cover — the same on mobile (over the video) and desktop (beside it).
export function ReelActions({
  slug,
  label,
  liked,
  likeCount,
  onToggleLike,
  reelId,
  commentCount,
  onComment,
  saved,
  onToggleSave,
  hasAudio,
  onToast,
}: ReelActionsProps) {
  async function send() {
    const url = reelUrl(slug);
    // Native share sheet on touch devices; copying is the desktop path.
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title: `${label} · Arthur Faria`, url });
        return;
      } catch (error) {
        if ((error as DOMException).name === "AbortError") return;
      }
    }
    onToast((await copy(url)) ? "Link copied" : "Couldn't copy the link");
  }

  function repostHref() {
    const url = `${SITE_URL}/r/${slug}`;
    return `https://x.com/intent/post?url=${encodeURIComponent(url)}&text=${encodeURIComponent(`${label} · Arthur Faria`)}`;
  }

  return (
    <>
      <LikeButton liked={liked} count={likeCount} onToggle={onToggleLike} />
      <CommentButton reelId={reelId} count={commentCount} onClick={onComment} />
      <a href={repostHref()} target="_blank" rel="noopener noreferrer" aria-label="Repost on X" className={BUTTON}>
        <RepostIcon />
      </a>
      <button type="button" onClick={send} aria-label="Send" className={BUTTON}>
        <SendIcon />
      </button>
      <button
        type="button"
        onClick={() => {
          onToggleSave();
          onToast(saved ? "Removed from saved" : "Saved");
        }}
        aria-label={saved ? "Remove from saved" : "Save"}
        aria-pressed={saved}
        className={BUTTON}
      >
        <SaveIcon filled={saved} />
      </button>
      <MoreMenu slug={slug} onToast={onToast} />
      {hasAudio && (
        <span className="mt-1 block h-7 w-7 overflow-hidden rounded-md border-2 border-foreground" title="Original audio">
          <Image src="/Profile.jpg" alt="Original audio" width={28} height={28} className="h-full w-full object-cover" />
        </span>
      )}
    </>
  );
}

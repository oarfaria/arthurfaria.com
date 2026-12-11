"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { NowStory } from "@/content/now";

const IG_GRADIENT = "linear-gradient(45deg, #f9ce34, #ee2a7b, #6228d7)";
const STORY_MS = 6000;
const SEEN_RING = "#3A3F45";
const HOLD_MS = 200;
const SEEN_KEY = "now_seen";
const SEEN_EVENT = "now-seen-change";
const LINK_CLASS =
  "absolute bottom-6 left-1/2 z-20 -translate-x-1/2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-black shadow-lg";

function readSeen(): string {
  try {
    return localStorage.getItem(SEEN_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

// Anything but an array of strings (an edit, an old format) counts as empty.
function parseSeen(raw: string): Set<string> {
  try {
    const value = JSON.parse(raw);
    return new Set(Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : []);
  } catch {
    return new Set();
  }
}

function markSeen(id: string) {
  try {
    const seen = parseSeen(readSeen());
    if (seen.has(id)) return;
    seen.add(id);
    localStorage.setItem(SEEN_KEY, JSON.stringify([...seen].slice(-100)));
    window.dispatchEvent(new Event(SEEN_EVENT));
  } catch {
    // Storage blocked: the ring just stays.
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

function useSeen(): Set<string> | null {
  // null on the server: the ring shows as new until we know (most visits are
  // first visits), so it never pops in late.
  const raw = useSyncExternalStore(subscribeSeen, readSeen, () => null);
  return raw === null ? null : parseSeen(raw);
}

// The profile avatar. With stories, it opens them: a gradient ring while any
// is unseen, a grey one once all are seen (like Instagram); without stories,
// it's just the photo.
export function NowAvatar({ stories, children }: { stories: NowStory[]; children: React.ReactNode }) {
  const seen = useSeen();
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const unseen = seen !== null && stories.some((s) => !seen.has(s.id));
  const close = useCallback(() => {
    setOpen(false);
    requestAnimationFrame(() => buttonRef.current?.focus());
  }, []);

  const frame = (
    <span className="block shrink-0 rounded-full p-[3px]" style={{ background: stories.length === 0 ? "transparent" : seen === null || unseen ? IG_GRADIENT : SEEN_RING }}>
      <span className="block rounded-full bg-[#0C1014] p-[3px]">{children}</span>
    </span>
  );
  if (stories.length === 0) return frame;

  // Start at the first unseen story, like Instagram.
  const start = Math.max(0, stories.findIndex((s) => !seen?.has(s.id)));

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label={unseen ? "Open what I'm doing now (new)" : "Open what I'm doing now"}
        aria-haspopup="dialog"
        className="shrink-0 rounded-full"
      >
        {frame}
      </button>
      {open && (
        <StoriesViewer
          stories={stories}
          start={start}
          onClose={close}
        />
      )}
    </>
  );
}

function formatDate(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("en", { month: "short", day: "numeric" });
}

// Full screen, one story at a time: tap right/left to move, hold to pause,
// Esc or × to close; arrow keys and Space work too.
export function StoriesViewer({ stories, start, onClose }: { stories: NowStory[]; start: number; onClose: () => void }) {
  const [index, setIndex] = useState(start);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const holdRef = useRef<{ timer: number; held: boolean } | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const story = stories[index];
  const storyMs = Math.max(1, story.seconds ?? STORY_MS / 1000) * 1000;
  const isVideo = !!story.youtube;
  // Bumped to restart the current story (its video too, by remounting it).
  const [restart, setRestart] = useState(0);
  const playerRef = useRef<HTMLIFrameElement>(null);

  const next = useCallback(() => {
    if (index >= stories.length - 1) onClose();
    else {
      setIndex(index + 1);
      setProgress(0);
      setPaused(false);
    }
  }, [index, stories.length, onClose]);
  const prev = useCallback(() => {
    if (index === 0) setRestart((r) => r + 1);
    setIndex(Math.max(0, index - 1));
    setProgress(0);
    setPaused(false);
  }, [index]);

  useEffect(() => {
    markSeen(story.id);
  }, [story.id]);

  // Progress advances on a timer while not paused, so a pause freezes the
  // bar exactly where it is; a full bar moves on.
  const nextRef = useRef(next);
  useEffect(() => {
    nextRef.current = next;
  }, [next]);
  const progressRef = useRef(0);
  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);
  useEffect(() => {
    // A video drives its own progress (see the player effect below).
    if (paused || isVideo) return;
    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      const value = Math.min(1, progressRef.current + (now - last) / storyMs);
      last = now;
      progressRef.current = value;
      if (value >= 1) {
        window.clearInterval(id);
        nextRef.current();
      } else setProgress(value);
    }, 50);
    return () => window.clearInterval(id);
  }, [paused, index, storyMs, isVideo, restart]);

  // YouTube's iframe API over postMessage: the bar follows the video's real
  // time, the story ends when the video does, and our pause pauses it.
  useEffect(() => {
    const frame = playerRef.current;
    if (!isVideo || !frame) return;
    const origin = "https://www.youtube-nocookie.com";
    const listen = () => frame.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: story.id, channel: "widget" }), origin);
    frame.addEventListener("load", listen);
    function onMessage(e: MessageEvent) {
      if (e.origin !== origin || e.source !== frame?.contentWindow || typeof e.data !== "string") return;
      let data: { event?: string; info?: { currentTime?: number; duration?: number; playerState?: number } | number };
      try {
        data = JSON.parse(e.data);
      } catch {
        return;
      }
      const info = typeof data.info === "object" ? data.info : undefined;
      const state = data.event === "onStateChange" ? data.info : info?.playerState;
      if (state === 0) nextRef.current();
      if (info?.currentTime != null && info.duration) setProgress(Math.min(1, info.currentTime / info.duration));
    }
    window.addEventListener("message", onMessage);
    return () => {
      frame.removeEventListener("load", listen);
      window.removeEventListener("message", onMessage);
    };
  }, [isVideo, story.id, restart]);

  useEffect(() => {
    if (!isVideo) return;
    playerRef.current?.contentWindow?.postMessage(
      JSON.stringify({ event: "command", func: paused ? "pauseVideo" : "playVideo", args: [] }),
      "https://www.youtube-nocookie.com",
    );
  }, [paused, isVideo]);

  // Set up once: focus, scroll lock and keys. Handlers are read through refs
  // so moving between stories doesn't pull focus back to the dialog.
  const keysRef = useRef({ onClose, next, prev });
  useEffect(() => {
    keysRef.current = { onClose, next, prev };
  }, [onClose, next, prev]);
  useEffect(() => {
    dialogRef.current?.focus();
    const locked = document.body.style.overflow === "hidden";
    if (!locked) document.body.style.overflow = "hidden";
    function onKey(e: KeyboardEvent) {
      const { onClose, next, prev } = keysRef.current;
      // Space on a focused button or link activates it, as usual.
      const onControl = e.target instanceof HTMLElement && !!e.target.closest("button, a");
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === " " && !onControl) setPaused((p) => !p);
      else return;
      e.preventDefault();
      e.stopImmediatePropagation();
    }
    // Clicking the player moves focus into YouTube's frame, where our keys
    // don't reach: take it back once the click has gone through.
    function onBlur() {
      window.setTimeout(() => {
        if (document.activeElement instanceof HTMLIFrameElement) dialogRef.current?.focus();
      }, 0);
    }
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("blur", onBlur);
      if (!locked) document.body.style.overflow = "";
    };
  }, []);

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.button !== 0 || !e.isPrimary) return;
    // Releases outside the frame still reach us.
    e.currentTarget.setPointerCapture(e.pointerId);
    if (holdRef.current) window.clearTimeout(holdRef.current.timer);
    const hold = { timer: 0, held: false };
    hold.timer = window.setTimeout(() => {
      hold.held = true;
      setPaused(true);
    }, HOLD_MS);
    holdRef.current = hold;
  }

  function onPointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (e.button !== 0 || !e.isPrimary) return;
    const hold = holdRef.current;
    holdRef.current = null;
    if (!hold) return;
    window.clearTimeout(hold.timer);
    if (hold.held) {
      setPaused(false);
      return;
    }
    // A tap: left third goes back, the rest forward. On a video only the
    // edge strips listen, so the middle stays the player's.
    const side = e.currentTarget.dataset.side;
    if (side) return side === "prev" ? prev() : next();
    const rect = e.currentTarget.getBoundingClientRect();
    if (e.clientX - rect.left < rect.width / 3) prev();
    else next();
  }

  const tapHandlers = {
    onPointerDown,
    onPointerUp,
    onPointerCancel: () => {
      if (holdRef.current) window.clearTimeout(holdRef.current.timer);
      holdRef.current = null;
      setPaused(false);
    },
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  };

  return (
    <div
      ref={dialogRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="What I'm doing now"
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/95 outline-none"
    >
      <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#111] md:h-[min(92vh,820px)] md:w-auto md:aspect-[9/16] md:rounded-xl">
        <div className="absolute inset-x-0 top-0 z-20 flex flex-col gap-3 bg-gradient-to-b from-black/60 to-transparent px-3 pb-6 pt-3">
          <div className="flex gap-1" aria-hidden="true">
            {stories.map((s, i) => (
              <span key={s.id} className="h-0.5 flex-1 overflow-hidden rounded-full bg-white/30">
                <span
                  className="block h-full bg-white"
                  style={{ width: `${i < index ? 100 : i === index ? progress * 100 : 0}%` }}
                />
              </span>
            ))}
          </div>
          <div className="flex items-center gap-2 text-sm text-white">
            <b>Now</b>
            <span className="text-white/60">{formatDate(story.date)}</span>
            <span className="sr-only">
              Story {index + 1} of {stories.length}
            </span>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Play" : "Pause"}
              className="ml-auto flex h-9 w-9 items-center justify-center text-white/80 hover:text-white"
            >
              {paused ? "▶" : "❚❚"}
            </button>
            <button type="button" onClick={onClose} aria-label="Close" className="flex h-9 w-9 items-center justify-center text-white/80 hover:text-white">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {story.youtube ? (
          <div className="relative flex flex-1 flex-col bg-black">
            <p aria-live="polite" className="relative z-10 mt-24 px-6 text-center text-lg font-bold leading-snug text-white">
              {story.text}
            </p>
            <iframe
              ref={playerRef}
              key={`${story.id}-${restart}`}
              src={`https://www.youtube-nocookie.com/embed/${story.youtube}?autoplay=1&playsinline=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}`}
              title={story.text}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
              className="w-full flex-1 border-0"
            />
            <div data-side="prev" {...tapHandlers} className="absolute inset-y-24 left-0 z-10 w-[18%] touch-none" />
            <div data-side="next" {...tapHandlers} className="absolute inset-y-24 right-0 z-10 w-[18%] touch-none" />
          </div>
        ) : (
        <div
          {...tapHandlers}
          className="relative flex flex-1 touch-none select-none items-center justify-center"
          style={{ background: story.image ? undefined : IG_GRADIENT }}
        >
          {story.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={story.image} alt="" className="absolute inset-0 h-full w-full object-cover" draggable={false} />
          )}
          <p
            aria-live="polite"
            className={`relative z-10 px-8 text-center font-bold leading-snug text-white ${
              story.image ? "mt-auto mb-24 rounded-xl bg-black/55 px-4 py-3 text-lg" : "text-2xl"
            }`}
          >
            {story.text}
          </p>
        </div>
        )}

        {story.link &&
          (/^https?:\/\//.test(story.link.href) ? (
            <a
              href={story.link.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setPaused(true)}
              className={LINK_CLASS}
            >
              {story.link.label} ↗
            </a>
          ) : (
            <Link href={story.link.href} onClick={onClose} className={LINK_CLASS}>
              {story.link.label} →
            </Link>
          ))}
      </div>
    </div>
  );
}

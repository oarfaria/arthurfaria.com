"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Highlight, StoryGroup, StoryItem } from "@/content/types";
import { optimizeVideo } from "@/content/media";
import { profile } from "@/content/profile";
import { ProjectCover, ProjectSlideBody } from "../post/ProjectSlides";
import { useMessagesOptional } from "../messages/MessagesContext";
import { useLike } from "../useLike";
import { wasOpenedInApp } from "./storiesNav";

// How long each kind of story stays up, in ms. Animated slides get the time
// their entrance takes plus a moment to read; videos run their own length.
const DURATION: Record<string, number> = {
  scene: 7000,
  cover: 5000,
  screen: 6500,
  video: 7000,
  terminal: 6500,
  flow: 6500,
  list: 6000,
  image: 5000,
  phone: 5000,
  link: 4500,
};
const HOLD_MS = 200;
const SWIPE_PX = 50;

function durationOf(item: StoryItem): number {
  if (item.kind === "video") return 0;
  const { slide } = item;
  if (slide.kind === "screen" && slide.poster) return 8000;
  return DURATION[slide.kind] ?? 6000;
}

// Every group of every highlight in play order, so the end of one highlight
// runs into the next, as on Instagram.
type Entry = { highlight: Highlight; group: StoryGroup };

function GroupAvatar({ group, size }: { group: StoryGroup; size: number }) {
  return (
    <span
      className="flex shrink-0 items-center justify-center overflow-hidden rounded-full font-bold"
      style={{ width: size, height: size, background: group.theme.background, color: group.theme.foreground, fontSize: size * 0.42 }}
    >
      {group.avatar ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={group.avatar.src} alt="" className="h-[72%] w-[72%] object-contain" />
      ) : (
        group.name[0]
      )}
    </span>
  );
}

// What a group looks like before it opens: a video's still, or its colours.
function GroupPreview({ group }: { group: StoryGroup }) {
  const first = group.items[0];
  if (first.kind === "video") {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={first.poster} alt="" className="absolute inset-0 h-full w-full object-cover opacity-60" />;
  }
  return <span className="absolute inset-0" style={{ background: group.theme.background }} />;
}

function Icon({ d, className = "h-6 w-6", fill = "none" }: { d: string; className?: string; fill?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

const CLOSE = "M18 6 6 18M6 6l12 12";
const CHEVRON_LEFT = "M15 5l-7 7 7 7";
const CHEVRON_RIGHT = "M9 5l7 7-7 7";
const HEART =
  "M12 20.5s-7.5-4.6-9.3-9.4C1.4 7.6 3.6 4 7.1 4c2 0 3.6 1.1 4.9 2.9C13.3 5.1 14.9 4 16.9 4c3.5 0 5.7 3.6 4.4 7.1-1.8 4.8-9.3 9.4-9.3 9.4Z";
const OUT = "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5";

function LikeButton({ reelId }: { reelId: string }) {
  const { liked, toggle } = useLike(reelId);
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={liked ? "Unlike" : "Like"}
      aria-pressed={liked}
      className={`flex h-10 w-10 shrink-0 items-center justify-center transition active:scale-90 ${liked ? "text-badge" : "text-white"}`}
    >
      <Icon d={HEART} fill={liked ? "currentColor" : "none"} className="h-7 w-7" />
    </button>
  );
}

// A highlight's stories, full screen on a phone and as a tall card between
// its neighbours on a computer. Tap right/left (or ←/→) to move, hold (or
// Space) to pause, swipe sideways to change project, swipe down or Esc to
// close. Each group's link stays at /stories/<highlight>/<group>.
export function HighlightViewer({ highlights, start }: { highlights: Highlight[]; start: { highlight: string; group: string } }) {
  const router = useRouter();
  const entries: Entry[] = highlights.flatMap((highlight) => highlight.groups.map((group) => ({ highlight, group })));
  const startIndex = Math.max(
    0,
    entries.findIndex((e) => e.highlight.slug === start.highlight && (!start.group || e.group.slug === start.group)),
  );
  const [position, setPosition] = useState({ entry: startIndex, item: 0, direction: 0 });
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const [muted, setMuted] = useState(false);
  const [hidden, setHidden] = useState(false);
  const messagesOpen = useMessagesOptional()?.open ?? false;
  const openMessages = useMessagesOptional()?.openMessages;
  const videoRef = useRef<HTMLVideoElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const progressRef = useRef(0);
  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);
  const { entry: entryIndex, item: itemIndex } = position;
  const { highlight, group } = entries[entryIndex];
  const item = group.items[itemIndex];
  const stopped = paused || held || hidden || messagesOpen;

  const close = useCallback(() => {
    if (wasOpenedInApp()) router.back();
    else router.push("/");
  }, [router]);

  const goToEntry = useCallback(
    (entry: number, direction: number) => {
      if (entry < 0) return;
      if (entry >= entries.length) close();
      else {
        setPosition({ entry, item: 0, direction });
        setProgress(0);
      }
    },
    [entries.length, close],
  );

  const next = useCallback(() => {
    if (itemIndex < group.items.length - 1) {
      setPosition({ entry: entryIndex, item: itemIndex + 1, direction: 0 });
      setProgress(0);
    } else goToEntry(entryIndex + 1, 1);
  }, [entryIndex, itemIndex, group.items.length, goToEntry]);

  const prev = useCallback(() => {
    if (itemIndex > 0) {
      setPosition({ entry: entryIndex, item: itemIndex - 1, direction: 0 });
      setProgress(0);
    } else if (entryIndex > 0) {
      // Back into the previous group's last story, as Instagram does.
      const previous = entries[entryIndex - 1].group;
      setPosition({ entry: entryIndex - 1, item: previous.items.length - 1, direction: -1 });
      setProgress(0);
    } else {
      // The very first story: start it over.
      if (videoRef.current) videoRef.current.currentTime = 0;
      progressRef.current = 0;
      setProgress(0);
    }
  }, [entryIndex, itemIndex, entries]);

  // The address follows the group on screen, so it can be shared.
  useEffect(() => {
    const path = `/stories/${highlight.slug}/${group.slug}`;
    if (window.location.pathname !== path) window.history.replaceState(window.history.state, "", path);
    document.title = `${group.name} · Stories · ${profile.name}`;
  }, [highlight.slug, group.slug, group.name]);

  // A timed story fills its bar over its duration; a paused one holds still.
  const nextRef = useRef(next);
  useEffect(() => {
    nextRef.current = next;
  }, [next]);
  useEffect(() => {
    const duration = durationOf(item);
    if (stopped || duration === 0) return;
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      // Capped, so time spent in a background tab (no frames) isn't counted,
      // while a slow frame (a heavy 3D scene) still counts in full.
      const value = Math.min(1, progressRef.current + Math.min(now - last, 500) / duration);
      last = now;
      progressRef.current = value;
      if (value >= 1) nextRef.current();
      else {
        setProgress(value);
        frame = requestAnimationFrame(tick);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [stopped, item, position]);

  // A video story plays while not paused; its bar is its playback.
  const stoppedRef = useRef(stopped);
  useEffect(() => {
    stoppedRef.current = stopped;
    const video = videoRef.current;
    if (!video) return;
    if (stopped) video.pause();
    else
      video.play().catch((error: unknown) => {
        // Sound needs a gesture first: play muted, the speaker icon unmutes.
        // Any other rejection (a pause() before play() resolved) is ignored.
        if (!(error instanceof DOMException && error.name === "NotAllowedError") || stoppedRef.current) return;
        setMuted(true);
        video.muted = true;
        video.play().catch(() => {});
      });
  }, [stopped, position]);

  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // Keys, focus and the page's scroll, set up once; handlers through a ref.
  const keysRef = useRef({ close, next, prev, goToEntry, entryIndex });
  useEffect(() => {
    keysRef.current = { close, next, prev, goToEntry, entryIndex };
  }, [close, next, prev, goToEntry, entryIndex]);
  useEffect(() => {
    rootRef.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(e: KeyboardEvent) {
      // Typing in the DM panel isn't for us.
      if (e.target instanceof HTMLElement && e.target.closest("input, textarea, [role=dialog]:not([data-stories])")) return;
      const { close, next, prev } = keysRef.current;
      const onControl = e.target instanceof HTMLElement && !!e.target.closest("button, a");
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === " " && !onControl) setPaused((p) => !p);
      else return;
      e.preventDefault();
    }
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, []);

  // Tap, hold and swipe on the story itself.
  const gesture = useRef<{ x: number; y: number; timer: number; held: boolean } | null>(null);
  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.button !== 0 || !e.isPrimary) return;
    if (e.target instanceof HTMLElement && e.target.closest("a, button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const g = { x: e.clientX, y: e.clientY, timer: 0, held: false };
    g.timer = window.setTimeout(() => {
      g.held = true;
      setHeld(true);
    }, HOLD_MS);
    gesture.current = g;
  }
  function onPointerUp(e: React.PointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    gesture.current = null;
    if (!g) return;
    window.clearTimeout(g.timer);
    setHeld(false);
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) goToEntry(entryIndex + 1, 1);
      else goToEntry(entryIndex - 1, -1);
      return;
    }
    if (dy > SWIPE_PX * 2) return close();
    // Any other vertical swipe does nothing, as on Instagram.
    if (g.held || Math.abs(dy) > SWIPE_PX) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (e.clientX - rect.left < rect.width / 3) prev();
    else next();
  }
  function onPointerCancel() {
    if (gesture.current) window.clearTimeout(gesture.current.timer);
    gesture.current = null;
    setHeld(false);
  }

  const neighbours = (offsets: number[]) =>
    offsets
      .map((offset) => ({ offset, entry: entries[entryIndex + offset] }))
      .filter((n) => n.entry)
      .map(({ offset, entry }) => (
        <button
          key={entry.group.slug}
          type="button"
          onClick={() => goToEntry(entryIndex + offset, Math.sign(offset))}
          aria-label={`Open ${entry.group.name}`}
          className="relative hidden aspect-[9/16] h-[42%] shrink-0 overflow-hidden rounded-lg opacity-55 transition hover:opacity-90 lg:block"
        >
          <GroupPreview group={entry.group} />
          <span
            className="absolute inset-0 flex flex-col items-center justify-center gap-2"
            style={{ color: entry.group.items[0].kind === "video" ? "#fff" : entry.group.theme.foreground }}
          >
            <GroupAvatar group={entry.group} size={56} />
            <span className="px-2 text-sm font-semibold">{entry.group.name}</span>
            <span className="text-xs opacity-70">{entry.highlight.label}</span>
          </span>
        </button>
      ));

  const isVideo = item.kind === "video";

  return (
    <div
      ref={rootRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={`${highlight.label}: ${group.name}`}
      data-stories
      data-hide-messages-pill
      className="fixed inset-0 z-50 flex items-center justify-center bg-black outline-none scheme-dark md:bg-[#1a1a1a]"
    >
      <Link href="/" className="absolute left-5 top-4 z-10 hidden text-xl font-semibold tracking-tight text-white md:block">
        {profile.username}
      </Link>
      <button
        type="button"
        onClick={close}
        aria-label="Close stories"
        className="absolute right-3 top-3 z-10 hidden h-11 w-11 items-center justify-center text-white md:flex"
      >
        <Icon d={CLOSE} className="h-7 w-7" />
      </button>

      <div className="grid h-full w-full grid-cols-1 items-center md:h-[min(94dvh,900px)] md:grid-cols-[1fr_auto_1fr] md:gap-5">
        <div className="hidden h-full items-center justify-end gap-5 md:flex">
          {neighbours([-1])}
          {(entryIndex > 0 || itemIndex > 0) && (
          <button
            type="button"
            onClick={prev}
            aria-label="Previous story"
            className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/80 text-black md:flex"
          >
            <Icon d={CHEVRON_LEFT} className="h-4 w-4" />
          </button>
          )}
        </div>

        <div
          key={group.slug}
          className={`relative flex h-full w-full flex-col overflow-hidden md:aspect-[9/16] md:w-auto md:rounded-lg ${
            position.direction > 0 ? "story-enter-next" : position.direction < 0 ? "story-enter-prev" : ""
          }`}
          style={{ background: group.theme.background, color: group.items[0].kind === "video" ? "#fff" : group.theme.foreground }}
        >
          {/* The header, in the group's colours, above the story so it never covers a slide's title */}
          <div className="relative z-10 flex flex-col gap-2.5 px-3 pb-2 pt-3">
            <div className="flex gap-1" aria-hidden="true">
              {group.items.map((_, i) => (
                <span key={i} className="h-0.5 flex-1 overflow-hidden rounded-full bg-current/30">
                  <span
                    className="block h-full bg-current"
                    style={{ width: `${i < itemIndex ? 100 : i === itemIndex ? progress * 100 : 0}%` }}
                  />
                </span>
              ))}
            </div>
            <div className="flex items-center gap-2.5">
              <GroupAvatar group={group} size={32} />
              <div className="flex min-w-0 flex-col leading-tight">
                <span className="truncate text-sm font-semibold">{group.name}</span>
                <span className="truncate text-xs opacity-70">
                  {highlight.label} · {group.subtitle}
                </span>
              </div>
              <span className="sr-only" aria-live="polite">
                Story {itemIndex + 1} of {group.items.length}
              </span>
              <span className="ml-auto flex items-center">
                {isVideo && (
                  <button
                    type="button"
                    onClick={() => setMuted((m) => !m)}
                    aria-label={muted ? "Unmute" : "Mute"}
                    className="flex h-10 w-10 items-center justify-center"
                  >
                    <Icon d={muted ? "M11 5 6 9H2v6h4l5 4V5ZM23 9l-6 6M17 9l6 6" : "M11 5 6 9H2v6h4l5 4V5ZM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"} className="h-5 w-5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? "Play" : "Pause"}
                  className="flex h-10 w-10 items-center justify-center"
                >
                  {paused ? (
                    <Icon d="M7 4.5v15l12-7.5-12-7.5Z" fill="currentColor" className="h-5 w-5" />
                  ) : (
                    <Icon d="M8 5v14M16 5v14" className="h-5 w-5" />
                  )}
                </button>
                <button type="button" onClick={close} aria-label="Close stories" className="flex h-10 w-10 items-center justify-center md:hidden">
                  <Icon d={CLOSE} className="h-6 w-6" />
                </button>
              </span>
            </div>
          </div>

          {/* The story */}
          <div
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerCancel}
            onContextMenu={(e) => e.preventDefault()}
            data-paused={stopped || undefined}
            className="story relative min-h-0 flex-1 touch-none select-none [container-type:size]"
          >
            {item.kind === "slide" ? (
              item.slide.kind === "cover" ? (
                group.project && <ProjectCover project={group.project} />
              ) : (
                group.project && <ProjectSlideBody key={`${group.slug}-${itemIndex}`} project={group.project} slide={item.slide} active />
              )
            ) : (
              <>
                <video
                  key={`${group.slug}-${itemIndex}`}
                  ref={videoRef}
                  src={optimizeVideo(item.src)}
                  poster={item.poster}
                  playsInline
                  muted={muted}
                  onTimeUpdate={(e) => {
                    const v = e.currentTarget;
                    if (v.duration) setProgress(v.currentTime / v.duration);
                  }}
                  onEnded={next}
                  // A video that can't load moves on rather than hanging there.
                  onError={next}
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <p className="absolute inset-x-4 bottom-6 rounded-xl bg-black/55 px-4 py-3 text-center text-base font-semibold leading-snug text-white">
                  {item.caption}
                </p>
              </>
            )}
          </div>

          {/* Reply, like and the link out */}
          <div className="flex items-center gap-2 bg-black px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 text-white">
            <button
              type="button"
              onClick={openMessages}
              data-messages-opener
              className="h-11 min-w-0 flex-1 truncate rounded-full border border-white/60 px-4 text-left text-sm text-white/90"
            >
              Reply to {profile.username}…
            </button>
            <LikeButton reelId={group.reelId} />
            {group.link && (
              <a
                href={group.link.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setPaused(true)}
                aria-label={`${group.link.label}: ${group.name}`}
                className="flex h-10 w-10 shrink-0 items-center justify-center text-white"
              >
                <Icon d={OUT} className="h-6 w-6" />
              </a>
            )}
          </div>
        </div>

        <div className="hidden h-full items-center justify-start gap-5 md:flex">
        {(entryIndex < entries.length - 1 || itemIndex < group.items.length - 1) && (
          <button
            type="button"
            onClick={next}
            aria-label="Next story"
            className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/80 text-black md:flex"
          >
            <Icon d={CHEVRON_RIGHT} className="h-4 w-4" />
          </button>
        )}
        {neighbours([1, 2])}
        </div>
      </div>
    </div>
  );
}

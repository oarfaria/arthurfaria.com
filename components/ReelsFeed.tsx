"use client";

import { useRef, useState, useEffect, useLayoutEffect } from "react";
import { Reel } from "./Reel";
import { ReelsContext } from "./ReelsContext";

export interface ReelData {
  id: string;
  slug: string;
  label: string;
  content: React.ReactNode;
  description?: string;
  // Caption shown beside the reel on lg+ screens (overlaid below that).
  caption?: React.ReactNode;
  // Whether the reel plays a video (shows the sound button).
  hasVideo?: boolean;
}

interface ReelsFeedProps {
  reels: ReelData[];
  // Reel to open on (deep link /r/[slug]); defaults to the first.
  initialReelId?: string;
  sidebar?: React.ReactNode;
  mobileNav?: React.ReactNode;
}

export function ReelsFeed({ reels, initialReelId, sidebar, mobileNav }: ReelsFeedProps) {
  const reelRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const startReelId = initialReelId ?? reels[0]?.id ?? null;
  const [activeReelId, setActiveReelId] = useState<string | null>(startReelId);
  // The URL only follows the feed once the visitor has moved off the reel
  // they landed on, so `/reels` stays `/reels` until they actually scroll — and goes
  // back to the landing path when they return to that reel.
  const hasLeftStartRef = useRef(false);
  const landingPathRef = useRef<string | null>(null);
  // A deep-linked feed is server-rendered hidden and revealed once scrolled
  // to its reel, so the first reel never flashes before the jump.
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [muted, setMuted] = useState(true);
  const [likeCounts, setLikeCounts] = useState<Record<string, number>>({});
  const [commentCounts, setCommentCounts] = useState<Record<string, number>>({});

  // One batched request per counter type instead of one per reel — avoids a
  // burst of N concurrent fetches (one per Reel mount) queuing behind the
  // browser's per-origin connection limit.
  useEffect(() => {
    const ids = reels.map((r) => r.id).join(",");
    if (!ids) return;
    fetch(`/api/likes?ids=${ids}`)
      .then((r) => r.json())
      .then((d) => setLikeCounts(d.counts ?? {}));
    fetch(`/api/comments?ids=${ids}`)
      .then((r) => r.json())
      .then((d) => setCommentCounts(d.counts ?? {}));
  }, [reels]);

  function bumpLikeCount(reelId: string, delta: number) {
    setLikeCounts((c) => ({ ...c, [reelId]: (c[reelId] ?? 0) + delta }));
  }

  function bumpCommentCount(reelId: string, delta: number) {
    setCommentCounts((c) => ({ ...c, [reelId]: (c[reelId] ?? 0) + delta }));
  }

  useEffect(() => {
    const observers: IntersectionObserver[] = [];

    reelRefs.current.forEach((el, id) => {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setActiveReelId(id);
          }
        },
        { threshold: 0.6 }
      );
      observer.observe(el);
      observers.push(observer);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, [reels]);

  // Deep link: jump (no animation) to the requested reel before paint.
  useLayoutEffect(() => {
    landingPathRef.current = window.location.pathname;
    if (!initialReelId) return;
    reelRefs.current.get(initialReelId)?.scrollIntoView({ behavior: "instant" });
    if (scrollerRef.current) scrollerRef.current.style.visibility = "visible";
  }, [initialReelId]);

  // Keep the address bar on /r/[slug] for the reel in view, without a
  // navigation, so copying the URL shares the current reel.
  useEffect(() => {
    if (!activeReelId) return;
    if (activeReelId !== startReelId) hasLeftStartRef.current = true;
    if (!hasLeftStartRef.current) return;
    const slug = reels.find((r) => r.id === activeReelId)?.slug;
    const path =
      activeReelId === startReelId ? landingPathRef.current : slug ? `/r/${slug}` : null;
    if (path && window.location.pathname !== path) {
      window.history.replaceState(window.history.state, "", path);
    }
  }, [activeReelId, startReelId, reels]);

  function scrollToReel(id: string) {
    const el = reelRefs.current.get(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }

  function setRef(id: string) {
    return (el: HTMLDivElement | null) => {
      if (el) {
        reelRefs.current.set(id, el);
      } else {
        reelRefs.current.delete(id);
      }
    };
  }

  const activeIndex = reels.findIndex((r) => r.id === activeReelId);
  const preloadReelIds = new Set(
    [reels[activeIndex]?.id, reels[activeIndex + 1]?.id].filter(Boolean)
  );

  return (
    <ReelsContext.Provider
      value={{ activeReelId, scrollToReel, muted, setMuted, likeCounts, commentCounts, bumpLikeCount, bumpCommentCount }}
    >
      {sidebar}
      <div className="h-dvh flex flex-col md:block">
        <div
          ref={scrollerRef}
          className="flex-1 min-h-0 md:h-dvh overflow-y-scroll snap-y snap-mandatory scrollbar-hide"
          style={initialReelId ? { visibility: "hidden" } : undefined}
        >
          {reels.map((reel) => (
            <Reel
              key={reel.id}
              ref={setRef(reel.id)}
              reelId={reel.id}
              slug={reel.slug}
              label={reel.label}
              description={reel.description}
              caption={reel.caption}
              hasVideo={reel.hasVideo}
              isActive={reel.id === activeReelId}
              shouldPreload={preloadReelIds.has(reel.id)}
            >
              {reel.content}
            </Reel>
          ))}
        </div>
        {mobileNav}
      </div>
    </ReelsContext.Provider>
  );
}

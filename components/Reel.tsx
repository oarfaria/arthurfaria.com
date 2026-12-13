"use client";

import Image from "next/image";
import { forwardRef, useCallback, useMemo, useState, useEffect, useRef } from "react";
import { CommentSection } from "./CommentSection";
import { ReelActions, Toast, useSaved, useToast } from "./ReelActions";
import { ReelActiveContext } from "./ReelActiveContext";
import { ReelCommentsContext } from "./ReelCommentsContext";
import { useReelsOptional } from "./ReelsContext";
import { useLike } from "./useLike";

const DOUBLE_TAP_MS = 300;
const INTERACTIVE_SELECTOR = 'button, a, input, textarea, select, [role="button"]';

// Shows a transient overlay (heart burst, mute icon) for `duration`ms. A
// newer trigger supersedes an in-flight one instead of a stale timeout
// hiding it early.
function useFlash(duration: number) {
  const [active, setActive] = useState(false);
  const tokenRef = useRef(0);
  const trigger = useCallback(() => {
    setActive(true);
    const token = ++tokenRef.current;
    setTimeout(() => {
      if (tokenRef.current === token) setActive(false);
    }, duration);
  }, [duration]);
  return [active, trigger] as const;
}

interface ReelProps {
  children: React.ReactNode;
  description?: string;
  caption?: React.ReactNode;
  hasVideo?: boolean;
  glow?: string;
  slug: string;
  label: string;
  isActive?: boolean;
  shouldPreload?: boolean;
  reelId: string;
}

export const Reel = forwardRef<HTMLDivElement, ReelProps>(function Reel(
  { children, description, caption, hasVideo = false, glow, isActive = false, shouldPreload = false, reelId, slug, label },
  ref
) {
  const [commentOpen, setCommentOpen] = useState(false);
  const [showDescription, setShowDescription] = useState(false);
  const [postDescription, setPostDescription] = useState<React.ReactNode | null>(null);
  const reelsCtx = useReelsOptional();
  const muted = reelsCtx?.muted ?? true;
  const setMuted = reelsCtx?.setMuted ?? (() => {});
  const likeCount = reelsCtx?.likeCounts[reelId] ?? null;
  const commentCount = reelsCtx?.commentCounts[reelId] ?? null;
  const { liked, toggle: toggleLike, like } = useLike(reelId, (delta) =>
    reelsCtx?.bumpLikeCount(reelId, delta)
  );
  const { saved, toggle: toggleSave } = useSaved(reelId);
  const [toast, showToast] = useToast();
  const actions = (
    <ReelActions
      slug={slug}
      label={label}
      liked={liked}
      likeCount={likeCount}
      onToggleLike={toggleLike}
      reelId={reelId}
      commentCount={commentCount}
      onComment={handleCommentIconClick}
      saved={saved}
      onToggleSave={toggleSave}
      hasAudio={hasVideo}
      onToast={showToast}
    />
  );
  const lastTapRef = useRef(0);
  const singleTapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [heartBurst, triggerHeartBurst] = useFlash(800);
  const [muteFlash, triggerMuteFlash] = useFlash(600);

  function showHeartBurst() {
    like();
    triggerHeartBurst();
  }

  function toggleMuteWithFlash() {
    setMuted((prev) => !prev);
    triggerMuteFlash();
  }

  function handleContentClick(e: React.MouseEvent<HTMLDivElement>) {
    const target = e.target as HTMLElement;
    if (target.closest(INTERACTIVE_SELECTOR)) return;

    const now = Date.now();
    if (now - lastTapRef.current < DOUBLE_TAP_MS) {
      // Second tap within the window — it's a double-tap, not a mute toggle.
      lastTapRef.current = 0;
      if (singleTapTimerRef.current) {
        clearTimeout(singleTapTimerRef.current);
        singleTapTimerRef.current = null;
      }
      showHeartBurst();
    } else {
      lastTapRef.current = now;
      // Defer the mute toggle until we're sure a second tap isn't coming.
      singleTapTimerRef.current = setTimeout(() => {
        singleTapTimerRef.current = null;
        // Nothing to mute on a reel without video (reposts).
        if (hasVideo) toggleMuteWithFlash();
      }, DOUBLE_TAP_MS);
    }
  }

  // Close the comment sheet once this reel is scrolled away from, so it can't
  // float over whatever reel becomes active next. Adjusting state directly
  // during render (rather than in an effect) when a prop changes, per
  // https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes
  const [wasActive, setWasActive] = useState(isActive);
  if (isActive !== wasActive) {
    setWasActive(isActive);
    if (!isActive) setCommentOpen(false);
  }

  // Two entry points into the same sheet, which always has the description
  // on top (like Instagram's caption): tapping the caption opens it at the
  // description (tapping again closes it — a toggle, like the comment icon);
  // the comment icon opens it scrolled to the comments.
  //
  // Read via refs (not the state closure) so this stays a stable callback —
  // required for commentsContextValue's memoization below — while still
  // toggling off the latest state instead of a stale snapshot.
  const commentOpenRef = useRef(commentOpen);
  const showDescriptionRef = useRef(showDescription);
  useEffect(() => {
    commentOpenRef.current = commentOpen;
    showDescriptionRef.current = showDescription;
  });

  const openDescription = useCallback(() => {
    if (commentOpenRef.current && showDescriptionRef.current) {
      setCommentOpen(false);
    } else {
      setCommentOpen(true);
      setShowDescription(true);
    }
  }, []);
  const commentsContextValue = useMemo(
    () => ({ openComments: openDescription, setDescription: setPostDescription }),
    [openDescription]
  );

  function handleCommentIconClick() {
    if (commentOpen && !showDescription) {
      // Already open in comments-only mode — this click means "close".
      setCommentOpen(false);
    } else {
      // Closed, or open showing the description (e.g. opened via the
      // caption) — switch to comments-only rather than closing the sheet.
      setCommentOpen(true);
      setShowDescription(false);
    }
  }

  return (
    <ReelActiveContext.Provider value={{ isActive, shouldPreload }}>
      {/* md+: centred between the fixed 76px sidebar and the feed's ↑↓ arrows. */}
      <div ref={ref} className="isolate h-full md:h-dvh flex justify-center snap-start md:pl-[76px] md:pr-[76px]">
        {/* xl+: caption beside the reel (Instagram web). The column is always
            there, so the reel keeps its place whether or not it has a caption. */}
        <div className="hidden w-[280px] shrink-0 flex-col justify-end pb-[8%] pr-8 xl:flex">
          {caption && (
            <ReelCommentsContext.Provider value={commentsContextValue}>
              {caption}
            </ReelCommentsContext.Provider>
          )}
        </div>
        <div className="relative w-full md:w-auto md:aspect-[9/16] md:my-4 h-full md:h-[calc(100%-2rem)]">
          {/* md+: light "spilling" from the video, like Instagram's: a still
              of it, blurred, a little wider than the reel and behind it;
              brighter on the reel that's playing. */}
          {/* Only around the active reel: a 140px blur on every reel is costly. */}
          {glow && (isActive || shouldPreload) && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={glow}
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              className="pointer-events-none absolute left-1/2 top-0 -z-10 hidden h-full w-[calc(100%+16px)] max-w-none -translate-x-1/2 object-cover blur-[140px] transition-opacity duration-300 md:block"
              style={{ opacity: isActive ? 0.3 : 0.1 }}
            />
          )}
          <div className={`relative h-full w-full overflow-hidden md:border border-[#222427] md:rounded-2xl bg-black ${glow ? "" : "shadow-[0_4px_50px_20px_rgba(0,0,80,0.1)]"}`}>
            <div className="h-full w-full" onClick={handleContentClick}>
              <ReelCommentsContext.Provider value={commentsContextValue}>
                {children}
              </ReelCommentsContext.Provider>
            </div>
            {heartBurst && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <img
                  src="/Unlike.svg"
                  alt=""
                  className="h-24 w-24 animate-[heart-burst_0.8s_ease-out_forwards] drop-shadow-[0_4px_20px_rgba(0,0,0,0.4)]"
                />
              </div>
            )}
            {muteFlash && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-black/50 animate-[mute-flash_0.6s_ease-out_forwards]">
                  <img
                    src={muted ? "/audio-muted.svg" : "/audio-playing.svg"}
                    alt=""
                    width={28}
                    height={28}
                    className="invert"
                  />
                </div>
              </div>
            )}
            {hasVideo ? (
              // Visible sound toggle (tapping the video still toggles it too).
              <button
                type="button"
                onClick={toggleMuteWithFlash}
                aria-label={muted ? "Unmute video" : "Mute video"}
                className="group absolute right-1.5 top-1.5 z-20 flex h-11 w-11 items-center justify-center"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black/50 transition group-hover:bg-black/70">
                  <Image src={muted ? "/audio-muted.svg" : "/audio-playing.svg"} alt="" width={16} height={16} className="invert" />
                </span>
              </button>
            ) : (
              // Keyboard/screen-reader equivalent of the tap-to-mute gesture
              <button type="button" onClick={toggleMuteWithFlash} className="sr-only">
                {muted ? "Unmute video" : "Mute video"}
              </button>
            )}
            {description && (
              // pr-16 on mobile keeps the text clear of the action column.
              <div className="absolute bottom-0 left-0 right-0 py-3 pl-4 pr-16 bg-linear-to-t from-black/80 to-transparent md:pr-4 xl:hidden">
                <p className="text-white text-sm leading-snug">{description}</p>
              </div>
            )}
            {/* The shadow keeps icons and counts readable over light content. */}
            <div className="md:hidden absolute right-2 bottom-6 flex flex-col items-center gap-2 z-20 drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)]">
              {actions}
            </div>
          </div>
        </div>
        <div className="hidden md:flex flex-col items-center justify-end pb-6 pl-3 gap-2">
          {actions}
        </div>
        <Toast message={toast} />
        <CommentSection
          reelId={reelId}
          open={commentOpen}
          onClose={() => setCommentOpen(false)}
          onPosted={() => reelsCtx?.bumpCommentCount(reelId, 1)}
          description={postDescription}
          showDescription={showDescription}
        />
      </div>
    </ReelActiveContext.Provider>
  );
});

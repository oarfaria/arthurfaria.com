"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import type { CommentRow, CommentThread } from "@/lib/comments";
import { CommentList, displayName, SortSelect } from "./comments/CommentList";
import { CommentComposer, type CommentComposerHandle, type ReplyTarget } from "./comments/CommentComposer";
import { useComments } from "./comments/useComments";

// ---------------------------------------------------------------------------
// CommentSection — a bottom sheet over the reel on mobile (Instagram app),
// a fixed-height panel to the right of the reel on desktop (Instagram web).
// ---------------------------------------------------------------------------

const DISMISS_THRESHOLD = 100;

interface CommentSectionProps {
  reelId: string;
  open: boolean;
  onClose: () => void;
  onPosted?: () => void;
  description?: React.ReactNode;
  showDescription?: boolean;
}

export function CommentSection({ reelId, open, onClose, onPosted, description, showDescription = false }: CommentSectionProps) {
  const { threads, total, status, sort, setSort, liked, toggleLike, post } = useComments(reelId, open);
  const loaded = status === "ready" || status === "error";
  const [replyTo, setReplyTo] = useState<ReplyTarget | null>(null);
  // A reply started and then abandoned by closing the panel is dropped.
  if (!open && replyTo) setReplyTo(null);
  const composerRef = useRef<CommentComposerHandle>(null);
  const dragStartRef = useRef<number | null>(null);
  const dragYRef = useRef(0);
  const listRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);

  // Drag-to-dismiss is driven entirely through refs/direct style writes so a
  // fast flick isn't at the mercy of React's render timing, and dragging
  // doesn't re-render the whole comment list on every pointermove.
  function handleDragStart(e: React.PointerEvent) {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = e.clientY;
    dragYRef.current = 0;
    if (panelRef.current) panelRef.current.style.transition = "none";
  }

  function handleDragMove(e: React.PointerEvent) {
    if (dragStartRef.current === null) return;
    const y = Math.max(0, e.clientY - dragStartRef.current);
    dragYRef.current = y;
    if (panelRef.current) panelRef.current.style.transform = `translateY(${y}px)`;
    if (backdropRef.current) backdropRef.current.style.opacity = String(Math.max(0, 1 - y / 400));
  }

  function handleDragEnd() {
    if (dragStartRef.current === null) return;
    dragStartRef.current = null;
    const shouldClose = dragYRef.current > DISMISS_THRESHOLD;
    if (panelRef.current) {
      panelRef.current.style.transition = "";
      panelRef.current.style.transform = "";
    }
    if (backdropRef.current) backdropRef.current.style.opacity = "";
    if (shouldClose) onClose();
  }

  // Close on any click outside the panel — the desktop side-panel variant has
  // no dimmed backdrop to catch that, unlike the mobile sheet's own backdrop.
  useEffect(() => {
    if (!open) return;
    function handlePointerDown(e: PointerEvent) {
      const target = e.target as HTMLElement;
      if (panelRef.current?.contains(target)) return;
      if (target.closest(`[data-comment-toggle="${reelId}"]`)) return; // this reel's own toggle button
      onClose();
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open, onClose, reelId]);

  // The description sits on top, like Instagram's caption. Opened from the
  // caption, start there; from the comment icon, start at the comments.
  // Runs again once the comments have loaded: before that the list is too
  // short to scroll past the description.
  const descriptionRef = useRef<HTMLDivElement>(null);
  // Where the comments begin: past the description, or at a pinned note of
  // mine inside it (marked data-comments-start), which reads as the first
  // comment.
  function commentsStart() {
    const description = descriptionRef.current;
    if (!description) return 0;
    const pinned = description.querySelector<HTMLElement>("[data-comments-start]");
    return pinned ? pinned.offsetTop - 16 : description.offsetHeight;
  }
  useEffect(() => {
    if (!open || !listRef.current) return;
    listRef.current.scrollTop = showDescription ? 0 : commentsStart();
  }, [open, showDescription, loaded]);

  async function handleSubmit(input: Parameters<typeof post>[0]) {
    const comment = await post(input);
    onPosted?.();
    // A new top-level comment lands first, under the description.
    if (!comment.parent_id && listRef.current) listRef.current.scrollTop = commentsStart();
  }

  function startReply(thread: CommentThread, to: CommentRow) {
    setReplyTo({ id: thread.id, name: displayName(to) });
    composerRef.current?.focus();
  }

  return (
    <div
      // Read by the feed's keyboard shortcuts, which stand down while open.
      data-comments-open={open || undefined}
      className={`fixed inset-0 z-50 flex flex-col justify-end md:relative md:inset-auto md:my-4 md:ml-4 md:h-[calc(100%-2rem)] md:justify-stretch transition-opacity duration-200 ${open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
    >
      {/* backdrop — mobile sheet only, desktop panel sits inline */}
      <div
        ref={backdropRef}
        className="absolute inset-0 bg-black/50 md:hidden"
        onClick={onClose}
      />

      {/* panel */}
      <div
        ref={panelRef}
        className={`relative flex flex-col bg-elevated rounded-t-3xl max-h-[75%] md:h-full md:w-90 md:max-h-none md:rounded-2xl md:border md:border-separator transition-transform duration-200 ${!open ? "md:hidden" : ""}`}
      >
        {/* drag handle — mobile sheet only */}
        <div
          onPointerDown={handleDragStart}
          onPointerMove={handleDragMove}
          onPointerUp={handleDragEnd}
          onPointerCancel={handleDragEnd}
          className="flex justify-center pt-3 pb-1 md:hidden touch-none cursor-grab active:cursor-grabbing"
        >
          <div className="w-9 h-1 rounded-full bg-stroke" />
        </div>

        <div className="relative flex items-center justify-center gap-2 border-b border-separator px-4 py-3.5 md:justify-start">
          <button
            onClick={onClose}
            aria-label="Close comments"
            className="absolute left-3 flex h-9 w-9 items-center justify-center text-muted hover:text-foreground md:static md:-ml-2"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
          <span className="text-base font-bold text-foreground">Comments</span>
          {total > 0 && <span className="text-sm text-muted">{total}</span>}
          <span className="absolute right-4 md:static md:ml-auto">
            <SortSelect sort={sort} onChange={setSort} />
          </span>
        </div>

        <div
          ref={listRef}
          onTouchMove={(e) => e.stopPropagation()}
          className="relative flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto overscroll-contain px-4 py-4"
        >
          {description && (
            <div ref={descriptionRef} className="border-b border-separator pb-5">
              {description}
            </div>
          )}
          <CommentList threads={threads} status={status} liked={liked} onLike={toggleLike} onReply={startReply} />
        </div>

        <CommentComposer
          ref={composerRef}
          replyTo={replyTo}
          onCancelReply={() => setReplyTo(null)}
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// CommentButton — just the icon + count, state lives in Reel
// ---------------------------------------------------------------------------

interface CommentButtonProps {
  reelId: string;
  count: number | null;
  onClick: () => void;
}

export function CommentButton({ reelId, count, onClick }: CommentButtonProps) {
  return (
    <button
      onClick={onClick}
      data-comment-toggle={reelId}
      className="flex min-h-11 min-w-11 flex-col items-center justify-center gap-1 hover:scale-105"
      aria-label="Comments"
    >
      <Image src="/Comment.svg" alt="Comments" width={28} height={28} className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] md:drop-shadow-none" />
      {count !== null && (
        <span className="text-white md:text-foreground text-xs [text-shadow:0_1px_2px_rgba(0,0,0,0.8)] md:[text-shadow:none]">{count}</span>
      )}
    </button>
  );
}

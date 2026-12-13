"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { CommentRow, CommentThread } from "@/lib/comments";
import { CommentList, displayName, SortSelect } from "../comments/CommentList";
import { CommentComposer, type CommentComposerHandle, type ReplyTarget } from "../comments/CommentComposer";
import { useComments } from "../comments/useComments";
import type { Project } from "@/content/types";
import { profile } from "@/content/profile";
import { useLike } from "../useLike";
import { VerifiedBadge } from "../profile/ProfileIcons";

function Avatar({ size = 32 }: { size?: number }) {
  return (
    <Image src="/Profile.jpg" alt="" width={size} height={size} className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />
  );
}

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true" fill={filled ? "var(--badge)" : "none"} stroke={filled ? "var(--badge)" : "currentColor"} strokeWidth={1.9}>
      <path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 7.9 3.6 4.5 7 4.5c2 0 3.3 1.1 5 3 1.7-1.9 3-3 5-3 3.4 0 5.6 3.4 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2Z" />
    </svg>
  );
}

function CommentIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinejoin="round" className="h-6 w-6" aria-hidden="true">
      <path d="M20.6 16.9A9 9 0 1 0 17 20.4L21 21l-.4-4.1Z" />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinejoin="round" className="h-6 w-6" aria-hidden="true">
      <path d="M22 3 9.2 10.1M22 3l-7 18-3.8-8.9L2 8.6 22 3Z" />
    </svg>
  );
}

// Right column of a post: author, caption, comments, actions and the
// comment field. Likes and comments live under the project's reelId.
export function PostDetails({ project }: { project: Project }) {
  // Same reelId as the reel, so both show the same comments and likes.
  const { threads, total, status, sort, setSort, liked: likedComments, toggleLike, post } = useComments(project.reelId, true);
  const [replyTo, setReplyTo] = useState<ReplyTarget | null>(null);
  const [likeCount, setLikeCount] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const composerRef = useRef<CommentComposerHandle>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const { liked, toggle } = useLike(project.reelId, (delta) => setLikeCount((c) => (c === null ? c : Math.max(0, c + delta))));

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/likes/${project.reelId}`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => data && setLikeCount(data.count ?? 0))
      .catch(() => {});
    return () => controller.abort();
  }, [project.reelId]);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  async function submit(input: Parameters<typeof post>[0]) {
    const comment = await post(input);
    // A new comment lands first, right under the caption.
    if (!comment.parent_id) listRef.current?.scrollTo({ top: (captionRef.current?.offsetTop ?? 0) + (captionRef.current?.offsetHeight ?? 0), behavior: "smooth" });
  }

  function startReply(thread: CommentThread, to: CommentRow) {
    setReplyTo({ id: thread.id, name: displayName(to) });
    composerRef.current?.focus();
  }

  async function share() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/p/${project.slug}`);
      setCopied(true);
    } catch {
      // Clipboard blocked: nothing to do.
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-background text-sm text-foreground">
      <header className="flex items-center gap-3 border-b border-separator px-4 py-3">
        <Avatar />
        <span className="flex items-center gap-1">
          <span className="font-semibold">{profile.username}</span>
          <VerifiedBadge className="h-3.5 w-3.5" />
        </span>
        {project.github && (
          <>
            <span className="text-muted">•</span>
            <a href={project.github} target="_blank" rel="noopener noreferrer" className="font-semibold text-accent hover:text-foreground">
              {project.linkLabel ?? "GitHub"}
            </a>
          </>
        )}
      </header>

      <div ref={listRef} className="relative min-h-0 flex-1 overflow-y-auto px-4 py-4">
        <div ref={captionRef} className="flex gap-3 pb-5">
          <Avatar />
          <div className="flex flex-col gap-1">
            <p>
              <span className="mr-1.5 font-semibold">{profile.username}</span>
              <span className="font-semibold">{project.name}</span> — {project.description}
            </p>
            {project.github && (
              <p>
                <a href={project.github} target="_blank" rel="noopener noreferrer" className="text-link hover:underline">
                  {project.github.replace(/^https?:\/\//, "")}
                </a>
              </p>
            )}
            <p className="text-link">#{project.language.replace(/\s+/g, "")}</p>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-separator pb-4 pt-3">
          <h2 className="text-sm font-semibold">
            Comments{total > 0 && <span className="ml-1.5 font-normal text-muted">{total}</span>}
          </h2>
          <SortSelect sort={sort} onChange={setSort} />
        </div>
        <CommentList threads={threads} status={status} liked={likedComments} onLike={toggleLike} onReply={startReply} />
      </div>

      <div className="border-t border-separator px-4 pb-2 pt-3">
        <div className="flex items-center gap-4">
          <button type="button" onClick={toggle} aria-pressed={liked} aria-label={liked ? "Unlike" : "Like"} className="transition hover:opacity-60 active:scale-90">
            <HeartIcon filled={liked} />
          </button>
          <button type="button" onClick={() => composerRef.current?.focus()} aria-label="Comment" className="transition hover:opacity-60">
            <CommentIcon />
          </button>
          <button type="button" onClick={share} aria-label="Copy link to post" className="transition hover:opacity-60">
            <ShareIcon />
          </button>
          <span role="status" aria-live="polite" className="text-xs text-muted">
            {copied ? "Link copied" : ""}
          </span>
        </div>
        <p className="mt-2 font-semibold">
          {likeCount === null ? " " : `${likeCount} ${likeCount === 1 ? "like" : "likes"}`}
        </p>
      </div>

      <CommentComposer ref={composerRef} replyTo={replyTo} onCancelReply={() => setReplyTo(null)} onSubmit={submit} />
    </div>
  );
}

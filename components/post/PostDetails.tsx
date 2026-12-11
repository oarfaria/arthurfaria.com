"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Project } from "@/content/types";
import { profile } from "@/content/profile";
import { useLike } from "../useLike";
import { VerifiedBadge } from "../profile/ProfileIcons";

interface Comment {
  id: string;
  username: string | null;
  content: string;
  created_at: string;
}

function timeAgo(iso: string): string {
  const m = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return "now";
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  const d = Math.floor(h / 24);
  return d < 7 ? `${d}d` : `${Math.floor(d / 7)}w`;
}

function Avatar({ size = 32 }: { size?: number }) {
  return (
    <Image src="/Profile.jpg" alt="" width={size} height={size} className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />
  );
}

function AnonAvatar() {
  return <span className="h-8 w-8 shrink-0 rounded-full bg-linear-to-br from-[#3a3a3d] to-[#1c1c1e]" aria-hidden="true" />;
}

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true" fill={filled ? "#ff3040" : "none"} stroke={filled ? "#ff3040" : "currentColor"} strokeWidth={1.9}>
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
  const [comments, setComments] = useState<Comment[] | null>(null);
  const [likeCount, setLikeCount] = useState<number | null>(null);
  const [username, setUsername] = useState("");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const { liked, toggle } = useLike(project.reelId, (delta) => setLikeCount((c) => (c === null ? c : Math.max(0, c + delta))));

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/comments/${project.reelId}`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : { comments: [] }))
      .then((data) => setComments(data.comments ?? []))
      .catch(() => !controller.signal.aborted && setComments([]));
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

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const text = content.trim();
    if (!text || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/comments/${project.reelId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, content: text }),
      });
      if (!res.ok) throw new Error();
      const { comment } = await res.json();
      setComments((prev) => [...(prev ?? []), comment]);
      setContent("");
      requestAnimationFrame(() => listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" }));
    } catch {
      setError("Couldn't post your comment. Try again.");
    } finally {
      setSubmitting(false);
    }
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
    <div className="flex h-full min-h-0 flex-col bg-[#0C1014] text-sm text-white">
      <header className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
        <Avatar />
        <span className="font-semibold">{profile.username}</span>
        <VerifiedBadge className="h-3.5 w-3.5" />
        <span className="text-white/50">•</span>
        <a href={project.github} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#0095f6] hover:text-white">
          GitHub
        </a>
      </header>

      <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
        <div className="flex gap-3">
          <Avatar />
          <div className="flex flex-col gap-1">
            <p>
              <span className="mr-1.5 font-semibold">{profile.username}</span>
              <span className="font-semibold">{project.name}</span> — {project.description}
            </p>
            <p>
              <a href={project.github} target="_blank" rel="noopener noreferrer" className="text-[#e0f1ff] hover:underline">
                {project.github.replace(/^https?:\/\//, "")}
              </a>
            </p>
            <p className="text-[#e0f1ff]">#{project.language.replace(/\s+/g, "")}</p>
          </div>
        </div>

        <ul className="mt-5 flex flex-col gap-4" aria-label="Comments" aria-busy={comments === null}>
          {comments?.map((comment) => (
            <li key={comment.id} className="flex gap-3">
              <AnonAvatar />
              <div className="flex min-w-0 flex-col gap-1">
                <p className="break-words">
                  <span className="mr-1.5 font-semibold">{comment.username || "anonymous"}</span>
                  {comment.content}
                </p>
                <span className="text-xs text-white/50">{timeAgo(comment.created_at)}</span>
              </div>
            </li>
          ))}
        </ul>
        {comments?.length === 0 && (
          <div className="flex flex-col items-center gap-1 py-10 text-center">
            <p className="text-lg font-bold">No comments yet.</p>
            <p className="text-white/60">Start the conversation.</p>
          </div>
        )}
      </div>

      <div className="border-t border-white/10 px-4 pb-2 pt-3">
        <div className="flex items-center gap-4">
          <button type="button" onClick={toggle} aria-pressed={liked} aria-label={liked ? "Unlike" : "Like"} className="transition hover:opacity-60 active:scale-90">
            <HeartIcon filled={liked} />
          </button>
          <button type="button" onClick={() => inputRef.current?.focus()} aria-label="Comment" className="transition hover:opacity-60">
            <CommentIcon />
          </button>
          <button type="button" onClick={share} aria-label="Copy link to post" className="transition hover:opacity-60">
            <ShareIcon />
          </button>
          <span role="status" aria-live="polite" className="text-xs text-white/60">
            {copied ? "Link copied" : ""}
          </span>
        </div>
        <p className="mt-2 font-semibold">
          {likeCount === null ? " " : `${likeCount} ${likeCount === 1 ? "like" : "likes"}`}
        </p>
      </div>

      <form onSubmit={submit} className="flex flex-col gap-1 border-t border-white/10 px-4 py-3">
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Name (optional)"
          maxLength={40}
          aria-label="Name (optional)"
          className="bg-transparent text-xs text-white/80 placeholder:text-white/40 focus:outline-none"
        />
        <div className="flex items-center gap-3">
          <textarea
            ref={inputRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                e.currentTarget.form?.requestSubmit();
              }
            }}
            rows={1}
            maxLength={500}
            placeholder="Add a comment…"
            aria-label="Add a comment"
            className="min-h-6 flex-1 resize-none bg-transparent placeholder:text-white/50 focus:outline-none"
          />
          <button type="submit" disabled={!content.trim() || submitting} className="font-semibold text-[#0095f6] transition hover:text-white disabled:opacity-40 disabled:hover:text-[#0095f6]">
            Post
          </button>
        </div>
        {error && <p className="text-xs text-red-400" role="alert">{error}</p>}
      </form>
    </div>
  );
}

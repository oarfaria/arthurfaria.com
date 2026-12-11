"use client";

import { useState } from "react";
import type { CommentRow, CommentThread } from "@/lib/comments";
import { profile } from "@/content/profile";
import type { CommentSort } from "./useComments";

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "now";
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d`;
  return `${Math.floor(d / 7)}w`;
}

export function displayName(row: Pick<CommentRow, "username" | "is_author">): string {
  return row.is_author ? profile.username : row.username || "Anonymous";
}

export function Initial({ name, author = false, className = "h-8 w-8 text-[13px]" }: { name: string; author?: boolean; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full font-bold uppercase ${
        author ? "bg-white text-black" : "bg-white/15 text-white"
      } ${className}`}
    >
      {name === "Anonymous" ? "?" : Array.from(name)[0]}
    </span>
  );
}

// A note of mine shown like a pinned comment, above everyone else's (a
// repost's "Why I saved it").
export function PinnedAuthorNote({ label, children }: { label?: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-2.5">
      <Initial name={profile.username} author />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="flex flex-wrap items-center gap-x-1.5 text-[13px]">
          <span className="font-semibold text-white">{profile.username}</span>
          <span className="rounded bg-white px-1.5 py-px text-[9px] font-bold tracking-wide text-black">AUTHOR</span>
          <span className="text-[10px] font-bold uppercase tracking-wide text-white/50">· Pinned</span>
        </p>
        {label && <p className="text-[11px] font-bold uppercase tracking-widest text-white/50">{label}</p>}
        <div className="whitespace-pre-line break-words text-[13px] leading-snug text-white/90">{children}</div>
      </div>
    </div>
  );
}

function Heart({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={`h-3.5 w-3.5 ${filled ? "fill-[#ff3040] text-[#ff3040]" : "fill-none text-white/60"}`} stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <path d="M12 20.5s-7.5-4.6-9.3-9.1C1.4 8 3.4 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.6 0 5.6 3.5 4.3 6.9-1.8 4.5-9.3 9.1-9.3 9.1Z" />
    </svg>
  );
}

function Comment({
  row,
  liked,
  onLike,
  onReply,
}: {
  row: CommentRow;
  liked: boolean;
  onLike: () => void;
  onReply: () => void;
}) {
  const name = displayName(row);
  const likes = row.like_count === 1 ? "1 like" : `${row.like_count} likes`;
  return (
    <div className="flex gap-2.5">
      <Initial name={name} author={row.is_author} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="flex flex-wrap items-center gap-x-1.5 text-[13px]">
          <span className="font-semibold text-white">{name}</span>
          {row.is_author && (
            <span className="rounded bg-white px-1.5 py-px text-[9px] font-bold tracking-wide text-black">AUTHOR</span>
          )}
          {row.pinned && <span className="text-[10px] font-bold uppercase tracking-wide text-white/50">· Pinned</span>}
          <time dateTime={row.created_at} className="text-xs text-white/40">
            {timeAgo(row.created_at)}
          </time>
        </p>
        <p className="whitespace-pre-line break-words text-[13px] leading-snug text-white/90">{row.content}</p>
        <div className="mt-0.5 flex gap-4 text-xs font-semibold text-white/45">
          {row.like_count > 0 && <span>{likes}</span>}
          <button type="button" onClick={onReply} className="hover:text-white/80">
            Reply
          </button>
        </div>
      </div>
      <button
        type="button"
        onClick={onLike}
        aria-pressed={liked}
        aria-label={liked ? `Unlike comment by ${name}` : `Like comment by ${name}`}
        className="-mr-2 flex h-11 w-9 shrink-0 flex-col items-center justify-start gap-0.5 pt-1"
      >
        <Heart filled={liked} />
        {row.like_count > 0 && <span className="text-[10px] text-white/45">{row.like_count}</span>}
      </button>
    </div>
  );
}

function Thread({
  thread,
  liked,
  onLike,
  onReply,
}: {
  thread: CommentThread;
  liked: Set<string>;
  onLike: (id: string) => void;
  onReply: (thread: CommentThread, to: CommentRow) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const count = thread.replies.length;
  // A reply the visitor just posted shows even while collapsed.
  const [seen] = useState(() => new Set(thread.replies.map((r) => r.id)));
  const visible = expanded ? thread.replies : thread.replies.filter((r) => !seen.has(r.id));
  return (
    <li className="flex flex-col gap-3">
      <Comment row={thread} liked={liked.has(thread.id)} onLike={() => onLike(thread.id)} onReply={() => onReply(thread, thread)} />
      {count > 0 && (
        <div className="flex flex-col gap-3 pl-[42px]">
          {visible.length > 0 && (
            <ul className="flex flex-col gap-3">
              {visible.map((reply) => (
                <li key={reply.id}>
                  <Comment row={reply} liked={liked.has(reply.id)} onLike={() => onLike(reply.id)} onReply={() => onReply(thread, reply)} />
                </li>
              ))}
            </ul>
          )}
          {visible.length < count || expanded ? (
            <button
              type="button"
              onClick={() => setExpanded((e) => !e)}
              aria-expanded={expanded}
              className="flex items-center gap-3 self-start text-xs font-semibold text-white/45 hover:text-white/70"
            >
              <span aria-hidden="true" className="h-px w-6 bg-white/30" />
              {expanded ? "Hide replies" : `View ${count - visible.length} ${count - visible.length === 1 ? "reply" : "replies"}`}
            </button>
          ) : null}
        </div>
      )}
    </li>
  );
}

export function CommentList({
  threads,
  status,
  liked,
  onLike,
  onReply,
}: {
  threads: CommentThread[];
  status: "idle" | "loading" | "ready" | "error";
  liked: Set<string>;
  onLike: (id: string) => void;
  // Replies always attach to the thread; `to` is who the visitor tapped.
  onReply: (thread: CommentThread, to: CommentRow) => void;
}) {
  // Comments posted after a failed load still show.
  if (status === "error" && threads.length === 0) return <p className="mt-4 text-center text-xs text-white/40">Couldn&apos;t load comments.</p>;
  if (status === "loading" && threads.length === 0) return <p className="mt-4 text-center text-xs text-white/30">Loading comments…</p>;
  if (threads.length === 0) return <p className="mt-4 text-center text-xs text-white/30">No comments yet. Be the first!</p>;
  return (
    <ul className="flex flex-col gap-5">
      {threads.map((thread) => (
        <Thread key={thread.id} thread={thread} liked={liked} onLike={onLike} onReply={onReply} />
      ))}
    </ul>
  );
}

export function SortSelect({ sort, onChange }: { sort: CommentSort; onChange: (sort: CommentSort) => void }) {
  return (
    <label className="relative flex items-center text-xs font-semibold text-white/60">
      <span className="sr-only">Sort comments</span>
      <select
        value={sort}
        onChange={(e) => onChange(e.target.value as CommentSort)}
        className="cursor-pointer appearance-none bg-transparent py-1 pr-4 outline-none hover:text-white [&>option]:bg-[#18181b]"
      >
        <option value="relevant">Most relevant</option>
        <option value="newest">Newest</option>
      </select>
      <span aria-hidden="true" className="pointer-events-none absolute right-0">▾</span>
    </label>
  );
}

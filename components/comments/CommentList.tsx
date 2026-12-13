"use client";

import { useEffect, useRef, useState } from "react";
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
        author ? "bg-foreground text-background" : "bg-highlight text-foreground"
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
          <span className="font-semibold text-foreground">{profile.username}</span>
          <span className="rounded bg-foreground px-1.5 py-px text-[9px] font-bold tracking-wide text-background">AUTHOR</span>
          <span className="text-[10px] font-bold uppercase tracking-wide text-muted">· Pinned</span>
        </p>
        {label && <p className="text-[11px] font-bold uppercase tracking-widest text-muted">{label}</p>}
        <div className="whitespace-pre-line break-words text-[13px] leading-snug text-foreground">{children}</div>
      </div>
    </div>
  );
}

function Heart({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={`h-3.5 w-3.5 ${filled ? "fill-badge text-badge" : "fill-none text-muted"}`} stroke="currentColor" strokeWidth={2} aria-hidden="true">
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
          <span className="font-semibold text-foreground">{name}</span>
          {row.is_author && (
            <span className="rounded bg-foreground px-1.5 py-px text-[9px] font-bold tracking-wide text-background">AUTHOR</span>
          )}
          {row.pinned && <span className="text-[10px] font-bold uppercase tracking-wide text-muted">· Pinned</span>}
          <time dateTime={row.created_at} className="text-xs text-muted">
            {timeAgo(row.created_at)}
          </time>
        </p>
        <p className="whitespace-pre-line break-words text-[13px] leading-snug text-foreground">{row.content}</p>
        <div className="mt-0.5 flex gap-4 text-xs font-semibold text-muted">
          {row.like_count > 0 && <span>{likes}</span>}
          <button type="button" onClick={onReply} className="hover:text-foreground">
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
        {row.like_count > 0 && <span className="text-[10px] text-muted">{row.like_count}</span>}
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
              className="flex items-center gap-3 self-start text-xs font-semibold text-muted hover:text-foreground"
            >
              <span aria-hidden="true" className="h-px w-6 bg-subtle" />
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
  if (status === "error" && threads.length === 0) return <p className="mt-4 text-center text-xs text-muted">Couldn&apos;t load comments.</p>;
  if (status === "loading" && threads.length === 0) return <p className="mt-4 text-center text-xs text-muted">Loading comments…</p>;
  if (threads.length === 0) return <p className="mt-4 text-center text-xs text-muted">No comments yet. Be the first!</p>;
  return (
    <ul className="flex flex-col gap-5">
      {threads.map((thread) => (
        <Thread key={thread.id} thread={thread} liked={liked} onLike={onLike} onReply={onReply} />
      ))}
    </ul>
  );
}

const SORT_OPTIONS: { value: CommentSort; label: string }[] = [
  { value: "relevant", label: "Most relevant" },
  { value: "newest", label: "Newest" },
];

// A small menu styled like the site's other popovers (the bio's "and 2
// more"), instead of the browser's native select list.
export function SortSelect({ sort, onChange }: { sort: CommentSort; onChange: (sort: CommentSort) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const current = SORT_OPTIONS.find((o) => o.value === sort) ?? SORT_OPTIONS[0];

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    // Focus the checked option so the arrow keys start from it.
    ref.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus();
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  function choose(value: CommentSort) {
    onChange(value);
    setOpen(false);
    buttonRef.current?.focus();
  }

  function onMenuKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    const items = [...e.currentTarget.querySelectorAll<HTMLElement>('[role="menuitemradio"]')];
    const i = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      const step = e.key === "ArrowDown" ? 1 : -1;
      items[(i + step + items.length) % items.length]?.focus();
    } else if (e.key === "Escape") {
      setOpen(false);
      buttonRef.current?.focus();
    } else if (e.key === "Tab") {
      setOpen(false);
      return;
    } else return;
    // Keep Esc and the arrows from reaching the modal or reel behind.
    e.preventDefault();
    e.stopPropagation();
  }

  return (
    <div ref={ref} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Sort comments: ${current.label}`}
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1 py-1 text-xs font-semibold text-muted hover:text-foreground"
      >
        {current.label}
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={open ? "rotate-180" : undefined}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {open && (
        <div
          role="menu"
          aria-label="Sort comments"
          onKeyDown={onMenuKeyDown}
          className="absolute right-0 top-full z-30 mt-2 w-48 overflow-hidden rounded-xl bg-elevated py-1 shadow-[0_4px_12px_var(--shadow)]"
        >
          {SORT_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              role="menuitemradio"
              aria-checked={option.value === sort}
              onClick={() => choose(option.value)}
              className="flex w-full items-center justify-between px-4 py-3 text-left text-sm text-foreground outline-none hover:bg-highlight focus-visible:bg-highlight"
            >
              {option.label}
              {option.value === sort && (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

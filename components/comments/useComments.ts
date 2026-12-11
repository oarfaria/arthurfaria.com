"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { CommentRow, CommentThread } from "@/lib/comments";

export type CommentSort = "relevant" | "newest";

const NAME_KEY = "comment_name";

// The name visitors comment under, kept in this browser and shared by every
// open composer.
const NAME_EVENT = "comment-name-change";

function subscribeName(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(NAME_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(NAME_EVENT, callback);
  };
}

export function useCommentName() {
  const name = useSyncExternalStore(
    subscribeName,
    () => localStorage.getItem(NAME_KEY) ?? "",
    () => "",
  );
  const setName = useCallback((value: string) => {
    const trimmed = value.trim().slice(0, 40);
    if (trimmed) localStorage.setItem(NAME_KEY, trimmed);
    else localStorage.removeItem(NAME_KEY);
    window.dispatchEvent(new Event(NAME_EVENT));
  }, []);
  return [name, setName] as const;
}

function sortThreads(threads: CommentThread[], sort: CommentSort): CommentThread[] {
  // The API already orders by relevance (pinned, likes, newest).
  if (sort === "relevant") return threads;
  return [...threads].sort((a, b) => b.created_at.localeCompare(a.created_at));
}

// A reel's or post's comments: load (when `active`), post, reply, like.
export function useComments(reelId: string, active: boolean) {
  const [threads, setThreads] = useState<CommentThread[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [sort, setSort] = useState<CommentSort>("relevant");
  const [liked, setLiked] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!active) return;
    const controller = new AbortController();
    setStatus("loading");
    fetch(`/api/comments/${reelId}`, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: { comments?: CommentThread[]; liked?: string[] }) => {
        setThreads(d.comments ?? []);
        // The server knows which ones this visitor liked (it counts them).
        setLiked(new Set(d.liked ?? []));
        setStatus("ready");
      })
      .catch((error) => {
        if ((error as Error).name !== "AbortError") setStatus("error");
      });
    return () => controller.abort();
  }, [active, reelId]);

  // New comments go first (where the visitor is looking); replies go under
  // their comment.
  const post = useCallback(
    async (input: { content: string; username: string; parentId: string | null; honeypot: string }) => {
      const res = await fetch(`/api/comments/${reelId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: input.content,
          username: input.username,
          parent_id: input.parentId,
          website: input.honeypot,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Couldn't post the comment");
      const comment = data.comment as CommentRow;
      setThreads((prev) =>
        comment.parent_id
          ? prev.map((t) => (t.id === comment.parent_id ? { ...t, replies: [...t.replies, comment] } : t))
          : [{ ...comment, replies: [] }, ...prev],
      );
      return comment;
    },
    [reelId],
  );

  const setCount = (id: string, update: (count: number) => number) =>
    setThreads((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, like_count: update(t.like_count) }
          : { ...t, replies: t.replies.map((r) => (r.id === id ? { ...r, like_count: update(r.like_count) } : r)) },
      ),
    );

  // Optimistic: the heart and count change at once. Only the latest tap on a
  // comment settles it: an older response arriving late is ignored, and a
  // failure rolls back only if no newer tap came after it.
  const latest = useRef(new Map<string, number>());
  // Read through a ref so two quick taps see each other's change.
  const likedRef = useRef(liked);
  likedRef.current = liked;
  const toggleLike = useCallback(async (id: string) => {
    const wasLiked = likedRef.current.has(id);
    likedRef.current = new Set(likedRef.current);
    if (wasLiked) likedRef.current.delete(id);
    else likedRef.current.add(id);
    const seq = (latest.current.get(id) ?? 0) + 1;
    latest.current.set(id, seq);
    const apply = (on: boolean) =>
      setLiked((prev) => {
        const next = new Set(prev);
        if (on) next.add(id);
        else next.delete(id);
        return next;
      });
    apply(!wasLiked);
    setCount(id, (c) => Math.max(0, c + (wasLiked ? -1 : 1)));
    try {
      const res = await fetch(`/api/comment-likes/${id}`, { method: wasLiked ? "DELETE" : "POST" });
      if (!res.ok) throw new Error(String(res.status));
      const { count } = await res.json();
      if (latest.current.get(id) === seq && typeof count === "number") setCount(id, () => count);
    } catch {
      if (latest.current.get(id) !== seq) return;
      apply(wasLiked);
      setCount(id, (c) => Math.max(0, c + (wasLiked ? 1 : -1)));
    }
  }, []);

  const sorted = useMemo(() => sortThreads(threads, sort), [threads, sort]);
  const total = threads.reduce((n, t) => n + 1 + t.replies.length, 0);

  return { threads: sorted, total, status, sort, setSort, liked, toggleLike, post };
}

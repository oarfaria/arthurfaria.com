// Comment rules shared by the comments API: threading and ordering, input
// validation, the honeypot and a per-IP rate limit. No imports, so they can
// be tested on their own.

export const MAX_CONTENT = 1000;
export const MAX_USERNAME = 40;
// The hidden form field bots fill in and people never see.
export const HONEYPOT_FIELD = "website";

export interface CommentRow {
  id: string;
  username: string | null;
  content: string;
  created_at: string;
  parent_id: string | null;
  like_count: number;
  is_author: boolean;
  pinned: boolean;
}

export interface CommentThread extends CommentRow {
  replies: CommentRow[];
}

// Top level: pinned first, then most liked, then newest. Replies sit under
// their comment, oldest first (a conversation). Replies whose comment isn't
// visible (hidden or deleted) are dropped. Rows must already exclude hidden.
export function buildThreads(rows: CommentRow[]): CommentThread[] {
  const top = rows.filter((row) => !row.parent_id);
  const ids = new Set(top.map((row) => row.id));
  const replies = new Map<string, CommentRow[]>();
  for (const row of rows) {
    if (!row.parent_id || !ids.has(row.parent_id)) continue;
    const list = replies.get(row.parent_id) ?? [];
    list.push(row);
    replies.set(row.parent_id, list);
  }
  return top
    .sort(
      (a, b) =>
        Number(b.pinned) - Number(a.pinned) ||
        b.like_count - a.like_count ||
        b.created_at.localeCompare(a.created_at),
    )
    .map((row) => ({
      ...row,
      replies: (replies.get(row.id) ?? []).sort((a, b) => a.created_at.localeCompare(b.created_at)),
    }));
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (value: unknown): value is string => typeof value === "string" && UUID.test(value);

export type CommentInput =
  | { ok: true; spam: boolean; content: string; username: string | null; parentId: string | null }
  | { ok: false; error: string };

// The owner's names: only comments marked is_author (set in the database)
// show them, so a visitor can't pass as the author by typing them.
const RESERVED_NAMES = ["oarfaria", "arthurfaria", "arthur faria"];
export function isReservedName(name: string): boolean {
  const n = name.trim().replace(/^@/, "").replace(/\s+/g, " ").toLowerCase();
  return RESERVED_NAMES.includes(n);
}

export function parseCommentInput(body: unknown): CommentInput {
  if (!body || typeof body !== "object") return { ok: false, error: "Invalid body" };
  const data = body as Record<string, unknown>;
  // A filled honeypot is a bot: accept silently, store nothing.
  const spam = typeof data[HONEYPOT_FIELD] === "string" && data[HONEYPOT_FIELD] !== "";
  const content = typeof data.content === "string" ? data.content.trim() : "";
  const username = typeof data.username === "string" ? data.username.trim() : "";
  if (!content) return { ok: false, error: "Content is required" };
  if (content.length > MAX_CONTENT) return { ok: false, error: `Comments are limited to ${MAX_CONTENT} characters` };
  if (username.length > MAX_USERNAME) return { ok: false, error: `Names are limited to ${MAX_USERNAME} characters` };
  if (isReservedName(username)) return { ok: false, error: "That name is taken, pick another one" };
  const parent = data.parent_id ?? null;
  if (parent !== null && !isUuid(parent)) return { ok: false, error: "Invalid parent_id" };
  return { ok: true, spam, content, username: username || null, parentId: parent };
}

// Fixed-window limit per key, in memory. Per server instance: a burst spread
// over several instances gets a little more through, which is fine for
// keeping casual spam out.
export function createRateLimiter({ limit, windowMs }: { limit: number; windowMs: number }) {
  const hits = new Map<string, { count: number; resetAt: number }>();
  let nextSweep = 0;
  return function check(key: string, now = Date.now()): { ok: true } | { ok: false; retryAfter: number } {
    // Drop expired entries, at most once per window.
    if (now >= nextSweep) {
      for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
      nextSweep = now + windowMs;
    }
    const entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return { ok: true };
    }
    if (entry.count >= limit) return { ok: false, retryAfter: Math.ceil((entry.resetAt - now) / 1000) };
    entry.count += 1;
    return { ok: true };
  };
}

// The visitor's IP. Vercel sets x-real-ip (and overwrites x-forwarded-for)
// itself, so a client can't pick its own; elsewhere these are best effort.
export function clientIp(headers: Headers): string {
  return headers.get("x-real-ip")?.trim() || headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

// Ids for the batch count: non-empty, at most 50.
export const MAX_COUNT_IDS = 50;
export function parseReelIds(raw: string | null): string[] {
  return [...new Set((raw ?? "").split(",").map((id) => id.trim()).filter(Boolean))].slice(0, MAX_COUNT_IDS);
}

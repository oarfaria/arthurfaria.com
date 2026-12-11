import { supabase } from "@/lib/supabase";
import { voterId } from "@/lib/comment-voter";
import { NextRequest, NextResponse } from "next/server";
import { buildThreads, clientIp, createRateLimiter, parseCommentInput, type CommentRow } from "@/lib/comments";

type Params = { params: Promise<{ reelId: string }> };

const COLUMNS = "id, username, content, created_at, parent_id, like_count, is_author, pinned";

// Top-level comments per request; their replies come along.
const MAX_THREADS = 200;

// 5 comments a minute per IP.
const limitComments = createRateLimiter({ limit: 5, windowMs: 60_000 });

export async function GET(req: NextRequest, { params }: Params) {
  const { reelId } = await params;

  // What readers can see: visible comments and visible replies to them.
  if (req.nextUrl.searchParams.get("count") === "1") {
    const { data, error } = await supabase.rpc("visible_comment_counts", { p_reel_ids: [reelId] });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    const row = (data as { count: number }[])[0];
    return NextResponse.json({ count: Number(row?.count ?? 0) });
  }

  // Ordered in the query, so a cap keeps the comments that matter: pinned,
  // most liked, newest.
  const { data: top, error } = await supabase
    .from("reel_comments")
    .select(COLUMNS)
    .eq("reel_id", reelId)
    .eq("hidden", false)
    .is("parent_id", null)
    .order("pinned", { ascending: false })
    .order("like_count", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(MAX_THREADS);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  let replies: CommentRow[] = [];
  if (top.length) {
    const result = await supabase
      .from("reel_comments")
      .select(COLUMNS)
      .eq("hidden", false)
      .in("parent_id", top.map((row) => row.id))
      .order("created_at", { ascending: true })
      .limit(1000);
    if (result.error) return NextResponse.json({ error: result.error.message }, { status: 500 });
    replies = result.data as CommentRow[];
  }

  // Which of these this visitor liked, by the same voter id the like
  // endpoints use, so the hearts match what the server counts.
  const rows = [...(top as CommentRow[]), ...replies];
  let liked: string[] = [];
  if (rows.length) {
    const result = await supabase
      .from("reel_comment_likes")
      .select("comment_id")
      .eq("voter", voterId(clientIp(req.headers)))
      .in("comment_id", rows.map((row) => row.id));
    if (result.error) return NextResponse.json({ error: result.error.message }, { status: 500 });
    liked = result.data.map((row) => row.comment_id as string);
  }

  // Replies grouped under their comment.
  return NextResponse.json({ comments: buildThreads(rows), liked });
}

export async function POST(req: NextRequest, { params }: Params) {
  const { reelId } = await params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const input = parseCommentInput(body);
  if (!input.ok) return NextResponse.json({ error: input.error }, { status: 400 });

  // Only well-formed posts count, so a few rejected drafts don't lock
  // anyone out. Bots tripping the honeypot count too.
  const limited = limitComments(clientIp(req.headers));
  if (!limited.ok) {
    return NextResponse.json(
      { error: "Too many comments, try again in a minute" },
      { status: 429, headers: { "Retry-After": String(limited.retryAfter) } },
    );
  }

  // Bots get a normal-looking answer and nothing is stored.
  if (input.spam) {
    return NextResponse.json(
      {
        comment: {
          id: crypto.randomUUID(),
          username: input.username,
          content: input.content,
          created_at: new Date().toISOString(),
          parent_id: input.parentId,
          like_count: 0,
          is_author: false,
          pinned: false,
        },
      },
      { status: 201 },
    );
  }

  // Replies go one level deep: the parent must be a visible top-level
  // comment on the same reel.
  if (input.parentId) {
    const { data: parent, error } = await supabase
      .from("reel_comments")
      .select("reel_id, parent_id, hidden")
      .eq("id", input.parentId)
      .maybeSingle();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    if (!parent || parent.reel_id !== reelId || parent.hidden) {
      return NextResponse.json({ error: "The comment you're replying to doesn't exist" }, { status: 400 });
    }
    if (parent.parent_id) {
      return NextResponse.json({ error: "Replies can't have replies" }, { status: 400 });
    }
  }

  const { data, error } = await supabase
    .from("reel_comments")
    .insert({ reel_id: reelId, username: input.username, content: input.content, parent_id: input.parentId })
    .select(COLUMNS)
    .single();

  // The parent vanished in between (FK), or broke the reply rules the
  // database also enforces (reel_comments_check_parent).
  if (error?.code === "23503" || error?.code === "23514") {
    return NextResponse.json({ error: "The comment you're replying to doesn't exist" }, { status: 400 });
  }
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ comment: data }, { status: 201 });
}

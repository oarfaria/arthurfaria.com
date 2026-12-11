import { supabase } from "@/lib/supabase";
import { NextRequest, NextResponse } from "next/server";
import { clientIp, createRateLimiter, isUuid } from "@/lib/comments";
import { voterId } from "@/lib/comment-voter";

type Params = { params: Promise<{ commentId: string }> };

// Liking is cheap to undo; 30 toggles a minute per IP is plenty.
const limitLikes = createRateLimiter({ limit: 30, windowMs: 60_000 });

// One like per visitor: liking twice does nothing, and unliking only removes
// this visitor's own like (see like_comment / unlike_comment).
async function change(req: NextRequest, { params }: Params, fn: "like_comment" | "unlike_comment") {
  const { commentId } = await params;
  if (!isUuid(commentId)) return NextResponse.json({ error: "Invalid comment id" }, { status: 400 });

  const ip = clientIp(req.headers);
  const limited = limitLikes(ip);
  if (!limited.ok) {
    return NextResponse.json(
      { error: "Too many likes, slow down" },
      { status: 429, headers: { "Retry-After": String(limited.retryAfter) } },
    );
  }

  const { data, error } = await supabase.rpc(fn, { p_comment_id: commentId, p_voter: voterId(ip) });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  // No row: the comment doesn't exist or is hidden.
  if (data === null) return NextResponse.json({ error: "Comment not found" }, { status: 404 });

  return NextResponse.json({ count: data });
}

export function POST(req: NextRequest, ctx: Params) {
  return change(req, ctx, "like_comment");
}

export function DELETE(req: NextRequest, ctx: Params) {
  return change(req, ctx, "unlike_comment");
}

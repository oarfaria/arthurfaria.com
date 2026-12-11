import { supabase } from "@/lib/supabase";
import { NextRequest, NextResponse } from "next/server";
import { parseReelIds } from "@/lib/comments";

// Visible comment counts for several reels at once (the feed's badges),
// grouped in the database.
export async function GET(req: NextRequest) {
  const ids = parseReelIds(req.nextUrl.searchParams.get("ids"));
  if (ids.length === 0) return NextResponse.json({ counts: {} });

  const { data, error } = await supabase.rpc("visible_comment_counts", { p_reel_ids: ids });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const counts: Record<string, number> = {};
  for (const row of data as { reel_id: string; count: number }[]) counts[row.reel_id] = Number(row.count);
  return NextResponse.json({ counts });
}

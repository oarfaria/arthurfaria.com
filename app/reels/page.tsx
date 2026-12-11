import type { Metadata } from "next";
import { FeedPage } from "../_feed/FeedPage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Reels · Arthur Faria" };

export default function ReelsPage() {
  return <FeedPage />;
}

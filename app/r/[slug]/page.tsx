import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getFeedEntryBySlug, type FeedEntry } from "@/content";
import { TWITTER } from "@/lib/site";
import { FeedPage } from "../../_feed/FeedPage";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

function describe(entry: FeedEntry): { title: string; description: string } {
  return { title: `${entry.repost.title} · saved from ${entry.repost.authorName}`, description: entry.repost.insight || entry.repost.originalText || "" };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const entry = await getFeedEntryBySlug(slug);
  if (!entry) return {};
  const { title, description } = describe(entry);
  return {
    title: `${title} · Arthur Faria`,
    description,
    // The image is this item's own card, from ./opengraph-image.tsx.
    openGraph: { title, description, url: `/r/${entry.slug}`, siteName: "Arthur Faria", type: "article" },
    twitter: { card: TWITTER.card, site: TWITTER.site, creator: TWITTER.creator, title, description },
  };
}

export default async function ReelPage({ params }: Props) {
  const { slug } = await params;
  const entry = await getFeedEntryBySlug(slug);
  if (!entry) notFound();
  return <FeedPage initial={entry} />;
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getFeedEntryBySlug, type FeedEntry } from "@/content";
import { OG_IMAGES, TWITTER } from "@/lib/site";
import { FeedPage } from "../../_feed/FeedPage";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

function describe(entry: FeedEntry): { title: string; description: string } {
  switch (entry.kind) {
    case "experience":
      return {
        title: `${entry.experience.company} · ${entry.experience.role}`,
        description:
          entry.experience.highlights[0] ?? `${entry.experience.role} at ${entry.experience.company}`,
      };
    case "education":
      return { title: entry.label, description: entry.education.description };
    case "repost":
      return { title: `${entry.repost.title} · repost of ${entry.repost.authorName}`, description: entry.repost.insight };
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const entry = getFeedEntryBySlug(slug);
  if (!entry) return {};
  const { title, description } = describe(entry);
  return {
    title: `${title} · Arthur Faria`,
    description,
    openGraph: { title, description, url: `/r/${entry.slug}`, siteName: "Arthur Faria", type: "website", images: OG_IMAGES },
    twitter: { ...TWITTER, title, description },
  };
}

export default async function ReelPage({ params }: Props) {
  const { slug } = await params;
  const entry = getFeedEntryBySlug(slug);
  if (!entry) notFound();
  return <FeedPage initial={entry} />;
}

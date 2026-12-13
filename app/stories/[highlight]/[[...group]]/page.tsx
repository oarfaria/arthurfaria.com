import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HighlightViewer } from "@/components/stories/HighlightViewer";
import { getHighlights } from "@/content";
import { OG_IMAGES, TWITTER } from "@/lib/site";

type Props = { params: Promise<{ highlight: string; group?: string[] }> };

export function generateStaticParams() {
  return getHighlights().flatMap((h) => [{ highlight: h.slug, group: [] }, ...h.groups.map((g) => ({ highlight: h.slug, group: [g.slug] }))]);
}

export const dynamicParams = false;

function find(highlight: string, group?: string[]) {
  const h = getHighlights().find((x) => x.slug === highlight);
  if (!h || (group && group.length > 1)) return undefined;
  const g = group?.[0] ? h.groups.find((x) => x.slug === group[0]) : h.groups[0];
  return g ? { highlight: h, group: g } : undefined;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { highlight, group } = await params;
  const found = find(highlight, group);
  if (!found) return {};
  const title = `${found.group.name} · ${found.highlight.label} · Arthur Faria`;
  const description = found.group.project?.description ?? found.group.subtitle;
  const url = `/stories/${found.highlight.slug}/${found.group.slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: "Arthur Faria", type: "website", images: OG_IMAGES },
    twitter: { ...TWITTER, title, description },
  };
}

// A profile highlight's stories (`/stories/projects`, `/stories/projects/rently`).
export default async function StoriesPage({ params }: Props) {
  const { highlight, group } = await params;
  const found = find(highlight, group);
  if (!found) notFound();
  return <HighlightViewer highlights={getHighlights()} start={{ highlight: found.highlight.slug, group: found.group.slug }} />;
}

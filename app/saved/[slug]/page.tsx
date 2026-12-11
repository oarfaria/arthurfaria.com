import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MobileNav, Sidebar } from "@/components/Sidebar";
import { SavedDetail } from "@/components/saved/SavedDetail";
import { getSavedDetail, getSavedSlugs } from "@/content";
import { OG_IMAGES, TWITTER } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

// Every published item is prerendered; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return getSavedSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const detail = getSavedDetail(slug);
  if (!detail) return {};
  const { repost } = detail.card;
  const title = `${repost.title} · saved by Arthur Faria`;
  return {
    title,
    description: repost.insight,
    openGraph: { title, description: repost.insight, url: `/saved/${slug}`, siteName: "Arthur Faria", type: "article", images: OG_IMAGES },
    twitter: { ...TWITTER, title, description: repost.insight },
  };
}

export default async function SavedItemPage({ params }: Props) {
  const { slug } = await params;
  const detail = getSavedDetail(slug);
  if (!detail) notFound();
  return (
    <>
      <Sidebar />
      <main className="md:pl-[76px]">
        <SavedDetail detail={detail} />
      </main>
      <div className="fixed inset-x-0 bottom-0 z-40 md:hidden">
        <MobileNav />
      </div>
    </>
  );
}

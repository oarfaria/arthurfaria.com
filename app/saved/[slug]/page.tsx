import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MobileNav, Sidebar } from "@/components/Sidebar";
import { SavedDetail } from "@/components/saved/SavedDetail";
import { getSavedDetail, getSavedSlugs } from "@/content";
import { OG_IMAGES, TWITTER } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

// Published items are prerendered at build; one published later from the
// panel is rendered on its first visit. Anything else is a 404.
export async function generateStaticParams() {
  return (await getSavedSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const detail = await getSavedDetail(slug);
  if (!detail) return {};
  const { repost } = detail.card;
  const title = `${repost.title} · saved by Arthur Faria`;
  return {
    title,
    description: repost.insight || repost.originalText || undefined,
    openGraph: { title, description: repost.insight || repost.originalText || undefined, url: `/saved/${slug}`, siteName: "Arthur Faria", type: "article", images: OG_IMAGES },
    twitter: { ...TWITTER, title, description: repost.insight || repost.originalText || undefined },
  };
}

export default async function SavedItemPage({ params }: Props) {
  const { slug } = await params;
  const detail = await getSavedDetail(slug);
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

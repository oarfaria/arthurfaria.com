import type { Metadata } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { MobileNav, Sidebar } from "@/components/Sidebar";
import { Mural } from "@/components/mural/Mural";
import { getMuralCards, getMuralCategories } from "@/content";
import { getSubstackPosts } from "@/lib/substack";
import { OG_IMAGES, TWITTER } from "@/lib/site";

const description = "What I saved from other people, my projects and my posts, all on one wall.";

// The home page: the mural. The site's title and share card come from the layout.
export const metadata: Metadata = {
  description,
  openGraph: { description, url: "/", siteName: "Arthur Faria", type: "website", images: OG_IMAGES },
  twitter: { ...TWITTER, description },
};

// Refreshed hourly, like the profile, so new Substack posts show up.
export const revalidate = 3600;

export default async function HomePage() {
  const articles = await getSubstackPosts(12, {
    onError: process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD ? "empty" : "throw",
  });
  const [cards, categories] = await Promise.all([getMuralCards(articles), getMuralCategories()]);

  return (
    <>
      <Sidebar />
      <div aria-hidden="true" className="mural-sky pointer-events-none fixed inset-0 -z-10">
        <span />
        <span />
      </div>
      <main className="min-h-dvh pb-24 md:pb-12 md:pl-[76px]">
        <h1 className="sr-only">Mural</h1>
        <Mural cards={cards} categories={categories} />
      </main>
      <div className="fixed inset-x-0 bottom-0 z-40 md:hidden">
        <MobileNav />
      </div>
    </>
  );
}

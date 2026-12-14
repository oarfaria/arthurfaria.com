import type { Metadata } from "next";
import { MobileNav, Sidebar } from "@/components/Sidebar";
import { profile } from "@/content/profile";
import { Suspense } from "react";
import { ProfileTabs, ProfileTabsView } from "@/components/profile/ProfileTabs";
import { ProfileHeader } from "@/components/profile/ProfileHeader";
import { getGridTiles, getProjectCount, getReelTiles } from "@/content";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { getSubstackPosts } from "@/lib/substack";

export const metadata: Metadata = {
  title: `${profile.name} (@${profile.username})`,
};

// Static profile, refreshed hourly so new Substack posts show up.
export const revalidate = 3600;

export default async function ProfilePage() {
  // At build an outage just ships an empty grid; on revalidation it throws so
  // Next keeps the last good page.
  const articles = await getSubstackPosts(6, {
    onError: process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD ? "empty" : "throw",
  });
  const tiles = getGridTiles(articles);
  const reels = await getReelTiles();

  return (
    <>
      <Sidebar />
      <main className="min-h-dvh pb-24 md:pb-12 md:pl-[76px]">
        <div className="mx-auto flex max-w-[935px] flex-col gap-8 px-4 pt-6 md:gap-12 md:px-5 md:pt-12">
          <ProfileHeader projectCount={getProjectCount()} />
          {/* The page is static; the tab comes from `?tab=` on the client. */}
          <Suspense fallback={<ProfileTabsView tab="posts" tiles={tiles} reels={reels} />}>
            <ProfileTabs tiles={tiles} reels={reels} />
          </Suspense>
        </div>
      </main>
      <div className="fixed inset-x-0 bottom-0 z-40 md:hidden">
        <MobileNav />
      </div>
    </>
  );
}

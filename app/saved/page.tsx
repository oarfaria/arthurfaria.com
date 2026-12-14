import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { MobileNav, Sidebar } from "@/components/Sidebar";
import { SavedBoard, SavedGrid } from "@/components/saved/SavedBoard";
import { getSavedBoard } from "@/content";
import { profile } from "@/content/profile";
import { OG_IMAGES, TWITTER } from "@/lib/site";

const description = "Threads, articles and videos by other people that I saved, each with why it stuck with me.";

export const metadata: Metadata = {
  title: "Saved · Arthur Faria",
  description,
  openGraph: { title: "Saved · Arthur Faria", description, url: "/saved", siteName: "Arthur Faria", type: "website", images: OG_IMAGES },
  twitter: { ...TWITTER, title: "Saved · Arthur Faria", description },
};

function formatDate(date: string): string {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  );
}

// Static, rebuilt when the panel changes a saved item. Filters live in the URL and
// are applied on the client.
export default async function SavedPage() {
  const board = await getSavedBoard();
  const count = board.cards.length;

  return (
    <>
      <Sidebar />
      <main className="min-h-dvh pb-24 md:pb-12 md:pl-[76px]">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-4 px-4 pt-2 md:gap-6 md:px-8 md:pt-8">
          <header className="flex items-center gap-2 md:gap-3">
            <Link href="/profile" aria-label="Back to profile" className="-ml-2 flex h-11 w-11 items-center justify-center text-foreground md:hidden">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden="true">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </Link>
            <Image src="/Profile.jpg" alt="" width={40} height={40} className="hidden h-10 w-10 rounded-full object-cover md:block" />
            <div className="flex flex-col">
              <h1 className="text-lg font-bold text-foreground md:text-[15px]">
                <span className="hidden md:inline">{profile.username} · </span>Saved
              </h1>
              <p className="hidden text-xs text-muted md:block">
                {count} {count === 1 ? "reference" : "references"}
                {board.updatedAt && ` · updated ${formatDate(board.updatedAt)}`}
              </p>
            </div>
          </header>

          {/* Reading ?category= and ?q= needs the client; the static HTML
              has every card. */}
          <Suspense fallback={<SavedGrid cards={board.cards} />}>
            <SavedBoard board={board} />
          </Suspense>
        </div>
      </main>
      <div className="fixed inset-x-0 bottom-0 z-40 md:hidden">
        <MobileNav />
      </div>
    </>
  );
}

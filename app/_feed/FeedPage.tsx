import Link from "next/link";
import { Sidebar, MobileNav } from "@/components/Sidebar";
import { ReelsFeed, ReelData } from "@/components/ReelsFeed";
import { ReelRepost, RepostCaption } from "@/components/ReelRepost";
import { getFeed, type FeedEntry } from "@/content";

function toReel(entry: FeedEntry): ReelData {
  return {
    id: entry.reelId,
    slug: entry.slug,
    label: entry.label,
    hasVideo: false,
    caption: <RepostCaption repost={entry.repost} />,
    content: <ReelRepost repost={entry.repost} />,
  };
}

// Fisher–Yates, on every request (the routes are dynamic).
function shuffle<T>(items: T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// The reels feed, shared by `/reels` and `/r/[slug]`: everything I saved, in
// a new random order each visit. A reel's own link always opens on it.
export async function FeedPage({ initial }: { initial?: FeedEntry } = {}) {
  const rest = shuffle((await getFeed()).filter((entry) => entry.reelId !== initial?.reelId));
  const feed = initial ? [initial, ...rest] : rest;

  if (feed.length === 0) {
    return (
      <>
        <Sidebar />
        <main className="flex min-h-dvh flex-col items-center justify-center gap-3 px-6 pb-24 text-center md:pl-[76px]">
          <h1 className="text-2xl font-extrabold text-foreground">No reels yet</h1>
          <p className="max-w-sm text-sm text-muted">Videos and posts I saved, with what I took from them, will show up here.</p>
          <Link href="/profile" className="mt-2 text-sm font-semibold text-accent">Back to profile</Link>
        </main>
        <div className="fixed inset-x-0 bottom-0 z-40 md:hidden">
          <MobileNav />
        </div>
      </>
    );
  }

  return (
    <ReelsFeed
      reels={feed.map(toReel)}
      initialReelId={initial?.reelId}
      sidebar={<Sidebar key="sidebar" />}
      mobileNav={<MobileNav key="mobile-nav" />}
    />
  );
}

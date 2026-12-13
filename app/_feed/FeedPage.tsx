import { Sidebar, MobileNav } from "@/components/Sidebar";
import { ReelsFeed, ReelData } from "@/components/ReelsFeed";
import { ReelCaption } from "@/components/ReelCaption";
import { ReelRepost, RepostCaption } from "@/components/ReelRepost";
import { ReelVideo } from "@/components/ReelVideo";
import { getFeed, type FeedEntry } from "@/content";
import { optimizeVideo, videoGlow, videoTitle } from "@/content/media";

function toReel(entry: FeedEntry): ReelData {
  const base = { id: entry.reelId, slug: entry.slug, label: entry.label };
  switch (entry.kind) {
    case "education":
      return {
        ...base,
        description: entry.education.description,
        hasVideo: true,
        glow: videoGlow(entry.education.videoUrl),
        caption: (
          <ReelCaption
            eyebrow="Education"
            title="PUC Minas"
            text={entry.education.description}
            description={
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-white/40">Education</p>
                <h2 className="mt-2 text-lg font-black tracking-tight">PUC Minas</h2>
                <p className="mt-3 text-sm leading-relaxed text-white/90">{entry.education.description}</p>
              </div>
            }
            audio={videoTitle(entry.education.videoUrl)}
          />
        ),
        content: <ReelVideo src={optimizeVideo(entry.education.videoUrl)} />,
      };
    case "repost":
      return {
        ...base,
        hasVideo: false,
        caption: <RepostCaption repost={entry.repost} />,
        content: <ReelRepost repost={entry.repost} />,
      };
  }
}

// The reels feed, shared by `/reels` and `/r/[slug]`. A deep-linked reel
// that isn't in the feed (a repost without show_in_feed) opens first.
export function FeedPage({ initial }: { initial?: FeedEntry } = {}) {
  const feed = getFeed();
  if (initial && !feed.some((entry) => entry.reelId === initial.reelId)) feed.unshift(initial);
  const reels = feed.map(toReel);

  return (
    <ReelsFeed
      reels={reels}
      initialReelId={initial?.reelId}
      sidebar={<Sidebar key="sidebar" />}
      mobileNav={<MobileNav key="mobile-nav" />}
    />
  );
}

import { Sidebar, MobileNav } from "@/components/Sidebar";
import { ReelsFeed, ReelData } from "@/components/ReelsFeed";
import { ReelCaption } from "@/components/ReelCaption";
import { ReelExperience, StackHashtags } from "@/components/ReelExperience";
import { ReelRepost, RepostCaption } from "@/components/ReelRepost";
import { ReelVideo } from "@/components/ReelVideo";
import { getFeed, type FeedEntry } from "@/content";
import { experienceVideo, optimizeVideo, videoGlow, videoTitle } from "@/content/media";

function toReel(entry: FeedEntry, ctx: { nextVideo: () => string | undefined }): ReelData {
  const base = { id: entry.reelId, slug: entry.slug, label: entry.label };
  switch (entry.kind) {
    case "experience": {
      const src = ctx.nextVideo();
      const { role, company, period, highlights, stack } = entry.experience;
      const audio = src ? videoTitle(src) : undefined;
      return {
        ...base,
        hasVideo: Boolean(src),
        glow: src ? videoGlow(src) : undefined,
        caption: (
          <ReelCaption
            eyebrow="Experience"
            title={company}
            subtitle={`${role} · ${period}`}
            text={highlights[0] ?? role}
            hasMore={highlights.length > 1}
            tags={<StackHashtags stack={stack} />}
            audio={audio}
          />
        ),
        content: (
          <ReelExperience
            role={role}
            company={company}
            period={period}
            highlights={highlights}
            stack={stack}
            video={src ? <ReelVideo src={src} eagerPreload /> : undefined}
            audio={audio}
          />
        ),
      };
    }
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
  let videoIndex = 0;
  // One brainrot clip per experience reel, in feed order (see experienceVideo).
  const nextVideo = () => experienceVideo(videoIndex++);

  const reels = feed.map((entry) => toReel(entry, { nextVideo }));

  return (
    <ReelsFeed
      reels={reels}
      initialReelId={initial?.reelId}
      sidebar={<Sidebar key="sidebar" />}
      mobileNav={<MobileNav key="mobile-nav" />}
    />
  );
}

import { Sidebar, MobileNav } from "@/components/Sidebar";
import { ReelsFeed, ReelData } from "@/components/ReelsFeed";
import { ReelCaption } from "@/components/ReelCaption";
import { ReelExperience, StackHashtags } from "@/components/ReelExperience";
import { ReelVideo } from "@/components/ReelVideo";
import { ReelContact } from "@/components/ReelContact";
import { getFeed, type FeedEntry } from "@/content";
import { experienceVideo, optimizeVideo, videoTitle } from "@/content/media";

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
    case "contact":
      return { ...base, content: <ReelContact /> };
  }
}

// The reels feed, shared by `/reels` and `/r/[slug]`.
export function FeedPage({ initialReelId }: { initialReelId?: string } = {}) {
  const feed = getFeed();
  let videoIndex = 0;
  // One brainrot clip per experience reel, in feed order (see experienceVideo).
  const nextVideo = () => experienceVideo(videoIndex++);

  const reels = feed.map((entry) => toReel(entry, { nextVideo }));

  return (
    <ReelsFeed
      reels={reels}
      initialReelId={initialReelId}
      sidebar={<Sidebar key="sidebar" />}
      mobileNav={<MobileNav key="mobile-nav" />}
    />
  );
}

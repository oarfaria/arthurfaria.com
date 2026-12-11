import { Sidebar, MobileNav } from "@/components/Sidebar";
import { ReelsFeed, ReelData } from "@/components/ReelsFeed";
import { ReelExperience } from "@/components/ReelExperience";
import { ReelVideo } from "@/components/ReelVideo";
import { ReelContact } from "@/components/ReelContact";
import { ReelProjects } from "@/components/ReelProjects";
import { getFeed, type FeedEntry } from "@/content";
import { experienceVideo, optimizeVideo } from "@/content/media";

function toReel(entry: FeedEntry, ctx: { nextVideo: () => string | undefined }): ReelData {
  const base = { id: entry.reelId, slug: entry.slug, label: entry.label };
  switch (entry.kind) {
    case "experience": {
      const src = ctx.nextVideo();
      const { role, company, period, highlights, stack } = entry.experience;
      return {
        ...base,
        content: (
          <ReelExperience
            role={role}
            company={company}
            period={period}
            highlights={highlights}
            stack={stack}
            video={src ? <ReelVideo src={src} eagerPreload /> : undefined}
          />
        ),
      };
    }
    case "projects":
      return { ...base, content: <ReelProjects title={entry.title} projects={entry.projects} /> };
    case "education":
      return {
        ...base,
        description: entry.education.description,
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

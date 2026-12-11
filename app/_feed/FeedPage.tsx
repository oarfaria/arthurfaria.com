import { Sidebar, MobileNav } from "@/components/Sidebar";
import { ReelsFeed, ReelData } from "@/components/ReelsFeed";
import { ReelWelcome } from "@/components/ReelWelcome";
import { ReelExperience } from "@/components/ReelExperience";
import { ReelVideo } from "@/components/ReelVideo";
import { ReelContact } from "@/components/ReelContact";
import { ReelProjects } from "@/components/ReelProjects";
import { getFeed, getProjectCount, type FeedEntry, type SubstackPost } from "@/content";
import { optimizeVideo, randomBrainrotVideos } from "@/content/media";
import { getSubstackPosts } from "@/lib/substack";

function toReel(entry: FeedEntry, ctx: { posts: SubstackPost[]; nextVideo: () => string }): ReelData {
  const base = { id: entry.reelId, slug: entry.slug, label: entry.label };
  switch (entry.kind) {
    case "welcome":
      return { ...base, content: <ReelWelcome posts={ctx.posts} projectCount={getProjectCount()} /> };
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

// The reels feed, shared by `/` and `/r/[slug]`. Routes using it must be
// dynamic: it picks random brainrot clips per request.
export async function FeedPage({ initialReelId }: { initialReelId?: string } = {}) {
  const feed = getFeed();
  const experienceCount = feed.filter((entry) => entry.kind === "experience").length;
  const videos = randomBrainrotVideos(experienceCount);
  let videoIndex = 0;
  // A random brainrot clip per experience reel, in feed order. Clips repeat
  // only if experiences ever outnumber BRAINROT_VIDEOS.
  const nextVideo = () => videos[videoIndex++ % videos.length];
  const posts = await getSubstackPosts(6);

  const reels = feed.map((entry) => toReel(entry, { posts, nextVideo }));
  const firstReelId = feed.find((entry) => entry.kind !== "welcome")?.reelId ?? feed[0].reelId;

  return (
    <ReelsFeed
      reels={reels}
      initialReelId={initialReelId}
      sidebar={<Sidebar key="sidebar" firstReelId={firstReelId} />}
      mobileNav={<MobileNav key="mobile-nav" firstReelId={firstReelId} />}
    />
  );
}

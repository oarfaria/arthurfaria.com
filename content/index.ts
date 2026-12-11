import { education } from "./education";
import { experiences } from "./experiences";
import { projects } from "./projects";
import { experienceVideo, videoThumbnail } from "./media";
import { getPublishedSaved } from "./saved";
import type { FeedEntry, GridTile, ProjectPost, SubstackPost } from "./types";

export type * from "./types";

// Content invariants, checked once at module load so a bad edit fails the
// build instead of 500-ing the home page at request time.
function validateContent() {
  const postSlugs = [...experiences.map((e) => e.slug), ...projects.map((p) => p.slug), education.slug];
  const duplicate = postSlugs.find((slug, i) => postSlugs.indexOf(slug) !== i);
  if (duplicate) throw new Error(`Duplicate post slug "${duplicate}"`);
  const reelSlugs = getFeed().map((entry) => entry.slug);
  const duplicateReel = reelSlugs.find((slug, i) => reelSlugs.indexOf(slug) !== i);
  if (duplicateReel) throw new Error(`Duplicate reel slug "${duplicateReel}"`);
  // Reels and project posts share the likes/comments tables, so their ids
  // must not collide.
  const reelIds = [...getFeed().map((entry) => entry.reelId), ...projects.map((p) => p.reelId)];
  const duplicateId = reelIds.find((id, i) => reelIds.indexOf(id) !== i);
  if (duplicateId) throw new Error(`Duplicate reelId "${duplicateId}"`);
}
// The reels feed, in display order.
export function getFeed(): FeedEntry[] {
  return [
    ...experiences.map((experience) => ({
      kind: "experience" as const,
      reelId: experience.reelId,
      slug: experience.slug,
      label: experience.label,
      experience,
    })),
    {
      kind: "education",
      reelId: education.reelId,
      slug: education.slug,
      label: education.label,
      education,
    },
  ];
}

// The GitHub social preview card, standing in for missing screenshots.
function githubPreview(githubUrl: string): string {
  const repo = new URL(githubUrl).pathname.replace(/^\/|\/$/g, "");
  return `https://opengraph.githubassets.com/1/${repo}`;
}

// A project as a carousel post: cover card, then screenshots (or the repo's
// preview card when there are none).
export function getProjectPost(slug: string): ProjectPost | undefined {
  const index = projects.findIndex((p) => p.slug === slug);
  if (index === -1) return undefined;
  const project = projects[index];
  const images = project.images?.length ? project.images : [githubPreview(project.github)];
  return {
    project,
    slides: [
      { kind: "cover" },
      ...images.map((src, i) => ({ kind: "image" as const, src, alt: `${project.name} screenshot ${i + 1}` })),
    ],
    prevSlug: projects[index - 1]?.slug ?? null,
    nextSlug: projects[index + 1]?.slug ?? null,
  };
}

export function getProjectSlugs(): string[] {
  return projects.map((p) => p.slug);
}

// The profile grid: experiences, projects, education, then Substack articles.
export function getGridTiles(articles: SubstackPost[]): GridTile[] {
  return [
    ...experiences.map((e, i): GridTile => ({
      key: `reel-${e.slug}`,
      href: `/r/${e.slug}`,
      external: false,
      kind: "reel",
      title: e.company,
      caption: e.role,
      image: videoThumbnail(experienceVideo(i)),
    })),
    ...projects.map((p): GridTile => ({
      key: `project-${p.slug}`,
      href: `/p/${p.slug}`,
      external: false,
      kind: "project",
      title: p.name,
      caption: p.description,
      image: null,
      language: p.language,
    })),
    {
      key: `reel-${education.slug}`,
      href: `/r/${education.slug}`,
      external: false,
      kind: "reel",
      title: "PUC Minas",
      caption: education.description,
      image: videoThumbnail(education.videoUrl),
    },
    ...articles.map((a, i): GridTile => ({
      key: `article-${i}-${a.link}`,
      href: a.link,
      external: true,
      kind: "article",
      title: a.title,
      caption: "Substack",
      image: a.image,
    })),
  ];
}

// The Reposts tab: other people's content I saved, with my take.
// Until the repost reel exists (#14) a tile opens the original.
export function getRepostTiles(): GridTile[] {
  return getPublishedSaved().map((item) => ({
    key: `repost-${item.id}`,
    href: item.source_url,
    external: true,
    kind: "repost",
    title: item.title,
    caption: item.insight,
    image: item.poster_url,
    author: item.author,
  }));
}

// Where each profile highlight opens, derived from content so a renamed
// slug can't silently 404.
export function getHighlightSlugs() {
  return {
    experience: experiences[0].slug,
    // Projects are posts now: the highlight opens the first one.
    projects: projects[0].slug,
    education: education.slug,
  };
}

export function getProjectCount(): number {
  return projects.length;
}

export function getFeedEntryBySlug(slug: string): FeedEntry | undefined {
  return getFeed().find((entry) => entry.slug === slug);
}

validateContent();

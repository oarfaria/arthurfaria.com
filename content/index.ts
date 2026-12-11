import { education } from "./education";
import { experiences } from "./experiences";
import { projectPages, projects } from "./projects";
import type { FeedEntry, PostSummary, Project } from "./types";

export type * from "./types";

// Content invariants, checked once at module load so a bad edit fails the
// build instead of 500-ing the home page at request time.
function validateContent() {
  const projectSlugs = new Set(projects.map((p) => p.slug));
  const paged = projectPages.flatMap((page) => page.projectSlugs);
  for (const slug of paged) {
    if (!projectSlugs.has(slug)) throw new Error(`projectPages references unknown project "${slug}"`);
  }
  for (const slug of projectSlugs) {
    const count = paged.filter((s) => s === slug).length;
    if (count !== 1) throw new Error(`Project "${slug}" must be on exactly one projects page (found ${count})`);
  }
  const postSlugs = [...experiences.map((e) => e.slug), ...projects.map((p) => p.slug), education.slug];
  const duplicate = postSlugs.find((slug, i) => postSlugs.indexOf(slug) !== i);
  if (duplicate) throw new Error(`Duplicate post slug "${duplicate}"`);
  const reelSlugs = getFeed().map((entry) => entry.slug);
  const duplicateReel = reelSlugs.find((slug, i) => reelSlugs.indexOf(slug) !== i);
  if (duplicateReel) throw new Error(`Duplicate reel slug "${duplicateReel}"`);
  const reelIds = getFeed().map((entry) => entry.reelId);
  const duplicateId = reelIds.find((id, i) => reelIds.indexOf(id) !== i);
  if (duplicateId) throw new Error(`Duplicate reelId "${duplicateId}"`);
}
const projectsBySlug = new Map<string, Project>(projects.map((p) => [p.slug, p]));
const projectBySlug = (slug: string): Project => projectsBySlug.get(slug)!;

// The reels feed, in display order.
export function getFeed(): FeedEntry[] {
  return [
    { kind: "welcome", reelId: "welcome", slug: "welcome", label: "Welcome" },
    ...experiences.map((experience) => ({
      kind: "experience" as const,
      reelId: experience.reelId,
      slug: experience.slug,
      label: experience.label,
      experience,
    })),
    ...projectPages.map((page) => ({
      kind: "projects" as const,
      reelId: page.reelId,
      slug: page.slug,
      label: "Projects",
      title: page.title,
      projects: page.projectSlugs.map(projectBySlug),
    })),
    {
      kind: "education",
      reelId: education.reelId,
      slug: education.slug,
      label: education.label,
      education,
    },
    { kind: "contact", reelId: "contact", slug: "contact", label: "Contact" },
  ];
}

// Everything that can appear as a post in the profile grid.
export function getPosts(): PostSummary[] {
  // validateContent() guarantees every project is on exactly one page.
  const projectReelId = (slug: string) =>
    projectPages.find((page) => page.projectSlugs.includes(slug))!.reelId;

  return [
    ...experiences.map((e) => ({
      kind: "experience" as const,
      slug: e.slug,
      title: e.company,
      subtitle: `${e.role} · ${e.period}`,
      reelId: e.reelId,
    })),
    ...projects.map((p) => ({
      kind: "project" as const,
      slug: p.slug,
      title: p.name,
      subtitle: p.description,
      reelId: projectReelId(p.slug),
    })),
    {
      kind: "education" as const,
      slug: education.slug,
      title: education.label,
      subtitle: education.description,
      reelId: education.reelId,
    },
  ];
}

export function getProjectCount(): number {
  return projects.length;
}

export function getPostBySlug(slug: string): PostSummary | undefined {
  return getPosts().find((post) => post.slug === slug);
}

export function getFeedEntryBySlug(slug: string): FeedEntry | undefined {
  return getFeed().find((entry) => entry.slug === slug);
}

export function getFeedEntryByReelId(reelId: string): FeedEntry | undefined {
  return getFeed().find((entry) => entry.reelId === reelId);
}

validateContent();

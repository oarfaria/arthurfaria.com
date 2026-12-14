import { education } from "./education";
import { experiences } from "./experiences";
import { projects } from "./projects";
import { videoThumbnail } from "./media";
import { getPublishedSaved, getSavedCategories, type SavedItem } from "./saved";
import type { Experience, FeedEntry, GridTile, Highlight, MuralCard, MuralCategory, Project, ProjectPost, Repost, SavedBoard, SavedDetail, StoryGroup, SubstackPost } from "./types";

export type * from "./types";
import type { SearchItem } from "@/lib/search";
import type { UpdateItem } from "@/lib/updates";
import { siteUpdates } from "./updates";

// Content invariants, checked once at module load so a bad edit fails the
// build instead of 500-ing the home page at request time.
function validateContent() {
  const postSlugs = [...experiences.map((e) => e.slug), ...projects.map((p) => p.slug), education.slug];
  const duplicate = postSlugs.find((slug, i) => postSlugs.indexOf(slug) !== i);
  if (duplicate) throw new Error(`Duplicate post slug "${duplicate}"`);
  // Slugs go into URLs and next.config.ts's redirect pattern as they are.
  const badSlug = postSlugs.find((slug) => !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug));
  if (badSlug) throw new Error(`Post slug "${badSlug}" must be kebab-case`);
  // Posts and stories share the likes/comments tables with the saved items'
  // reels, so their ids must not collide. Saved reels are "saved-<id>", and
  // the database keeps those unique.
  const reelIds = [
    ...getPosts().map((p) => p.reelId),
    ...getHighlights().flatMap((h) => h.groups.map((g) => g.reelId)),
  ];
  const duplicateId = reelIds.find((id, i) => reelIds.indexOf(id) !== i);
  if (duplicateId) throw new Error(`Duplicate reelId "${duplicateId}"`);
  const savedLike = reelIds.find((id) => id.startsWith("saved-"));
  if (savedLike) throw new Error(`reelId "${savedLike}" is reserved for saved items`);
}
const SOURCE_LABELS: Record<SavedItem["source"], string> = {
  x: "X",
  youtube: "YouTube",
  instagram: "Instagram",
  tiktok: "TikTok",
  linkedin: "LinkedIn",
  web: "the web",
};

const KIND_LABELS: Record<SavedItem["kind"], string> = {
  post: "Post",
  thread: "Thread",
  video: "Video",
  image: "Image",
  article: "Article",
};

function timeAgo(date: string, now = new Date()): string {
  const days = Math.round((now.getTime() - new Date(`${date}T00:00:00Z`).getTime()) / 86_400_000);
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  if (days < 7) return rtf.format(-Math.max(days, 0), "day");
  if (days < 30) return rtf.format(-Math.round(days / 7), "week");
  if (days < 365) return rtf.format(-Math.round(days / 30), "month");
  return rtf.format(-Math.round(days / 365), "year");
}

function toRepost(item: SavedItem): Repost {
  // The importer writes X authors as "Name (@handle)".
  const match = item.author?.match(/^(.*?)\s*\((@[^)]+)\)$/);
  const authorName = (match ? match[1] : item.author) || new URL(item.source_url).hostname.replace(/^www\./, "");
  const sourceLabel = item.source === "web" ? new URL(item.source_url).hostname.replace(/^www\./, "") : SOURCE_LABELS[item.source];
  return {
    title: item.title,
    insight: item.insight,
    originalText: item.original_text,
    authorName,
    handle: match ? match[2] : null,
    sourceUrl: item.source_url,
    sourceLabel,
    cta: item.source === "web" ? "Open original" : `Open on ${sourceLabel}`,
    kind: item.kind,
    kindLabel: KIND_LABELS[item.kind],
    category: item.category,
    posterUrl: item.poster_url,
    colors: item.colors,
    isMedia: Boolean(item.poster_url) && (item.kind === "video" || item.kind === "image"),
    savedAgo: timeAgo(item.saved_at),
  };
}

// The reels: everything I saved, newest first (the feed shuffles them).
export async function getFeed(): Promise<FeedEntry[]> {
  return (await getPublishedSaved()).map((item) => ({
    kind: "repost" as const,
    reelId: `saved-${item.id}`,
    slug: item.slug,
    label: item.title,
    repost: toRepost(item),
  }));
}

function savedBadge(item: SavedItem): string {
  if (item.kind === "video") return "▶";
  if (item.media_count > 1) return `1/${item.media_count}`;
  if (item.kind === "image") return "IMG";
  if (item.source === "x") return "X";
  if (item.source === "web") return "WEB";
  return SOURCE_LABELS[item.source].toUpperCase();
}

// Everything published, newest first, for the saved board. Its filters are
// the categories in use, in the panel's order and with their own colours.
export async function getSavedBoard(): Promise<SavedBoard> {
  const [items, allCategories] = await Promise.all([getPublishedSaved(), getSavedCategories()]);
  const used = new Set(items.map((item) => item.category));
  const categories = allCategories.filter((c) => used.has(c.name)).map(({ name, color }) => ({ name, color }));
  return {
    cards: items.map((item) => ({
      id: item.id,
      slug: item.slug,
      repost: toRepost(item),
      badge: savedBadge(item),
      savedAt: item.saved_at,
      reelId: `saved-${item.id}`,
      mediaCount: item.media_count,
    })),
    categories,
    updatedAt: items[0]?.saved_at ?? null,
  };
}

export async function getSavedDetail(slug: string): Promise<SavedDetail | undefined> {
  const { cards } = await getSavedBoard();
  const index = cards.findIndex((card) => card.slug === slug);
  if (index === -1) return undefined;
  return {
    card: cards[index],
    index,
    total: cards.length,
    prevSlug: cards[index - 1]?.slug ?? null,
    nextSlug: cards[index + 1]?.slug ?? null,
    items: cards.map((card) => ({ slug: card.slug, title: card.repost.title })),
  };
}

export async function getSavedSlugs(): Promise<string[]> {
  return (await getPublishedSaved()).map((item) => item.slug);
}

// An experience drawn as a post: the same carousel as a project's.
function experiencePost(e: Experience): Project {
  return {
    reelId: e.reelId,
    slug: e.slug,
    name: e.label,
    description: `${e.role} · ${e.period}. ${e.highlights[0]}.`,
    language: e.stack[0],
    github: e.website,
    linkLabel: "Website",
    theme: e.theme,
    cover: e.cover,
    coverScene: e.coverScene,
    slides: e.slides,
  };
}

// Every carousel post: the experiences, pinned to the grid. Projects are
// stories now (getHighlights).
function getPosts(): Project[] {
  return experiences.map(experiencePost);
}

// The profile's highlights, played in this order, one after the other: each
// project is a group of stories (its slides), then my education.
export function getHighlights(): Highlight[] {
  const projectGroups = projects.map(
    (project): StoryGroup => ({
      highlight: "projects",
      slug: project.slug,
      reelId: project.reelId,
      name: project.name,
      subtitle: project.language,
      avatar: project.avatar ?? null,
      theme: project.theme,
      project,
      items: [project.coverScene ? { kind: "scene" as const, scene: project.coverScene } : { kind: "cover" as const }, ...project.slides].map((slide) => ({
        kind: "slide" as const,
        slide,
      })),
      link: project.github ? { label: project.linkLabel ?? "GitHub", href: project.github } : null,
    }),
  );
  const educationGroup: StoryGroup = {
    highlight: "education",
    slug: education.slug,
    reelId: education.reelId,
    name: "PUC Minas",
    subtitle: "B.Sc. Software Engineering",
    avatar: null,
    theme: { background: "#000000", foreground: "#ffffff" },
    project: null,
    items: [{ kind: "video", src: education.videoUrl, poster: videoThumbnail(education.videoUrl), caption: education.description }],
    link: null,
  };
  return [
    { slug: "projects", label: "Projects", groups: projectGroups },
    { slug: "education", label: "Education", groups: [educationGroup] },
  ];
}

// A post: its cover, then its own slides.
export function getProjectPost(slug: string): ProjectPost | undefined {
  const posts = getPosts();
  const index = posts.findIndex((p) => p.slug === slug);
  if (index === -1) return undefined;
  const project = posts[index];
  return {
    project,
    slides: [project.coverScene ? { kind: "scene", scene: project.coverScene } : { kind: "cover" }, ...project.slides],
    prevSlug: posts[index - 1]?.slug ?? null,
    nextSlug: posts[index + 1]?.slug ?? null,
  };
}

export function getProjectSlugs(): string[] {
  return getPosts().map((p) => p.slug);
}

// The profile grid: experiences (pinned), then Substack articles.
export function getGridTiles(articles: SubstackPost[]): GridTile[] {
  const tiles: GridTile[] = [
    ...getPosts().map((p): GridTile => ({
      key: `project-${p.slug}`,
      href: `/p/${p.slug}`,
      external: false,
      kind: "project",
      title: p.name,
      caption: p.description,
      image: null,
      project: { name: p.name, theme: p.theme, cover: p.cover },
      pinned: true,
    })),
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
  // Pinned tiles open the grid, like Instagram's (a stable sort keeps the rest in order).
  return [...tiles.filter((t) => t.pinned), ...tiles.filter((t) => !t.pinned)];
}

// How long a saved item counts as new on the mural.
const NEW_DAYS = 30;

function isRecent(savedAt: string): boolean {
  return Date.now() - new Date(`${savedAt}T00:00:00Z`).getTime() <= NEW_DAYS * 86_400_000;
}

// The home mural: saved items, projects and posts taken in turn, so every
// stretch of it mixes the three. Saved items open their reel.
export async function getMuralCards(articles: SubstackPost[]): Promise<MuralCard[]> {
  const saved = (await getPublishedSaved()).map((item): MuralCard => {
    const repost = toRepost(item);
    return {
      key: `saved-${item.id}`,
      kind: "saved",
      href: `/r/${item.slug}`,
      external: false,
      title: item.title,
      meta: `${repost.authorName} · ${repost.sourceLabel}`,
      image: item.poster_url,
      newKey: isRecent(item.saved_at) ? item.id : undefined,
      category: item.category ?? undefined,
    };
  });
  // Projects open their story; experiences, their post. Both draw the cover.
  const projectCards = [
    ...projects.map((p): MuralCard => ({
      key: `project-${p.slug}`,
      kind: "project",
      href: `/stories/projects/${p.slug}`,
      external: false,
      title: p.name,
      meta: p.language ? `Project · ${p.language}` : "Project",
      image: null,
      project: { name: p.name, theme: p.theme, cover: p.cover },
    })),
    ...getPosts().map((p): MuralCard => ({
      key: `experience-${p.slug}`,
      kind: "project",
      href: `/p/${p.slug}`,
      external: false,
      title: p.name,
      meta: "Experience",
      image: null,
      project: { name: p.name, theme: p.theme, cover: p.cover },
    })),
  ];
  const posts = articles.map((a, i): MuralCard => ({
    key: `post-${i}-${a.link}`,
    kind: "post",
    href: a.link,
    external: true,
    title: a.title,
    meta: "Substack",
    image: a.image,
  }));
  const lists = [saved, projectCards, posts];
  const cards: MuralCard[] = [];
  for (let i = 0; cards.length < saved.length + projectCards.length + posts.length; i++) {
    for (const list of lists) if (list[i]) cards.push(list[i]);
  }
  return cards;
}

// The mural's category filter: the categories in use, in the panel's order,
// with their colour and how many items each has.
// Without them the mural still shows, only without the filter.
export async function getMuralCategories(): Promise<MuralCategory[]> {
  try {
    const [{ categories }, items] = await Promise.all([getSavedBoard(), getPublishedSaved()]);
    return categories.map(({ name, color }) => ({ name, color, count: items.filter((item) => item.category === name).length }));
  } catch (error) {
    console.error("Mural categories unavailable:", error);
    return [];
  }
}

// The Reels tab: what I saved, with my take. Each tile opens its reel.
export async function getReelTiles(): Promise<GridTile[]> {
  return (await getPublishedSaved()).map((item) => ({
    key: `reel-${item.id}`,
    href: `/r/${item.slug}`,
    external: false,
    kind: "reel",
    title: item.title,
    caption: item.insight,
    image: item.poster_url,
    author: item.author,
  }));
}

export function getProjectCount(): number {
  return projects.length;
}

export async function getFeedEntryBySlug(slug: string): Promise<FeedEntry | undefined> {
  return (await getFeed()).find((entry) => entry.slug === slug);
}

validateContent();

// The root layout's search and updates read saved items on every page: if
// the database can't be reached, they go without, not the whole site.
async function savedCardsOrNone() {
  try {
    return (await getSavedBoard()).cards;
  } catch (error) {
    console.error(error);
    return [];
  }
}

// Everything the search panel can find: posts, my reels and saved items.
export async function getSearchIndex(): Promise<SearchItem[]> {
  const posts: SearchItem[] = [
    ...experiences.map((e) => ({
      kind: "post" as const,
      title: `${e.company} · ${e.role}`,
      subtitle: e.period,
      href: `/p/${e.slug}`,
      keywords: `experience ${e.label} ${e.stack.join(" ")} ${e.highlights.join(" ")}`,
    })),
    ...projects.map((p) => ({
      kind: "post" as const,
      title: p.name,
      subtitle: p.description,
      href: `/stories/projects/${p.slug}`,
      keywords: `${p.language} project github`,
    })),
    {
      kind: "post" as const,
      title: education.label,
      subtitle: education.description,
      href: "/stories/education",
      keywords: "education puc minas",
    },
  ];
  const saved: SearchItem[] = (await savedCardsOrNone()).map((card) => ({
    kind: "saved",
    title: card.repost.title,
    subtitle: `${card.repost.handle ?? card.repost.authorName} · ${card.repost.sourceLabel}`,
    href: `/saved/${card.slug}`,
    // Kept short: the index ships with every page.
    keywords: [card.repost.category, card.repost.kindLabel, card.repost.authorName].filter(Boolean).join(" "),
  }));
  return [...posts, ...saved];
}

// The Updates panel: site changes and recent saves, newest first.
export async function getUpdates(limit = 15): Promise<UpdateItem[]> {
  const site: UpdateItem[] = siteUpdates.map((u) => ({ ...u, kind: "site" }));
  const saved: UpdateItem[] = (await savedCardsOrNone()).map((card) => ({
    id: `saved-${card.id}`,
    kind: "saved",
    date: card.savedAt,
    title: card.repost.title,
    body: `Saved from ${card.repost.handle ?? card.repost.authorName} · ${card.repost.sourceLabel}`,
    href: `/saved/${card.slug}`,
  }));
  return [...site, ...saved].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)).slice(0, limit);
}


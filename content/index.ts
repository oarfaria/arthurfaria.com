import { education } from "./education";
import { experiences } from "./experiences";
import { projects } from "./projects";
import { videoThumbnail } from "./media";
import { getPublishedSaved, type SavedItem } from "./saved";
import type { Experience, FeedEntry, GridTile, Project, ProjectPost, Repost, SavedBoard, SavedDetail, SubstackPost } from "./types";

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
  const reels = [...getFeed(), ...getRepostEntries().filter((r) => !r.inFeed)];
  const reelSlugs = reels.map((entry) => entry.slug);
  const duplicateReel = reelSlugs.find((slug, i) => reelSlugs.indexOf(slug) !== i);
  if (duplicateReel) throw new Error(`Duplicate reel slug "${duplicateReel}"`);
  // Reels and project posts share the likes/comments tables, so their ids
  // must not collide.
  const reelIds = [...reels.map((entry) => entry.reelId), ...getPosts().map((p) => p.reelId)];
  const duplicateId = reelIds.find((id, i) => reelIds.indexOf(id) !== i);
  if (duplicateId) throw new Error(`Duplicate reelId "${duplicateId}"`);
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
    isMedia: Boolean(item.poster_url) && (item.kind === "video" || item.kind === "image"),
    savedAgo: timeAgo(item.saved_at),
  };
}

// Every published saved item as a reel (`/r/<slug>` works for all of them;
// only those with `show_in_feed` are interleaved in the feed).
function getRepostEntries(): (FeedEntry & { kind: "repost"; inFeed: boolean })[] {
  return getPublishedSaved().map((item) => ({
    kind: "repost" as const,
    reelId: `saved-${item.id}`,
    slug: item.slug,
    label: item.title,
    repost: toRepost(item),
    inFeed: item.show_in_feed,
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

const CATEGORY_COLORS = ["#3b82f6", "#f97316", "#22c55e", "#a855f7", "#eab308", "#ec4899", "#14b8a6", "#94a3b8"];

// Everything published, newest first, for the saved board.
export function getSavedBoard(): SavedBoard {
  const items = getPublishedSaved();
  const counts = new Map<string, number>();
  for (const item of items) if (item.category) counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
  const categories = [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name], i) => ({ name, color: CATEGORY_COLORS[i % CATEGORY_COLORS.length] }));
  return {
    cards: items.map((item) => ({
      id: item.id,
      slug: item.slug,
      repost: toRepost(item),
      badge: savedBadge(item),
      savedAt: item.saved_at,
      reelId: `saved-${item.id}`,
      mediaCount: item.media_count,
      inFeed: item.show_in_feed,
    })),
    categories,
    updatedAt: items[0]?.saved_at ?? null,
  };
}

export function getSavedDetail(slug: string): SavedDetail | undefined {
  const { cards } = getSavedBoard();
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

export function getSavedSlugs(): string[] {
  return getPublishedSaved().map((item) => item.slug);
}

// One repost after every REPOST_EVERY of my own reels.
const REPOST_EVERY = 2;

// The reels feed, in display order.
export function getFeed(): FeedEntry[] {
  const own: FeedEntry[] = [
    {
      kind: "education",
      reelId: education.reelId,
      slug: education.slug,
      label: education.label,
      education,
    },
  ];
  const reposts = getRepostEntries().filter((entry) => entry.inFeed);
  const feed: FeedEntry[] = [];
  own.forEach((entry, i) => {
    feed.push(entry);
    if ((i + 1) % REPOST_EVERY === 0 && reposts.length) feed.push(reposts.shift()!);
  });
  return [...feed, ...reposts];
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

// Every carousel post, in grid order: experiences, then projects.
function getPosts(): Project[] {
  return [...experiences.map(experiencePost), ...projects];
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

// The profile grid: experiences (pinned), projects, education, then Substack articles.
export function getGridTiles(articles: SubstackPost[]): GridTile[] {
  const tiles: GridTile[] = [
    ...getPosts().map((p, i): GridTile => ({
      key: `project-${p.slug}`,
      href: `/p/${p.slug}`,
      external: false,
      kind: "project",
      title: p.name,
      caption: p.description,
      image: null,
      project: { name: p.name, theme: p.theme, cover: p.cover },
      pinned: i < experiences.length || undefined,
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
  // Pinned tiles open the grid, like Instagram's (a stable sort keeps the rest in order).
  return [...tiles.filter((t) => t.pinned), ...tiles.filter((t) => !t.pinned)];
}

// The Reposts tab: other people's content I saved, with my take. Each tile
// opens its repost reel.
export function getRepostTiles(): GridTile[] {
  return getPublishedSaved().map((item) => ({
    key: `repost-${item.id}`,
    href: `/r/${item.slug}`,
    external: false,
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

// A feed reel, or a published repost that isn't in the feed (opened from the
// profile's Reposts tab).
export function getFeedEntryBySlug(slug: string): FeedEntry | undefined {
  return getFeed().find((entry) => entry.slug === slug) ?? getRepostEntries().find((entry) => entry.slug === slug);
}

validateContent();

// Everything the search panel can find: posts, my reels and saved items.
export function getSearchIndex(): SearchItem[] {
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
      href: `/p/${p.slug}`,
      keywords: `${p.language} project github`,
    })),
  ];
  const reels: SearchItem[] = [
    {
      kind: "reel" as const,
      title: education.label,
      subtitle: education.description,
      href: `/r/${education.slug}`,
      keywords: "education",
    },
  ];
  const saved: SearchItem[] = getSavedBoard().cards.map((card) => ({
    kind: "saved",
    title: card.repost.title,
    subtitle: `${card.repost.handle ?? card.repost.authorName} · ${card.repost.sourceLabel}`,
    href: `/saved/${card.slug}`,
    // Kept short: the index ships with every page.
    keywords: [card.repost.category, card.repost.kindLabel, card.repost.authorName].filter(Boolean).join(" "),
  }));
  return [...posts, ...reels, ...saved];
}

// The Updates panel: site changes and recent saves, newest first.
export function getUpdates(limit = 15): UpdateItem[] {
  const site: UpdateItem[] = siteUpdates.map((u) => ({ ...u, kind: "site" }));
  const saved: UpdateItem[] = getSavedBoard().cards.map((card) => ({
    id: `saved-${card.id}`,
    kind: "saved",
    date: card.savedAt,
    title: card.repost.title,
    body: `Saved from ${card.repost.handle ?? card.repost.authorName} · ${card.repost.sourceLabel}`,
    href: `/saved/${card.slug}`,
  }));
  return [...site, ...saved].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)).slice(0, limit);
}


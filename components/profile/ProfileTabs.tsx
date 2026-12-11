"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { GridTile } from "@/content/types";
import { ReelsIcon, SavedIcon } from "../NavIcons";
import { PostGrid } from "./PostGrid";
import { GridIcon, RepostIcon, TaggedIcon } from "./ProfileIcons";

export type ProfileTab = "posts" | "reels" | "reposts" | "saved" | "tagged";

const TABS: { key: ProfileTab; label: string; Icon: (p: { className?: string }) => React.ReactNode }[] = [
  { key: "posts", label: "Posts", Icon: GridIcon },
  { key: "reels", label: "Reels", Icon: ({ className }) => <ReelsIcon active className={className} /> },
  { key: "reposts", label: "Reposts", Icon: RepostIcon },
  { key: "saved", label: "Saved", Icon: ({ className }) => <SavedIcon active className={className} /> },
  { key: "tagged", label: "Tagged", Icon: TaggedIcon },
];

const EMPTY: Record<ProfileTab, { title: string; body: string }> = {
  posts: { title: "No posts yet", body: "Projects and articles will show up here." },
  reels: { title: "No reels yet", body: "Experience reels will show up here." },
  reposts: {
    title: "No reposts yet",
    body: "Posts by other people that I saved on X and around the web will show up here.",
  },
  saved: {
    title: "Saved",
    body: "Everything I saved — threads, articles and videos worth keeping — is on the board at /saved.",
  },
  tagged: { title: "No tagged posts", body: "When someone tags me in a post, it will show up here." },
};

function isTab(value: string | null): value is ProfileTab {
  return TABS.some((tab) => tab.key === value);
}

function tilesFor(tab: ProfileTab, tiles: GridTile[], reposts: GridTile[]): GridTile[] {
  switch (tab) {
    case "posts":
      return tiles;
    case "reels":
      return tiles.filter((tile) => tile.kind === "reel");
    case "reposts":
      return reposts;
    // Saved lives on /saved (the tab links there); tagged has no content yet.
    case "saved":
    case "tagged":
      return [];
  }
}

function EmptyState({ tab }: { tab: ProfileTab }) {
  const { Icon } = TABS.find((t) => t.key === tab)!;
  const { title, body } = EMPTY[tab];
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-white text-white">
        <Icon className="h-7 w-7" />
      </span>
      <h2 className="text-2xl font-extrabold text-white md:text-3xl">{title}</h2>
      <p className="max-w-sm text-sm text-white/60">{body}</p>
    </div>
  );
}

// The tab bar and its grid. Pure, so the server can render the Posts tab as
// the Suspense fallback while the client reads `?tab=`. Posts is what `/`
// shows anyway and keeps the grid in the static HTML; a shared `?tab=` link
// briefly shows Posts before hydrating to its tab.
export function ProfileTabsView({ tab, tiles, reposts }: { tab: ProfileTab; tiles: GridTile[]; reposts: GridTile[] }) {
  const visible = tilesFor(tab, tiles, reposts);
  return (
    <section aria-label={TABS.find((t) => t.key === tab)!.label} className="flex flex-col">
      <nav aria-label="Profile tabs" className="flex justify-around border-t border-white/15 md:justify-center md:gap-14">
        {TABS.map(({ key, label, Icon }) => {
          const active = key === tab;
          return (
            <Link
              key={key}
              // Saved is its own page, the board.
              href={key === "posts" ? "/" : key === "saved" ? "/saved" : `/?tab=${key}`}
              scroll={false}
              aria-label={label}
              // "true", not "page": the sidebar already marks Home/Profile as the page.
              aria-current={active ? "true" : undefined}
              className={`-mt-px flex h-12 flex-1 items-center justify-center gap-2 border-t text-xs font-semibold uppercase tracking-widest transition md:h-[52px] md:flex-none ${
                active ? "border-white text-white" : "border-transparent text-white/50 hover:text-white/80"
              }`}
            >
              <Icon className="h-6 w-6 md:h-3 md:w-3" />
              <span className="hidden md:inline">{label}</span>
            </Link>
          );
        })}
      </nav>
      {visible.length > 0 ? <PostGrid tiles={visible} /> : <EmptyState tab={tab} />}
    </section>
  );
}

export function ProfileTabs({ tiles, reposts }: { tiles: GridTile[]; reposts: GridTile[] }) {
  const param = useSearchParams().get("tab");
  return <ProfileTabsView tab={isTab(param) ? param : "posts"} tiles={tiles} reposts={reposts} />;
}

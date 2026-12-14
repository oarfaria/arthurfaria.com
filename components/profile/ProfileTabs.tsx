"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { GridTile } from "@/content/types";
import { ReelsIcon, SavedIcon } from "../NavIcons";
import { PostGrid } from "./PostGrid";
import { GridIcon } from "./ProfileIcons";

export type ProfileTab = "posts" | "reels" | "saved";

const TABS: { key: ProfileTab; label: string; Icon: (p: { className?: string }) => React.ReactNode }[] = [
  { key: "posts", label: "Posts", Icon: GridIcon },
  { key: "reels", label: "Reels", Icon: ({ className }) => <ReelsIcon active className={className} /> },
  // Off for now: what Reposts showed is in Reels, and Tagged has nothing yet.
  // To bring them back, add "reposts" | "tagged" to ProfileTab, uncomment
  // these, their EMPTY texts and TaggedIcon, and import RepostIcon, TaggedIcon.
  // { key: "reposts", label: "Reposts", Icon: RepostIcon },
  { key: "saved", label: "Saved", Icon: ({ className }) => <SavedIcon active className={className} /> },
  // { key: "tagged", label: "Tagged", Icon: TaggedIcon },
];

const EMPTY: Record<ProfileTab, { title: string; body: string }> = {
  posts: { title: "No posts yet", body: "Jobs and articles will show up here." },
  reels: { title: "No reels yet", body: "Videos and posts I saved, with what I took from them, will show up here." },
  // reposts: {
  //   title: "No reposts yet",
  //   body: "Posts by other people that I saved on X and around the web will show up here.",
  // },
  saved: {
    title: "Saved",
    body: "Everything I saved — threads, articles and videos worth keeping — is on the board at /saved.",
  },
  // tagged: { title: "No tagged posts", body: "When someone tags me in a post, it will show up here." },
};

function isTab(value: string | null): value is ProfileTab {
  return TABS.some((tab) => tab.key === value);
}

function tilesFor(tab: ProfileTab, tiles: GridTile[], reels: GridTile[]): GridTile[] {
  switch (tab) {
    case "posts":
      return tiles;
    case "reels":
      return reels;
    // Saved lives on /saved (the tab links there).
    case "saved":
      return [];
  }
}

function EmptyState({ tab }: { tab: ProfileTab }) {
  const { Icon } = TABS.find((t) => t.key === tab)!;
  const { title, body } = EMPTY[tab];
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-foreground text-foreground">
        <Icon className="h-7 w-7" />
      </span>
      <h2 className="text-2xl font-extrabold text-foreground md:text-3xl">{title}</h2>
      <p className="max-w-sm text-sm text-muted">{body}</p>
    </div>
  );
}

// The tab bar and its grid. Pure, so the server can render the Posts tab as
// the Suspense fallback while the client reads `?tab=`. Posts is what `/`
// shows anyway and keeps the grid in the static HTML; a shared `?tab=` link
// briefly shows Posts before hydrating to its tab.
export function ProfileTabsView({ tab, tiles, reels }: { tab: ProfileTab; tiles: GridTile[]; reels: GridTile[] }) {
  const visible = tilesFor(tab, tiles, reels);
  return (
    <section aria-label={TABS.find((t) => t.key === tab)!.label} className="flex flex-col">
      <nav aria-label="Profile tabs" className="flex justify-around border-t border-separator md:justify-center md:gap-14">
        {TABS.map(({ key, label, Icon }) => {
          const active = key === tab;
          return (
            <Link
              key={key}
              // Saved is its own page, the board.
              href={key === "posts" ? "/profile" : key === "saved" ? "/saved" : `/profile?tab=${key}`}
              scroll={false}
              aria-label={label}
              // "true", not "page": the sidebar already marks Home/Profile as the page.
              aria-current={active ? "true" : undefined}
              className={`-mt-px flex h-12 flex-1 items-center justify-center gap-2 border-t text-xs font-semibold uppercase tracking-widest transition md:h-[52px] md:flex-none ${
                active ? "border-foreground text-foreground" : "border-transparent text-muted hover:text-foreground"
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

// Links to the old Reposts tab land on Reels, where those items went.
const OLD_TABS: Record<string, ProfileTab> = { reposts: "reels" };

export function ProfileTabs({ tiles, reels }: { tiles: GridTile[]; reels: GridTile[] }) {
  const raw = useSearchParams().get("tab");
  const param = (raw && OLD_TABS[raw]) || raw;
  return <ProfileTabsView tab={isTab(param) ? param : "posts"} tiles={tiles} reels={reels} />;
}

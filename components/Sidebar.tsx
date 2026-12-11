"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useReelsOptional } from "./ReelsContext";
import {
  HomeIcon,
  MessagesIcon,
  MoreIcon,
  ReelsIcon,
  SavedIcon,
  SearchIcon,
  UpdatesIcon,
} from "./NavIcons";

type NavKey = "home" | "reels" | "search" | "messages" | "updates" | "saved" | "profile";

interface NavItem {
  key: NavKey;
  label: string;
  Icon?: (props: { active?: boolean; className?: string }) => React.ReactNode;
  // Where the item goes. `null` = not built yet: rendered disabled.
  reelId: string | null;
}

// Destinations without a screen yet (search, updates, saved) are disabled
// until their issues land; Home/Profile both open the welcome reel until the
// profile page replaces it. "reels" is resolved from the feed at runtime.
const REELS_TARGET = "__first-reel__";
const NAV_ITEMS: NavItem[] = [
  { key: "home", label: "Home", Icon: HomeIcon, reelId: "welcome" },
  { key: "reels", label: "Reels", Icon: ReelsIcon, reelId: REELS_TARGET },
  { key: "search", label: "Search", Icon: SearchIcon, reelId: null },
  { key: "messages", label: "Messages", Icon: MessagesIcon, reelId: "contact" },
  { key: "updates", label: "Updates", Icon: UpdatesIcon, reelId: null },
  { key: "saved", label: "Saved", Icon: SavedIcon, reelId: null },
  { key: "profile", label: "Profile", reelId: "welcome" },
];

// Search is swapped back in for More once it exists (#23).
const MOBILE_KEYS: NavKey[] = ["home", "reels", "messages", "profile"];

const MORE_LINKS = [
  { label: "LinkedIn", href: "https://linkedin.com/in/arfaria" },
  { label: "GitHub", href: "https://github.com/oarfaria" },
  { label: "Substack", href: "https://afaaafa.substack.com/" },
];

function activeKeysFor(reelId: string | null): NavKey[] {
  if (!reelId) return [];
  // Home and Profile share the welcome reel until the profile page exists.
  if (reelId === "welcome") return ["home", "profile"];
  if (reelId === "contact") return ["messages"];
  return ["reels"];
}

function ProfileAvatar({ active, className = "h-6 w-6" }: { active?: boolean; className?: string }) {
  return (
    <Image
      src="/Profile.jpg"
      alt=""
      width={48}
      height={48}
      className={`${className} rounded-full object-cover ${active ? "ring-2 ring-white" : ""}`}
    />
  );
}

interface NavProps {
  // The first content reel after welcome — the Reels destination.
  firstReelId: string;
}

function useNav(firstReelId: string) {
  const reels = useReelsOptional();
  const activeKeys = activeKeysFor(reels?.activeReelId ?? null);
  const select = (item: NavItem) => {
    if (!item.reelId) return;
    reels?.scrollToReel(item.reelId === REELS_TARGET ? firstReelId : item.reelId);
  };
  return { isActive: (key: NavKey) => activeKeys.includes(key), select };
}

function MoreMenu({ expanded, compact = false }: { expanded: boolean; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: PointerEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={ref}
      className={compact ? "relative" : "relative w-full"}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-label="More"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={compact
          ? "flex h-11 w-11 items-center justify-center text-white"
          : "flex w-full items-center gap-4 rounded-lg px-3 py-3 text-white hover:bg-[#282a2c]"}
      >
        <MoreIcon active={open} className={compact ? "h-[26px] w-[26px]" : undefined} />
        {expanded && <span className={open ? "font-bold" : ""}>More</span>}
      </button>
      {open && (
        <div
          className={`absolute bottom-full mb-2 w-52 overflow-hidden rounded-2xl border border-white/10 bg-[#262626] py-2 shadow-2xl ${compact ? "right-0" : "left-0"}`}
        >
          {MORE_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="block px-4 py-3 text-sm text-white hover:bg-white/10"
            >
              {link.label}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

export function Sidebar({ firstReelId }: NavProps) {
  const { isActive, select } = useNav(firstReelId);
  const [expanded, setExpanded] = useState(false);

  return (
    <aside
      aria-label="Main navigation"
      className={`fixed left-0 top-0 z-40 hidden h-screen flex-col justify-between px-3 py-6 md:flex ${expanded ? "w-56" : "w-[76px]"} transition-[width] duration-300`}
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
      onFocus={() => setExpanded(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setExpanded(false);
      }}
    >
      <div className="flex h-10 items-center px-3 text-lg font-black tracking-tight text-white">
        {expanded ? "arthurfaria" : "AF"}
      </div>

      <nav className="flex flex-col gap-1">
        {NAV_ITEMS.map((item) => {
          const active = isActive(item.key);
          const disabled = item.reelId === null;
          const Icon = item.Icon ?? ProfileAvatar;
          return (
            <button
              key={item.key}
              type="button"
              aria-disabled={disabled || undefined}
              aria-label={disabled ? `${item.label} (coming soon)` : item.label}
              aria-current={active ? "page" : undefined}
              title={disabled ? `${item.label} · coming soon` : undefined}
              onClick={() => select(item)}
              className={`flex w-full items-center gap-4 rounded-lg px-3 py-3 text-white transition ${disabled ? "cursor-not-allowed opacity-40" : "hover:bg-[#282a2c]"}`}
            >
              <span className="shrink-0">
                <Icon active={active} />
              </span>
              {expanded && (
                <span className={`whitespace-nowrap ${active ? "font-bold" : ""}`}>
                  {item.label}
                  {disabled && <span className="ml-2 text-xs text-white/50">soon</span>}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <MoreMenu expanded={expanded} />
    </aside>
  );
}

// ---------------------------------------------------------------------------
// MobileNav — bottom tab bar, mobile only. A flex sibling of the reels
// scroll container (see ReelsFeed) rather than a fixed overlay, so its
// height is reserved by the browser's own flex layout instead of a
// hand-calculated dvh/calc/env subtraction.
// ---------------------------------------------------------------------------

export function MobileNav({ firstReelId }: NavProps) {
  const { isActive, select } = useNav(firstReelId);
  const items = MOBILE_KEYS.map((key) => NAV_ITEMS.find((item) => item.key === key)!);

  return (
    <nav
      aria-label="Main navigation"
      className="flex h-16 shrink-0 items-center justify-around border-t border-white/10 bg-[#0C1014] pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {items.map((item) => {
        const active = isActive(item.key);
        const disabled = item.reelId === null;
        const Icon = item.Icon ?? ProfileAvatar;
        return (
          <button
            key={item.key}
            type="button"
            aria-disabled={disabled || undefined}
            aria-label={disabled ? `${item.label} (coming soon)` : item.label}
            aria-current={active ? "page" : undefined}
            onClick={() => select(item)}
            className={`flex h-11 w-11 items-center justify-center text-white ${disabled ? "opacity-40" : ""}`}
          >
            <Icon active={active} className="h-[26px] w-[26px]" />
          </button>
        );
      })}
      <MoreMenu expanded={false} compact />
    </nav>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { profile } from "@/content/profile";
import { useMessages } from "./messages/MessagesContext";
import { useSearch } from "./search/SearchContext";
import { useUpdates } from "./updates/UpdatesContext";
import {
  HomeIcon,
  MessagesIcon,
  MoreIcon,
  ReelsIcon,
  SavedIcon,
  SearchIcon,
  // UpdatesIcon,
} from "./NavIcons";

type NavKey = "home" | "reels" | "search" | "messages" | "updates" | "saved" | "profile";

interface NavItem {
  key: NavKey;
  label: string;
  Icon?: (props: { active?: boolean; className?: string }) => React.ReactNode;
  // Where the item goes. `null` = not built yet: rendered disabled.
  href: string | null;
  // Opens a panel instead of navigating.
  action?: "messages" | "search" | "updates";
}

// Search, Messages and Updates open panels. The profile is the site's home, so Home and
// Profile share `/`; Messages opens the DM panel.
const NAV_ITEMS: NavItem[] = [
  { key: "home", label: "Home", Icon: HomeIcon, href: "/" },
  { key: "reels", label: "Reels", Icon: ReelsIcon, href: "/reels" },
  { key: "search", label: "Search", Icon: SearchIcon, href: null, action: "search" },
  { key: "messages", label: "Messages", Icon: MessagesIcon, href: null, action: "messages" },
  // Updates is off for now, too many icons for what it shows; uncomment it,
  // its MOBILE_KEYS entry and <UpdatesPanel /> in app/layout.tsx to bring it back.
  // { key: "updates", label: "Updates", Icon: UpdatesIcon, href: null, action: "updates" },
  { key: "saved", label: "Saved", Icon: SavedIcon, href: "/saved" },
  { key: "profile", label: "Profile", href: "/" },
];

// Instagram's order on phones: Home, Messages, Reels, Search, Profile.
const MOBILE_KEYS: NavKey[] = ["home", "messages", "reels", "search", /* "updates", */ "profile"];

const MORE_LINKS = [
  { label: "X", href: profile.xUrl },
  { label: "LinkedIn", href: profile.linkedinUrl },
  { label: "GitHub", href: "https://github.com/oarfaria" },
];

function activeKeysFor(pathname: string, messagesOpen: boolean, searchOpen: boolean, updatesOpen: boolean): NavKey[] {
  const keys: NavKey[] = [];
  // `/p/*` is a post, usually a modal over the profile.
  if (pathname === "/" || pathname.startsWith("/p/")) keys.push("home", "profile");
  else if (pathname === "/reels" || pathname.startsWith("/r/")) keys.push("reels");
  else if (pathname === "/saved" || pathname.startsWith("/saved/")) keys.push("saved");
  // The DM panel opens over the page, which stays current.
  if (messagesOpen) keys.push("messages");
  if (searchOpen) keys.push("search");
  if (updatesOpen) keys.push("updates");
  return keys;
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

function useActiveKeys() {
  const pathname = usePathname();
  const { open } = useMessages();
  const { open: searchOpen } = useSearch();
  const { open: updatesOpen } = useUpdates();
  const keys = activeKeysFor(pathname, open, searchOpen, updatesOpen);
  return (key: NavKey) => keys.includes(key);
}

// A nav entry: a Link when it has a destination, a panel toggle for an
// action, a disabled button otherwise.
function NavEntry({
  item,
  active,
  className,
  children,
}: {
  item: NavItem;
  active: boolean;
  className: string;
  children: React.ReactNode;
}) {
  const { toggleMessages } = useMessages();
  const { toggleSearch } = useSearch();
  const { toggleUpdates, unread } = useUpdates();
  if (item.action === "updates") {
    return (
      <button
        type="button"
        onClick={toggleUpdates}
        aria-label={unread ? `${item.label} (new)` : item.label}
        aria-expanded={active}
        aria-haspopup="dialog"
        data-updates-opener
        className={`${className} relative`}
      >
        {children}
        {unread && <span aria-hidden="true" className="absolute left-[30px] top-2.5 h-2 w-2 rounded-full bg-[#ff3040]" />}
      </button>
    );
  }
  if (item.action === "search") {
    return (
      <button
        type="button"
        onClick={toggleSearch}
        aria-label={item.label}
        aria-keyshortcuts="Control+K Meta+K"
        title="Search (Ctrl/⌘ K)"
        aria-expanded={active}
        aria-haspopup="dialog"
        className={className}
      >
        {children}
      </button>
    );
  }
  if (item.action === "messages") {
    return (
      <button
        type="button"
        onClick={toggleMessages}
        aria-label={item.label}
        aria-expanded={active}
        data-messages-opener
        className={className}
      >
        {children}
      </button>
    );
  }
  if (!item.href) {
    return (
      <button
        type="button"
        aria-disabled
        aria-label={`${item.label} (coming soon)`}
        title={`${item.label} · coming soon`}
        className={`${className} cursor-not-allowed opacity-40`}
      >
        {children}
      </button>
    );
  }
  return (
    <Link
      href={item.href}
      aria-label={item.label}
      aria-current={active ? "page" : undefined}
      className={className}
    >
      {children}
    </Link>
  );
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
      // Not positioned on phones: a positioned wrapper would paint over the
      // reels' comment sheet (each reel is its own stacking context).
      className={compact ? undefined : "relative w-full"}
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
          className={`w-52 overflow-hidden rounded-2xl border border-white/10 bg-[#262626] py-2 shadow-2xl ${compact ? "fixed right-2 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-50" : "absolute bottom-full left-0 mb-2"}`}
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

export function Sidebar() {
  const isActive = useActiveKeys();
  const [expanded, setExpanded] = useState(false);

  return (
    <aside
      aria-label="Main navigation"
      className={`fixed left-0 top-0 z-40 hidden h-screen flex-col justify-between bg-[#0C1014] px-3 py-6 md:flex ${expanded ? "w-56 border-r border-white/10" : "w-[76px]"} transition-[width] duration-300`}
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
      onFocus={() => setExpanded(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setExpanded(false);
      }}
    >
      <Link href="/" className="flex h-10 items-center px-3 text-lg font-black tracking-tight text-white">
        {expanded ? profile.username : "af"}
      </Link>

      <nav className="flex flex-col gap-1">
        {NAV_ITEMS.map((item) => {
          const active = isActive(item.key);
          const Icon = item.Icon ?? ProfileAvatar;
          return (
            <NavEntry
              key={item.key}
              item={item}
              active={active}
              className={`flex w-full items-center gap-4 rounded-lg px-3 py-3 text-white transition ${item.href || item.action ? "hover:bg-[#282a2c]" : ""}`}
            >
              <span className="shrink-0">
                <Icon active={active} />
              </span>
              {expanded && (
                <span className={`whitespace-nowrap ${active ? "font-bold" : ""}`}>
                  {item.label}
                  {!item.href && !item.action && <span className="ml-2 text-xs text-white/50">soon</span>}
                </span>
              )}
            </NavEntry>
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

export function MobileNav() {
  const isActive = useActiveKeys();
  const items = MOBILE_KEYS.map((key) => NAV_ITEMS.find((item) => item.key === key)!);

  return (
    <nav
      aria-label="Main navigation"
      className="flex h-16 shrink-0 items-center justify-around border-t border-white/10 bg-[#0C1014] pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {items.map((item) => {
        const active = isActive(item.key);
        const Icon = item.Icon ?? ProfileAvatar;
        return (
          <NavEntry
            key={item.key}
            item={item}
            active={active}
            className="flex h-11 w-11 items-center justify-center text-white"
          >
            <Icon active={active} className="h-[26px] w-[26px]" />
          </NavEntry>
        );
      })}
      <MoreMenu expanded={false} compact />
    </nav>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { profile } from "@/content/profile";
import { GlassCard, GlassLens } from "@/components/liquid-glass";
import { useMessages } from "./messages/MessagesContext";
import { useSearch } from "./search/SearchContext";
import { useUpdates } from "./updates/UpdatesContext";
import { useTheme } from "./theme/ThemeContext";
import type { ThemePref } from "@/lib/theme";
import {
  AppearanceIcon,
  ArrowUpRightIcon,
  ChevronLeftIcon,
  HomeIcon,
  MessagesIcon,
  MoonIcon,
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
  { key: "profile", label: "Profile", href: "/profile" },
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
  if (pathname === "/") keys.push("home");
  else if (pathname === "/profile" || pathname.startsWith("/p/")) keys.push("profile");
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
      className={`${className} rounded-full object-cover ${active ? "ring-2 ring-foreground" : ""}`}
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
  tab = false,
}: {
  item: NavItem;
  active: boolean;
  className: string;
  children: React.ReactNode;
  // In the phone's bar, entries are tabs, so the glass lens can travel between them.
  tab?: boolean;
}) {
  const tabProps = tab ? { role: "tab", "aria-selected": active } : {};
  const { toggleMessages } = useMessages();
  const { toggleSearch } = useSearch();
  const { toggleUpdates, unread } = useUpdates();
  if (item.action === "updates") {
    return (
      <button
        {...tabProps}
        type="button"
        onClick={toggleUpdates}
        aria-label={unread ? `${item.label} (new)` : item.label}
        aria-expanded={active}
        aria-haspopup="dialog"
        data-updates-opener
        className={`${className} relative`}
      >
        {children}
        {unread && <span aria-hidden="true" className="absolute left-[30px] top-2.5 h-2 w-2 rounded-full bg-badge" />}
      </button>
    );
  }
  if (item.action === "search") {
    return (
      <button
        {...tabProps}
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
        {...tabProps}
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
        {...tabProps}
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
      {...tabProps}
      href={item.href}
      aria-label={item.label}
      aria-current={active ? "page" : undefined}
      className={className}
    >
      {children}
    </Link>
  );
}

const THEME_OPTIONS: { value: ThemePref; label: string }[] = [
  { value: "auto", label: "Automatic" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

const MENU_ROW = "flex w-full items-center gap-3 rounded-lg px-4 py-3.5 text-left text-sm text-foreground hover:bg-highlight";

// The More menu, like Instagram's: links out, plus "Switch appearance", which
// swaps the panel for the theme picker (native radios, so arrow keys work).
// Esc steps back from the picker, then closes.
function MoreMenu({ expanded, compact = false }: { expanded: boolean; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<"main" | "appearance">("main");
  const { pref, setPref } = useTheme();
  const ref = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const appearanceRef = useRef<HTMLButtonElement>(null);
  const pickerRef = useRef<HTMLFieldSetElement>(null);
  // Set when leaving the picker, so focus lands back on its entry.
  const backFromPicker = useRef(false);

  function close() {
    setOpen(false);
    setView("main");
  }

  function backToMain() {
    backFromPicker.current = true;
    setView("main");
  }

  // Moves focus into whichever view just rendered.
  useEffect(() => {
    if (!open) return;
    if (view === "appearance") {
      pickerRef.current?.querySelector<HTMLInputElement>("input:checked")?.focus();
    } else if (backFromPicker.current) {
      backFromPicker.current = false;
      appearanceRef.current?.focus();
    }
  }, [open, view]);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: PointerEvent) {
      if (!ref.current?.contains(e.target as Node)) close();
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      if (view === "appearance") {
        backToMain();
      } else {
        close();
        buttonRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, view]);

  return (
    <div
      ref={ref}
      // Not positioned on phones: a positioned wrapper would paint over the
      // reels' comment sheet (each reel is its own stacking context).
      className={compact ? undefined : "relative w-full"}
      onBlur={(e) => {
        // `relatedTarget` is null when focus leaves for the page itself (a
        // click on a non-focusable row of the panel); the pointerdown
        // handler covers real outside clicks.
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) close();
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-label="More"
        aria-expanded={open}
        onClick={() => (open ? close() : setOpen(true))}
        className={compact
          ? "flex h-12 w-11 items-center justify-center text-foreground [&_svg]:[stroke-width:2.2px]"
          : "flex w-full items-center gap-4 rounded-lg px-3 py-3 text-foreground hover:bg-hover"}
      >
        <MoreIcon active={open} className={compact ? "h-6 w-6" : undefined} />
        {expanded && <span className={open ? "font-bold" : ""}>More</span>}
      </button>
      {open && (
        <div
          className={`w-64 overflow-hidden rounded-2xl bg-elevated p-2 shadow-[0_4px_12px_var(--shadow)] ${compact ? "fixed right-2 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-50" : "absolute bottom-full left-0 mb-2"}`}
        >
          {view === "main" ? (
            <>
              <button
                ref={appearanceRef}
                type="button"
                onClick={() => setView("appearance")}
                className={MENU_ROW}
              >
                <AppearanceIcon className="h-5 w-5" />
                Switch appearance
              </button>
              <div aria-hidden="true" className="-mx-2 my-2 h-1.5 bg-surface" />
              {MORE_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={MENU_ROW}
                >
                  <span className="flex-1">{link.label}</span>
                  <ArrowUpRightIcon className="h-4 w-4 text-muted" />
                </a>
              ))}
            </>
          ) : (
            <>
              <div className="flex items-center gap-2 border-b border-separator px-2 pb-2">
                <button
                  type="button"
                  aria-label="Back"
                  onClick={backToMain}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-foreground hover:bg-hover"
                >
                  <ChevronLeftIcon className="h-5 w-5" />
                </button>
                <span className="flex-1 text-sm font-bold text-foreground">Switch appearance</span>
                <MoonIcon className="mr-2 h-5 w-5 text-foreground" />
              </div>
              <fieldset ref={pickerRef} className="pt-2">
                <legend className="sr-only">Theme</legend>
                {THEME_OPTIONS.map((option) => (
                  <label key={option.value} className={`${MENU_ROW} cursor-pointer has-[:focus-visible]:bg-highlight`}>
                    <span className="flex-1">{option.label}</span>
                    <input
                      type="radio"
                      name={compact ? "theme-compact" : "theme"}
                      value={option.value}
                      checked={pref === option.value}
                      onChange={() => setPref(option.value)}
                      className="peer sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-subtle peer-checked:border-[6px] peer-checked:border-foreground"
                    />
                  </label>
                ))}
                {pref === "auto" && (
                  <p className="px-4 pb-2 pt-1 text-xs text-muted">Matches your device&apos;s setting.</p>
                )}
              </fieldset>
            </>
          )}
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
      className={`fixed left-0 top-0 z-40 hidden h-screen flex-col justify-between bg-background px-3 py-6 md:flex ${expanded ? "w-56 border-r border-separator" : "w-[76px]"} transition-[width] duration-300`}
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
      onFocus={() => setExpanded(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setExpanded(false);
      }}
    >
      <Link href="/" className="flex h-10 items-center px-3 text-lg font-black tracking-tight text-foreground">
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
              className={`flex w-full items-center gap-4 rounded-lg px-3 py-3 text-foreground transition ${item.href || item.action ? "hover:bg-hover" : ""}`}
            >
              <span className="shrink-0">
                <Icon active={active} />
              </span>
              {expanded && (
                <span className={`whitespace-nowrap ${active ? "font-bold" : ""}`}>
                  {item.label}
                  {!item.href && !item.action && <span className="ml-2 text-xs text-muted">soon</span>}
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

// The bar's glass, as in iOS's tab bar: dark and nearly opaque, the page only
// faintly behind it, a thin grey line on the rim.
const GLASS_BAR = {
  saturation: 1.4,
  borderAlpha: 0.08,
  dark: { tint: 0.86, tintColor: "#1C1C1E", borderColor: "#FFFFFF", borderAlpha: 0.24, outlineAlpha: 0.5 },
} as const;

// iOS's glyphs: a heavier stroke, the Reels icon a play in a rounded square,
// and the current one filled.
const BAR_ICON =
  "[&_svg]:[stroke-width:2.2px] [&_svg:has(rect)>path:first-of-type]:hidden [&_svg:has(rect)>path:last-of-type]:[transform-box:fill-box] [&_svg:has(rect)>path:last-of-type]:origin-center [&_svg:has(rect)>path:last-of-type]:[transform:translate(0.4px,-2.6px)_scale(1.4)]";
const BAR_ICON_ACTIVE: Partial<Record<NavKey, string>> = {
  home: "[&_path]:fill-current",
  messages: "[&_path]:fill-current",
  reels: "[&_rect]:fill-current [&_path:last-of-type]:fill-background [&_path:last-of-type]:stroke-background",
  search: "[&_svg]:[stroke-width:2.8px]",
};

export function MobileNav() {
  const isActive = useActiveKeys();
  const items = MOBILE_KEYS.map((key) => NAV_ITEMS.find((item) => item.key === key)!);
  const current = items.find((item) => isActive(item.key))?.key ?? null;

  // A floating bar of glass, like iOS: the page shows through it, bent at the
  // rim, and the selection travels between the icons as a glass lens.
  return (
    <nav aria-label="Main navigation" className="px-4 pb-[max(env(safe-area-inset-bottom),12px)] md:hidden">
      <GlassCard tint={0.82} blur={8} optics={GLASS_BAR} className="rounded-full p-1.5">
        <div role="tablist" data-glass-host className="relative isolate flex h-12 items-center justify-around">
          <GlassLens value={current} />
          {items.map((item) => {
            const active = isActive(item.key);
            const Icon = item.Icon ?? ProfileAvatar;
            return (
              <NavEntry
                key={item.key}
                item={item}
                active={active}
                tab
                className="relative flex h-12 flex-1 items-center justify-center text-foreground"
              >
                {active && (
                  <span
                    data-glass-highlight
                    aria-hidden="true"
                    className="absolute inset-y-0 -inset-x-1 rounded-full bg-[#E5E5EA] dark:bg-[#3A3A3C] [[data-glass-moving]_&]:opacity-0"
                  />
                )}
                <span className={`relative z-20 flex ${BAR_ICON} ${active ? BAR_ICON_ACTIVE[item.key] ?? "" : ""}`}>
                  <Icon active={active} className="h-6 w-6" />
                </span>
              </NavEntry>
            );
          })}
          <MoreMenu expanded={false} compact />
        </div>
      </GlassCard>
    </nav>
  );
}

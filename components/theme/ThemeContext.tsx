"use client";

import { createContext, useCallback, useContext, useLayoutEffect, useSyncExternalStore } from "react";
import { BAR_COLOR, THEME_SCRIPT, THEME_STORAGE_KEY as STORAGE_KEY, type ThemePref } from "@/lib/theme";

const CHANGE_EVENT = "themechange";

// Where the pick lives when storage is off (private mode, blocked cookies).
let memoryPref: ThemePref = "auto";

function readPref(): ThemePref {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "light" || value === "dark" ? value : "auto";
  } catch {
    return memoryPref;
  }
}

// Forced themes set `data-theme` on <html>; "auto" removes it and lets
// `color-scheme: light dark` follow the system. The theme-color metas carry a
// media query each, so a forced theme points both at its own color.
function applyPref(pref: ThemePref) {
  const root = document.documentElement;
  if (pref === "auto") delete root.dataset.theme;
  else root.dataset.theme = pref;
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => {
    const own = meta.media.includes("dark") ? BAR_COLOR.dark : BAR_COLOR.light;
    meta.content = pref === "auto" ? own : BAR_COLOR[pref];
  });
}

function subscribe(onChange: () => void) {
  // `storage` fires in the other tabs, the custom event in this one.
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

const ThemeContext = createContext<{ pref: ThemePref; setPref: (pref: ThemePref) => void } | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const pref = useSyncExternalStore(subscribe, readPref, () => "auto" as const);

  // Reads the store, not `pref`: while hydrating, `pref` is still the server's
  // "auto" and would undo the inline script's forced theme. Also re-applies
  // after React's dev remount clears <html>'s attributes, and when another tab
  // changes the pick.
  useLayoutEffect(() => applyPref(readPref()), [pref]);

  const setPref = useCallback((next: ThemePref) => {
    memoryPref = next;
    try {
      if (next === "auto") localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage off: the pick holds for this visit only.
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  return <ThemeContext.Provider value={{ pref, setPref }}>{children}</ThemeContext.Provider>;
}

// The inline <head> script that applies a stored theme before the first
// paint. On the client it renders as text/plain: the browser already ran it
// while parsing, and React warns about rendering a live <script>.
export function ThemeScript() {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }}
    />
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}

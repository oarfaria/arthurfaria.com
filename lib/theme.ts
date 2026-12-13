// Shared by the inline <head> script (app/layout.tsx, a Server Component) and
// the client-side ThemeProvider, so it can't live in a "use client" module.

// The visitor's pick in the More menu. "auto" follows the browser/system.
export type ThemePref = "auto" | "light" | "dark";

export const THEME_STORAGE_KEY = "theme";

// Browser bar colors, the same as `--background` in app/globals.css.
export const BAR_COLOR = { light: "#ffffff", dark: "#0c1014" } as const;

// Runs inline in <head>, before the first paint, so a forced theme never
// flashes the system one. Mirrors readPref/applyPref in ThemeContext. It
// leaves the browser-bar metas alone: React adopts them on hydration only if
// they still match the server's, and ThemeProvider points them right after.
export const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}})()`;

import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";

// Helpers for the generated share images (next/og). Pictures are inlined as
// data URLs so a slow or missing one can't break a card: each returns null
// instead, and the card draws without it.

// A remote picture (a saved item's poster, a Substack cover). next/og draws
// png, jpeg and gif only.
export async function remoteImage(url: string | null): Promise<string | null> {
  if (!url) return null;
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(4000) });
    const type = response.headers.get("content-type") ?? "";
    if (!response.ok || !/^image\/(png|jpe?g|gif)/.test(type)) return null;
    return `data:${type};base64,${Buffer.from(await response.arrayBuffer()).toString("base64")}`;
  } catch {
    return null;
  }
}

const LOCAL_TYPES: Record<string, string> = { ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg" };

// A file in public/, by its site path (/projects/…/logo.svg).
export async function localImage(src: string): Promise<string | null> {
  const type = LOCAL_TYPES[extname(src).toLowerCase()];
  if (!type) return null;
  try {
    return `data:${type};base64,${(await readFile(join(process.cwd(), "public", src))).toString("base64")}`;
  } catch {
    return null;
  }
}

export async function ogFonts() {
  const [black, regular] = await Promise.all([
    readFile(join(process.cwd(), "assets/fonts/Roboto-Black.ttf")),
    readFile(join(process.cwd(), "assets/fonts/Roboto-Regular.ttf")),
  ]);
  return [
    { name: "Roboto", data: black, weight: 900 as const, style: "normal" as const },
    { name: "Roboto", data: regular, weight: 400 as const, style: "normal" as const },
  ];
}

import type { UpdateItem } from "@/lib/updates";

// Site changelog, newest first. Add an entry when something visible ships;
// saved items show up in the panel on their own.
export const siteUpdates: Omit<UpdateItem, "kind">[] = [
  {
    id: "2026-12-redesign",
    date: "2026-12-11",
    title: "New look, closer to Instagram",
    body: "Reposts of things I saved, a saved board, threaded comments with replies and likes, search (Ctrl/⌘ K) and this Updates panel.",
    href: "/saved",
  },
];

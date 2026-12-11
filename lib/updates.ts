// The Updates panel: what changed on the site, plus what I saved lately.

export interface UpdateItem {
  id: string;
  kind: "site" | "saved";
  // ISO date (YYYY-MM-DD or a full timestamp), for display and ordering.
  date: string;
  title: string;
  body?: string;
  href?: string;
}

// Unread is tracked by id, not date: an item added the same day as the last
// visit, or saved with an older date, still counts as new.
export function parseSeen(raw: string | null): Set<string> {
  if (!raw) return new Set();
  try {
    const ids = JSON.parse(raw);
    return new Set(Array.isArray(ids) ? ids.filter((id) => typeof id === "string") : []);
  } catch {
    return new Set();
  }
}

export function hasUnread(items: UpdateItem[], seen: Set<string>): boolean {
  return items.some((item) => !seen.has(item.id));
}

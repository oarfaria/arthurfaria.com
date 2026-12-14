import Link from "next/link";
import type { AdminItem } from "@/lib/admin/data";
import { CategoryTag, StatusTag } from "./ui";

// The panel's list of saved items, on its own page and beside the editor.

export type Search = { q?: string; status?: string; category?: string };

export function ItemRow({ item, active = false }: { item: AdminItem; active?: boolean }) {
  return (
    <Link
      href={`/admin/${item.id}`}
      aria-current={active ? "page" : undefined}
      className={`flex items-center gap-3 rounded-xl px-3 py-3 transition hover:bg-hover ${active ? "bg-highlight hover:bg-highlight" : ""}`}
    >
      {item.poster_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={item.poster_url} alt="" className="h-14 w-14 shrink-0 rounded-lg bg-surface object-cover" />
      ) : (
        <span className="h-14 w-14 shrink-0 rounded-lg bg-surface" />
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <b className="truncate text-sm">{item.title || item.source_url}</b>
        <span className="truncate text-xs text-muted">{item.author ?? new URL(item.source_url).hostname}</span>
        <span className="flex gap-1.5">
          <StatusTag status={item.status} />
          {item.category && item.category_color && <CategoryTag name={item.category} color={item.category_color} />}
        </span>
      </span>
    </Link>
  );
}

export function SavedList({ items, search, activeId }: { items: AdminItem[]; search: Search; activeId?: string }) {
  return items.length ? (
    <ul className="-mx-3 flex flex-col gap-0.5">
      {items.map((item) => (
        <li key={item.id}>
          <ItemRow item={item} active={item.id === activeId} />
        </li>
      ))}
    </ul>
  ) : (
    <p className="py-10 text-center text-sm text-muted">{search.q || search.status || search.category ? "Nothing matches this filter." : "Nothing saved yet."}</p>
  );
}

export function filterItems(items: AdminItem[], search: Search): AdminItem[] {
  const q = search.q?.toLowerCase();
  return items.filter(
    (item) =>
      (!search.status || item.status === search.status) &&
      (!search.category || item.category_id === search.category) &&
      (!q || [item.title, item.author, item.source_url, item.insight].some((v) => v?.toLowerCase().includes(q))),
  );
}

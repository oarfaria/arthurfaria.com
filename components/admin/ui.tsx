import Link from "next/link";

// Shared pieces of the /admin panel, in the site's own colours.

// 16px text: iOS zooms the page into any smaller field it focuses.
export const INPUT =
  "w-full rounded-xl border border-stroke bg-surface px-3.5 py-3 text-base text-foreground outline-none placeholder:text-muted focus:border-foreground";
export const LABEL = "text-[11px] font-bold uppercase tracking-wide text-muted";
export const BUTTON_PRIMARY =
  "inline-flex h-11 items-center justify-center rounded-xl bg-foreground px-5 text-sm font-bold text-background transition hover:opacity-90 disabled:opacity-50";
export const BUTTON_SECONDARY =
  "inline-flex h-11 items-center justify-center rounded-xl border border-stroke px-5 text-sm font-bold text-foreground transition hover:bg-hover disabled:opacity-50";
export const CHIP = "inline-flex h-8 shrink-0 items-center rounded-full border border-stroke px-3 text-xs font-semibold";
export const CHIP_ON = "border-foreground bg-foreground text-background";

export function CategoryTag({ name, color }: { name: string; color: string }) {
  return (
    <span
      className="rounded-full px-2 py-0.5 text-[10px] font-bold"
      style={{ color, background: `color-mix(in srgb, ${color} 16%, transparent)` }}
    >
      {name}
    </span>
  );
}

export function StatusTag({ status }: { status: "draft" | "published" }) {
  return status === "published" ? (
    <span className="rounded-full bg-success/15 px-2 py-0.5 text-[10px] font-bold text-success">Published</span>
  ) : (
    <span className="rounded-full bg-[#f08c00]/15 px-2 py-0.5 text-[10px] font-bold text-[#f08c00]">Draft</span>
  );
}

export function AdminHeader({ title, back, action }: { title: string; back?: string; action?: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b border-separator bg-background/90 px-4 backdrop-blur-md">
      <div className="flex min-w-0 items-center gap-2">
        {back && (
          <Link href={back} aria-label="Back" className="-ml-2 flex h-10 w-8 items-center justify-center text-2xl leading-none">
            ‹
          </Link>
        )}
        <h1 className="truncate text-[17px] font-bold">{title}</h1>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  );
}

export function Message({ state }: { state: { error?: string; ok?: string } | null }) {
  if (!state) return null;
  if (state.error) return <p className="rounded-xl bg-danger/10 px-3 py-2 text-sm text-danger">{state.error}</p>;
  if (state.ok) return <p className="rounded-xl bg-success/10 px-3 py-2 text-sm text-success">{state.ok}</p>;
  return null;
}

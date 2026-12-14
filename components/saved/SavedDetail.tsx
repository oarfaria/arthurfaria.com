"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import type { SavedDetail as Detail } from "@/content/types";
import { SITE_URL } from "@/lib/site";
import { copy, Toast, useSaved, useToast } from "../ReelActions";
import { SavedIcon } from "../NavIcons";
import { useMessagesOptional } from "../messages/MessagesContext";

// One saved item at a time (the board's Feed mode): big media, a vertical
// scrubber of every item, and a side panel with my take and the metadata.
// ↑/↓ (or K/J) move between items, Esc goes back to the board.

function isTyping(target: EventTarget | null) {
  return target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
}

function formatDate(date: string): string {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  );
}

const ROUND = "flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-button text-button-text transition hover:bg-button-hover";
const DISABLED = "pointer-events-none opacity-30";

function Arrow({ dir }: { dir: "up" | "down" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
      {dir === "up" ? <path d="M6 15l6-6 6 6" /> : <path d="M6 9l6 6 6-6" />}
    </svg>
  );
}

function Scrubber({ detail }: { detail: Detail }) {
  return (
    <nav aria-label="Saved items" className="relative hidden w-3 shrink-0 md:block">
      <span aria-hidden="true" className="absolute inset-y-0 left-1/2 w-1 -translate-x-1/2 rounded-full bg-highlight" />
      <ol className="relative flex h-full flex-col justify-between py-1">
        {detail.items.map((item, i) => {
          const current = i === detail.index;
          return (
            <li key={item.slug} className="flex justify-center">
              <Link
                href={`/saved/${item.slug}`}
                replace
                scroll={false}
                aria-label={`${i + 1}. ${item.title}`}
                aria-current={current ? "true" : undefined}
                title={item.title}
                className="flex h-3 w-3 items-center justify-center"
              >
                <span className={`rounded-full transition ${current ? "h-3 w-3 bg-foreground" : "h-1.5 w-1.5 bg-subtle hover:bg-muted"}`} />
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function Media({ detail }: { detail: Detail }) {
  const { repost, mediaCount } = detail.card;
  return (
    <div className="relative flex min-h-[46dvh] flex-1 items-center justify-center overflow-hidden rounded-2xl bg-[#111214] md:min-h-0">
      {repost.posterUrl ? (
        <>
          {/* Remote thumbnails only — third-party media is never downloaded. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={repost.posterUrl} alt="" className="absolute inset-0 h-full w-full scale-125 object-cover opacity-40 blur-2xl" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={repost.posterUrl} alt={repost.title} className="relative h-full w-full object-contain" />
        </>
      ) : (
        <figure className="m-5 w-full max-w-lg rounded-2xl bg-white p-5 text-black shadow-xl md:p-7">
          <figcaption className="flex items-center gap-2.5">
            <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full bg-black/10 text-sm font-bold uppercase">
              {repost.authorName.charAt(0)}
            </span>
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-bold">{repost.authorName}</span>
              {repost.handle && <span className="truncate text-xs text-black/60">{repost.handle}</span>}
            </div>
            <span className="ml-auto text-sm font-black">{repost.sourceLabel}</span>
          </figcaption>
          <blockquote className="mt-4 line-clamp-[12] whitespace-pre-line text-lg leading-snug">
            {repost.originalText ?? repost.title}
          </blockquote>
        </figure>
      )}
      {repost.kind === "video" && (
        <a
          href={repost.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Watch on ${repost.sourceLabel}`}
          className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur transition hover:bg-black/75"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="ml-1 h-7 w-7" aria-hidden="true">
            <path d="M8 5.5v13l11-6.5-11-6.5Z" />
          </svg>
        </a>
      )}
      {mediaCount > 1 && (
        <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-white px-2.5 py-1 text-xs font-bold text-black">
          1 / {mediaCount}
          <span className="sr-only"> — the rest is on {repost.sourceLabel}</span>
        </span>
      )}
    </div>
  );
}

export function SavedDetail({ detail }: { detail: Detail }) {
  const router = useRouter();
  const { card, index, total, prevSlug, nextSlug } = detail;
  const { repost } = card;
  const { saved, toggle } = useSaved(card.reelId);
  const [toast, showToast] = useToast();
  const messagesOpen = useMessagesOptional()?.open ?? false;

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || isTyping(e.target)) return;
      // The DM panel (or any other dialog) handles its own keys.
      if (messagesOpen || document.querySelector('[aria-modal="true"]')) return;
      const target =
        e.key === "ArrowUp" || e.key === "k" ? prevSlug : e.key === "ArrowDown" || e.key === "j" ? nextSlug : undefined;
      if (target !== undefined) {
        e.preventDefault();
        if (target) router.replace(`/saved/${target}`, { scroll: false });
      } else if (e.key === "Escape") {
        router.push("/saved");
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [prevSlug, nextSlug, router, messagesOpen]);

  async function copyLink() {
    showToast((await copy(`${SITE_URL}/saved/${card.slug}`)) ? "Link copied" : "Couldn't copy the link");
  }

  const meta = [
    ["Category", repost.category ?? "—"],
    ["Media", card.mediaCount > 1 ? `${repost.kindLabel} · ${card.mediaCount}` : repost.kindLabel],
    ["Source", repost.sourceLabel],
    ["Saved on", formatDate(card.savedAt)],
  ];

  return (
    // data-hide-messages-pill: the floating pill would cover the action row.
    <div data-hide-messages-pill className="flex min-h-dvh flex-col md:h-dvh md:flex-row">
      <div className="flex min-w-0 flex-1 gap-5 p-4 md:p-8">
        <Scrubber detail={detail} />
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <div className="flex items-center gap-3">
            <Link href="/saved" className="flex h-9 items-center rounded-full bg-button px-3.5 text-[13px] font-semibold text-button-text hover:bg-button-hover">
              ← Board
            </Link>
            <span className="truncate text-[13px] text-muted">Saved{repost.category ? ` · ${repost.category}` : ""}</span>
          </div>
          <Media detail={detail} />
        </div>
      </div>

      <aside className="flex flex-col gap-4 border-separator bg-background px-5 pb-28 pt-5 md:w-[380px] md:shrink-0 md:overflow-y-auto md:border-l md:px-7 md:py-6">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-highlight px-2.5 py-1 text-xs font-bold text-foreground" aria-label={`Item ${index + 1} of ${total}`}>
            {index + 1} / {total}
          </span>
          <span className="flex-1" />
          <Link
            href={prevSlug ? `/saved/${prevSlug}` : "#"}
            replace
            scroll={false}
            aria-label="Previous saved item"
            aria-disabled={!prevSlug || undefined}
            tabIndex={prevSlug ? undefined : -1}
            className={`${ROUND} ${prevSlug ? "" : DISABLED}`}
          >
            <Arrow dir="up" />
          </Link>
          <Link
            href={nextSlug ? `/saved/${nextSlug}` : "#"}
            replace
            scroll={false}
            aria-label="Next saved item"
            aria-disabled={!nextSlug || undefined}
            tabIndex={nextSlug ? undefined : -1}
            className={`${ROUND} ${nextSlug ? "" : DISABLED}`}
          >
            <Arrow dir="down" />
          </Link>
          <Link href="/saved" aria-label="Close and go back to the board" className={ROUND}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" className="h-5 w-5" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </Link>
        </div>

        <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-foreground md:text-[28px]">{repost.title}</h1>

        <div className="flex items-center gap-2.5">
          <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-full bg-highlight text-xs font-bold uppercase text-foreground">
            {repost.authorName.charAt(0)}
          </span>
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-[13px] font-bold text-foreground">{repost.handle ?? repost.authorName}</span>
            <span className="truncate text-[11px] text-muted">
              {repost.handle ? `${repost.authorName} · ` : ""}
              {repost.sourceLabel}
            </span>
          </div>
        </div>

        {repost.insight && (
          <section className="flex flex-col gap-1.5">
            <h2 className="text-[11px] font-bold uppercase tracking-widest text-muted">Insight</h2>
            <p className="whitespace-pre-line text-base leading-relaxed text-foreground">{repost.insight}</p>
          </section>
        )}

        {repost.originalText && (
          <details className="group rounded-xl border border-separator px-3.5 py-2.5 text-foreground">
            <summary className="cursor-pointer list-none text-xs font-bold uppercase tracking-widest text-muted marker:hidden">
              <span className="mr-1.5 inline-block transition group-open:rotate-90">›</span>
              Original {repost.kindLabel.toLowerCase()}
            </summary>
            <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-foreground">{repost.originalText}</p>
          </details>
        )}

        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-separator pt-4">
          {meta.map(([k, v]) => (
            <div key={k} className="flex flex-col gap-0.5">
              <dt className="text-[10px] font-bold uppercase tracking-widest text-muted">{k}</dt>
              <dd className="text-[13px] font-semibold text-foreground">{v}</dd>
            </div>
          ))}
        </dl>

        <span className="hidden flex-1 md:block" />

        <div className="flex gap-2">
          <button
            type="button"
            onClick={toggle}
            aria-pressed={saved}
            aria-label={saved ? "Remove from saved" : "Save"}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-stroke text-foreground hover:border-focus"
          >
            <SavedIcon active={saved} className={`h-5 w-5 ${saved ? "fill-current" : ""}`} />
          </button>
          <a
            href={repost.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-11 flex-1 items-center justify-center rounded-full bg-foreground text-sm font-bold text-background hover:opacity-90"
          >
            {repost.cta} ↗
          </a>
          <button
            type="button"
            onClick={copyLink}
            aria-label="Copy link"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-stroke text-foreground hover:border-focus"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
              <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" />
              <path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />
            </svg>
          </button>
        </div>
      </aside>
      <Toast message={toast} />
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import type { Repost } from "@/content/types";
import { profile } from "@/content/profile";
import { useReelActive } from "./ReelActiveContext";
import { useReelComments } from "./ReelCommentsContext";
import { SavedIcon } from "./NavIcons";
import { PinnedAuthorNote } from "./comments/CommentList";

// Someone else's post in the feed: credit (author and source) and a link to
// the original are always visible.

const external = { target: "_blank", rel: "noopener noreferrer" } as const;

function Avatar({ name, className = "h-9 w-9 bg-highlight text-sm" }: { name: string; className?: string }) {
  return (
    <span aria-hidden="true" className={`flex shrink-0 items-center justify-center rounded-full font-bold uppercase ${className}`}>
      {Array.from(name.trim())[0] ?? "?"}
    </span>
  );
}

function SavedBy({ repost, withTime = false }: { repost: Repost; withTime?: boolean }) {
  return (
    <p className="flex items-center gap-1.5 text-xs font-bold text-muted">
      <SavedIcon className="h-3.5 w-3.5" />
      <span>
        {profile.username} saved{withTime && <span className="font-medium text-muted"> · {repost.savedAgo}</span>}
      </span>
    </p>
  );
}

function AuthorLine({ repost }: { repost: Repost }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <Avatar name={repost.authorName} />
      <div className="flex min-w-0 flex-col">
        <span className="truncate text-sm font-semibold">{repost.authorName}</span>
        <span className="truncate text-xs text-muted">
          {repost.handle ? `${repost.handle} · ` : ""}
          {repost.kindLabel.toLowerCase()} on {repost.sourceLabel}
        </span>
      </div>
    </div>
  );
}

function Chips({ repost }: { repost: Repost }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {/* The category alone; the kind only when there is no category. */}
      {[repost.category ?? repost.kindLabel].map((chip) => (
        <span key={chip} className="rounded-full border border-stroke px-2.5 py-0.5 text-xs font-semibold text-foreground">
          {chip}
        </span>
      ))}
    </div>
  );
}

// The full caption, in the comments sheet ("more").
function RepostDescription({ repost }: { repost: Repost }) {
  return (
    <div className="flex flex-col gap-4">
      <SavedBy repost={repost} withTime />
      <AuthorLine repost={repost} />
      <h2 className="text-lg font-black leading-tight tracking-tight">{repost.title}</h2>
      {repost.originalText && (
        <blockquote className="whitespace-pre-line border-l-2 border-separator pl-3 text-sm leading-relaxed text-muted">
          {repost.originalText}
        </blockquote>
      )}
      <Chips repost={repost} />
      {/* My take reads as the first comment, pinned, like on Instagram. */}
      <div data-comments-start className="pt-1">
        {repost.insight && <PinnedAuthorNote label="Why I saved it">{repost.insight}</PinnedAuthorNote>}
      </div>
      <a
        href={repost.sourceUrl}
        {...external}
        className="flex items-center gap-3 rounded-xl border border-separator px-4 py-3 hover:bg-hover"
      >
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-sm font-semibold text-foreground">{repost.cta}</span>
          <span className="truncate text-xs text-muted">
            {repost.handle ?? repost.authorName} · {repost.sourceLabel}
          </span>
        </span>
        <span aria-hidden="true" className="text-lg text-muted">↗</span>
      </a>
    </div>
  );
}

// Behind a text post: slow blobs in the original picture's own colours
// (`colors`, read by lib/saved/import.ts), so every saved item gets its own
// mood. Paused off screen; still with reduced motion (globals.css).
const BLOBS = ["aurora-a", "aurora-b", "aurora-c"];
const FALLBACK = ["#6228d7", "#ee2a7b", "#f9ce34"];

function Aurora({ colors }: { colors: string[] | null }) {
  const active = useReelActive();
  const palette = colors?.length ? colors : FALLBACK;
  return (
    <div aria-hidden="true" data-paused={active ? undefined : ""} className="aurora absolute inset-0 overflow-hidden bg-[#0b0c0e]">
      {BLOBS.map((name, i) => (
        // Soft-edged by the gradient itself: Safari may skip a CSS blur on a
        // moving element and draw a hard circle.
        <span
          key={name}
          className={`${name} absolute h-[75%] w-[110%]`}
          style={{ background: `radial-gradient(closest-side, ${palette[i % palette.length]}, transparent)` }}
        />
      ))}
    </div>
  );
}

// A text post as a quote card, like the original's embed. An article with a
// picture shows it on top, like a link card on X, linking to the original.
function QuoteCard({ repost }: { repost: Repost }) {
  return (
    <figure className="w-full overflow-hidden rounded-2xl bg-white text-black shadow-xl">
      {repost.posterUrl && (
        <a href={repost.sourceUrl} {...external} aria-label={`${repost.cta}: ${repost.title}`} className="block">
          {/* Remote thumbnail only — third-party media is never downloaded. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={repost.posterUrl} alt="" className="aspect-[1200/630] w-full object-cover" />
        </a>
      )}
      <div className="p-4 md:p-5">
      <figcaption className="flex items-center gap-2.5">
        <Avatar name={repost.authorName} className="h-8 w-8 bg-black/10 text-xs" />
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-[13px] font-bold">{repost.authorName}</span>
          {repost.handle && <span className="truncate text-[11px] text-black/60">{repost.handle}</span>}
        </div>
        <span className="ml-auto shrink-0 text-xs font-black">{repost.sourceLabel}</span>
      </figcaption>
      <blockquote className={`mt-3 whitespace-pre-line text-[15px] leading-snug ${repost.posterUrl ? "line-clamp-4 [@media(max-height:700px)]:line-clamp-2" : "line-clamp-6 md:line-clamp-[10]"}`}>
        {repost.originalText ?? repost.title}
      </blockquote>
      <a href={repost.sourceUrl} {...external} className="mt-3 inline-block text-xs font-semibold text-black/60 hover:text-black">
        Read the full {repost.kindLabel.toLowerCase()} ↗
      </a>
      </div>
    </figure>
  );
}

export function ReelRepost({ repost }: { repost: Repost }) {
  const { openComments, setDescription } = useReelComments();

  useEffect(() => {
    setDescription(<RepostDescription repost={repost} />);
  }, [repost, setDescription]);

  return (
    <div className="relative h-full overflow-hidden bg-[#111214] text-white">
      {repost.isMedia && repost.posterUrl ? (
        // Remote thumbnail only — third-party media is never downloaded.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={repost.posterUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <Aurora colors={repost.colors} />
      )}

      {repost.isMedia ? (
        repost.kind === "video" && (
          <a
            href={repost.sourceUrl}
            {...external}
            aria-label={`Watch on ${repost.sourceLabel}`}
            className="absolute left-1/2 top-[42%] z-10 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 backdrop-blur transition hover:bg-black/75"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="ml-1 h-7 w-7" aria-hidden="true">
              <path d="M8 5.5v13l11-6.5-11-6.5Z" />
            </svg>
          </a>
        )
      ) : (
        // Centred between the top and the caption, picture and text together;
        // on phones the action buttons may sit over its edge.
        // z-10: above the caption's gradient, under the action buttons (z-20).
        <div className="absolute inset-x-0 bottom-48 top-14 z-10 flex items-center px-5 md:bottom-60 xl:bottom-6">
          <QuoteCard repost={repost} />
        </div>
      )}

      {/* Mobile/tablet caption (xl+ shows RepostCaption beside the reel). */}
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-start gap-2.5 bg-linear-to-t from-black/90 via-black/70 to-transparent pb-8 pl-4 pr-20 pt-16 xl:hidden">
        <div
          role="button"
          tabIndex={0}
          onClick={openComments}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openComments();
            }
          }}
          className="flex cursor-pointer flex-col gap-1.5 text-left"
        >
          <SavedBy repost={repost} />
          <p className="text-xs text-white/60">
            {repost.authorName}
            {repost.handle ? ` ${repost.handle}` : ""} · {repost.sourceLabel}
          </p>
          <h2 className="text-base font-black leading-tight">{repost.title}</h2>
          {repost.insight && (
            <p className="line-clamp-2 text-[13px] leading-snug text-white/90">
              <b>Why I saved it:</b> {repost.insight} <span className="text-white/50">… more</span>
            </p>
          )}
        </div>
        <a
          href={repost.sourceUrl}
          {...external}
          className="flex h-8 items-center rounded-full border border-white/80 px-3 text-xs font-bold hover:bg-white hover:text-black"
        >
          {repost.cta} ↗
        </a>
      </div>
    </div>
  );
}

// Desktop (xl+) caption beside the reel.
export function RepostCaption({ repost }: { repost: Repost }) {
  const { openComments } = useReelComments();
  const insightRef = useRef<HTMLParagraphElement>(null);
  const [clamped, setClamped] = useState(false);

  useEffect(() => {
    const el = insightRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setClamped(el.scrollHeight > el.clientHeight + 1));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="flex flex-col gap-3 text-foreground">
      <SavedBy repost={repost} withTime />
      <AuthorLine repost={repost} />
      <h2 className="text-lg font-black leading-tight tracking-tight">{repost.title}</h2>
      {repost.insight && (
      <div className="rounded-xl bg-surface px-3.5 py-3">
        <p className="text-[11px] font-bold uppercase tracking-widest text-muted">Why I saved it</p>
        <p ref={insightRef} className="mt-1 line-clamp-4 text-sm leading-relaxed text-foreground">
          {repost.insight}
        </p>
        {(clamped || repost.originalText) && (
          <button type="button" onClick={openComments} className="mt-1 text-sm text-muted hover:text-foreground">
            more
          </button>
        )}
      </div>
      )}
      <Chips repost={repost} />
      <a
        href={repost.sourceUrl}
        {...external}
        className="flex h-11 items-center justify-center rounded-xl bg-foreground text-sm font-bold text-background hover:opacity-90"
      >
        {repost.cta} ↗
      </a>
    </div>
  );
}

import Link from "next/link";
import type { GridTile } from "@/content/types";
import { ProjectCover } from "../post/ProjectSlides";
import { ReelsIcon } from "../NavIcons";
import { CarouselIcon, ExternalIcon, PinIcon, RepostIcon } from "./ProfileIcons";

function TileBadge({ kind, pinned }: { kind: GridTile["kind"]; pinned: boolean }) {
  // Like Instagram, a pinned post shows the pin instead of its type.
  if (pinned) return <PinIcon className="h-5 w-5 drop-shadow-[0_0_2px_rgba(0,0,0,0.8)]" />;
  if (kind === "reel") return <ReelsIcon active className="h-5 w-5 drop-shadow" />;
  if (kind === "article") return <ExternalIcon className="h-5 w-5 drop-shadow" />;
  if (kind === "repost") return <RepostIcon className="h-5 w-5 drop-shadow" />;
  if (kind === "project") return <CarouselIcon className="h-5 w-5 drop-shadow-[0_0_2px_rgba(0,0,0,0.8)]" />;
  return null;
}

function TileBody({ tile }: { tile: GridTile }) {
  if (tile.image) {
    return (
      <>
        {/* Cloudinary/Substack thumbnails — plain img keeps remote hosts out of next.config. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={tile.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 to-transparent p-3 pt-10 text-left">
          <span className="line-clamp-2 text-sm font-bold leading-tight text-white">{tile.title}</span>
        </span>
      </>
    );
  }
  if (tile.kind === "repost") {
    // Repost without a thumbnail: the author and my title, quote-style.
    return (
      <span className="absolute inset-0 flex flex-col justify-between bg-linear-to-br from-[#16181c] to-[#0b0c0e] p-3 text-left md:p-5">
        <span className="truncate pr-6 text-[11px] font-semibold text-white/60 md:text-xs">{tile.author ?? "Repost"}</span>
        <span className="line-clamp-4 text-sm font-bold leading-snug text-white md:text-lg">“{tile.title}”</span>
        <span className="line-clamp-2 text-[11px] leading-snug text-white/50 md:text-xs">{tile.caption}</span>
      </span>
    );
  }
  // Projects: the post's cover, like Instagram shows a carousel's first slide.
  if (tile.project) {
    return (
      <div className="absolute inset-0">
        <ProjectCover project={tile.project} asTile />
      </div>
    );
  }
  return null;
}

export function PostGrid({ tiles }: { tiles: GridTile[] }) {
  return (
    <ul className="grid grid-cols-3 gap-[2px] md:grid-cols-4 md:gap-1">
      {tiles.map((tile) => {
        const label = `${tile.title} — ${tile.kind === "repost" && tile.author ? `repost of ${tile.author}` : tile.kind}`;
        const className = "group relative block aspect-[3/4] overflow-hidden bg-[#1c1c1e]";
        const inner = (
          <>
            <TileBody tile={tile} />
            <span className="absolute right-2 top-2 text-white">
              <TileBadge kind={tile.kind} pinned={Boolean(tile.pinned)} />
            </span>
            <span className="absolute inset-0 bg-black/0 transition group-hover:bg-black/25" />
          </>
        );
        return (
          <li key={tile.key}>
            {tile.external ? (
              <a href={tile.href} target="_blank" rel="noopener noreferrer" aria-label={label} className={className}>
                {inner}
              </a>
            ) : (
              <Link href={tile.href} aria-label={label} className={className}>
                {inner}
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}

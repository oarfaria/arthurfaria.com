import Link from "next/link";
import type { GridTile } from "@/content/types";
import { ReelsIcon } from "../NavIcons";
import { ExternalIcon, GridIcon } from "./ProfileIcons";

const LANGUAGE_DOT: Record<string, string> = {
  TypeScript: "bg-blue-400",
  JavaScript: "bg-yellow-400",
  Ruby: "bg-red-400",
  Python: "bg-green-400",
  Go: "bg-cyan-400",
};

function TileBadge({ kind }: { kind: GridTile["kind"] }) {
  if (kind === "reel") return <ReelsIcon active className="h-5 w-5 drop-shadow" />;
  if (kind === "article") return <ExternalIcon className="h-5 w-5 drop-shadow" />;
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
  // Text post (projects): no image, the name and description are the art.
  return (
    <span className="absolute inset-0 flex flex-col justify-between bg-linear-to-br from-[#1c1c1f] to-[#0f0f11] p-3 text-left md:p-5">
      <span className="font-mono text-sm font-semibold text-white md:text-lg">{tile.title}</span>
      <span className="line-clamp-3 text-[11px] leading-snug text-white/60 md:text-sm">{tile.caption}</span>
      {tile.language && (
        <span className="flex items-center gap-1.5 text-[10px] font-semibold text-white/70 md:text-xs">
          <span className={`h-2 w-2 rounded-full ${LANGUAGE_DOT[tile.language] ?? "bg-white/40"}`} />
          {tile.language}
        </span>
      )}
    </span>
  );
}

export function PostGrid({ tiles }: { tiles: GridTile[] }) {
  return (
    <section aria-label="Posts" className="flex flex-col">
      <div className="flex justify-center border-t border-white/15">
        <span className="-mt-px flex h-[52px] items-center gap-2 border-t border-white text-xs font-semibold uppercase tracking-widest text-white">
          <GridIcon />
          Posts
        </span>
      </div>
      <ul className="grid grid-cols-3 gap-[2px] md:grid-cols-4 md:gap-1">
        {tiles.map((tile) => {
          const label = `${tile.title} — ${tile.kind === "reel" ? "reel" : tile.kind === "article" ? "article" : "project"}`;
          const className = "group relative block aspect-[3/4] overflow-hidden bg-[#1c1c1e]";
          const inner = (
            <>
              <TileBody tile={tile} />
              <span className="absolute right-2 top-2 text-white">
                <TileBadge kind={tile.kind} />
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
    </section>
  );
}

"use client";

import Image from "next/image";

interface LikeButtonProps {
  liked: boolean;
  count: number | null;
  onToggle: () => void;
}

export function LikeButton({ liked, count, onToggle }: LikeButtonProps) {
  return (
    <button
      onClick={onToggle}
      className="flex min-h-11 min-w-11 flex-col items-center justify-center gap-1 hover:scale-105"
      aria-label={liked ? "Unlike" : "Like"}
    >
      <Image
        src={liked ? "/Unlike.svg" : "/Like.svg"}
        alt={liked ? "Unlike" : "Like"}
        width={28}
        height={28}
        className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] md:drop-shadow-none"
      />
      {count !== null && (
        <span className="text-white md:text-foreground text-xs [text-shadow:0_1px_2px_rgba(0,0,0,0.8)] md:[text-shadow:none]">{count}</span>
      )}
    </button>
  );
}

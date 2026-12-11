"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { profile } from "@/content/profile";
import { useReelComments } from "./ReelCommentsContext";
import { VerifiedBadge } from "./profile/ProfileIcons";

function MusicNote() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
      <path d="M9 18.5a3 3 0 1 1-2-2.83V5.5l12-2.5v12.5a3 3 0 1 1-2-2.83V7.4l-8 1.67V18.5Z" />
    </svg>
  );
}

export function AudioLine({ audio, className = "" }: { audio: string; className?: string }) {
  return (
    <p className={`flex items-center gap-1.5 text-xs text-white/80 ${className}`}>
      <MusicNote />
      <span className="truncate">Original audio · {audio}</span>
    </p>
  );
}

interface ReelCaptionProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  text: string;
  tags?: React.ReactNode;
  audio?: string;
  // Full description for the comments sheet ("more"), for reels whose
  // content doesn't register one itself (ReelExperience does).
  description?: React.ReactNode;
  // The full description holds more than `text` (e.g. other highlights).
  hasMore?: boolean;
}

// Desktop (lg+) caption beside the reel, like Instagram web: author, title,
// clamped text whose "more" opens the full description, tags and audio.
export function ReelCaption({ eyebrow, title, subtitle, text, tags, audio, description, hasMore = false }: ReelCaptionProps) {
  const { openComments, setDescription } = useReelComments();
  const textRef = useRef<HTMLSpanElement>(null);
  const [clamped, setClamped] = useState(false);

  useEffect(() => {
    if (description) setDescription(description);
  }, [description, setDescription]);

  // "more" only when there is more to read: other content, or clamped text.
  useEffect(() => {
    const el = textRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setClamped(el.scrollHeight > el.clientHeight + 1));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="flex flex-col gap-3 text-white">
      <div className="flex items-center gap-2.5">
        <Image src="/Profile.jpg" alt="" width={32} height={32} className="h-8 w-8 rounded-full object-cover" />
        <span className="flex items-center gap-1">
          <span className="text-sm font-semibold">{profile.username}</span>
          <VerifiedBadge className="h-3.5 w-3.5" />
        </span>
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-[11px] font-bold uppercase tracking-widest text-white/40">{eyebrow}</p>
        <h2 className="text-lg font-black leading-tight tracking-tight">{title}</h2>
        {subtitle && <p className="text-sm font-semibold text-white/70">{subtitle}</p>}
      </div>
      <p className="text-sm leading-relaxed text-white/90">
        <span ref={textRef} className="line-clamp-3">{text}</span>
        {(hasMore || clamped) && (
          <button type="button" onClick={openComments} className="mt-1 text-white/50 hover:text-white">
            more
          </button>
        )}
      </p>
      {tags}
      {audio && <AudioLine audio={audio} />}
    </div>
  );
}

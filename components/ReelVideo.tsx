"use client";

import { useEffect, useRef } from "react";
import { useReelActive, useReelShouldPreload } from "./ReelActiveContext";
import { useReelsOptional } from "./ReelsContext";
import { useMessagesOptional } from "./messages/MessagesContext";

interface ReelVideoProps {
  src: string;
  className?: string;
  eagerPreload?: boolean;
}

export function ReelVideo({ src, className = "", eagerPreload = false }: ReelVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const isActive = useReelActive();
  const shouldPreload = useReelShouldPreload();
  const reels = useReelsOptional();
  const muted = reels?.muted ?? true;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (isActive) {
      video.play().catch(() => {});
    } else {
      video.pause();
      video.muted = true;
    }
  }, [isActive]);

  // On mobile the DM panel covers the reel full screen: pause underneath it
  // and resume when it closes.
  const messagesOpen = useMessagesOptional()?.open ?? false;
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !isActive || !window.matchMedia("(max-width: 767px)").matches) return;
    if (messagesOpen) video.pause();
    else video.play().catch(() => {});
  }, [isActive, messagesOpen]);

  // Split from the play/pause effect above so toggling the mute preference
  // just flips the property instead of re-issuing play() on every tap.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !isActive) return;
    video.muted = muted;
  }, [isActive, muted]);

  // Progress bar: written straight to the DOM each frame, so playback never
  // re-renders the reel. The loop only runs while the video is playing.
  const barRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let frame = 0;
    const draw = () => {
      if (barRef.current && video.duration > 0) {
        barRef.current.style.transform = `scaleX(${video.currentTime / video.duration})`;
      }
    };
    const tick = () => {
      draw();
      frame = requestAnimationFrame(tick);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      draw();
    };
    video.addEventListener("playing", start);
    video.addEventListener("pause", stop);
    video.addEventListener("waiting", stop);
    video.addEventListener("ended", stop);
    if (!video.paused) start();
    return () => {
      cancelAnimationFrame(frame);
      video.removeEventListener("playing", start);
      video.removeEventListener("pause", stop);
      video.removeEventListener("waiting", stop);
      video.removeEventListener("ended", stop);
    };
  }, []);

  return (
    <div className="relative h-full w-full">
      <video
        ref={videoRef}
        src={src}
        className={`h-full w-full object-cover ${className}`}
        autoPlay
        loop
        muted
        playsInline
        preload={eagerPreload || shouldPreload ? "auto" : "none"}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[3px] bg-white/20" aria-hidden="true">
        <div ref={barRef} className="h-full origin-left scale-x-0 bg-white" />
      </div>
    </div>
  );
}

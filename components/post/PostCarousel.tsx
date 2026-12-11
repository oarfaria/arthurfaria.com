"use client";

import { useRef, useState } from "react";
import type { PostSlide, Project } from "@/content/types";
import { ProjectCover, ProjectSlideBody } from "./ProjectSlides";

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
      <path d={direction === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
    </svg>
  );
}

// Media column: a scroll-snap strip (swipe on touch) with arrows, dots and
// a 1/n counter, like an Instagram carousel post.
export function PostCarousel({ project, slides }: { project: Project; slides: PostSlide[] }) {
  const stripRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  function goTo(i: number) {
    const strip = stripRef.current;
    if (!strip) return;
    strip.scrollTo({ left: i * strip.clientWidth, behavior: "smooth" });
  }

  function onScroll() {
    const strip = stripRef.current;
    if (!strip || strip.clientWidth === 0) return;
    setIndex(Math.round(strip.scrollLeft / strip.clientWidth));
  }

  return (
    <div className="relative h-full w-full bg-black" aria-roledescription="carousel" aria-label={`${project.name} media`}>
      <div
        ref={stripRef}
        onScroll={onScroll}
        className="flex h-full w-full snap-x snap-mandatory overflow-x-auto scrollbar-hide"
      >
        {slides.map((slide, i) => (
          <div
            key={i}
            className="relative h-full w-full shrink-0 snap-center"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${slides.length}`}
            aria-hidden={i !== index}
          >
            {slide.kind === "cover" ? (
              <ProjectCover project={project} />
            ) : (
              <ProjectSlideBody project={project} slide={slide} active={i === index} />
            )}
          </div>
        ))}
      </div>

      {slides.length > 1 && (
        <>
          <span className="absolute right-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-white">
            {index + 1}/{slides.length}
          </span>
          {index > 0 && (
            <button
              type="button"
              onClick={() => goTo(index - 1)}
              aria-label="Previous slide"
              className="absolute left-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-black shadow transition hover:bg-white"
            >
              <Chevron direction="left" />
            </button>
          )}
          {index < slides.length - 1 && (
            <button
              type="button"
              onClick={() => goTo(index + 1)}
              aria-label="Next slide"
              className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-black shadow transition hover:bg-white"
            >
              <Chevron direction="right" />
            </button>
          )}
          <div className="absolute inset-x-0 bottom-4 flex justify-center gap-1" aria-hidden="true">
            {slides.map((_, i) => (
              <span key={i} className={`h-1.5 w-1.5 rounded-full shadow-[0_0_2px_rgba(0,0,0,0.7)] transition ${i === index ? "bg-white" : "bg-white/50"}`} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

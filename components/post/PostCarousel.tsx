"use client";

import { useRef, useState } from "react";
import type { PostSlide, Project } from "@/content/types";
import { languageDot } from "../languageColors";

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
      <path d={direction === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
    </svg>
  );
}

function Cover({ project }: { project: Project }) {
  return (
    <div className="flex h-full w-full flex-col justify-between bg-linear-to-br from-[#1c1c1f] via-[#121214] to-[#0b0b0d] p-8 md:p-12">
      <span className="text-xs font-semibold uppercase tracking-[0.2em] text-white/40">Project</span>
      <div className="flex flex-col gap-4">
        <h2 className="break-words font-mono text-3xl font-bold text-white md:text-5xl">{project.name}</h2>
        <p className="max-w-md text-base text-white/70 md:text-lg">{project.description}</p>
      </div>
      <span className="flex items-center gap-2 text-sm font-semibold text-white/80">
        <span className={`h-2.5 w-2.5 rounded-full ${languageDot(project.language)}`} />
        {project.language}
      </span>
    </div>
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
              <Cover project={project} />
            ) : (
              // Remote screenshots/GitHub cards: plain img keeps hosts out of next.config.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={slide.src} alt={slide.alt} loading="lazy" className="h-full w-full object-contain" />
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
              <span key={i} className={`h-1.5 w-1.5 rounded-full transition ${i === index ? "bg-white" : "bg-white/40"}`} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

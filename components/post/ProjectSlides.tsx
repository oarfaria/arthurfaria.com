"use client";

import { useEffect, useRef } from "react";
import type { Project, ProjectSlide } from "@/content/types";
import { at } from "./scenes/hooks";
import { Replay, Scene } from "./scenes/Scene";

// Text panels keep px >= 3.5rem so the carousel's arrows never cover them.
// Sizes are in container units (cqmin: the smaller of the slide's width and
// height), so the same cover fills a tall phone post, the wide desktop modal
// and a small profile grid tile. Container units resolve against the nearest
// *ancestor* container's content box: the container itself gets no padding.

const SCREEN_FRAME = "rounded-[2cqmin] border border-black/10 shadow-[0_2cqmin_6cqmin_rgba(0,0,0,0.18)]";

function Panel({ project, className, children }: { project: Project; className: string; children: React.ReactNode }) {
  const { background, foreground } = project.theme;
  return (
    <div className="[container-type:size] h-full w-full" style={{ background, color: foreground }}>
      <div className={`flex h-full w-full flex-col ${className}`}>{children}</div>
    </div>
  );
}

// typed: each line appears in turn, as if printed.
function TerminalLines({ lines, color, typed = false }: { lines: string[]; color: string; typed?: boolean }) {
  return (
    <div className="font-mono leading-[1.6]">
      {lines.map((line, i) => (
        <div
          key={i}
          className={`whitespace-pre-wrap break-all ${typed ? "sc-fade" : ""}`}
          style={{ ...(typed ? at(0.4 + i * 0.22) : {}), color: line.startsWith("$") ? "#9ece6a" : color }}
        >
          {line}
        </div>
      ))}
    </div>
  );
}

// The grid only needs what the cover draws, not the slides.
export type ProjectCoverData = Pick<Project, "name" | "theme" | "cover">;

// asTile: in the profile grid, where the link already names the project, the
// titles are plain text rather than headings.
export function ProjectCover({ project, asTile = false }: { project: ProjectCoverData; asTile?: boolean }) {
  const { cover, theme } = project;
  const Title = asTile ? "p" : "h2";
  const fg = theme.foreground;
  return (
    <div className="[container-type:size] relative h-full w-full overflow-hidden" style={{ background: theme.background, color: fg }}>
      {cover.layout === "logo" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-[5cqmin] p-[8cqmin] text-center">
          {/* Local files in public/projects; plain img keeps their own sizes. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={cover.logo.src}
            loading="lazy"
            alt={cover.title ? "" : cover.logo.alt}
            className={cover.title ? "max-h-[38cqmin] w-auto max-w-[55cqmin]" : "w-full max-w-[76cqmin]"}
            style={cover.invertLogo ? { filter: "invert(1)" } : undefined}
          />
          {cover.title && <Title className="text-[9cqmin] font-black leading-none tracking-tight">{cover.title}</Title>}
          <p className="max-w-[80cqmin] text-[4.2cqmin] leading-snug opacity-80">{cover.tagline}</p>
          {cover.framed && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={cover.framed.src} alt={cover.framed.alt} loading="lazy" className="max-h-[44cqmin] w-auto max-w-full rounded-[1.5cqmin] shadow-[0_2cqmin_6cqmin_rgba(0,0,0,0.5)]" />
          )}
        </div>
      )}
      {cover.layout === "backdrop" && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={cover.image.src}
            alt=""
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover"
            style={{ objectPosition: cover.position, opacity: cover.imageOpacity ?? 1 }}
          />
          <div
            className="absolute inset-x-0 bottom-0 h-[55%]"
            style={{ background: `linear-gradient(to top, ${theme.background} 45%, transparent)` }}
          />
          <div className="absolute inset-x-[7cqmin] bottom-[7cqmin] flex flex-col gap-[2.5cqmin]">
            {cover.logo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={cover.logo.src}
                alt={cover.logo.alt}
                loading="lazy"
                className="w-[52cqmin]"
                style={cover.whiteLogo ? { filter: "brightness(0) invert(1)" } : undefined}
              />
            )}
            {cover.title && <Title className="text-[11cqmin] font-black leading-none tracking-tight">{cover.title}</Title>}
            <p className="text-[4.2cqmin] leading-snug opacity-85">{cover.tagline}</p>
          </div>
        </>
      )}
      {cover.layout === "terminal" && (
        <div className="absolute inset-0 flex flex-col justify-between p-[7cqmin]">
          <div className="rounded-[2cqmin] bg-black/35 p-[4cqmin] text-[3.6cqmin]">
            <TerminalLines lines={cover.lines} color={fg} />
          </div>
          <div className="flex flex-col gap-[2cqmin]">
            <Title className="font-mono text-[11cqmin] font-black leading-none">{project.name}</Title>
            <p className="text-[4.2cqmin] leading-snug opacity-80">{cover.tagline}</p>
          </div>
        </div>
      )}
    </div>
  );
}

// A GIF-as-video that plays only while its slide is the one in view.
type VideoProps = { src: string; poster: string; alt: string; active: boolean; className?: string };

function SlideVideo({ src, poster, alt, active, className = "h-full w-full object-contain" }: VideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (active) {
      video.play().catch(() => {});
    } else {
      video.pause();
      video.currentTime = 0;
    }
  }, [active]);
  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      aria-label={alt}
      className={className}
      muted
      loop
      playsInline
      preload={active ? "auto" : "none"}
    />
  );
}

// Every slide but videos and scenes (which handle it themselves) plays its
// entrance each time it comes into view.
export function ProjectSlideBody({ project, slide, active }: { project: Project; slide: ProjectSlide; active: boolean }) {
  const body = <SlideBody project={project} slide={slide} active={active} />;
  return slide.kind === "video" || slide.kind === "scene" ? body : <Replay active={active}>{body}</Replay>;
}

function SlideBody({ project, slide, active }: { project: Project; slide: ProjectSlide; active: boolean }) {
  const { background, foreground } = project.theme;
  switch (slide.kind) {
    case "video":
      return <SlideVideo src={slide.src} poster={slide.poster} alt={slide.alt} active={active} />;
    case "image":
      return (
        <div className="flex h-full w-full items-center justify-center" style={{ background: slide.background ?? "#000" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={slide.src} alt={slide.alt} loading="lazy" className="sc-zoom max-h-full max-w-full object-contain" />
        </div>
      );
    case "phone":
      return (
        <div className="flex h-full w-full items-center justify-center p-[6%]" style={{ background }}>
          <div className="sc-rise h-full max-h-full max-w-full overflow-hidden rounded-[2rem] border-[6px] border-[#1c1c1e] bg-black shadow-2xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={slide.src} alt={slide.alt} loading="lazy" className="h-full w-auto object-cover object-top" />
          </div>
        </div>
      );
    case "screen":
      return (
        <Panel project={project} className="items-center gap-[4cqmin] px-[max(7cqmin,3.5rem)] pb-[7cqmin] pt-[9cqmin] text-center">
          <div className="flex flex-col gap-[1.5cqmin]">
            <h3 className="sc-rise text-[6cqmin] font-black leading-tight">{slide.title}</h3>
            <p className="sc-rise mx-auto max-w-[70cqmin] text-[3.6cqmin] leading-snug opacity-70" style={at(0.12)}>
              {slide.caption}
            </p>
          </div>
          {/* The screen rises into place, and a glint crosses it. */}
          <div className="sc-screen relative flex min-h-0 w-full flex-1 items-center justify-center" style={at(0.25)}>
            {slide.poster ? (
              <SlideVideo src={slide.src} poster={slide.poster} alt={slide.alt} active={active} className={`max-h-full max-w-full object-contain ${SCREEN_FRAME}`} />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={slide.src} alt={slide.alt} loading="lazy" className={`max-h-full max-w-full object-contain ${SCREEN_FRAME}`} />
            )}
          </div>
        </Panel>
      );
    case "terminal":
      return (
        <Panel project={project} className="justify-center gap-[4cqmin] px-[max(7cqmin,3.5rem)] py-[7cqmin]">
          <p className="sc-rise text-[3.4cqmin] font-bold uppercase tracking-[0.2em] opacity-60">{slide.title}</p>
          <div className="sc-rise rounded-[2cqmin] bg-black/40 p-[5cqmin] text-[3.4cqmin]" style={at(0.15)}>
            <TerminalLines lines={slide.lines} color={foreground} typed />
          </div>
        </Panel>
      );
    case "flow":
      return (
        <Panel project={project} className="justify-center gap-[5cqmin] px-[max(8cqmin,3.5rem)] py-[8cqmin]">
          <h3 className="sc-rise text-[7cqmin] font-black leading-tight">{slide.title}</h3>
          <ol className="flex flex-col gap-[3.5cqmin]">
            {slide.steps.map((step, i) => (
              <li key={i} className="sc-rise flex items-start gap-[3.5cqmin] text-[4.2cqmin] leading-snug" style={at(0.3 + i * 0.35)}>
                <span
                  className="sc-pop flex h-[7cqmin] w-[7cqmin] shrink-0 items-center justify-center rounded-full text-[3.6cqmin] font-bold"
                  style={{ ...at(0.35 + i * 0.35), background: foreground, color: background }}
                >
                  {i + 1}
                </span>
                <span className="pt-[0.6cqmin]">{step}</span>
              </li>
            ))}
          </ol>
        </Panel>
      );
    case "list":
      return (
        <Panel project={project} className="justify-center gap-[5cqmin] px-[max(8cqmin,3.5rem)] py-[8cqmin]">
          <h3 className="sc-rise text-[7cqmin] font-black leading-tight">{slide.title}</h3>
          <ul className="flex flex-col gap-[3cqmin]">
            {slide.items.map((item, i) => (
              <li key={i} className="sc-rise flex items-start gap-[3cqmin] text-[4.6cqmin] leading-snug" style={at(0.25 + i * 0.18)}>
                {/* On the first line of the item, however many lines it wraps to. */}
                <span className="mt-[2.2cqmin] h-[1.8cqmin] w-[1.8cqmin] shrink-0 rounded-full" style={{ background: foreground }} />
                {item}
              </li>
            ))}
          </ul>
        </Panel>
      );
    case "scene":
      return <Scene id={slide.scene} active={active} project={project} />;
    case "link":
      return (
        <Panel project={project} className="items-center justify-center gap-[5cqmin] px-[max(8cqmin,3.5rem)] py-[8cqmin] text-center">
          <p className="sc-rise font-mono text-[8cqmin] font-black">{project.name}</p>
          <a
            href={slide.href}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={active ? 0 : -1}
            className="sc-pop rounded-full px-[6cqmin] py-[3cqmin] text-[4.2cqmin] font-bold transition hover:opacity-85"
            style={{ ...at(0.3), background: foreground, color: background }}
          >
            {slide.label}
          </a>
          <p className="sc-fade text-[3.4cqmin] opacity-60" style={at(0.5)}>
            {slide.href.replace(/^https?:\/\//, "")}
          </p>
        </Panel>
      );
  }
}

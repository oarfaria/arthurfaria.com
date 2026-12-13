// Filled icons for the profile highlights, plus the verified badge.

interface IconProps {
  className?: string;
}

export function ExperienceIcon({ className = "h-7 w-7" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M9 4a2 2 0 0 0-2 2v1H4.5A2.5 2.5 0 0 0 2 9.5v8A2.5 2.5 0 0 0 4.5 20h15a2.5 2.5 0 0 0 2.5-2.5v-8A2.5 2.5 0 0 0 19.5 7H17V6a2 2 0 0 0-2-2H9Zm0 2h6v1H9V6ZM4.5 9h15a.5.5 0 0 1 .5.5V12h-6v-.5a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1v.5H4V9.5a.5.5 0 0 1 .5-.5ZM4 14h6v.5a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1V14h6v3.5a.5.5 0 0 1-.5.5h-15a.5.5 0 0 1-.5-.5V14Z" />
    </svg>
  );
}

export function ProjectsIcon({ className = "h-7 w-7" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h3.879a2.5 2.5 0 0 1 1.767.732L12.56 6.146A1.5 1.5 0 0 0 13.62 6.6H18.5A2.5 2.5 0 0 1 21 9.1v8.4A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5v-11Z" />
    </svg>
  );
}

export function EducationIcon({ className = "h-7 w-7" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 3.2 1.6 8.3 12 13.4l8.4-4.1v6.3h1.7V8.3L12 3.2Z" />
      <path d="M5.6 10.8v3.3c0 2.4 2.9 4.4 6.4 4.4s6.4-2 6.4-4.4v-3.3L12 13.9l-6.4-3.1Z" />
    </svg>
  );
}

export function ContactIcon({ className = "h-7 w-7" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      {/* Nudged right: the plane's weight sits on its wide left edge, so a
          box-centred plane looks off to the left inside a round highlight. */}
      <path d="M3.2 20.4 21 12 3.2 3.6l.02 6.4L15 12 3.22 14 3.2 20.4Z" transform="translate(2.4 0)" />
    </svg>
  );
}

export function VerifiedBadge({ className = "h-[18px] w-[18px]" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="#3897f0" className={`${className} shrink-0`} role="img" aria-label="Verified">
      <path d="m12 1.6 2.34 1.4 2.7-.4 1.35 2.36 2.36 1.35-.4 2.7 1.4 2.34-1.4 2.34.4 2.7-2.36 1.35-1.35 2.36-2.7-.4L12 22.4l-2.34-1.4-2.7.4-1.35-2.36-2.36-1.35.4-2.7L2.25 12l1.4-2.34-.4-2.7 2.36-1.35L6.96 3.25l2.7.4L12 1.6Zm3.7 7.16-4.5 4.5-2.4-2.4-1.2 1.2 3.6 3.6 5.7-5.7-1.2-1.2Z" />
    </svg>
  );
}

export function LinkIcon({ className = "h-3.5 w-3.5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className={className} aria-hidden="true">
      <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4L11.6 6" />
      <path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4l1.6-1.6" />
    </svg>
  );
}

export function GridIcon({ className = "h-3 w-3" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} className={className} aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="1" />
      <path d="M9 3v18M15 3v18M3 9h18M3 15h18" />
    </svg>
  );
}

export function ExternalIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    </svg>
  );
}

export function RepostIcon({ className = "h-3 w-3" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M17 2l3 3-3 3" />
      <path d="M4 11V9a4 4 0 0 1 4-4h12" />
      <path d="M7 22l-3-3 3-3" />
      <path d="M20 13v2a4 4 0 0 1-4 4H4" />
    </svg>
  );
}

export function TaggedIcon({ className = "h-3 w-3" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <circle cx="12" cy="10" r="3" />
      <path d="M6.5 20.5a6 6 0 0 1 11 0" />
    </svg>
  );
}

// Instagram's mark for a pinned post: a pushpin.
export function PinIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M15.5 2.5l6 6-2.2.8-3.6 3.6.4 4.9-1.6 1.6-4.1-4.1-5.6 5.6-1.1-1.1 5.6-5.6-4.1-4.1 1.6-1.6 4.9.4 3.6-3.6z" />
    </svg>
  );
}

// Instagram's carousel mark: two stacked squares.
export function CarouselIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M17.5 4H8a2 2 0 0 0-2 2v.5h9.5A2.5 2.5 0 0 1 18 9v9.5h.5a2 2 0 0 0 2-2V7a3 3 0 0 0-3-3Z" />
      <rect x="3.5" y="8" width="12.5" height="12.5" rx="2" />
    </svg>
  );
}

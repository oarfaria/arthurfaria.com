// Instagram-style outline nav icons. Drawn in currentColor so the caller sets
// the color; a heavier stroke marks the active item.

interface IconProps {
  active?: boolean;
  className?: string;
}

function Svg({ active, className = "h-6 w-6", children }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={active ? 2.6 : 1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export function HomeIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6.5h-6V21H4a1 1 0 0 1-1-1v-9.5Z" />
    </Svg>
  );
}

export function ReelsIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="3" y="3" width="18" height="18" rx="4.5" />
      <path d="M3 8.5h18M9 3l3 5.5M14.5 3l3 5.5" />
      <path d="m10 12 4.5 2.6L10 17.2V12Z" />
    </Svg>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="10.5" cy="10.5" r="7" />
      <path d="m20.5 20.5-4.9-4.9" />
    </Svg>
  );
}

export function MessagesIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M21.5 2.5 10.6 13.4" />
      <path d="M21.5 2.5 14.6 21.5l-4-8.1-8.1-4 19-6.9Z" />
    </Svg>
  );
}

export function UpdatesIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 20.5s-8.5-5-8.5-11A4.5 4.5 0 0 1 12 6.3a4.5 4.5 0 0 1 8.5 3.2c0 6-8.5 11-8.5 11Z" />
    </Svg>
  );
}

export function SavedIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M19 21 12 15.5 5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17Z" />
    </Svg>
  );
}

export function MoreIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3.5 5.5h17M3.5 12h17M3.5 18.5h17" />
    </Svg>
  );
}

// Instagram's "Switch appearance" mark: a sun with half its disc filled.
export function AppearanceIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="4.5" />
      <path d="M12 7.5a4.5 4.5 0 0 1 0 9V7.5Z" fill="currentColor" />
      <path d="M12 2v2.2M12 19.8V22M2 12h2.2M19.8 12H22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" />
    </Svg>
  );
}

export function MoonIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M20.5 14.2A8.5 8.5 0 1 1 9.8 3.5a6.8 6.8 0 0 0 10.7 10.7Z" />
    </Svg>
  );
}

export function ChevronLeftIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m15 4.5-7.5 7.5 7.5 7.5" />
    </Svg>
  );
}

export function ArrowUpRightIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M7 17 17 7M8.5 7H17v8.5" />
    </Svg>
  );
}

"use client";

import Link from "next/link";
import { markOpenedInApp } from "./storiesNav";

// A profile highlight: opens its stories, remembering it came from the profile.
export function HighlightLink({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) {
  return (
    <Link href={href} onClick={markOpenedInApp} className={className}>
      {children}
    </Link>
  );
}

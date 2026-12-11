"use client";

import { useEffect, useRef, useState } from "react";
import { LinkIcon } from "./ProfileIcons";

// "afaaafa.substack.com and 2 more" — the first link inline, the rest in a
// small popover, like Instagram's multi-link bio.
export function ProfileLinks({ links }: { links: { label: string; href: string }[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const [first, ...rest] = links;

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (!first) return null;

  return (
    <div ref={ref} className="relative flex items-center gap-1 text-sm font-semibold text-[#e0f1ff]">
      <LinkIcon />
      <a href={first.href} target="_blank" rel="noopener noreferrer" className="hover:underline">
        {first.label}
      </a>
      {rest.length > 0 && (
        <>
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className="hover:underline"
          >
            and {rest.length} more
          </button>
          {open && (
            <div className="absolute left-0 top-full z-30 mt-2 w-64 overflow-hidden rounded-xl border border-white/10 bg-[#262626] py-1 shadow-2xl">
              {links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block px-4 py-3 text-sm font-normal text-white hover:bg-white/10"
                >
                  {link.label}
                </a>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export function CopyLinkButton({ className = "" }: { className?: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.origin + "/");
      setCopied(true);
    } catch {
      // Clipboard can be blocked (insecure context, permissions): no-op.
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={copy}
        aria-label="Copy profile link"
        className={`flex items-center justify-center rounded-lg bg-[#262629] text-white transition hover:bg-[#363639] ${className}`}
      >
        <LinkIcon className="h-4 w-4" />
      </button>
      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-none fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-[#262626] px-4 py-3 text-sm text-white shadow-2xl transition-opacity md:bottom-8 ${copied ? "opacity-100" : "opacity-0"}`}
      >
        {copied ? "Link copied" : ""}
      </div>
    </>
  );
}

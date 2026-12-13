"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { profile } from "@/content/profile";
import { MessagesIcon } from "../NavIcons";
import { VerifiedBadge } from "../profile/ProfileIcons";
import { useMessages } from "./MessagesContext";

type Status = "idle" | "sending" | "sent" | "error";

function Avatar({ size }: { size: number }) {
  return <Image src="/Profile.jpg" alt="" width={size} height={size} className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />;
}

function Bubble({ from, children }: { from: "me" | "them"; children: React.ReactNode }) {
  return (
    <div className={`flex items-end gap-2 ${from === "me" ? "justify-end" : ""}`}>
      {from === "them" && <Avatar size={24} />}
      <p
        className={`max-w-[75%] whitespace-pre-wrap break-words rounded-3xl px-4 py-2 text-sm ${
          from === "me" ? "bg-accent text-white" : "bg-highlight text-foreground"
        }`}
      >
        {children}
      </p>
    </div>
  );
}

// Desktop: the "Messages" pill in the corner. Hidden while the panel is open.
export function MessagesPill() {
  const { open, openMessages } = useMessages();
  if (open) return null;
  return (
    <button
      type="button"
      onClick={openMessages}
      data-messages-opener
      // Steps aside while a reel's comment panel (bottom right) is open.
      className="fixed bottom-6 right-6 z-40 hidden items-center gap-3 rounded-full bg-elevated py-2 pl-4 pr-2 text-sm font-semibold text-foreground shadow-[0_4px_20px_var(--shadow)] transition hover:bg-highlight md:flex [body:has([data-comments-open])_&]:hidden [body:has([data-hide-messages-pill])_&]:hidden"
    >
      <MessagesIcon className="h-6 w-6" />
      Messages
      <Avatar size={28} />
    </button>
  );
}

// The contact form as a DM thread with me, posting to /api/send.
export function MessagesPanel() {
  const { open, closeMessages } = useMessages();
  const panelRef = useRef<HTMLDivElement>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState<string[]>([]);
  const [status, setStatus] = useState<Status>("idle");

  // Below md the panel is full screen, so it behaves as a modal there.
  const [isModal, setIsModal] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 767px)");
    const update = () => setIsModal(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  // On a phone the keyboard covers the bottom of the screen without shrinking
  // the panel (iOS), so the panel follows the visible part of the page: the
  // form then stays right above the keyboard.
  const [viewport, setViewport] = useState<{ top: number; height: number } | null>(null);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!open || !isModal || !vv) return;
    const update = () => setViewport({ top: vv.offsetTop, height: vv.height });
    update();
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    return () => {
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
      setViewport(null);
    };
  }, [open, isModal]);

  useEffect(() => {
    if (!open) return;
    // On a phone, focusing a field would pop the keyboard over the
    // conversation before anyone reads it: focus the panel instead.
    if (isModal) panelRef.current?.focus();
    else firstFieldRef.current?.focus();
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !e.defaultPrevented) {
        // Capture phase + stop: Esc closes this panel only, not the menus
        // or comment panel listening underneath.
        e.preventDefault();
        e.stopPropagation();
        closeMessages();
      } else if (e.key === "Tab" && isModal && panelRef.current) {
        const items = [...panelRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input, textarea")].filter(
          (el) => el.getClientRects().length > 0,
        );
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    }
    // Click outside closes, leaving focus where the user clicked; clicks on
    // another opener are theirs to handle.
    function onPointerDown(e: PointerEvent) {
      const target = e.target as Element;
      if (panelRef.current?.contains(target) || target.closest("[data-messages-opener]")) return;
      closeMessages({ restoreFocus: false });
    }
    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("pointerdown", onPointerDown);
    let restoreOverflow: string | null = null;
    if (isModal) {
      restoreOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("pointerdown", onPointerDown);
      if (restoreOverflow !== null) document.body.style.overflow = restoreOverflow;
    };
  }, [open, closeMessages, isModal]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const text = message.trim();
    if (!text || status === "sending") return;
    setStatus("sending");
    try {
      const res = await fetch("/api/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), message: text }),
      });
      if (!res.ok) throw new Error();
      setSent((prev) => [...prev, text]);
      setMessage("");
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  if (!open) return null;

  const field =
    "w-full min-w-0 rounded-full border border-separator bg-transparent px-4 py-2 text-base text-foreground md:text-sm placeholder:text-muted outline-none transition focus:border-focus";

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal={isModal || undefined}
      aria-label={`Message ${profile.name}`}
      tabIndex={-1}
      style={viewport ? { top: viewport.top, height: viewport.height, bottom: "auto" } : undefined}
      className="fixed inset-0 z-[60] flex flex-col bg-background outline-none md:inset-auto md:bottom-6 md:right-6 md:h-[560px] md:max-h-[calc(100dvh-48px)] md:w-[380px] md:overflow-hidden md:rounded-2xl md:border md:border-separator md:shadow-[0_8px_40px_var(--shadow)]"
    >
      <header className="flex items-center gap-3 border-b border-separator px-4 py-3">
        <Avatar size={40} />
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="flex items-center gap-1 text-sm font-semibold text-foreground">
            {profile.name}
            <VerifiedBadge className="h-3.5 w-3.5" />
          </span>
          <span className="truncate text-xs text-muted">{profile.username} · usually replies within a day</span>
        </div>
        <button
          type="button"
          onClick={() => closeMessages()}
          aria-label="Close messages"
          className="flex h-11 w-11 items-center justify-center rounded-full text-foreground transition hover:bg-hover"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" className="h-5 w-5" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain px-4 py-5">
        <div className="mb-3 flex flex-col items-center gap-2 text-center">
          <Avatar size={72} />
          <p className="text-base font-semibold text-foreground">{profile.name}</p>
          <p className="text-xs text-muted">{profile.headline}</p>
        </div>
        <Bubble from="them">Hey! 👋 Send me a reel, a job, or just say hi.</Bubble>
        <Bubble from="them">It lands straight in my inbox, so leave your email if you want a reply.</Bubble>
        {sent.map((text, i) => (
          <Bubble key={i} from="me">
            {text}
          </Bubble>
        ))}
        <p role="status" aria-live="polite" className="text-right text-xs text-muted">
          {status === "sending" && "Sending…"}
          {status === "sent" && "Sent · I'll get back to you soon"}
        </p>
        {status === "error" && (
          <p role="alert" className="text-right text-xs text-red-400">
            Couldn&apos;t send. Try again, or reach me on{" "}
            <a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer" className="underline">
              LinkedIn
            </a>
            .
          </p>
        )}
      </div>

      <form onSubmit={send} className="flex flex-col gap-2 border-t border-separator p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="flex gap-2">
          <input
            ref={firstFieldRef}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name"
            aria-label="Name"
            autoComplete="name"
            enterKeyHint="next"
            required
            maxLength={80}
            className={field}
          />
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            placeholder="Email"
            aria-label="Email"
            autoComplete="email"
            enterKeyHint="next"
            required
            maxLength={120}
            className={field}
          />
        </div>
        <div className="flex items-end gap-2 rounded-3xl border border-separator px-4 py-2 focus-within:border-focus">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              // Not while an IME is composing: that Enter confirms the text.
              // Not on a phone either: there Enter starts a new line, and
              // Send sends, as in a messaging app.
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && !isModal) {
                e.preventDefault();
                e.currentTarget.form?.requestSubmit();
              }
            }}
            rows={1}
            maxLength={4000}
            placeholder="Message…"
            aria-label="Message"
            required
            className="max-h-32 min-h-6 min-w-0 flex-1 resize-none bg-transparent text-base text-foreground md:text-sm placeholder:text-muted outline-none field-sizing-content"
          />
          <button
            type="submit"
            disabled={!message.trim() || status === "sending"}
            className="py-1 text-sm font-semibold text-accent transition hover:text-foreground disabled:opacity-40 disabled:hover:text-accent"
          >
            Send
          </button>
        </div>
      </form>
    </div>
  );
}

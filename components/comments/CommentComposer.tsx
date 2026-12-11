"use client";

import { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { MAX_CONTENT } from "@/lib/comments";
import { Initial } from "./CommentList";
import { useCommentName } from "./useComments";

const REACTIONS = ["❤️", "👏", "🔥", "😂", "😮", "💯"];

export interface ReplyTarget {
  id: string;
  name: string;
}

export interface CommentComposerHandle {
  focus: () => void;
}

interface Props {
  replyTo: ReplyTarget | null;
  onCancelReply: () => void;
  onSubmit: (input: { content: string; username: string; parentId: string | null; honeypot: string }) => Promise<unknown>;
}

// Quick reactions, the field, and a one-line "Commenting as …" with the name
// kept in this browser. Replies show who they answer.
export const CommentComposer = forwardRef<CommentComposerHandle, Props>(function CommentComposer(
  { replyTo, onCancelReply, onSubmit },
  ref,
) {
  const [name, setName] = useCommentName();
  const [editingName, setEditingName] = useState(false);
  const [content, setContent] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  // Escape unmounts the name field, which fires blur: don't save then.
  const cancelNameRef = useRef(false);

  useImperativeHandle(ref, () => ({ focus: () => inputRef.current?.focus() }), []);

  async function submit(text: string) {
    const trimmed = text.trim();
    if (!trimmed || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({ content: trimmed, username: name, parentId: replyTo?.id ?? null, honeypot });
      setContent("");
      onCancelReply();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  const shownName = name || "Anonymous";

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit(content);
      }}
      onTouchMove={(e) => e.stopPropagation()}
      className="flex flex-col gap-2 border-t border-white/10 px-4 pt-2.5"
      style={{ paddingBottom: "max(0.875rem, env(safe-area-inset-bottom))" }}
    >
      {/* Off-screen field bots fill in; people never see or reach it. A name
          and attributes autofill and password managers leave alone, so a real
          visitor's comment is never taken for spam. */}
      <input
        type="text"
        name="cmt_hp_7f3"
        tabIndex={-1}
        autoComplete="new-password"
        data-1p-ignore
        data-lpignore="true"
        data-form-type="other"
        aria-hidden="true"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        className="absolute -left-[9999px] h-px w-px opacity-0"
      />

      <div className="flex justify-between" role="group" aria-label="Quick reactions">
        {REACTIONS.map((emoji) => (
          <button
            key={emoji}
            type="button"
            onClick={() => {
              setContent((c) => `${c}${emoji}`);
              inputRef.current?.focus();
            }}
            aria-label={`Add ${emoji}`}
            className="flex h-10 w-10 items-center justify-center rounded-full text-xl transition hover:bg-white/10 md:h-9 md:w-9 md:text-lg"
          >
            {emoji}
          </button>
        ))}
      </div>

      {replyTo && (
        <p className="flex items-center justify-between rounded-lg bg-white/[0.06] px-3 py-1.5 text-xs text-white/60">
          <span>
            Replying to <b className="text-white/80">{replyTo.name}</b>
          </span>
          <button type="button" onClick={onCancelReply} className="font-semibold text-white/70 hover:text-white">
            Cancel
          </button>
        </p>
      )}

      <div className="flex items-center gap-2.5">
        <Initial name={shownName} className="h-8 w-8 text-xs" />
        <input
          ref={inputRef}
          type="text"
          value={content}
          maxLength={MAX_CONTENT}
          onChange={(e) => setContent(e.target.value)}
          placeholder={replyTo ? `Reply to ${replyTo.name}…` : "Add a comment…"}
          aria-label={replyTo ? `Reply to ${replyTo.name}` : "Add a comment"}
          className="h-11 min-w-0 flex-1 rounded-full border border-white/15 bg-transparent px-4 text-sm text-white outline-none placeholder:text-white/35 focus:border-white/35"
        />
        <button
          type="submit"
          disabled={submitting || !content.trim()}
          className="shrink-0 px-1 text-sm font-semibold text-sky-400 transition-opacity disabled:opacity-30"
        >
          Post
        </button>
      </div>

      {error && (
        <p role="alert" className="pl-[42px] text-xs text-red-400">
          {error}
        </p>
      )}

      <div className="pl-[42px] text-[11px] text-white/45">
        {editingName ? (
          <span className="flex items-center gap-2">
            <label htmlFor="comment-name" className="sr-only">
              Your name
            </label>
            <input
              id="comment-name"
              autoFocus
              defaultValue={name}
              maxLength={40}
              placeholder="Your name"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  setName(e.currentTarget.value);
                  setEditingName(false);
                } else if (e.key === "Escape") {
                  e.preventDefault();
                  e.stopPropagation();
                  cancelNameRef.current = true;
                  setEditingName(false);
                }
              }}
              onBlur={(e) => {
                if (!cancelNameRef.current) setName(e.currentTarget.value);
                cancelNameRef.current = false;
                setEditingName(false);
              }}
              className="h-7 w-40 rounded-md border border-white/20 bg-transparent px-2 text-xs text-white outline-none focus:border-white/40"
            />
            <span>Enter to save</span>
          </span>
        ) : (
          <>
            Commenting as <b className="text-white/70">{shownName}</b> ·{" "}
            <button type="button" onClick={() => setEditingName(true)} className="font-semibold text-sky-400 hover:text-sky-300">
              change name
            </button>
          </>
        )}
      </div>
    </form>
  );
});

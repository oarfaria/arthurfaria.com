"use client";

import { useActionState, useState, useTransition } from "react";
import { createSaved, previewLink, refetchSaved, updateSaved, type FormState, type Preview } from "@/lib/admin/actions";
import type { AdminCategory, AdminItem } from "@/lib/admin/data";
import { BUTTON_PRIMARY, BUTTON_SECONDARY, CHIP, INPUT, LABEL, Message, StatusTag } from "./ui";

// The card as the mural draws it: picture, title, author.
function CardPreview({ image, title, meta }: { image: string | null; title: string; meta: string }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-separator bg-surface">
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" className="block max-h-56 w-full object-cover" />
      ) : (
        <div className="flex h-28 items-center justify-center text-xs text-muted">No image</div>
      )}
      <div className="flex flex-col gap-0.5 px-3 py-2.5">
        <b className="text-sm">{title || "Untitled"}</b>
        <span className="text-xs text-muted">{meta}</span>
      </div>
    </div>
  );
}

// Title, the why, the category: what's mine in an item. Controlled, so a
// save that fails keeps what was typed (React resets uncontrolled fields
// after every form action).
type Values = { title: string; insight: string; categoryId: string };

function useValues(initial: Values) {
  const [values, setValues] = useState(initial);
  const set = (change: Partial<Values>) => setValues((current) => ({ ...current, ...change }));
  return [values, set] as const;
}

function Fields({ values, set, categories }: { values: Values; set: (change: Partial<Values>) => void; categories: AdminCategory[] }) {
  const chip = `${CHIP} cursor-pointer has-checked:border-foreground has-checked:bg-foreground has-checked:text-background`;
  return (
    <>
      <label className="flex flex-col gap-1.5">
        <span className={LABEL}>Title</span>
        <input name="title" value={values.title} onChange={(e) => set({ title: e.target.value })} className={`${INPUT} font-bold`} />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className={LABEL}>Why I saved it</span>
        <textarea
          name="insight"
          value={values.insight}
          onChange={(e) => set({ insight: e.target.value })}
          rows={5}
          placeholder="Write the insight here…"
          className={`${INPUT} resize-y leading-relaxed`}
        />
      </label>
      <fieldset className="flex flex-col gap-1.5">
        <legend className={`${LABEL} mb-1.5`}>Category</legend>
        <div className="flex flex-wrap gap-1.5">
          <label className={chip}>
            <input type="radio" name="category_id" value="" checked={!values.categoryId} onChange={() => set({ categoryId: "" })} className="sr-only" />
            None
          </label>
          {categories.map((c) => (
            <label key={c.id} className={`${chip} gap-1.5`}>
              <input
                type="radio"
                name="category_id"
                value={c.id}
                checked={c.id === values.categoryId}
                onChange={() => set({ categoryId: c.id })}
                className="sr-only"
              />
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ background: c.color }} />
              {c.name}
            </label>
          ))}
        </div>
      </fieldset>
    </>
  );
}

function SaveButtons({ pending, published }: { pending: boolean; published?: boolean }) {
  return (
    <div className="sticky bottom-0 -mx-4 flex gap-2.5 border-t border-separator bg-background px-4 pb-[max(env(safe-area-inset-bottom),16px)] pt-3 md:static md:mx-0 md:border-0 md:p-0">
      <button type="submit" name="status" value="draft" disabled={pending} className={`${BUTTON_SECONDARY} flex-1 md:flex-none`}>
        {published ? "Back to draft" : "Save draft"}
      </button>
      <button type="submit" name="status" value="published" disabled={pending} className={`${BUTTON_PRIMARY} flex-1 md:flex-none`}>
        {pending ? "Saving…" : published ? "Save" : "Publish"}
      </button>
    </div>
  );
}

const metaOf = (author: string | null, url: string) => [author, new URL(url).hostname.replace(/^www\./, "")].filter(Boolean).join(" · ");

export function NewSavedForm({ categories }: { categories: AdminCategory[] }) {
  const [state, action, pending] = useActionState(createSaved, null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [url, setUrl] = useState("");
  const [values, set] = useValues({ title: "", insight: "", categoryId: "" });
  const [loading, startLoading] = useTransition();

  function load(url: string) {
    if (!url.trim()) return;
    startLoading(async () => {
      const result = await previewLink(url);
      setPreview(result);
      if (result.ok && !values.title) set({ title: result.details.suggested_title });
    });
  }

  return (
    <form action={action} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5">
        <span className={LABEL}>Link</span>
        <input
          name="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          type="url"
          required
          inputMode="url"
          placeholder="Paste the link here"
          onPaste={(e) => load(e.clipboardData.getData("text"))}
          onBlur={(e) => load(e.target.value)}
          className={INPUT}
        />
      </label>
      {loading && <p className="text-sm text-muted">Fetching the link&apos;s details…</p>}
      {preview && !preview.ok && <p className="text-sm text-danger">{preview.error}</p>}
      {preview?.ok && preview.existing && <p className="text-sm text-danger">This link is already saved.</p>}
      {preview?.ok && (
        <div className="flex flex-col gap-1.5">
          <CardPreview image={preview.details.poster_url} title={values.title} meta={metaOf(preview.details.author, preview.url)} />
          <span className="text-xs text-muted">
            {preview.details.kind ? "Author, image and type came from the link." : "The link didn't respond: save it as a draft and fetch the details later."}
          </span>
        </div>
      )}
      <Fields values={values} set={set} categories={categories} />
      <Message state={state} />
      <SaveButtons pending={pending} />
    </form>
  );
}

export function EditSavedForm({ item, categories }: { item: AdminItem; categories: AdminCategory[] }) {
  const [state, action, pending] = useActionState(updateSaved.bind(null, item.id), null);
  const [values, set] = useValues({ title: item.title, insight: item.insight, categoryId: item.category_id ?? "" });
  const [refetchState, setRefetchState] = useState<FormState>(null);
  const [refetching, startRefetch] = useTransition();
  return (
    <div className="grid gap-8 md:grid-cols-[1fr_280px]">
      <form action={action} className="flex flex-col gap-4">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
          <StatusTag status={item.status} />
          <a href={item.source_url} target="_blank" rel="noreferrer" className="underline">
            {new URL(item.source_url).hostname.replace(/^www\./, "")}
          </a>{" "}
          · saved {new Date(`${item.saved_at}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
        </p>
        <Fields values={values} set={set} categories={categories} />
        <Message state={state} />
        <SaveButtons pending={pending} published={item.status === "published"} />
      </form>
      <aside className="flex flex-col gap-2.5">
        <span className={LABEL}>How it looks on the site</span>
        <CardPreview image={item.poster_url} title={values.title} meta={metaOf(item.author, item.source_url)} />
        {item.status === "published" && (
          <a href={`/r/${item.slug}`} target="_blank" rel="noreferrer" className="text-sm font-bold">
            Open /r/{item.slug} ↗
          </a>
        )}
        <button
          type="button"
          disabled={refetching}
          onClick={() => startRefetch(async () => setRefetchState(await refetchSaved(item.id)))}
          className={BUTTON_SECONDARY}
        >
          {refetching ? "Fetching…" : "Fetch the link's details again"}
        </button>
        <Message state={refetchState} />
      </aside>
    </div>
  );
}

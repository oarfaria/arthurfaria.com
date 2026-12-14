"use client";

import { useActionState, useState, useTransition } from "react";
import { createSaved, previewLink, refetchSaved, updateSaved, type FormState, type Preview } from "@/lib/admin/actions";
import type { AdminCategory, AdminItem } from "@/lib/admin/data";
import { BUTTON_PRIMARY, BUTTON_SECONDARY, CHIP, INPUT, LABEL, Message } from "./ui";

// The card as the mural draws it: picture, title, author.
function CardPreview({ image, title, meta }: { image: string | null; title: string; meta: string }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-separator bg-surface">
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" className="block max-h-56 w-full object-cover" />
      ) : (
        <div className="flex h-28 items-center justify-center text-xs text-muted">Sem imagem</div>
      )}
      <div className="flex flex-col gap-0.5 px-3 py-2.5">
        <b className="text-sm">{title || "Sem título"}</b>
        <span className="text-xs text-muted">{meta}</span>
      </div>
    </div>
  );
}

// Title, the why, the category: what's mine in an item.
function Fields({ title, setTitle, insight, categoryId, categories }: {
  title: string;
  setTitle: (value: string) => void;
  insight: string;
  categoryId: string | null;
  categories: AdminCategory[];
}) {
  return (
    <>
      <label className="flex flex-col gap-1.5">
        <span className={LABEL}>Título</span>
        <input name="title" value={title} onChange={(e) => setTitle(e.target.value)} className={`${INPUT} font-bold`} />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className={LABEL}>Por que eu salvei</span>
        <textarea name="insight" defaultValue={insight} rows={5} placeholder="Escreve o insight aqui…" className={`${INPUT} resize-y leading-relaxed`} />
      </label>
      <fieldset className="flex flex-col gap-1.5">
        <legend className={`${LABEL} mb-1.5`}>Categoria</legend>
        <div className="flex flex-wrap gap-1.5">
          <label className={`${CHIP} cursor-pointer has-checked:border-foreground has-checked:bg-foreground has-checked:text-background`}>
            <input type="radio" name="category_id" value="" defaultChecked={!categoryId} className="sr-only" />
            Nenhuma
          </label>
          {categories.map((c) => (
            <label
              key={c.id}
              className={`${CHIP} cursor-pointer gap-1.5 has-checked:border-foreground has-checked:bg-foreground has-checked:text-background`}
            >
              <input type="radio" name="category_id" value={c.id} defaultChecked={c.id === categoryId} className="sr-only" />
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
        {published ? "Voltar para rascunho" : "Salvar rascunho"}
      </button>
      <button type="submit" name="status" value="published" disabled={pending} className={`${BUTTON_PRIMARY} flex-1 md:flex-none`}>
        {pending ? "Salvando…" : published ? "Salvar" : "Publicar"}
      </button>
    </div>
  );
}

const metaOf = (author: string | null, url: string) => [author, new URL(url).hostname.replace(/^www\./, "")].filter(Boolean).join(" · ");

export function NewSavedForm({ categories }: { categories: AdminCategory[] }) {
  const [state, action, pending] = useActionState(createSaved, null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [title, setTitle] = useState("");
  const [loading, startLoading] = useTransition();

  function load(url: string) {
    if (!url.trim()) return;
    startLoading(async () => {
      const result = await previewLink(url);
      setPreview(result);
      if (result.ok && !title) setTitle(result.details.suggested_title);
    });
  }

  return (
    <form action={action} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5">
        <span className={LABEL}>Link</span>
        <input
          name="url"
          type="url"
          required
          inputMode="url"
          placeholder="Cole o link aqui"
          onPaste={(e) => load(e.clipboardData.getData("text"))}
          onBlur={(e) => load(e.target.value)}
          className={INPUT}
        />
      </label>
      {loading && <p className="text-sm text-muted">Buscando os dados do link…</p>}
      {preview && !preview.ok && <p className="text-sm text-danger">{preview.error}</p>}
      {preview?.ok && preview.existing && <p className="text-sm text-danger">Esse link já está salvo.</p>}
      {preview?.ok && (
        <div className="flex flex-col gap-1.5">
          <CardPreview image={preview.details.poster_url} title={title} meta={metaOf(preview.details.author, preview.url)} />
          <span className="text-xs text-muted">
            {preview.details.kind ? "Autor, imagem e tipo vieram do link." : "O link não respondeu: dá para salvar como rascunho e buscar os dados depois."}
          </span>
        </div>
      )}
      <Fields title={title} setTitle={setTitle} insight="" categoryId={null} categories={categories} />
      <Message state={state} />
      <SaveButtons pending={pending} />
    </form>
  );
}

export function EditSavedForm({ item, categories }: { item: AdminItem; categories: AdminCategory[] }) {
  const [state, action, pending] = useActionState(updateSaved.bind(null, item.id), null);
  const [title, setTitle] = useState(item.title);
  const [refetchState, setRefetchState] = useState<FormState>(null);
  const [refetching, startRefetch] = useTransition();
  return (
    <div className="grid gap-8 md:grid-cols-[1fr_280px]">
      <form action={action} className="flex flex-col gap-4">
        <p className="text-xs text-muted">
          <a href={item.source_url} target="_blank" rel="noreferrer" className="underline">
            {new URL(item.source_url).hostname.replace(/^www\./, "")}
          </a>{" "}
          · salvo em {new Date(`${item.saved_at}T00:00:00`).toLocaleDateString("pt-BR")}
        </p>
        <Fields title={title} setTitle={setTitle} insight={item.insight} categoryId={item.category_id} categories={categories} />
        <Message state={state} />
        <SaveButtons pending={pending} published={item.status === "published"} />
      </form>
      <aside className="flex flex-col gap-2.5">
        <span className={LABEL}>Como aparece no site</span>
        <CardPreview image={item.poster_url} title={title} meta={metaOf(item.author, item.source_url)} />
        {item.status === "published" && (
          <a href={`/r/${item.slug}`} target="_blank" rel="noreferrer" className="text-sm font-bold">
            Abrir /r/{item.slug} ↗
          </a>
        )}
        <button
          type="button"
          disabled={refetching}
          onClick={() => startRefetch(async () => setRefetchState(await refetchSaved(item.id)))}
          className={BUTTON_SECONDARY}
        >
          {refetching ? "Buscando…" : "Buscar dados do link de novo"}
        </button>
        <Message state={refetchState} />
      </aside>
    </div>
  );
}

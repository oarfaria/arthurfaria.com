"use client";

import { useActionState, useState, useTransition } from "react";
import { createCategory, deleteCategory, moveCategory, renameCategory, setCategoryColor, type FormState } from "@/lib/admin/actions";
import type { AdminCategory } from "@/lib/admin/data";
import { CATEGORY_PALETTE } from "@/lib/categories";
import { BUTTON_PRIMARY, INPUT, Message } from "./ui";

export function NewCategoryForm() {
  const [name, setName] = useState("");
  const [state, action, pending] = useActionState(async (previous: FormState, form: FormData) => {
    const result = await createCategory(previous, form);
    if (result?.ok) setName("");
    return result;
  }, null);
  return (
    <form action={action} className="flex flex-col gap-2">
      <div className="flex gap-2">
        <input name="name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={40} placeholder="New category" className={INPUT} />
        <button type="submit" disabled={pending} className={BUTTON_PRIMARY}>
          Create
        </button>
      </div>
      <Message state={state} />
    </form>
  );
}

export function CategoryRow({ category, first, last }: { category: AdminCategory; first: boolean; last: boolean }) {
  const [open, setOpen] = useState(false);
  const [state, rename, renaming] = useActionState(renameCategory.bind(null, category.id), null);
  const [name, setName] = useState(category.name);
  const [deleteState, setDeleteState] = useState<FormState>(null);
  const [busy, start] = useTransition();
  return (
    <li className="border-b border-separator py-3">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label="Change colour"
          aria-expanded={open}
          className="h-6 w-6 shrink-0 rounded-full"
          style={{ background: category.color }}
        />
        <button type="button" onClick={() => setOpen(!open)} className="flex min-w-0 flex-1 flex-col items-start text-left">
          <b className="truncate text-[15px]">{category.name}</b>
          <span className="text-xs text-muted">{category.count === 1 ? "1 item" : `${category.count} items`}</span>
        </button>
        <div className="flex">
          <button type="button" disabled={first || busy} onClick={() => start(() => moveCategory(category.id, -1))} aria-label="Move up" className="flex h-10 w-10 items-center justify-center rounded-full text-lg text-foreground transition hover:bg-hover disabled:opacity-25">
            ↑
          </button>
          <button type="button" disabled={last || busy} onClick={() => start(() => moveCategory(category.id, 1))} aria-label="Move down" className="flex h-10 w-10 items-center justify-center rounded-full text-lg text-foreground transition hover:bg-hover disabled:opacity-25">
            ↓
          </button>
        </div>
      </div>
      {open && (
        <div className="mt-3 flex flex-col gap-3 rounded-2xl bg-surface p-3">
          <div className="flex flex-wrap gap-2.5">
            {CATEGORY_PALETTE.map((color) => (
              <button
                key={color}
                type="button"
                disabled={busy}
                aria-label={`Colour ${color}`}
                aria-pressed={color === category.color}
                onClick={() => start(() => setCategoryColor(category.id, color))}
                className="h-8 w-8 rounded-full ring-offset-2 ring-offset-surface aria-pressed:ring-2 aria-pressed:ring-foreground"
                style={{ background: color }}
              />
            ))}
          </div>
          <form action={rename} className="flex gap-2">
            <input name="name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={40} className={INPUT} />
            <button type="submit" disabled={renaming} className={BUTTON_PRIMARY}>
              Rename
            </button>
          </form>
          <Message state={state} />
          <button
            type="button"
            disabled={busy}
            onClick={() => start(async () => setDeleteState(await deleteCategory(category.id)))}
            className="self-start text-sm font-semibold text-danger"
          >
            Delete category
          </button>
          <Message state={deleteState} />
        </div>
      )}
    </li>
  );
}

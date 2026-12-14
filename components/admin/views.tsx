import Link from "next/link";
import { leave } from "@/lib/admin/actions";
import type { AdminCategory, AdminItem } from "@/lib/admin/data";
import { CategoryRow, NewCategoryForm } from "./CategoryEditor";
import { DeleteSaved } from "./DeleteSaved";
import { EditSavedForm, NewSavedForm } from "./SavedEditor";
import { SavedList, filterItems, type Search } from "./SavedList";
import { AdminHeader, CHIP, CHIP_ON, INPUT } from "./ui";

// The panel's screens, given their data; the pages under app/admin fetch it.

function href(current: Search, change: Search): string {
  const params = new URLSearchParams(Object.entries({ ...current, ...change }).filter(([, v]) => v) as [string, string][]);
  const query = params.toString();
  return query ? `/admin?${query}` : "/admin";
}

export function ListView({ items, categories, search }: { items: AdminItem[]; categories: AdminCategory[]; search: Search }) {
  const drafts = items.filter((item) => item.status === "draft").length;
  const shown = filterItems(items, search);
  return (
    <>
      <AdminHeader
        title="Saved"
        action={
          <div className="flex items-center gap-4 text-sm font-semibold">
            <Link href="/admin/categories">Categories</Link>
            <form action={leave}>
              <button type="submit" className="text-muted">
                Sign out
              </button>
            </form>
          </div>
        }
      />
      <main className="mx-auto flex max-w-2xl flex-col gap-3 px-4 pb-28 pt-4">
        <form action="/admin" className="contents">
          {search.status && <input type="hidden" name="status" value={search.status} />}
          {search.category && <input type="hidden" name="category" value={search.category} />}
          <input name="q" defaultValue={search.q} placeholder="Search title, author or link" className={INPUT} />
        </form>
        <nav aria-label="Filters" className="-mx-4 flex gap-1.5 overflow-x-auto px-4">
          <Link href={href(search, { status: undefined, category: undefined })} className={`${CHIP} ${!search.status && !search.category ? CHIP_ON : ""}`}>
            All {items.length}
          </Link>
          <Link href={href(search, { status: "draft", category: undefined })} className={`${CHIP} ${search.status === "draft" ? CHIP_ON : ""}`}>
            Drafts {drafts}
          </Link>
          {categories.map((c) => (
            <Link key={c.id} href={href(search, { category: c.id, status: undefined })} className={`${CHIP} ${search.category === c.id ? CHIP_ON : ""}`}>
              {c.name}
            </Link>
          ))}
        </nav>
        {drafts > 0 && !search.status && (
          <Link href={href(search, { status: "draft" })} className="text-xs font-bold text-[#f08c00]">
            {drafts === 1 ? "1 draft waiting for its why" : `${drafts} drafts waiting for their why`}
          </Link>
        )}
        <SavedList items={shown} search={search} />
      </main>
      <Link
        href="/admin/new"
        className="fixed right-5 bottom-[max(env(safe-area-inset-bottom),24px)] flex h-13 items-center gap-2 rounded-full bg-foreground px-5 text-[15px] font-bold text-background shadow-[0_6px_18px_var(--shadow)]"
      >
        <span className="text-xl leading-none">+</span> New
      </Link>
    </>
  );
}

export function EditView({ item, items, categories, saved }: { item: AdminItem; items: AdminItem[]; categories: AdminCategory[]; saved?: string }) {
  return (
    <>
      <AdminHeader title="Edit" back="/admin" action={<DeleteSaved id={item.id} />} />
      <div className="lg:grid lg:grid-cols-[380px_1fr]">
        <aside className="sticky top-14 hidden h-[calc(100dvh-56px)] overflow-y-auto border-r border-separator px-5 py-3 lg:block">
          <SavedList items={items} search={{}} activeId={item.id} />
        </aside>
        <main className="mx-auto flex w-full max-w-4xl flex-col gap-4 px-4 pb-6 pt-5 md:px-8">
          {saved === "1" && item.status === "draft" && <p className="text-sm text-muted">Saved as a draft. Publish it when you&apos;re ready.</p>}
          {saved === "no-details" && (
            <p className="rounded-xl bg-danger/10 px-3 py-2 text-sm text-danger">
              Saved as a draft, not published: the link didn&apos;t respond. Fetch its details again, then publish.
            </p>
          )}
          <EditSavedForm key={item.id} item={item} categories={categories} />
        </main>
      </div>
    </>
  );
}

export function NewView({ categories }: { categories: AdminCategory[] }) {
  return (
    <>
      <AdminHeader title="New saved item" back="/admin" />
      <main className="mx-auto max-w-xl px-4 pt-5">
        <NewSavedForm categories={categories} />
      </main>
    </>
  );
}

export function CategoriesView({ categories }: { categories: AdminCategory[] }) {
  return (
    <>
      <AdminHeader title="Categories" back="/admin" />
      <main className="mx-auto flex max-w-xl flex-col gap-4 px-4 pb-10 pt-5">
        <NewCategoryForm />
        <p className="text-xs text-muted">Tap the dot to change the colour. The order here is the order of the filters on the site.</p>
        <ul>
          {categories.map((c, i) => (
            <CategoryRow key={c.id} category={c} first={i === 0} last={i === categories.length - 1} />
          ))}
        </ul>
      </main>
    </>
  );
}

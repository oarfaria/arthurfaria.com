import { notFound } from "next/navigation";
import { DeleteSaved } from "@/components/admin/DeleteSaved";
import { EditSavedForm } from "@/components/admin/SavedEditor";
import { SavedList } from "@/components/admin/SavedList";
import { AdminHeader, StatusTag } from "@/components/admin/ui";
import { getSaved, listCategories, listSaved } from "@/lib/admin/data";

// One item: its editor, with the whole list beside it on wide screens.
export default async function EditSavedPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const [{ id }, { saved }] = await Promise.all([params, searchParams]);
  const [item, categories, items] = await Promise.all([getSaved(id), listCategories(), listSaved()]);
  if (!item) notFound();
  return (
    <>
      <AdminHeader title={item.title || "Untitled"} back="/admin" action={<DeleteSaved id={item.id} />} />
      <div className="lg:grid lg:grid-cols-[380px_1fr]">
        <aside className="hidden h-[calc(100dvh-56px)] overflow-y-auto border-r border-separator px-5 lg:block">
          <SavedList items={items} search={{}} activeId={item.id} />
        </aside>
        <main className="mx-auto flex w-full max-w-4xl flex-col gap-4 px-4 pb-6 pt-4 md:px-8">
          <div className="flex items-center gap-2">
            <StatusTag status={item.status} />
            {saved && <span className="text-xs text-muted">Saved. Write why you saved it and publish when you're ready.</span>}
          </div>
          <EditSavedForm key={item.updated_at} item={item} categories={categories} />
        </main>
      </div>
    </>
  );
}

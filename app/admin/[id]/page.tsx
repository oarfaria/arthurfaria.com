import { notFound } from "next/navigation";
import { EditView } from "@/components/admin/views";
import { getSaved, listCategories, listSaved } from "@/lib/admin/data";

// One item: its editor, with the whole list beside it on wide screens.
export default async function EditSavedPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const [{ id }, { saved }] = await Promise.all([params, searchParams]);
  const [item, categories, items] = await Promise.all([getSaved(id), listCategories(), listSaved()]);
  if (!item) notFound();
  return <EditView item={item} items={items} categories={categories} saved={saved} />;
}

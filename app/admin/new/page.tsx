import { NewSavedForm } from "@/components/admin/SavedEditor";
import { AdminHeader } from "@/components/admin/ui";
import { listCategories } from "@/lib/admin/data";

export default async function NewSavedPage() {
  const categories = await listCategories();
  return (
    <>
      <AdminHeader title="New saved item" back="/admin" />
      <main className="mx-auto max-w-xl px-4 pt-4">
        <NewSavedForm categories={categories} />
      </main>
    </>
  );
}

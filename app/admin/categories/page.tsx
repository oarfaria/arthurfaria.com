import { CategoryRow, NewCategoryForm } from "@/components/admin/CategoryEditor";
import { AdminHeader } from "@/components/admin/ui";
import { listCategories } from "@/lib/admin/data";

// The categories: their order is the order of the site's filters, their
// colour is the tag on each card.
export default async function CategoriesPage() {
  const categories = await listCategories();
  return (
    <>
      <AdminHeader title="Categories" back="/admin" />
      <main className="mx-auto flex max-w-xl flex-col gap-4 px-4 pb-10 pt-4">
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

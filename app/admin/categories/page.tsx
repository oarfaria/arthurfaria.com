import { CategoriesView } from "@/components/admin/views";
import { listCategories } from "@/lib/admin/data";

// The categories: their order is the order of the site's filters, their
// colour is the tag on each card.
export default async function CategoriesPage() {
  return <CategoriesView categories={await listCategories()} />;
}

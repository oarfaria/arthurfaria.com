import { NewView } from "@/components/admin/views";
import { listCategories } from "@/lib/admin/data";

export default async function NewSavedPage() {
  return <NewView categories={await listCategories()} />;
}

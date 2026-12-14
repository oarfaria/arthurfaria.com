import type { Search } from "@/components/admin/SavedList";
import { ListView } from "@/components/admin/views";
import { listCategories, listSaved } from "@/lib/admin/data";

export default async function AdminPage({ searchParams }: { searchParams: Promise<Search> }) {
  const search = await searchParams;
  const [items, categories] = await Promise.all([listSaved(), listCategories()]);
  return <ListView items={items} categories={categories} search={search} />;
}

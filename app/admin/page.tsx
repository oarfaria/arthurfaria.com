import type { Search } from "@/components/admin/SavedList";
import { ListView } from "@/components/admin/views";
import { listCategories, listSaved } from "@/lib/admin/data";

type Params = { [K in keyof Search]?: string | string[] };

export default async function AdminPage({ searchParams }: { searchParams: Promise<Params> }) {
  // A key given twice arrives as an array: take the first.
  const search = Object.fromEntries(Object.entries(await searchParams).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v])) as Search;
  const [items, categories] = await Promise.all([listSaved(), listCategories()]);
  return <ListView items={items} categories={categories} search={search} />;
}

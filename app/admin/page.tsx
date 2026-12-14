import Link from "next/link";
import { SavedList, filterItems, type Search } from "@/components/admin/SavedList";
import { AdminHeader, CHIP, CHIP_ON, INPUT } from "@/components/admin/ui";
import { leave } from "@/lib/admin/actions";
import { listCategories, listSaved } from "@/lib/admin/data";

function href(current: Search, change: Search): string {
  const params = new URLSearchParams(Object.entries({ ...current, ...change }).filter(([, v]) => v) as [string, string][]);
  const query = params.toString();
  return query ? `/admin?${query}` : "/admin";
}

export default async function AdminPage({ searchParams }: { searchParams: Promise<Search> }) {
  const search = await searchParams;
  const [items, categories] = await Promise.all([listSaved(), listCategories()]);
  const drafts = items.filter((item) => item.status === "draft").length;
  const shown = filterItems(items, search);
  return (
    <>
      <AdminHeader
        title="Salvos"
        action={
          <div className="flex items-center gap-4 text-sm font-semibold">
            <Link href="/admin/categorias">Categorias</Link>
            <form action={leave}>
              <button type="submit" className="text-muted">
                Sair
              </button>
            </form>
          </div>
        }
      />
      <main className="mx-auto flex max-w-2xl flex-col gap-3 px-4 pb-28 pt-3">
        <form action="/admin" className="contents">
          {search.status && <input type="hidden" name="status" value={search.status} />}
          {search.categoria && <input type="hidden" name="categoria" value={search.categoria} />}
          <input name="q" defaultValue={search.q} placeholder="Buscar título, autor ou link" className={INPUT} />
        </form>
        <nav aria-label="Filtros" className="-mx-4 flex gap-1.5 overflow-x-auto px-4">
          <Link href={href(search, { status: undefined, categoria: undefined })} className={`${CHIP} ${!search.status && !search.categoria ? CHIP_ON : ""}`}>
            Todos {items.length}
          </Link>
          <Link href={href(search, { status: "draft", categoria: undefined })} className={`${CHIP} ${search.status === "draft" ? CHIP_ON : ""}`}>
            Rascunhos {drafts}
          </Link>
          {categories.map((c) => (
            <Link key={c.id} href={href(search, { categoria: c.id, status: undefined })} className={`${CHIP} ${search.categoria === c.id ? CHIP_ON : ""}`}>
              {c.name}
            </Link>
          ))}
        </nav>
        {drafts > 0 && !search.status && (
          <Link href={href(search, { status: "draft" })} className="text-xs font-bold text-[#f08c00]">
            {drafts === 1 ? "1 rascunho esperando o porquê" : `${drafts} rascunhos esperando o porquê`}
          </Link>
        )}
        <SavedList items={shown} search={search} />
      </main>
      <Link
        href="/admin/novo"
        className="fixed bottom-6 right-5 flex h-13 items-center gap-2 rounded-full bg-foreground px-5 py-3.5 text-[15px] font-bold text-background shadow-[0_6px_18px_var(--shadow)]"
      >
        <span className="text-xl leading-none">+</span> Novo
      </Link>
    </>
  );
}

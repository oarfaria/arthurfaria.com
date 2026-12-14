import { redirect } from "next/navigation";
import { EnterForm, RequestLinkForm } from "@/components/admin/LoginForms";
import { isSignedIn } from "@/lib/admin/auth";

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  if (!token && (await isSignedIn())) redirect("/admin");
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-6 px-5">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">Painel</h1>
        <p className="text-sm text-muted">{token ? "Toque para entrar." : "Só o dono do site recebe o link de acesso."}</p>
      </div>
      {token ? <EnterForm token={token} /> : <RequestLinkForm />}
    </main>
  );
}

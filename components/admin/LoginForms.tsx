"use client";

import { useActionState } from "react";
import { enter, requestLink } from "@/lib/admin/actions";
import { BUTTON_PRIMARY, INPUT, LABEL, Message } from "./ui";

export function RequestLinkForm() {
  const [state, action, pending] = useActionState(requestLink, null);
  return (
    <form action={action} className="flex flex-col gap-3">
      <label className="flex flex-col gap-1.5">
        <span className={LABEL}>Email</span>
        <input name="email" type="email" required autoComplete="email" placeholder="seu email" className={INPUT} />
      </label>
      <button type="submit" disabled={pending} className={BUTTON_PRIMARY}>
        {pending ? "Enviando…" : "Mandar link de acesso"}
      </button>
      <Message state={state} />
    </form>
  );
}

// The link lands here; the press is what spends it, so a mail scanner that
// opens links can't use it up first.
export function EnterForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(enter, null);
  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="token" value={token} />
      <button type="submit" disabled={pending} className={BUTTON_PRIMARY}>
        {pending ? "Entrando…" : "Entrar no painel"}
      </button>
      <Message state={state} />
    </form>
  );
}

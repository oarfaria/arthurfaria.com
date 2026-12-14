"use client";

import { deleteSaved } from "@/lib/admin/actions";

// Asks first: a deleted item is gone, and so is its /r/ link.
export function DeleteSaved({ id }: { id: string }) {
  return (
    <form
      action={deleteSaved.bind(null, id)}
      onSubmit={(e) => {
        if (!confirm("Apagar este salvo? O link /r/ dele deixa de funcionar.")) e.preventDefault();
      }}
    >
      <button type="submit" className="text-sm font-semibold text-danger">
        Apagar
      </button>
    </form>
  );
}

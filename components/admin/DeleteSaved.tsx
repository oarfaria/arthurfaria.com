"use client";

import { deleteSaved } from "@/lib/admin/actions";

// Asks first: a deleted item is gone, and so is its /r/ link.
export function DeleteSaved({ id }: { id: string }) {
  return (
    <form
      action={deleteSaved.bind(null, id)}
      onSubmit={(e) => {
        if (!confirm("Delete this saved item? Its /r/ link stops working.")) e.preventDefault();
      }}
    >
      <button type="submit" className="text-sm font-semibold text-danger">
        Delete
      </button>
    </form>
  );
}

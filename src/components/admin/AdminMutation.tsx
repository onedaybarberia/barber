"use client";

import { useActionState, type ReactNode } from "react";

export function AdminMutation({ action, children, button, confirm, className = "" }: {
  action: (state: string, form: FormData) => Promise<string>;
  children?: ReactNode; button: string; confirm?: string; className?: string;
}) {
  const [message, submit, pending] = useActionState(action, "");
  return <form action={submit} className={className} onSubmit={(event) => { if (confirm && !window.confirm(confirm)) event.preventDefault(); }}>
    <fieldset className="space-y-3 min-w-0" disabled={pending}>
      {children}
      <button className="booking-secondary">{pending ? "Guardando…" : button}</button>
    </fieldset>
    {message && <p role="status" className="mt-2 text-sm">{message}</p>}
  </form>;
}

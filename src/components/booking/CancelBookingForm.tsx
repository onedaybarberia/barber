"use client";

import { useActionState } from "react";
import { cancelBookingLink } from "@/actions/booking/manage";

export function CancelBookingForm({ token }: { token: string }) {
  const [error, action, pending] = useActionState(cancelBookingLink.bind(null, token), "");
  return <form action={action} className="mt-4" onSubmit={(event) => { if (!confirm("¿Quieres cancelar tu cita?")) event.preventDefault(); }}>
    <button className="booking-secondary" disabled={pending}>{pending ? "Cancelando…" : "Cancelar cita"}</button>
    {error && <p role="alert" className="booking-error">{error}</p>}
  </form>;
}

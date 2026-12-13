"use client";

import { useActionState } from "react";
import { adminLogin } from "@/actions/admin/session";

export function AdminLoginForm() {
  const [message, submit, pending] = useActionState(adminLogin, "");
  return <form className="space-y-4" action={submit}>
    <label className="booking-field">Correo electrónico<input name="email" type="email" autoComplete="username" required maxLength={255} /></label>
    <label className="booking-field">Contraseña<input name="password" type="password" autoComplete="current-password" required maxLength={128} /></label>
    {message && <p role="alert" className="text-sm">{message}</p>}
    <button className="booking-primary" disabled={pending}>{pending ? "Entrando…" : "Iniciar sesión"}</button>
  </form>;
}

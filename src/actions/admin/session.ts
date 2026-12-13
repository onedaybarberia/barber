"use server";

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/lib/auth";

export async function adminLogin(_state: string, form: FormData) {
  try {
    await signIn("credentials", { email: form.get("email"), password: form.get("password"), redirectTo: "/admin" });
    return "";
  } catch (error) {
    if (error instanceof AuthError) return "No pudimos iniciar sesión. Revisa tus datos o espera unos minutos.";
    throw error;
  }
}

export async function adminLogout() {
  await signOut({ redirectTo: "/auth/iniciar-sesion" });
}

import type { Metadata } from "next";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const metadata: Metadata = {
  title: "Iniciar sesión",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <>
      <h2 className="text-2xl font-semibold mb-6 text-center text-[--text-primary]">
        Iniciar sesión
      </h2>
      <AdminLoginForm />
    </>
  );
}

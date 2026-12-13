import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Recuperar contraseña",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  return (
    <>
      <h2 className="text-2xl font-semibold mb-2 text-center text-[--text-primary]">
        Recuperar contraseña
      </h2>
      <p className="text-center text-[--text-secondary] text-sm mb-6">
        Ingresa tu correo y te enviaremos un enlace.
      </p>
      {/* Phase 2: ForgotPasswordForm */}
    </>
  );
}

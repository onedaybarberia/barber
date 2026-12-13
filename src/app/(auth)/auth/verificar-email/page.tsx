import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Verificar correo",
  robots: { index: false, follow: false },
};

export default function VerifyEmailPage() {
  return (
    <>
      <h2 className="text-2xl font-semibold mb-4 text-center text-[--text-primary]">
        Verifica tu correo
      </h2>
      <p className="text-center text-[--text-secondary]">
        Te enviamos un enlace de verificación. Revisa tu bandeja de entrada.
      </p>
    </>
  );
}

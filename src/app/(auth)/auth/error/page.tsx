import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Error de autenticación",
  robots: { index: false, follow: false },
};

export default function AuthErrorPage() {
  return (
    <>
      <h2 className="text-2xl font-semibold mb-4 text-center text-[--text-primary]">
        Error de autenticación
      </h2>
      <p className="text-center text-[--text-secondary] mb-6">
        Ocurrió un problema. Por favor intenta de nuevo.
      </p>
      <a
        href="/auth/iniciar-sesion"
        className="block text-center text-[--brand] hover:underline"
      >
        Volver al inicio de sesión
      </a>
    </>
  );
}

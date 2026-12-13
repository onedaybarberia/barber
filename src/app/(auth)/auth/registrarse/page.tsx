import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Crear cuenta",
  robots: { index: false, follow: false },
};

export default function RegisterPage() {
  return (
    <>
      <h2 className="text-2xl font-semibold mb-6 text-center text-[--text-primary]">
        Crear cuenta
      </h2>
      {/* Phase 2: RegisterForm component */}
      <p className="text-center text-[--text-secondary] text-sm mt-4">
        ¿Ya tienes cuenta?{" "}
        <a href="/auth/iniciar-sesion" className="text-[--brand] hover:underline">
          Inicia sesión
        </a>
      </p>
    </>
  );
}

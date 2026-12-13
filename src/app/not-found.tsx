import { ROUTES } from "@/constants/routes";
import { Logo } from "@/components/shared/Logo";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[--surface-base] text-center px-4">
      <Logo size="sm" className="mb-8 opacity-60" />
      <p className="text-[--brand] font-semibold text-sm tracking-widest uppercase mb-3">
        404
      </p>
      <h1
        className="text-4xl font-bold text-[--text-primary] mb-4"
        style={{ fontFamily: "var(--font-display)" }}
      >
        Página no encontrada
      </h1>
      <p className="text-[--text-secondary] mb-8 max-w-sm">
        El enlace que seguiste ya no existe o fue movido.
      </p>
      <a
        href={ROUTES.HOME}
        className="inline-flex items-center justify-center h-11 px-6 rounded-lg font-semibold text-[--text-inverse] bg-[--brand] hover:bg-[--brand-hover] transition-colors"
      >
        Volver al inicio
      </a>
    </div>
  );
}

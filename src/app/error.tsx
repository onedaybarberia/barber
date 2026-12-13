"use client";

import { useEffect } from "react";
import { ROUTES } from "@/constants/routes";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[--surface-base] text-center px-4">
      <p className="text-[--error] font-semibold text-sm tracking-widest uppercase mb-3">
        Error
      </p>
      <h1
        className="text-4xl font-bold text-[--text-primary] mb-4"
        style={{ fontFamily: "var(--font-display)" }}
      >
        Algo salió mal
      </h1>
      <p className="text-[--text-secondary] mb-8 max-w-sm">
        Ocurrió un error inesperado. Puedes intentar de nuevo o volver al inicio.
      </p>
      <div className="flex gap-3">
        <button
          onClick={reset}
          className="inline-flex items-center justify-center h-11 px-6 rounded-lg font-semibold text-[--text-inverse] bg-[--brand] hover:bg-[--brand-hover] transition-colors"
        >
          Intentar de nuevo
        </button>
        <a
          href={ROUTES.HOME}
          className="inline-flex items-center justify-center h-11 px-6 rounded-lg font-semibold border border-[--surface-border] text-[--text-primary] hover:bg-[--surface-hover] transition-colors"
        >
          Volver al inicio
        </a>
      </div>
    </div>
  );
}

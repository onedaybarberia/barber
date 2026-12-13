import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Estado de cuenta",
  robots: { index: false, follow: false },
};

export default function EstadoCuentaPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold mb-6 text-[--text-primary]">
        Estado de cuenta
      </h1>
      {/* Phase 2: PenaltyAlert, lock reason, payment link for penalty */}
    </div>
  );
}

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mis pagos",
  robots: { index: false, follow: false },
};

export default function MisPagosPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold mb-6 text-[--text-primary]">
        Mis pagos
      </h1>
      {/* Phase 2: PaymentHistory list */}
    </div>
  );
}

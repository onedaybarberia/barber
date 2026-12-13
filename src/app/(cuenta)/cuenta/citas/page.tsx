import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mis citas",
  robots: { index: false, follow: false },
};

export default function MisCitasPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold mb-6 text-[--text-primary]">
        Mis citas
      </h1>
      {/* Phase 2: AppointmentList with tabs: Próximas / Pasadas */}
    </div>
  );
}

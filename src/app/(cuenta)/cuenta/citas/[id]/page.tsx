import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Detalle de cita",
  robots: { index: false, follow: false },
};

interface Props {
  params: Promise<{ id: string }>;
}

export default async function CitaDetailPage({ params }: Props) {
  const { id } = await params;

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-6 text-[--text-primary]">
        Cita #{id}
      </h1>
      {/* Phase 2: AppointmentDetail, CancellationModal */}
    </div>
  );
}

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Perfil de cliente",
  robots: { index: false, follow: false },
};

interface Props {
  params: Promise<{ id: string }>;
}

export default async function ClienteProfilePage({ params }: Props) {
  const { id } = await params;
  void id;

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-6 text-[--text-primary]">
        Perfil de cliente
      </h1>
      {/* Phase 2: ClientDetail, AppointmentHistory, PenaltyList, lock/unlock action */}
    </div>
  );
}

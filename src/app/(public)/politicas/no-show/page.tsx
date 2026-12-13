import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Inasistencias",
  description: "Consecuencias de no presentarse a una cita reservada.",
};

export default function PoliticaNoShowPage() {
  return (
    <section className="section container max-w-2xl mx-auto">
      <h1>Inasistencias</h1>
      <div className="gold-divider mb-8" />
      <p className="text-[--text-secondary] mb-4">
        Si no puedes acudir, cancela desde el enlace privado de tu cita.
      </p>
      <p className="text-[--text-secondary] mb-4">
        La barbería puede registrar una inasistencia en su historial de citas.
      </p>
      <p className="text-[--text-secondary]">
        Si terminó el plazo para cancelar desde el sitio, contacta a la barbería.
      </p>
    </section>
  );
}

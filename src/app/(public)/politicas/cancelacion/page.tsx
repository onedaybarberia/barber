import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Política de cancelación",
  description: "Condiciones para cancelar una cita en One Day Barber.",
};

export default function PoliticaCancelacionPage() {
  return (
    <section className="section container max-w-2xl mx-auto prose prose-invert">
      <h1>Política de cancelación</h1>
      <div className="gold-divider mb-8" />
      <p>
        Guarda el enlace privado que aparece al confirmar. Ahí puedes consultar
        y cancelar tu cita dentro del plazo configurado por la barbería.
      </p>
      <p>
        Cuando termine el plazo de cancelación en el sitio, contacta directamente a la barbería.
      </p>
    </section>
  );
}

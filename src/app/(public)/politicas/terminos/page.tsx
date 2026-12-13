import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Términos y condiciones",
  description: "Términos del servicio de reservas en One Day Barber.",
};

export default function TerminosPage() {
  return (
    <section className="section container max-w-2xl mx-auto">
      <h1>Términos y condiciones</h1>
      <div className="gold-divider mb-8" />
      <p className="text-[--text-secondary]">
        Al realizar una reserva en One Day Barber, aceptas cumplir con
        nuestras políticas de cancelación y no-show. El servicio está sujeto
        a disponibilidad. Nos reservamos el derecho de cancelar citas en casos
        de fuerza mayor con previo aviso.
      </p>
    </section>
  );
}

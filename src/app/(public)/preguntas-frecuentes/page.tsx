import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Preguntas frecuentes",
  description:
    "Dudas sobre reservas, cancelaciones, pagos y políticas de One Day Barber.",
};

const faqs = [
  {
    q: "¿Con cuánto tiempo de anticipación puedo reservar?",
    a: "El calendario de reservaciones muestra las fechas y los horarios disponibles.",
  },
  {
    q: "¿Puedo cancelar mi cita?",
    a: "Usa el enlace privado que aparece al confirmar. Si se cerró el plazo, contacta a la barbería.",
  },
  {
    q: "¿Qué pasa si no llego a mi cita?",
    a: "Si cambian tus planes, cancela desde tu enlace o comunícate con nosotros para liberar el horario.",
  },
  {
    q: "¿Cómo pago mi cita?",
    a: "El pago se realiza en persona. El precio aparece en el resumen antes de confirmar.",
  },
];

export default function FAQPage() {
  return (
    <section className="section container max-w-2xl mx-auto">
      <h1 className="mb-2">Preguntas frecuentes</h1>
      <div className="gold-divider mb-10" />
      <dl className="space-y-8">
        {faqs.map((item) => (
          <div key={item.q}>
            <dt className="font-semibold text-[--text-primary] mb-2">{item.q}</dt>
            <dd className="text-[--text-secondary]">{item.a}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Aviso de privacidad",
  description: "Cómo recopilamos y protegemos tus datos personales.",
};

export default function PrivacidadPage() {
  return (
    <section className="section container max-w-2xl mx-auto">
      <h1>Aviso de privacidad</h1>
      <div className="gold-divider mb-8" />
      <p className="text-[--text-secondary] mb-4">
        De conformidad con la Ley Federal de Protección de Datos Personales en
        Posesión de los Particulares (LFPDPPP), One Day Barber recaba los
        siguientes datos para gestionar tu cita y comunicarnos contigo cuando
        haga falta: nombre, teléfono y correo electrónico si decides proporcionarlo.
      </p>
      <p className="text-[--text-secondary]">
        La disponibilidad pública muestra horarios. Puedes solicitar acceso,
        rectificación, cancelación u oposición sobre tus datos a través de los
        canales en <Link href="/contacto" className="booking-link">Contacto</Link>.
      </p>
    </section>
  );
}

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Política de pagos",
  description: "El pago de tu cita se realiza en persona.",
};

export default function PoliticaPagosPage() {
  return (
    <section className="section container max-w-2xl mx-auto">
      <h1>Política de pagos</h1>
      <div className="gold-divider mb-8" />
      <p className="text-[--text-secondary] mb-4">
        El servicio se paga <strong className="text-[--text-primary]">en persona</strong> al acudir a la barbería.
      </p>
      <p className="text-[--text-secondary]">
        Consulta el precio antes de confirmar la reservación. Para acordar el medio de pago disponible en sucursal, contacta a la barbería.
      </p>
    </section>
  );
}

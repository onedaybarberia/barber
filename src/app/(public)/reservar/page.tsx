import type { Metadata } from "next";
import { connection } from "next/server";
import { BookingForm } from "@/components/booking/BookingForm";
import { getBookingSettings, listBookingServices } from "@/lib/booking";
import { addDays, getBusinessToday } from "@/lib/time";

export const metadata: Metadata = {
  title: "Reservar cita",
  description:
    "Reserva tu cita en ONE DAY Barbería y paga en persona al acudir.",
  alternates: { canonical: "/reservar" },
};

export default async function ReservarPage() {
  await connection();

  const data = await Promise.all([listBookingServices(), getBookingSettings()]).catch(() => null);
  const services = data?.[0] ?? [];
  const today = getBusinessToday();

  return (
    <section className="section">
      <div className="container space-y-8">
        <div className="max-w-3xl">
          <span className="eyebrow">Reserva</span>
          <h1 className="mt-5 text-5xl text-[--text-primary] md:text-6xl">
            Reserva tu cita.
          </h1>
          <p className="lead mt-5 text-[--text-secondary]">
            Elige tu servicio y horario. El pago se realiza en persona.
          </p>
        </div>

        {services.length > 0 ? (
          <BookingForm services={services} today={today} maxDate={addDays(today, data?.[1]?.bookingAdvanceDays ?? 30)} cancellationHours={data?.[1]?.cancellationWindowHours ?? 24} />
        ) : (
          <div className="panel max-w-2xl p-6 md:p-8">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[--brand]">
              Agenda temporalmente no disponible
            </p>
            <p className="mt-4 text-base leading-8 text-[--text-secondary]">
              {data ? "Todavía no hay servicios disponibles para reservar." : "No pudimos consultar la agenda. Intenta de nuevo en unos minutos."}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

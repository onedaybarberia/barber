import Link from "next/link";
import { BookingForm } from "@/components/booking/BookingForm";
import { getBookingSettings, listBookingServices } from "@/lib/booking";
import { dateField, timeField } from "@/lib/booking-input";
import { addDays, getBusinessToday } from "@/lib/time";

export const metadata = { title: "Crear cita" };

export default async function ManualBookingPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [query, services, settings] = await Promise.all([searchParams, listBookingServices(), getBookingSettings()]);
  const today = getBusinessToday();
  const maxDate = addDays(today, settings?.bookingAdvanceDays ?? 30);
  const date = dateField.safeParse(query.date).data;
  const time = timeField.safeParse(query.time).data;
  return <div className="space-y-5">
    <h1 className="text-4xl">Crear cita</h1>
    {services.length ? <BookingForm admin services={services} today={today} maxDate={maxDate} initialDate={date && date >= today && date <= maxDate ? date : today} initialTime={time} />
      : <div className="panel booking-panel">Activa un servicio en <Link className="booking-link" href="/admin/servicios">el catálogo</Link> antes de crear citas.</div>}
  </div>;
}

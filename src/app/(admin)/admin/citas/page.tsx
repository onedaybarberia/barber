import Link from "next/link";
import { z } from "zod";
import { AdminBookingList } from "@/components/admin/AdminBookingList";
import { listAdminBookings } from "@/lib/booking";
import { dateField } from "@/lib/booking-input";
import { appointmentLabels } from "@/lib/booking-format";

export const metadata = { title: "Citas" };

export default async function AppointmentsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const status = z.enum(["booked", "completed", "cancelled", "no_show"]).safeParse(query.status).data;
  const date = dateField.safeParse(query.date).data;
  const search = typeof query.q === "string" ? query.q.trim().slice(0, 180) : "";
  const bookings = await listAdminBookings({ from: date, to: date, status, search });
  return <div className="space-y-5">
    <div className="flex flex-wrap items-end justify-between gap-3"><h1 className="text-4xl">Citas e historial</h1><Link className="booking-primary" href="/admin/citas/nueva">Crear cita</Link></div>
    <form className="panel booking-panel grid gap-3 lg:grid-cols-[2fr_1fr_1fr_auto] lg:items-end">
      <label className="booking-field">Nombre, teléfono o código<input type="search" name="q" defaultValue={search} maxLength={180} /></label>
      <label className="booking-field">Fecha<input type="date" name="date" defaultValue={date} /></label>
      <label className="booking-field">Estado<select name="status" defaultValue={status ?? ""}><option value="">Todos</option>{Object.entries(appointmentLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
      <button className="booking-secondary">Buscar</button>
    </form>
    <AdminBookingList bookings={bookings} />
  </div>;
}

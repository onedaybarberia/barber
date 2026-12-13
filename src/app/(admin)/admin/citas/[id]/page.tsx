import Link from "next/link";
import { notFound } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { appointmentStatusHistory, db } from "@/lib/db";
import { listAdminBookings } from "@/lib/booking";
import { appointmentLabels, bookingDateLabel, formatBookingPrice } from "@/lib/booking-format";
import { updateAppointment } from "@/actions/admin/booking-admin";
import { AdminMutation } from "@/components/admin/AdminMutation";

export const metadata = { title: "Detalle de cita" };

export default async function AppointmentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const [result] = await listAdminBookings({ id });
  if (!result) notFound();
  const { booking, name, phone, email } = result;
  const history = await db.select().from(appointmentStatusHistory).where(eq(appointmentStatusHistory.appointmentId, id)).orderBy(desc(appointmentStatusHistory.changedAt));
  const edit = updateAppointment.bind(null, id);
  return <div className="space-y-5 max-w-4xl">
    <Link className="booking-link" href="/admin/citas">Volver a citas</Link>
    <h1 className="text-4xl">{name}</h1>
    <div className="panel booking-panel">
      <h2>{booking.serviceSnapshot.name} · {booking.bookingRef}</h2>
      <p>{bookingDateLabel(booking.startAt)} · {formatBookingPrice(booking.totalPrice)} MXN</p>
      <p className="mt-2"><span className="booking-status" data-status={booking.status}>{appointmentLabels[booking.status]}</span></p>
      {booking.paymentMethod === "cash" && <p className="mt-2 text-sm">Pago en persona · {booking.paymentStatus === "paid" ? "Cobrado" : "Sin cobro registrado"}</p>}
      {booking.cancellationReason && <p className="mt-2 text-sm">{booking.cancellationReason}</p>}
    </div>
    <AdminMutation action={edit} button="Guardar cambios" className="panel booking-panel">
      <h2>Contacto y notas</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="booking-field">Nombre<input name="name" required maxLength={180} defaultValue={name} /></label>
        <label className="booking-field">Teléfono<input type="tel" name="phone" required defaultValue={phone ?? ""} /></label>
        <label className="booking-field sm:col-span-2">Correo electrónico<input type="email" name="email" defaultValue={email ?? ""} /></label>
        <label className="booking-field sm:col-span-2">Notas internas<textarea name="notes" rows={3} maxLength={2000} defaultValue={booking.internalNotes ?? ""} /></label>
      </div>
      {booking.status === "booked" && <div className="space-y-2">
        <h3 className="text-xl">Reprogramar</h3>
        <p className="text-sm text-[--text-secondary]">Consulta un horario en la <Link className="booking-link" href="/admin/agenda">agenda</Link>. Deja ambos campos vacíos para conservar la cita.</p>
        <div className="grid gap-3 sm:grid-cols-2"><label className="booking-field">Nueva fecha<input type="date" name="date" /></label>
          <label className="booking-field">Nueva hora<input type="time" name="time" /></label></div>
      </div>}
    </AdminMutation>
    <div className="flex flex-wrap gap-3">
      {booking.status === "booked" && <AdminMutation action={edit} button="Cancelar cita" confirm="¿Cancelar esta cita y liberar el horario?">
        <input type="hidden" name="operation" value="status" /><input type="hidden" name="status" value="cancelled" />
      </AdminMutation>}
      {booking.status === "booked" && (["completed", "no_show"] as const).filter((status) => (status === "no_show" ? booking.endAt : booking.startAt) <= new Date()).map((status) =>
        <AdminMutation action={edit} key={status} button={status === "completed" ? "Marcar completada" : "Marcar inasistencia"}>
          <input type="hidden" name="operation" value="status" /><input type="hidden" name="status" value={status} />
        </AdminMutation>
      )}
      {booking.paymentMethod === "cash" && (booking.status === "booked" || booking.status === "completed") && ["paid", "unpaid"].includes(booking.paymentStatus) &&
        <AdminMutation action={edit} button={booking.paymentStatus === "paid" ? "Retirar registro de cobro" : "Registrar cobro en persona"}>
          <input type="hidden" name="operation" value="payment" /><input type="hidden" name="payment" value={booking.paymentStatus === "paid" ? "unpaid" : "paid"} />
        </AdminMutation>}
    </div>
    {history.length > 0 && <div className="panel booking-panel"><h2>Historial de estados</h2><ul>{history.map((item) =>
      <li key={item.id} className="text-sm">{bookingDateLabel(item.changedAt)} · {appointmentLabels[item.newStatus as keyof typeof appointmentLabels] ?? item.newStatus}</li>
    )}</ul></div>}
  </div>;
}

import Link from "next/link";
import { listAdminBookings, getSchedule } from "@/lib/booking";
import { formatBookingPrice } from "@/lib/booking-format";
import { getBusinessToday } from "@/lib/time";
import { AdminBookingList } from "@/components/admin/AdminBookingList";

export const metadata = { title: "Panel de control" };

export default async function AdminDashboardPage() {
  const today = getBusinessToday();
  const [bookings, schedule, upcoming] = await Promise.all([
    listAdminBookings({ from: today, to: today }), getSchedule(today, today), listAdminBookings({ status: "booked", future: true }),
  ]);
  const rows = bookings.map(({ booking }) => booking);
  const slots = schedule.days[0].slots;
  const available = slots.filter(({ status }) => status === "available").length;
  const workable = slots.filter(({ status }) => status !== "blocked").length;
  const occupied = slots.filter(({ status }) => status === "booked").length;
  const sum = (subset: typeof rows) => formatBookingPrice(subset.reduce((total, row) => total + Number(row.totalPrice.replace(".", "")), 0) / 100);
  const stats = [
    ["Citas de hoy", rows.length], ["Completadas", rows.filter(({ status }) => status === "completed").length],
    ["Canceladas", rows.filter(({ status }) => status === "cancelled").length], ["Horarios disponibles", available],
    ["Ocupación de hoy", workable ? `${Math.round(occupied * 100 / workable)} %` : "Sin jornada"], ["Ingresos potenciales", sum(rows.filter(({ status, paymentStatus }) => status === "booked" && paymentStatus !== "paid"))],
    ["Cobros presenciales registrados", sum(rows.filter(({ paymentMethod, paymentStatus }) => paymentMethod === "cash" && paymentStatus === "paid"))],
  ];
  return <div className="space-y-6">
    <div className="flex flex-wrap items-end justify-between gap-3"><h1 className="text-4xl">Resumen de hoy</h1><Link className="booking-primary" href="/admin/agenda">Ver agenda</Link></div>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{stats.map(([label, value]) =>
      <div key={label} className="panel p-4"><p className="text-sm text-[--text-secondary]">{label}</p><strong className="text-2xl">{value}</strong></div>
    )}</div>
    <h2 className="text-2xl">Próximas citas</h2>
    <AdminBookingList bookings={upcoming.slice(0, 8)} />
  </div>;
}

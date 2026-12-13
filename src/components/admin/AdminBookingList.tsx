import Link from "next/link";
import type { listAdminBookings } from "@/lib/booking";
import { appointmentLabels, bookingDateLabel, formatBookingPrice } from "@/lib/booking-format";

export function AdminBookingList({ bookings }: { bookings: Awaited<ReturnType<typeof listAdminBookings>> }) {
  if (!bookings.length) return <p className="panel booking-panel">Sin citas para esta consulta.</p>;
  return <ul className="panel p-4 sm:p-6 divide-y divide-white/10">
    {bookings.map(({ booking, name, phone }) => <li className="flex flex-wrap items-center justify-between gap-3 py-3" key={booking.id}>
      <div>
        <Link className="booking-link font-semibold" href={`/admin/citas/${booking.id}`}>{name} · {booking.serviceSnapshot.name}</Link>
        <p className="text-sm text-[--text-secondary]">{bookingDateLabel(booking.startAt)} · {booking.bookingRef}{phone ? ` · ${phone}` : ""}</p>
      </div>
      <div className="flex flex-wrap gap-2 items-center text-sm"><span className="booking-status" data-status={booking.status}>{appointmentLabels[booking.status]}</span><span>{formatBookingPrice(booking.totalPrice)}</span></div>
    </li>)}
  </ul>;
}

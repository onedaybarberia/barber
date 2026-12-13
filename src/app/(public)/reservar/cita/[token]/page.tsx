import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { canCancel, getBookingSettings, readPrivateBooking } from "@/lib/booking";
import { appointmentLabels, bookingDateLabel, formatBookingPrice } from "@/lib/booking-format";
import { CancelBookingForm } from "@/components/booking/CancelBookingForm";

export const metadata = { title: "Tu cita", robots: { index: false, follow: false }, referrer: "no-referrer" as const };

export default async function CitaPage({ params }: { params: Promise<{ token: string }> }) {
  await connection();
  const { token } = await params;
  const booking = await readPrivateBooking(token);
  if (!booking) notFound();
  const shop = await getBookingSettings();
  const address = [shop?.addressLine1, shop?.addressCity, shop?.addressState].filter(Boolean).join(", ");
  const minutes = (booking.endAt.getTime() - booking.startAt.getTime()) / 60_000;
  const whatsapp = shop?.whatsappNumber?.replace(/\D/g, "");
  const phone = shop?.phone?.replace(/[^+\d]/g, "");
  const cancellationWindow = shop?.cancellationWindowHours ?? 24;
  return <section className="section"><div className="container"><div className="panel booking-panel max-w-2xl">
    <span className="eyebrow">Tu reservación</span>
    <h1 className="mt-3 text-4xl md:text-5xl">Cita {appointmentLabels[booking.status].toLowerCase()}</h1>
    {booking.status === "booked" && <p className="mt-3 text-[--text-secondary]">Guarda este enlace privado para consultar o cancelar tu cita.</p>}
    <dl className="booking-facts">
      <div><dt>Código</dt><dd>{booking.bookingRef}</dd></div>
      <div><dt>Servicio</dt><dd>{booking.service.name}</dd></div>
      <div><dt>Fecha y hora</dt><dd>{bookingDateLabel(booking.startAt)}</dd></div>
      <div><dt>Duración</dt><dd>{minutes} minutos</dd></div>
      <div><dt>Precio</dt><dd>{formatBookingPrice(booking.price)} MXN</dd></div>
      <div><dt>Método de pago</dt><dd>Pago en persona</dd></div>
      {address && <div><dt>Dirección</dt><dd>{address}</dd></div>}
      {phone && <div><dt>Teléfono</dt><dd><a href={`tel:${phone}`}>{shop?.phone}</a></dd></div>}
      {shop?.email && <div><dt>Correo</dt><dd><a href={`mailto:${shop.email}`}>{shop.email}</a></dd></div>}
    </dl>
    <div className="mt-5 flex flex-wrap gap-3">
      {booking.status === "booked" && <a className="booking-primary" href={`/reservar/cita/${token}/calendario`}>Agregar al calendario (.ics)</a>}
      {whatsapp && /^[1-9]\d{9,14}$/.test(whatsapp) && <a className="booking-secondary" href={`https://wa.me/${whatsapp}`} rel="noreferrer">WhatsApp</a>}
      <Link className="booking-secondary" href="/contacto">Contacto</Link>
    </div>
    {booking.status === "booked" && (canCancel(booking.startAt, cancellationWindow) ? <CancelBookingForm token={token} /> : <p className="mt-4 text-sm">Para cancelar esta cita, contacta directamente a la barbería.</p>)}
  </div></div></section>;
}

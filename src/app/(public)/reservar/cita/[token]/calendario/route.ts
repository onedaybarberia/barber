import { getBookingSettings, readPrivateBooking } from "@/lib/booking";

const escapeField = (value: string) => value.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/([,;])/g, "\\$1");
const instant = (date: Date) => date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");

export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const booking = await readPrivateBooking(token);
  if (!booking || booking.status !== "booked") return new Response(null, { status: 404 });
  const shop = await getBookingSettings();
  const address = [shop?.addressLine1, shop?.addressCity, shop?.addressState].filter(Boolean).join(", ");
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//One Day Barberia//Agenda//ES", "BEGIN:VEVENT",
    `UID:${booking.id}@onedaybarber`, `DTSTAMP:${instant(new Date())}`, `DTSTART:${instant(booking.startAt)}`, `DTEND:${instant(booking.endAt)}`,
    `SUMMARY:${escapeField(booking.service.name + " | One Day Barbería")}`, `LOCATION:${escapeField(address)}`,
    "DESCRIPTION:Pago en persona", "END:VEVENT", "END:VCALENDAR", ""];
  return new Response(lines.join("\r\n"), {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": `attachment; filename="${booking.bookingRef}.ics"`, "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" },
  });
}

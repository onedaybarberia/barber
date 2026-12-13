import { BUSINESS_TIMEZONE } from "@/lib/time";

export const formatBookingPrice = (price: string | number) => new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(Number(price));

export function calendarLabel(date: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("es-MX", { ...options, timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));
}

export function bookingDateLabel(date: Date) {
  return new Intl.DateTimeFormat("es-MX", { timeZone: BUSINESS_TIMEZONE, dateStyle: "full", timeStyle: "short" }).format(date);
}

export const appointmentLabels = {
  booked: "Confirmada", completed: "Completada", cancelled: "Cancelada", no_show: "No se presentó",
};

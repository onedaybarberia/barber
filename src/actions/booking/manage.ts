"use server";

import { redirect } from "next/navigation";
import { BookingError, cancelPrivateBooking } from "@/lib/booking";

export async function cancelBookingLink(token: string) {
  try {
    await cancelPrivateBooking(token);
  } catch (error) {
    return error instanceof BookingError ? error.message : "No pudimos cancelar tu cita. Intenta de nuevo.";
  }
  redirect(`/reservar/cita/${token}`);
}

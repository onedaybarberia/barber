import type { BookingStep } from "@/constants/ui";
import type { PaymentMethod } from "@/constants/business";

/** Shape of a service as needed by the booking wizard */
export interface BookingService {
  id: string;
  name: string;
  price: number;
  durationMinutes: number;
  description: string | null;
}

/** Shape of a time slot returned by the availability API */
export interface TimeSlot {
  start: string; // ISO 8601 UTC
  end: string;   // ISO 8601 UTC
  label: string; // e.g. "10:00 AM" (local time display)
}

/** Booking wizard step state — persisted to sessionStorage */
export interface BookingState {
  step: BookingStep;
  service: BookingService | null;
  date: string | null;       // YYYY-MM-DD
  timeSlot: TimeSlot | null;
  clientNotes: string;
  paymentMethod: PaymentMethod | null;
  policyAcknowledged: boolean;
}

export const INITIAL_BOOKING_STATE: BookingState = {
  step: "servicio",
  service: null,
  date: null,
  timeSlot: null,
  clientNotes: "",
  paymentMethod: null,
  policyAcknowledged: false,
};

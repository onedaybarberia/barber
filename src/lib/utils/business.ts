import { isWithinCancellationWindow } from "./dates";

/**
 * Determine if a cancellation is "late" (within the policy window).
 * Returns true if the client will be charged a late cancellation fee.
 */
export function isLateCancellation(
  appointmentStartAt: Date,
  cancellationWindowHours: number
): boolean {
  return isWithinCancellationWindow(appointmentStartAt, cancellationWindowHours);
}

/**
 * Determine if an appointment is in the past.
 */
export function isAppointmentPast(startAt: Date): boolean {
  return startAt.getTime() < Date.now();
}

/**
 * Determine if a user can cancel their own appointment.
 * Returns an object with canCancel and reason.
 */
export function canClientCancel(
  appointmentStartAt: Date,
  appointmentStatus: string,
  cancellationWindowHours: number
): { allowed: boolean; reason?: string } {
  if (!["booked"].includes(appointmentStatus)) {
    return { allowed: false, reason: "La cita ya no está activa." };
  }
  if (isAppointmentPast(appointmentStartAt)) {
    return { allowed: false, reason: "La cita ya pasó." };
  }
  if (isWithinCancellationWindow(appointmentStartAt, cancellationWindowHours)) {
    return {
      allowed: true, // We allow it but flag as late — fee logic in the action
      reason: `Cancelación dentro del periodo de ${cancellationWindowHours}h — puede aplicar cargo.`,
    };
  }
  return { allowed: true };
}

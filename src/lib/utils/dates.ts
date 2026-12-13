/**
 * Date utility functions scoped to the barbershop's timezone.
 * All times are stored as UTC in the DB and displayed in Mexico City time.
 */

const TZ = "America/Mexico_City";

/**
 * Get today's date as YYYY-MM-DD in business timezone.
 */
export function todayLocal(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/**
 * Check if an appointment can still be cancelled free of charge.
 * Returns true if `startAt` is more than `windowHours` hours away.
 */
export function isWithinCancellationWindow(
  startAt: Date,
  windowHours: number
): boolean {
  const windowMs = windowHours * 60 * 60 * 1000;
  return Date.now() + windowMs >= startAt.getTime();
}

/**
 * Add minutes to a Date. Returns a new Date.
 */
export function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60 * 1000);
}

/**
 * Check if two time ranges overlap.
 * Uses half-open interval [start, end).
 */
export function rangesOverlap(
  aStart: Date,
  aEnd: Date,
  bStart: Date,
  bEnd: Date
): boolean {
  return aStart < bEnd && aEnd > bStart;
}

/**
 * Convert a YYYY-MM-DD string and HH:MM time string to a UTC Date
 * in the business timezone.
 */
export function localToUTC(date: string, time: string): Date {
  // Create an ISO string that Temporal/browser treats as Mexico City time
  const isoLocal = `${date}T${time}:00`;
  // Use Intl to determine offset, then adjust
  const localDate = new Date(isoLocal);
  const utcDate = new Date(
    localDate.toLocaleString("en-US", { timeZone: "UTC" })
  );
  const localTZDate = new Date(
    localDate.toLocaleString("en-US", { timeZone: TZ })
  );
  const offset = utcDate.getTime() - localTZDate.getTime();
  return new Date(localDate.getTime() + offset);
}

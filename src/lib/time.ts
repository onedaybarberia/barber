export const BUSINESS_TIMEZONE = "America/Monterrey";
export const SLOT_INTERVAL_MINUTES = 60;
export const DEFAULT_BOOKING_WINDOW_DAYS = 30;

export const BUSINESS_HOURS = {
  startTime: "10:00",
  endTime: "20:00",
} as const;

const dateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: BUSINESS_TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const dateTimePartsFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: BUSINESS_TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

const timeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: BUSINESS_TIMEZONE,
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export interface BusinessHours {
  startTime: string;
  endTime: string;
}

export interface BusinessDayRange {
  startAt: Date;
  endAt: Date;
}

export function isValidDateString(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function isValidTimeString(value: string): boolean {
  if (!/^\d{2}:\d{2}$/.test(value)) {
    return false;
  }

  const [hours, minutes] = value.split(":").map(Number);
  return hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59;
}

export function timeToMinutes(value: string): number {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

export function minutesToTime(minutes: number): string {
  const normalized = ((minutes % 1440) + 1440) % 1440;
  const hours = Math.floor(normalized / 60)
    .toString()
    .padStart(2, "0");
  const mins = (normalized % 60).toString().padStart(2, "0");
  return `${hours}:${mins}`;
}

export function addMinutesToTime(value: string, minutes: number): string {
  return minutesToTime(timeToMinutes(value) + minutes);
}

export function addDays(date: string, amount: number): string {
  const [year, month, day] = date.split("-").map(Number);
  const nextDate = new Date(Date.UTC(year, month - 1, day + amount));
  return nextDate.toISOString().slice(0, 10);
}

export function getBusinessToday(): string {
  return dateFormatter.format(new Date());
}

export function getBusinessDate(value: Date | string): string {
  return dateFormatter.format(new Date(value));
}

export function getMaxBookingDate(days = DEFAULT_BOOKING_WINDOW_DAYS): string {
  return addDays(getBusinessToday(), days);
}

export function getDayOfWeek(date: string): number {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

export function isSunday(date: string): boolean {
  return getDayOfWeek(date) === 0;
}

export function isPastBusinessDate(date: string): boolean {
  return date < getBusinessToday();
}

export function getBusinessHours(date: string): BusinessHours | null {
  if (!isValidDateString(date) || isSunday(date)) {
    return null;
  }

  return BUSINESS_HOURS;
}

export function isTimeAligned(time: string, intervalMinutes: number): boolean {
  return timeToMinutes(time) % intervalMinutes === 0;
}

export function isTimeRangeWithinBusinessHours(
  date: string,
  startTime: string,
  endTime: string
): boolean {
  const hours = getBusinessHours(date);
  if (!hours) {
    return false;
  }

  const businessStart = timeToMinutes(hours.startTime);
  const businessEnd = timeToMinutes(hours.endTime);
  const start = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);

  return start >= businessStart && end <= businessEnd && start < end;
}

export function timeRangesOverlap(
  leftStart: string,
  leftEnd: string,
  rightStart: string,
  rightEnd: string
): boolean {
  return (
    timeToMinutes(leftStart) < timeToMinutes(rightEnd) &&
    timeToMinutes(leftEnd) > timeToMinutes(rightStart)
  );
}

export function generateTimeSlots(params: {
  date: string;
  intervalMinutes?: number;
  durationMinutes: number;
}): string[] {
  const hours = getBusinessHours(params.date);

  if (!hours) {
    return [];
  }

  const intervalMinutes = params.intervalMinutes ?? SLOT_INTERVAL_MINUTES;
  const startBoundary = timeToMinutes(hours.startTime);
  const endBoundary = timeToMinutes(hours.endTime);

  const slots: string[] = [];

  for (
    let cursor = startBoundary;
    cursor + params.durationMinutes <= endBoundary;
    cursor += intervalMinutes
  ) {
    slots.push(minutesToTime(cursor));
  }

  return slots;
}

function getTimeZoneOffsetMs(date: Date): number {
  const parts = Object.fromEntries(
    dateTimePartsFormatter
      .formatToParts(date)
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value])
  );

  const asUtc = Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    Number(parts.hour),
    Number(parts.minute),
    Number(parts.second)
  );

  return asUtc - date.getTime();
}

export function zonedTimeToUtc(date: string, time: string): Date {
  const [year, month, day] = date.split("-").map(Number);
  const [hours, minutes] = time.split(":").map(Number);
  const utcGuess = new Date(Date.UTC(year, month - 1, day, hours, minutes, 0));
  const offset = getTimeZoneOffsetMs(utcGuess);
  return new Date(utcGuess.getTime() - offset);
}

export function getBusinessDayRange(date: string): BusinessDayRange {
  return {
    startAt: zonedTimeToUtc(date, "00:00"),
    endAt: zonedTimeToUtc(addDays(date, 1), "00:00"),
  };
}

export function getTimeStringInZone(value: Date | string): string {
  return timeFormatter.format(new Date(value));
}

export function formatSlotLabel(value: Date | string): string {
  return new Intl.DateTimeFormat("es-MX", {
    timeZone: BUSINESS_TIMEZONE,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(value));
}

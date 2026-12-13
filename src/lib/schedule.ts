import { addDays, getBusinessDate, getDayOfWeek, minutesToTime, timeToMinutes, zonedTimeToUtc, SLOT_INTERVAL_MINUTES } from "@/lib/time";

export type Hours = { startTime: string; endTime: string };
export type TimeRange = { startAt: Date; endAt: Date };
export type SlotStatus = "available" | "booked" | "blocked" | "unavailable";
export type DayAvailability = {
  date: string;
  status: "available" | "full" | "closed" | "unavailable";
  slots: { time: string; endTime: string; status: SlotStatus }[];
};

export const overlaps = (a: TimeRange, b: TimeRange) => a.startAt < b.endAt && b.startAt < a.endAt;

export function dateAtTime(date: string, time: string) {
  return time === "24:00" ? zonedTimeToUtc(addDays(date, 1), "00:00") : zonedTimeToUtc(date, time);
}

export function slotsForDay(date: string, input: {
  hours: Hours[];
  appointments: TimeRange[];
  blocks: TimeRange[];
  minAdvanceHours: number;
  advanceDays: number;
  now: Date;
}): DayAvailability {
  const today = getBusinessDate(input.now);
  const insideWindow = date >= today && date <= addDays(today, input.advanceDays);
  const earliest = input.now.getTime() + input.minAdvanceHours * 3_600_000;
  const slots: DayAvailability["slots"] = [];
  for (const hours of input.hours) {
    for (let minute = timeToMinutes(hours.startTime); minute + SLOT_INTERVAL_MINUTES <= timeToMinutes(hours.endTime); minute += SLOT_INTERVAL_MINUTES) {
      const time = minutesToTime(minute);
      const end = minute + SLOT_INTERVAL_MINUTES;
      const endTime = end === 1440 ? "24:00" : minutesToTime(end);
      const range = { startAt: dateAtTime(date, time), endAt: dateAtTime(date, endTime) };
      let status: SlotStatus = "available";
      if (input.appointments.some((item) => overlaps(item, range))) status = "booked";
      else if (input.blocks.some((item) => overlaps(item, range))) status = "blocked";
      else if (!insideWindow || range.startAt <= input.now || range.startAt.getTime() < earliest) status = "unavailable";
      slots.push({ time, endTime, status });
    }
  }
  slots.sort((a, b) => a.time.localeCompare(b.time));
  const status = input.hours.length === 0 ? "closed" : !insideWindow ? "unavailable" : slots.some((slot) => slot.status === "available") ? "available" : "full";
  return { date, status, slots };
}

export function hoursForDay(date: string, weekly: (Hours & { dayOfWeek: number })[], exception?: { type: string; startTime: string | null; endTime: string | null }) {
  if (!exception) return weekly.filter((item) => item.dayOfWeek === getDayOfWeek(date));
  if (exception.type === "closed" || !exception.startTime || !exception.endTime) return [];
  return [{ startTime: exception.startTime, endTime: exception.endTime }];
}

export function monthRange(month: string) {
  const [year, number] = month.split("-").map(Number);
  const last = new Date(Date.UTC(year, number, 0)).getUTCDate();
  return { from: month + "-01", to: month + "-" + last };
}

export function moveMonth(month: string, offset: number) {
  const [year, number] = month.split("-").map(Number);
  return new Date(Date.UTC(year, number - 1 + offset, 1)).toISOString().slice(0, 7);
}

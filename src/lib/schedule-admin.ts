import { and, asc, eq, gt, gte, inArray, lte } from "drizzle-orm";
import { appointments, businessSettings, db, scheduleBlocks, scheduleExceptions, workingHours, type Transaction } from "@/lib/db";
import { assertNoActiveAppointments, BookingError, getBookingSettings, getScheduleBarber, lockSchedule } from "@/lib/booking";
import { dateAtTime, hoursForDay, type Hours } from "@/lib/schedule";
import { addDays, getBusinessDate, getBusinessToday } from "@/lib/time";

export type WeeklyHours = Hours & { dayOfWeek: number };
type Exception = typeof scheduleExceptions.$inferSelect;

async function barberId(tx: Transaction) {
  const barber = await getScheduleBarber(tx);
  if (!barber) throw new BookingError("Inicializa la agenda antes de configurarla.", 503);
  return barber.id;
}

export async function readScheduleSettings() {
  const [settings, barber] = await Promise.all([getBookingSettings(), getScheduleBarber()]);
  if (!barber) return { settings, hours: [], exceptions: [] };
  const [hours, exceptions] = await Promise.all([
    db.select().from(workingHours).where(and(eq(workingHours.barberId, barber.id), eq(workingHours.isActive, true))).orderBy(asc(workingHours.startTime)),
    db.select().from(scheduleExceptions).where(and(eq(scheduleExceptions.barberId, barber.id), gte(scheduleExceptions.date, getBusinessToday()))).orderBy(asc(scheduleExceptions.date), asc(scheduleExceptions.createdAt)),
  ]);
  return { settings, hours, exceptions };
}

async function ensureContained(tx: Transaction, weekly: WeeklyHours[], exceptions: Pick<Exception, "type" | "date" | "startTime" | "endTime">[]) {
  const future = await tx.select({ startAt: appointments.startAt, endAt: appointments.endAt })
    .from(appointments).where(and(gt(appointments.endAt, new Date()), inArray(appointments.status, ["booked", "completed"])));
  const byDate = new Map(exceptions.map((item) => [item.date, item]));
  for (const item of future) {
    const date = getBusinessDate(item.startAt);
    if (!hoursForDay(date, weekly, byDate.get(date)).some((hour) =>
      dateAtTime(date, hour.startTime) <= item.startAt && dateAtTime(date, hour.endTime) >= item.endAt)) {
      throw new BookingError(`Hay una cita el ${date} que quedaría fuera del horario. Reprográmala antes de guardar.`);
    }
  }
}

export async function replaceWeeklyHours(hours: WeeklyHours[]) {
  await db.transaction(async (tx) => {
    await lockSchedule(tx);
    const id = await barberId(tx);
    const exceptions = await tx.select().from(scheduleExceptions).where(eq(scheduleExceptions.barberId, id)).orderBy(asc(scheduleExceptions.createdAt), asc(scheduleExceptions.id));
    await ensureContained(tx, hours, exceptions);
    await tx.delete(workingHours).where(eq(workingHours.barberId, id));
    if (hours.length) await tx.insert(workingHours).values(hours.map((item) => ({ ...item, barberId: id })));
  });
}

export async function changeException(change: {
  date: string;
  until?: string;
  type: "closed" | "custom_hours" | "remove";
  startTime?: string;
  endTime?: string;
  reason?: string;
}) {
  await db.transaction(async (tx) => {
    await lockSchedule(tx);
    const id = await barberId(tx);
    const [weekly, exceptions] = await Promise.all([
      tx.select().from(workingHours).where(and(eq(workingHours.barberId, id), eq(workingHours.isActive, true))),
      tx.select().from(scheduleExceptions).where(eq(scheduleExceptions.barberId, id)).orderBy(asc(scheduleExceptions.createdAt), asc(scheduleExceptions.id)),
    ]);
    const to = change.type === "closed" ? change.until ?? change.date : change.date;
    if (to < change.date || to > addDays(change.date, 90)) throw new BookingError("El rango de cierre debe abarcar entre uno y 91 días.");
    const conditions = and(eq(scheduleExceptions.barberId, id), gte(scheduleExceptions.date, change.date), lte(scheduleExceptions.date, to));
    const remaining = exceptions.filter(({ date }) => date < change.date || date > to);
    if (change.type === "remove") {
      await ensureContained(tx, weekly, remaining);
      await tx.delete(scheduleExceptions).where(conditions);
    } else {
      const updates = [];
      for (let date = change.date; date <= to; date = addDays(date, 1)) {
        updates.push({ date, barberId: id, startTime: change.startTime ?? null, endTime: change.endTime ?? null,
          reason: change.reason || null, type: change.type });
      }
      await ensureContained(tx, weekly, [...remaining, ...updates]);
      await tx.delete(scheduleExceptions).where(conditions);
      await tx.insert(scheduleExceptions).values(updates);
    }
  });
}

export async function addScheduleBlock(actor: string, input: { date: string; from: string; to: string; reason?: string }) {
  await db.transaction(async (tx) => {
    await lockSchedule(tx);
    const id = await barberId(tx);
    const startAt = dateAtTime(input.date, input.from);
    const endAt = dateAtTime(input.date, input.to);
    if (endAt <= new Date()) throw new BookingError("Selecciona un bloqueo en horario futuro.");
    await assertNoActiveAppointments(tx, startAt, endAt);
    await tx.insert(scheduleBlocks).values({
      barberId: id, date: input.date, startTime: input.from, endTime: input.to,
      startAt, endAt, reason: input.reason || null, type: "admin_block", createdBy: actor,
    });
  });
}

export async function removeScheduleBlock(id: string) {
  await db.transaction(async (tx) => {
    await lockSchedule(tx);
    await tx.delete(scheduleBlocks).where(eq(scheduleBlocks.id, id));
  });
}

export async function saveBookingSettings(input: Pick<typeof businessSettings.$inferSelect, "businessName" | "addressLine1" | "addressCity" | "addressState" | "phone" | "email" | "whatsappNumber" | "minAdvanceHours" | "bookingAdvanceDays" | "cancellationWindowHours" | "maxActiveBookingsByPhone">) {
  await db.transaction(async (tx) => {
    await lockSchedule(tx);
    const values = { ...input, timezone: "America/Monterrey", slotIntervalMinutes: 60, updatedAt: new Date() };
    await tx.insert(businessSettings).values(values).onConflictDoUpdate({ target: businessSettings.singleton, set: values });
  });
}

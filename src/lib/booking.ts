import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { and, asc, desc, eq, gt, gte, inArray, lt, or, sql } from "drizzle-orm";
import { appointments, appointmentStatusHistory, barberProfiles, businessSettings, db, scheduleBlocks, scheduleExceptions, services, users, workingHours, type DB, type Transaction } from "@/lib/db";
import type { BookingInput } from "@/lib/booking-input";
import { dateAtTime, hoursForDay, slotsForDay } from "@/lib/schedule";
import { authSecret } from "@/lib/server-env";
import { addDays, getBusinessDate, getBusinessDayRange, getTimeStringInZone } from "@/lib/time";

type Executor = Pick<DB, "select">;
export class BookingError extends Error {
  constructor(message: string, readonly status = 409) { super(message); }
}

export const slotTaken = "Ese horario ya no está disponible. Elige otro.";
const occupying = ["booked", "completed"] as const;
const appointmentContact = {
  name: sql<string>`coalesce(${appointments.contactName}, ${users.fullName}, 'Cliente')`,
  phone: sql<string | null>`coalesce(${appointments.contactPhone}, ${users.phone})`,
  email: sql<string | null>`case when ${appointments.contactName} is not null then ${appointments.contactEmail} else ${users.email} end`,
};

export function databaseCode(error: unknown): string | undefined {
  if (typeof error !== "object" || !error) return undefined;
  if ("code" in error && typeof error.code === "string") return error.code;
  return "cause" in error ? databaseCode(error.cause) : undefined;
}

export async function lockSchedule(tx: Transaction) {
  await tx.execute(sql`select pg_advisory_xact_lock(106741060)`);
}

export async function getBookingSettings(executor: Executor = db) {
  const [row] = await executor.select().from(businessSettings).where(eq(businessSettings.singleton, true)).limit(1);
  return row ?? null;
}

export async function getScheduleBarber(executor: Executor = db) {
  const [barber] = await executor.select({ id: barberProfiles.id, enabled: barberProfiles.isAcceptingBookings })
    .from(barberProfiles).orderBy(asc(barberProfiles.displayOrder), asc(barberProfiles.createdAt), asc(barberProfiles.id)).limit(1);
  return barber ?? null;
}

export async function listBookingServices() {
  return db.select({ id: services.id, name: services.name, description: services.description, price: services.price })
    .from(services).where(eq(services.isActive, true)).orderBy(asc(services.sortOrder), asc(services.name));
}

export async function getSchedule(from: string, to: string, executor: Executor = db, now = new Date(), ignoreAppointment?: string) {
  const [settings, barber] = await Promise.all([getBookingSettings(executor), getScheduleBarber(executor)]);
  const fromAt = getBusinessDayRange(from).startAt;
  const toAt = getBusinessDayRange(to).endAt;
  const [hours, exceptions, occupied, blocks] = await Promise.all([
    barber ? executor.select().from(workingHours).where(and(eq(workingHours.barberId, barber.id), eq(workingHours.isActive, true))) : [],
    barber ? executor.select().from(scheduleExceptions)
      .where(and(eq(scheduleExceptions.barberId, barber.id), gte(scheduleExceptions.date, from), lt(scheduleExceptions.date, addDays(to, 1))))
      .orderBy(asc(scheduleExceptions.createdAt), asc(scheduleExceptions.id)) : [],
    executor.select({ id: appointments.id, startAt: appointments.startAt, endAt: appointments.endAt }).from(appointments)
      .where(and(lt(appointments.startAt, toAt), gt(appointments.endAt, fromAt), inArray(appointments.status, occupying))),
    executor.select({ id: scheduleBlocks.id, date: scheduleBlocks.date, startTime: scheduleBlocks.startTime, endTime: scheduleBlocks.endTime, startAt: scheduleBlocks.startAt, endAt: scheduleBlocks.endAt })
      .from(scheduleBlocks).where(and(lt(scheduleBlocks.startAt, toAt), gt(scheduleBlocks.endAt, fromAt))).orderBy(asc(scheduleBlocks.startAt)),
  ]);
  const byDate = new Map(exceptions.map((item) => [item.date, item]));
  const days = [];
  for (let date = from; date <= to; date = addDays(date, 1)) {
    days.push(slotsForDay(date, {
      hours: barber?.enabled ? hoursForDay(date, hours, byDate.get(date)) : [],
      appointments: occupied.filter((item) => item.id !== ignoreAppointment),
      blocks, minAdvanceHours: settings?.minAdvanceHours ?? 2,
      advanceDays: settings?.bookingAdvanceDays ?? 30, now,
    }));
  }
  return { days, blocks, barber, settings };
}

function managementSignature(id: string) {
  return createHmac("sha256", authSecret()).update(`appointment-management:v1:${id}`).digest("base64url");
}

function managementToken(id: string) {
  return `${id}.${managementSignature(id)}`;
}

function appointmentIdFromToken(token: string) {
  const match = /^([\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12})\.([\w-]{43})$/.exec(token);
  if (!match) return null;
  return timingSafeEqual(Buffer.from(match[2]), Buffer.from(managementSignature(match[1]))) ? match[1] : null;
}

export async function reserveBooking(input: BookingInput, admin = false) {
  const requestHash = createHash("sha256").update(JSON.stringify([input.serviceId, input.date, input.time, input.name, input.phone, input.email])).digest("hex");
  try {
    return await db.transaction(async (tx) => {
      await lockSchedule(tx);
      const [existing] = await tx.select({ id: appointments.id, bookingRef: appointments.bookingRef, request: appointments.bookingRequestHash })
        .from(appointments).where(eq(appointments.bookingKey, input.key)).limit(1);
      if (existing) {
        if (existing.request !== requestHash) throw new BookingError("La solicitud cambió. Intenta confirmar nuevamente.");
        return { bookingRef: existing.bookingRef, token: managementToken(existing.id), repeated: true };
      }

      const now = new Date();
      const [{ days, barber, settings }, [service]] = await Promise.all([
        getSchedule(input.date, input.date, tx, now),
        tx.select().from(services).where(and(eq(services.id, input.serviceId), eq(services.isActive, true))).limit(1).for("share"),
      ]);
      if (!service) throw new BookingError("El servicio ya no está disponible.");
      if (!settings || !barber?.enabled) throw new BookingError("La agenda todavía no está configurada.", 503);
      const slot = days[0].slots.find(({ time }) => time === input.time);
      if (!slot || slot.status !== "available") throw new BookingError(slotTaken);

      if (!admin) {
        const [active] = await tx.select({ total: sql<number>`count(*)::int` }).from(appointments)
          .leftJoin(users, eq(appointments.clientId, users.id))
          .where(and(eq(appointments.status, "booked"), gt(appointments.endAt, now),
            or(eq(appointments.contactPhone, input.phone), and(sql`${appointments.contactPhone} is null`,
              sql`regexp_replace(coalesce(${users.phone}, ''), '[^0-9]', '', 'g') in (${input.phone.slice(1)}, ${input.phone.startsWith("+52") ? input.phone.slice(3) : input.phone.slice(1)})`))));
        if (active.total >= settings.maxActiveBookingsByPhone) throw new BookingError("Este teléfono alcanzó el límite de citas activas. Cancela una cita o contacta a la barbería.", 429);
      }

      const [created] = await tx.insert(appointments).values({
        bookingRef: `OD-${randomBytes(6).toString("hex").toUpperCase()}`, externalReference: input.key,
        bookingKey: input.key, bookingRequestHash: requestHash, barberId: barber.id, serviceId: service.id,
        contactName: input.name, contactPhone: input.phone, contactEmail: input.email || null,
        startAt: dateAtTime(input.date, slot.time), endAt: dateAtTime(input.date, slot.endTime),
        status: "booked", paymentMethod: "cash", paymentStatus: "unpaid", totalPrice: service.price,
        serviceSnapshot: { name: service.name, price: Number(service.price), durationMinutes: 60 },
      }).returning({ id: appointments.id, bookingRef: appointments.bookingRef });
      return { bookingRef: created.bookingRef, token: managementToken(created.id), repeated: false };
    });
  } catch (error) {
    if (databaseCode(error) === "23P01") throw new BookingError(slotTaken);
    throw error;
  }
}

export async function readPrivateBooking(token: string) {
  const id = appointmentIdFromToken(token);
  if (!id) return null;
  const [row] = await db.select({
    id: appointments.id, bookingRef: appointments.bookingRef, startAt: appointments.startAt,
    endAt: appointments.endAt, status: appointments.status, service: appointments.serviceSnapshot, price: appointments.totalPrice,
  }).from(appointments).where(and(eq(appointments.id, id), sql`${appointments.bookingKey} is not null`)).limit(1);
  return row ?? null;
}

export function canCancel(startAt: Date, windowHours: number, now = new Date()) {
  return startAt > now && startAt.getTime() - now.getTime() >= windowHours * 3_600_000;
}

export async function cancelPrivateBooking(token: string) {
  const id = appointmentIdFromToken(token);
  if (!id) throw new BookingError("Cita no encontrada.", 404);
  await db.transaction(async (tx) => {
    await lockSchedule(tx);
    const [row] = await tx.select().from(appointments).where(and(eq(appointments.id, id), sql`${appointments.bookingKey} is not null`)).limit(1);
    if (!row) throw new BookingError("Cita no encontrada.", 404);
    if (row.status === "cancelled") return;
    const settings = await getBookingSettings(tx);
    const now = new Date();
    if (row.status !== "booked" || !canCancel(row.startAt, settings?.cancellationWindowHours ?? 24, now)) {
      throw new BookingError("Terminó el plazo de cancelación. Contacta a la barbería.");
    }
    await tx.update(appointments).set({ status: "cancelled", cancelledAt: now, cancellationReason: "Cancelada desde el enlace privado", updatedAt: now }).where(eq(appointments.id, id));
    await tx.insert(appointmentStatusHistory).values({ appointmentId: id, previousStatus: "booked", newStatus: "cancelled" });
  });
}

export async function listAdminBookings(input: { from?: string; to?: string; status?: typeof appointments.$inferSelect.status; search?: string; id?: string; future?: boolean } = {}) {
  const search = input.search ? `%${input.search.replace(/[\\%_]/g, "\\$&")}%` : undefined;
  const digits = input.search && /^[+()\d\s-]+$/.test(input.search) ? input.search.replace(/\D/g, "") : "";
  return db.select({ booking: appointments, ...appointmentContact }).from(appointments)
    .leftJoin(users, eq(appointments.clientId, users.id))
    .where(and(
      input.id ? eq(appointments.id, input.id) : undefined,
      input.from ? gte(appointments.startAt, getBusinessDayRange(input.from).startAt) : undefined,
      input.to ? lt(appointments.startAt, getBusinessDayRange(input.to).endAt) : undefined,
      input.status ? eq(appointments.status, input.status) : undefined,
      input.future ? gt(appointments.startAt, new Date()) : undefined,
      search ? or(sql`${appointmentContact.name} ilike ${search}`, sql`${appointmentContact.phone} ilike ${search}`,
        digits.length >= 3 ? sql`regexp_replace(coalesce(${appointmentContact.phone}, ''), '[^0-9]', '', 'g') like ${`%${digits}%`}` : undefined,
        sql`${appointments.bookingRef} ilike ${search}`) : undefined,
    )).orderBy(input.future || input.from ? asc(appointments.startAt) : desc(appointments.startAt)).limit(input.from && input.to ? 1200 : 100);
}

type AppointmentPatch = { name: string; phone: string; email: string; notes: string; date?: string; time?: string };
export async function editAdminBooking(id: string, actor: string, patch: AppointmentPatch | { status: "cancelled" | "completed" | "no_show" } | { paid: boolean }) {
  await db.transaction(async (tx) => {
    await lockSchedule(tx);
    const [row] = await tx.select().from(appointments).where(eq(appointments.id, id)).limit(1);
    if (!row) throw new BookingError("Cita no encontrada.", 404);
    const now = new Date();
    if ("status" in patch) {
      if (row.status === patch.status) return;
      const tooEarly = patch.status === "no_show" ? row.endAt > now : patch.status === "completed" && row.startAt > now;
      if (row.status !== "booked" || tooEarly) throw new BookingError("Ese cambio de estado no está disponible.");
      await tx.update(appointments).set({ status: patch.status, updatedAt: now,
        ...(patch.status === "cancelled" ? { cancelledAt: now, cancelledBy: actor, cancellationReason: "Cancelada por administración" } : {}),
        ...(patch.status === "no_show" ? { noShowRegisteredAt: now, noShowRegisteredBy: actor } : {}),
      }).where(eq(appointments.id, id));
      await tx.insert(appointmentStatusHistory).values({ appointmentId: id, changedBy: actor, previousStatus: row.status, newStatus: patch.status });
      return;
    }
    if ("paid" in patch) {
      if (row.paymentMethod !== "cash" || row.status === "cancelled" || row.status === "no_show" || !["unpaid", "paid"].includes(row.paymentStatus)) {
        throw new BookingError("El registro de cobro no se puede cambiar para esta cita.");
      }
      await tx.update(appointments).set({ paymentStatus: patch.paid ? "paid" : "unpaid", updatedAt: now }).where(eq(appointments.id, id));
      return;
    }

    let timing = {};
    if (patch.date && patch.time && (getBusinessDate(row.startAt) !== patch.date || getTimeStringInZone(row.startAt) !== patch.time)) {
      if (row.status !== "booked") throw new BookingError("Solo puedes reprogramar citas confirmadas.");
      const { days } = await getSchedule(patch.date, patch.date, tx, now, id);
      const slot = days[0].slots.find(({ time }) => time === patch.time);
      if (!slot || slot.status !== "available") throw new BookingError(slotTaken);
      timing = { startAt: dateAtTime(patch.date, slot.time), endAt: dateAtTime(patch.date, slot.endTime) };
    }
    await tx.update(appointments).set({ ...timing, contactName: patch.name, contactPhone: patch.phone,
      contactEmail: patch.email || null, internalNotes: patch.notes || null, updatedAt: now,
    }).where(eq(appointments.id, id));
  });
}

export async function assertNoActiveAppointments(tx: Transaction, from: Date, to: Date) {
  const [appointment] = await tx.select({ id: appointments.id }).from(appointments)
    .where(and(lt(appointments.startAt, to), gt(appointments.endAt, from), inArray(appointments.status, occupying))).limit(1);
  if (appointment) {
    throw new BookingError("Hay una cita en ese horario. Reprográmala o cancélala antes de bloquearlo.");
  }
}

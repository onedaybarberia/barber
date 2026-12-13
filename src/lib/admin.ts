import { and, asc, desc, eq, gte, ilike, lt, or } from "drizzle-orm";
import { db } from "@/db";
import {
  appointments,
  blockedTimes,
  services,
  users,
} from "@/db/schema";
import {
  getBusinessDayRange,
  getBusinessToday,
  getTimeStringInZone,
  zonedTimeToUtc,
} from "@/lib/time";

const businessDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Mexico_City",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export type AdminAppointmentStatus =
  | "booked"
  | "completed"
  | "cancelled"
  | "no_show";

export interface AdminAppointmentListItem {
  id: string;
  bookingRef: string;
  date: string;
  startTime: string;
  endTime: string;
  timeLabel: string;
  status: AdminAppointmentStatus;
  clientName: string;
  clientPhone: string | null;
  clientEmail: string;
  serviceName: string;
  internalNotes: string | null;
  cancellationReason: string | null;
  createdAt: string;
}

export interface AdminBlockListItem {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  timeLabel: string;
  source: "manual" | "walk_in";
  reason: string | null;
  notes: string | null;
  createdAt: string;
}

export interface DashboardStatsData {
  date: string;
  totalAppointments: number;
  bookedCount: number;
  completedCount: number;
  cancelledCount: number;
  noShowCount: number;
  blockedCount: number;
  upcomingAppointments: AdminAppointmentListItem[];
}

export interface DayAgendaData {
  date: string;
  appointments: AdminAppointmentListItem[];
  blocks: AdminBlockListItem[];
  items: Array<
    | ({ kind: "appointment" } & AdminAppointmentListItem)
    | ({ kind: "block" } & AdminBlockListItem)
  >;
}

export interface ClientListItem {
  id: string;
  name: string;
  phone: string | null;
  email: string;
  totalAppointments: number;
  lastAppointmentAt: string | null;
  lastStatus: AdminAppointmentStatus | null;
}

function formatTimeRange(startTime: string, endTime: string) {
  return `${startTime} - ${endTime}`;
}

function toBusinessDate(value: Date | string) {
  return businessDateFormatter.format(new Date(value));
}

function toAppointmentListItem(row: {
  id: string;
  bookingRef: string;
  startAt: Date;
  endAt: Date;
  status: AdminAppointmentStatus;
  cancellationReason: string | null;
  internalNotes: string | null;
  createdAt: Date;
  clientName: string;
  clientPhone: string | null;
  clientEmail: string;
  serviceName: string;
}): AdminAppointmentListItem {
  const startTime = getTimeStringInZone(row.startAt);
  const endTime = getTimeStringInZone(row.endAt);

  return {
    id: row.id,
    bookingRef: row.bookingRef,
    date: toBusinessDate(row.startAt),
    startTime,
    endTime,
    timeLabel: formatTimeRange(startTime, endTime),
    status: row.status,
    clientName: row.clientName,
    clientPhone: row.clientPhone,
    clientEmail: row.clientEmail,
    serviceName: row.serviceName,
    internalNotes: row.internalNotes,
    cancellationReason: row.cancellationReason,
    createdAt: row.createdAt.toISOString(),
  };
}

function toBlockListItem(row: {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  source: "manual" | "walk_in";
  reason: string | null;
  notes: string | null;
  createdAt: Date;
}): AdminBlockListItem {
  return {
    id: row.id,
    date: row.date,
    startTime: row.startTime,
    endTime: row.endTime,
    timeLabel: formatTimeRange(row.startTime, row.endTime),
    source: row.source,
    reason: row.reason,
    notes: row.notes,
    createdAt: row.createdAt.toISOString(),
  };
}

async function queryAppointmentsForDay(date: string) {
  const range = getBusinessDayRange(date);

  const rows = await db
    .select({
      id: appointments.id,
      bookingRef: appointments.bookingRef,
      startAt: appointments.startAt,
      endAt: appointments.endAt,
      status: appointments.status,
      cancellationReason: appointments.cancellationReason,
      internalNotes: appointments.internalNotes,
      createdAt: appointments.createdAt,
      clientName: users.fullName,
      clientPhone: users.phone,
      clientEmail: users.email,
      serviceName: services.name,
    })
    .from(appointments)
    .innerJoin(users, eq(appointments.clientId, users.id))
    .innerJoin(services, eq(appointments.serviceId, services.id))
    .where(
      and(
        gte(appointments.startAt, range.startAt),
        lt(appointments.startAt, range.endAt)
      )
    )
    .orderBy(asc(appointments.startAt), asc(users.fullName));

  return rows.map((row) =>
    toAppointmentListItem({
      ...row,
      status: row.status as AdminAppointmentStatus,
    })
  );
}

async function queryBlocksForDay(date: string) {
  const rows = await db
    .select({
      id: blockedTimes.id,
      date: blockedTimes.date,
      startTime: blockedTimes.startTime,
      endTime: blockedTimes.endTime,
      source: blockedTimes.source,
      reason: blockedTimes.reason,
      notes: blockedTimes.notes,
      createdAt: blockedTimes.createdAt,
    })
    .from(blockedTimes)
    .where(eq(blockedTimes.date, date))
    .orderBy(asc(blockedTimes.startTime));

  return rows.map((row) =>
    toBlockListItem({
      ...row,
      source: row.source as "manual" | "walk_in",
    })
  );
}

export async function getDashboardStatsForDay(
  date = getBusinessToday()
): Promise<DashboardStatsData> {
  const [appointmentsForDay, blocksForDay] = await Promise.all([
    queryAppointmentsForDay(date),
    queryBlocksForDay(date),
  ]);

  const now = new Date();
  const upcomingAppointments = appointmentsForDay
    .filter(
      (appointment) =>
        appointment.status === "booked" &&
        zonedTimeToUtc(appointment.date, appointment.startTime).getTime() >=
          now.getTime()
    )
    .slice(0, 6);

  return {
    date,
    totalAppointments: appointmentsForDay.length,
    bookedCount: appointmentsForDay.filter((item) => item.status === "booked")
      .length,
    completedCount: appointmentsForDay.filter(
      (item) => item.status === "completed"
    ).length,
    cancelledCount: appointmentsForDay.filter(
      (item) => item.status === "cancelled"
    ).length,
    noShowCount: appointmentsForDay.filter((item) => item.status === "no_show")
      .length,
    blockedCount: blocksForDay.length,
    upcomingAppointments,
  };
}

export async function getAppointmentsForAdmin(filters: {
  date?: string;
  status?: "all" | AdminAppointmentStatus;
}) {
  const date = filters.date ?? getBusinessToday();
  const range = getBusinessDayRange(date);
  const conditions = [
    gte(appointments.startAt, range.startAt),
    lt(appointments.startAt, range.endAt),
  ];

  if (filters.status && filters.status !== "all") {
    conditions.push(eq(appointments.status, filters.status));
  }

  const rows = await db
    .select({
      id: appointments.id,
      bookingRef: appointments.bookingRef,
      startAt: appointments.startAt,
      endAt: appointments.endAt,
      status: appointments.status,
      cancellationReason: appointments.cancellationReason,
      internalNotes: appointments.internalNotes,
      createdAt: appointments.createdAt,
      clientName: users.fullName,
      clientPhone: users.phone,
      clientEmail: users.email,
      serviceName: services.name,
    })
    .from(appointments)
    .innerJoin(users, eq(appointments.clientId, users.id))
    .innerJoin(services, eq(appointments.serviceId, services.id))
    .where(and(...conditions))
    .orderBy(asc(appointments.startAt), asc(users.fullName));

  return rows.map((row) =>
    toAppointmentListItem({
      ...row,
      status: row.status as AdminAppointmentStatus,
    })
  );
}

export async function getDayAgendaForAdmin(
  date = getBusinessToday()
): Promise<DayAgendaData> {
  const [appointmentsForDay, blocksForDay] = await Promise.all([
    queryAppointmentsForDay(date),
    queryBlocksForDay(date),
  ]);

  const items = [
    ...appointmentsForDay.map((appointment) => ({
      kind: "appointment" as const,
      ...appointment,
    })),
    ...blocksForDay.map((block) => ({
      kind: "block" as const,
      ...block,
    })),
  ].sort((left, right) => left.startTime.localeCompare(right.startTime));

  return {
    date,
    appointments: appointmentsForDay,
    blocks: blocksForDay,
    items,
  };
}

export async function getClientsForAdmin(filters: { query?: string }) {
  const query = filters.query?.trim();

  const rows = await db
    .select({
      userId: users.id,
      fullName: users.fullName,
      phone: users.phone,
      email: users.email,
      appointmentId: appointments.id,
      appointmentStatus: appointments.status,
      startAt: appointments.startAt,
    })
    .from(users)
    .leftJoin(appointments, eq(appointments.clientId, users.id))
    .where(
      and(
        eq(users.role, "client"),
        query
          ? or(
              ilike(users.fullName, `%${query}%`),
              ilike(users.phone, `%${query}%`),
              ilike(users.email, `%${query}%`)
            )
          : undefined
      )
    )
    .orderBy(asc(users.fullName), desc(appointments.startAt));

  const clients = new Map<string, ClientListItem>();

  for (const row of rows) {
    const existing = clients.get(row.userId);

    if (!existing) {
      clients.set(row.userId, {
        id: row.userId,
        name: row.fullName,
        phone: row.phone,
        email: row.email,
        totalAppointments: row.appointmentId ? 1 : 0,
        lastAppointmentAt: row.startAt ? row.startAt.toISOString() : null,
        lastStatus: row.appointmentStatus as AdminAppointmentStatus | null,
      });
      continue;
    }

    if (!row.appointmentId) {
      continue;
    }

    existing.totalAppointments += 1;

    if (
      row.startAt &&
      (!existing.lastAppointmentAt ||
        new Date(row.startAt).getTime() >
          new Date(existing.lastAppointmentAt).getTime())
    ) {
      existing.lastAppointmentAt = row.startAt.toISOString();
      existing.lastStatus = row.appointmentStatus as AdminAppointmentStatus;
    }
  }

  return Array.from(clients.values()).sort((left, right) => {
    if (left.totalAppointments !== right.totalAppointments) {
      return right.totalAppointments - left.totalAppointments;
    }

    if (left.lastAppointmentAt && right.lastAppointmentAt) {
      return (
        new Date(right.lastAppointmentAt).getTime() -
        new Date(left.lastAppointmentAt).getTime()
      );
    }

    return left.name.localeCompare(right.name, "es-MX");
  });
}

export async function getAppointmentStatusById(appointmentId: string) {
  const [appointment] = await db
    .select({
      id: appointments.id,
      status: appointments.status,
      cancellationReason: appointments.cancellationReason,
      startAt: appointments.startAt,
      endAt: appointments.endAt,
    })
    .from(appointments)
    .where(eq(appointments.id, appointmentId))
    .limit(1);

  return appointment ?? null;
}

export async function getBlockById(blockId: string) {
  const [block] = await db
    .select({
      id: blockedTimes.id,
      barberId: blockedTimes.barberId,
      date: blockedTimes.date,
    })
    .from(blockedTimes)
    .where(eq(blockedTimes.id, blockId))
    .limit(1);

  return block ?? null;
}

import { and, asc, desc, eq, ilike, or } from "drizzle-orm";
import { db } from "@/db";
import { penalties, services, users, appointments } from "@/db/schema";
import { PENALTY_FEE_MXN } from "@/constants/business";

export const AUTO_LOCK_REASON =
  "Bloqueo automatico por penalizaciones pendientes.";

type DbExecutor = {
  select: typeof db.select;
  insert: typeof db.insert;
  update: typeof db.update;
};

export type PenaltyReason = "no_show" | "late_cancellation";
export type PenaltyStatus = "pending" | "paid" | "waived";

export interface PenaltyMutationResult {
  penaltyId: string;
  created: boolean;
}

export interface AdminPenaltyListItem {
  id: string;
  userId: string;
  appointmentId: string;
  userName: string;
  userPhone: string | null;
  bookingRef: string;
  appointmentDate: string;
  appointmentTime: string;
  serviceName: string;
  reason: PenaltyReason;
  status: PenaltyStatus;
  amount: number;
  currency: string;
  createdAt: string;
}

const businessDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Mexico_City",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const timeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "America/Mexico_City",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

function getExecutor(executor?: DbExecutor) {
  return executor ?? db;
}

export async function countPendingPenalties(params: {
  userId: string;
  executor?: DbExecutor;
}) {
  const runner = getExecutor(params.executor);

  const rows = await runner
    .select({ id: penalties.id })
    .from(penalties)
    .where(and(eq(penalties.userId, params.userId), eq(penalties.status, "pending")));

  return rows.length;
}

export async function getPenaltyById(penaltyId: string) {
  const [penalty] = await db
    .select({
      id: penalties.id,
      userId: penalties.userId,
      appointmentId: penalties.appointmentId,
      reason: penalties.reason,
      status: penalties.status,
      waivedReason: penalties.waivedReason,
    })
    .from(penalties)
    .where(eq(penalties.id, penaltyId))
    .limit(1);

  return penalty ?? null;
}

export async function syncUserLockState(params: {
  userId: string;
  executor?: DbExecutor;
}) {
  const runner = getExecutor(params.executor);
  const pendingPenaltyCount = await countPendingPenalties({
    userId: params.userId,
    executor: runner,
  });

  const [user] = await runner
    .select({
      id: users.id,
      status: users.status,
      isLocked: users.isLocked,
      lockReason: users.lockReason,
      lockedAt: users.lockedAt,
    })
    .from(users)
    .where(eq(users.id, params.userId))
    .limit(1);

  if (!user) {
    return null;
  }

  const now = new Date();

  if (pendingPenaltyCount > 0) {
    const nextReason =
      user.lockReason &&
      user.lockReason !== AUTO_LOCK_REASON &&
      (user.isLocked || user.status === "locked")
        ? user.lockReason
        : AUTO_LOCK_REASON;

    await runner
      .update(users)
      .set({
        isLocked: true,
        status: "locked",
        lockReason: nextReason,
        lockedAt: user.lockedAt ?? now,
        updatedAt: now,
      })
      .where(eq(users.id, user.id));

    return {
      ...user,
      isLocked: true,
      status: "locked" as const,
      lockReason: nextReason,
      pendingPenaltyCount,
    };
  }

  if (user.lockReason === AUTO_LOCK_REASON) {
    await runner
      .update(users)
      .set({
        isLocked: false,
        status: "active",
        lockReason: null,
        lockedAt: null,
        updatedAt: now,
      })
      .where(eq(users.id, user.id));

    return {
      ...user,
      isLocked: false,
      status: "active" as const,
      lockReason: null,
      pendingPenaltyCount: 0,
    };
  }

  return {
    ...user,
    pendingPenaltyCount,
  };
}

export async function createPenalty(params: {
  userId: string;
  appointmentId: string;
  reason: PenaltyReason;
  notes?: string;
  amount?: number;
  executor?: DbExecutor;
}) {
  const runner = getExecutor(params.executor);

  const [existing] = await runner
    .select({ id: penalties.id })
    .from(penalties)
    .where(
      and(
        eq(penalties.appointmentId, params.appointmentId),
        eq(penalties.reason, params.reason)
      )
    )
    .limit(1);

  if (existing) {
    return {
      penaltyId: existing.id,
      created: false,
    } satisfies PenaltyMutationResult;
  }

  const [created] = await runner
    .insert(penalties)
    .values({
      userId: params.userId,
      appointmentId: params.appointmentId,
      reason: params.reason,
      amount: String(params.amount ?? PENALTY_FEE_MXN),
      currency: "MXN",
      status: "pending",
      notes: params.notes ?? null,
    })
    .returning({ id: penalties.id });

  await syncUserLockState({
    userId: params.userId,
    executor: runner,
  });

  return {
    penaltyId: created.id,
    created: true,
  } satisfies PenaltyMutationResult;
}

export async function waivePenaltyRecord(params: {
  penaltyId: string;
  waivedBy: string;
  reason: string;
}) {
  const now = new Date();

  const result = await db.transaction(async (tx) => {
    const [penalty] = await tx
      .select({
        id: penalties.id,
        userId: penalties.userId,
        status: penalties.status,
      })
      .from(penalties)
      .where(eq(penalties.id, params.penaltyId))
      .limit(1);

    if (!penalty) {
      throw new Error("La penalizacion ya no existe.");
    }

    if (penalty.status !== "pending") {
      throw new Error("Solo puedes retirar penalizaciones pendientes.");
    }

    await tx
      .update(penalties)
      .set({
        status: "waived",
        waivedBy: params.waivedBy,
        waivedReason: params.reason,
        updatedAt: now,
      })
      .where(eq(penalties.id, penalty.id));

    await syncUserLockState({
      userId: penalty.userId,
      executor: tx,
    });

    return penalty;
  });

  return result;
}

export async function getPenaltiesForAdmin(filters: {
  status?: "all" | PenaltyStatus;
  query?: string;
}) {
  const query = filters.query?.trim();
  const conditions = [];

  if (filters.status && filters.status !== "all") {
    conditions.push(eq(penalties.status, filters.status));
  }

  if (query) {
    conditions.push(
      or(
        ilike(users.fullName, `%${query}%`),
        ilike(users.phone, `%${query}%`),
        ilike(appointments.bookingRef, `%${query}%`)
      )
    );
  }

  const rows = await db
    .select({
      id: penalties.id,
      userId: penalties.userId,
      appointmentId: penalties.appointmentId,
      reason: penalties.reason,
      status: penalties.status,
      amount: penalties.amount,
      currency: penalties.currency,
      createdAt: penalties.createdAt,
      userName: users.fullName,
      userPhone: users.phone,
      bookingRef: appointments.bookingRef,
      startAt: appointments.startAt,
      serviceName: services.name,
    })
    .from(penalties)
    .innerJoin(users, eq(penalties.userId, users.id))
    .innerJoin(appointments, eq(penalties.appointmentId, appointments.id))
    .innerJoin(services, eq(appointments.serviceId, services.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(penalties.createdAt), asc(users.fullName));

  return rows.map<AdminPenaltyListItem>((row) => ({
    id: row.id,
    userId: row.userId,
    appointmentId: row.appointmentId,
    userName: row.userName,
    userPhone: row.userPhone,
    bookingRef: row.bookingRef,
    appointmentDate: businessDateFormatter.format(new Date(row.startAt)),
    appointmentTime: timeFormatter.format(new Date(row.startAt)),
    serviceName: row.serviceName,
    reason: row.reason as PenaltyReason,
    status: row.status as PenaltyStatus,
    amount: Number(row.amount),
    currency: row.currency,
    createdAt: row.createdAt.toISOString(),
  }));
}

import { and, asc, desc, eq, ilike, or } from "drizzle-orm";
import { db } from "@/db";
import { penalties, users } from "@/db/schema";
import { countPendingPenalties, AUTO_LOCK_REASON } from "@/lib/penalties";

type DbExecutor = {
  select: typeof db.select;
};

export interface BookingEligibilityResult {
  allowed: boolean;
  userId: string | null;
  isLocked: boolean;
  pendingPenaltyCount: number;
  reasonCode: "none" | "locked" | "pending_penalties";
  message: string | null;
}

export interface AdminUserListItem {
  id: string;
  name: string;
  phone: string | null;
  email: string;
  status: "active" | "locked" | "suspended";
  isLocked: boolean;
  lockReason: string | null;
  totalPenalties: number;
  pendingPenalties: number;
  lastPenaltyAt: string | null;
}

function getExecutor(executor?: DbExecutor) {
  return executor ?? db;
}

export async function findClientByPhone(
  phone: string,
  executor?: DbExecutor
) {
  const sanitizedPhone = phone.replace(/\D/g, "");

  if (!sanitizedPhone) {
    return null;
  }

  const runner = getExecutor(executor);
  const [user] = await runner
    .select({
      id: users.id,
      fullName: users.fullName,
      phone: users.phone,
      email: users.email,
      status: users.status,
      isLocked: users.isLocked,
      lockReason: users.lockReason,
    })
    .from(users)
    .where(and(eq(users.phone, sanitizedPhone), eq(users.role, "client")))
    .limit(1);

  return user ?? null;
}

async function findClientById(userId: string, executor?: DbExecutor) {
  const runner = getExecutor(executor);
  const [user] = await runner
    .select({
      id: users.id,
      fullName: users.fullName,
      phone: users.phone,
      email: users.email,
      status: users.status,
      isLocked: users.isLocked,
      lockReason: users.lockReason,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  return user ?? null;
}

function buildBlockedMessage(params: {
  isLocked: boolean;
  lockReason: string | null;
  pendingPenaltyCount: number;
}) {
  if (params.isLocked) {
    if (
      params.lockReason &&
      params.lockReason !== AUTO_LOCK_REASON
    ) {
      return `Tu cuenta no puede reservar por el momento. ${params.lockReason}`;
    }

    return params.pendingPenaltyCount > 0
      ? "Tu cuenta no puede reservar por el momento porque mantiene una penalizacion pendiente."
      : "Tu cuenta no puede reservar por el momento. Si necesitas ayuda, escribenos y lo revisamos contigo.";
  }

  if (params.pendingPenaltyCount > 0) {
    return "Antes de tomar una nueva cita necesitamos resolver tu penalizacion pendiente con el equipo de la barberia.";
  }

  return null;
}

export async function evaluateBookingEligibility(params: {
  userId?: string | null;
  phone?: string | null;
  executor?: DbExecutor;
}) {
  const runner = getExecutor(params.executor);
  const user = params.userId
    ? await findClientById(params.userId, runner)
    : params.phone
      ? await findClientByPhone(params.phone, runner)
      : null;

  if (!user) {
    return {
      allowed: true,
      userId: null,
      isLocked: false,
      pendingPenaltyCount: 0,
      reasonCode: "none",
      message: null,
    } satisfies BookingEligibilityResult;
  }

  const pendingPenaltyCount = await countPendingPenalties({
    userId: user.id,
    executor: runner as never,
  });

  const isLocked = Boolean(user.isLocked || user.status === "locked");
  const message = buildBlockedMessage({
    isLocked,
    lockReason: user.lockReason,
    pendingPenaltyCount,
  });

  if (isLocked) {
    return {
      allowed: false,
      userId: user.id,
      isLocked: true,
      pendingPenaltyCount,
      reasonCode: "locked",
      message,
    } satisfies BookingEligibilityResult;
  }

  if (pendingPenaltyCount > 0) {
    return {
      allowed: false,
      userId: user.id,
      isLocked: false,
      pendingPenaltyCount,
      reasonCode: "pending_penalties",
      message,
    } satisfies BookingEligibilityResult;
  }

  return {
    allowed: true,
    userId: user.id,
    isLocked: false,
    pendingPenaltyCount: 0,
    reasonCode: "none",
    message: null,
  } satisfies BookingEligibilityResult;
}

export async function assertBookingEligibility(params: {
  userId?: string | null;
  phone?: string | null;
  executor?: DbExecutor;
}) {
  const result = await evaluateBookingEligibility(params);

  if (!result.allowed) {
    throw new Error(
      result.message ??
        "En este momento no podemos aceptar una nueva reserva para esta cuenta."
    );
  }

  return result;
}

export async function getUsersForAdmin(filters: {
  query?: string;
  status?: "all" | "active" | "locked" | "suspended";
}) {
  const query = filters.query?.trim();
  const conditions = [eq(users.role, "client")];

  if (filters.status && filters.status !== "all") {
    conditions.push(eq(users.status, filters.status));
  }

  if (query) {
    const searchCondition = or(
      ilike(users.fullName, `%${query}%`),
      ilike(users.phone, `%${query}%`),
      ilike(users.email, `%${query}%`)
    );

    if (searchCondition) {
      conditions.push(searchCondition);
    }
  }

  const rows = await db
    .select({
      id: users.id,
      name: users.fullName,
      phone: users.phone,
      email: users.email,
      status: users.status,
      isLocked: users.isLocked,
      lockReason: users.lockReason,
      penaltyId: penalties.id,
      penaltyStatus: penalties.status,
      penaltyCreatedAt: penalties.createdAt,
    })
    .from(users)
    .leftJoin(penalties, eq(penalties.userId, users.id))
    .where(and(...conditions))
    .orderBy(asc(users.fullName), desc(penalties.createdAt));

  const map = new Map<string, AdminUserListItem>();

  for (const row of rows) {
    const existing = map.get(row.id);

    if (!existing) {
      map.set(row.id, {
        id: row.id,
        name: row.name,
        phone: row.phone,
        email: row.email,
        status: row.status,
        isLocked: row.isLocked,
        lockReason: row.lockReason,
        totalPenalties: row.penaltyId ? 1 : 0,
        pendingPenalties: row.penaltyStatus === "pending" ? 1 : 0,
        lastPenaltyAt: row.penaltyCreatedAt
          ? row.penaltyCreatedAt.toISOString()
          : null,
      });
      continue;
    }

    if (!row.penaltyId) {
      continue;
    }

    existing.totalPenalties += 1;

    if (row.penaltyStatus === "pending") {
      existing.pendingPenalties += 1;
    }

    if (
      row.penaltyCreatedAt &&
      (!existing.lastPenaltyAt ||
        row.penaltyCreatedAt.getTime() >
          new Date(existing.lastPenaltyAt).getTime())
    ) {
      existing.lastPenaltyAt = row.penaltyCreatedAt.toISOString();
    }
  }

  return Array.from(map.values()).sort((left, right) => {
    if (left.isLocked !== right.isLocked) {
      return left.isLocked ? -1 : 1;
    }

    if (left.pendingPenalties !== right.pendingPenalties) {
      return right.pendingPenalties - left.pendingPenalties;
    }

    return left.name.localeCompare(right.name, "es-MX");
  });
}

export async function manuallyLockUser(params: {
  userId: string;
  reason: string;
}) {
  const now = new Date();

  const [updated] = await db
    .update(users)
    .set({
      isLocked: true,
      status: "locked",
      lockReason: params.reason,
      lockedAt: now,
      updatedAt: now,
    })
    .where(eq(users.id, params.userId))
    .returning({
      id: users.id,
    });

  return updated ?? null;
}

export async function manuallyUnlockUser(params: { userId: string }) {
  const now = new Date();

  const [updated] = await db
    .update(users)
    .set({
      isLocked: false,
      status: "active",
      lockReason: null,
      lockedAt: null,
      updatedAt: now,
    })
    .where(eq(users.id, params.userId))
    .returning({
      id: users.id,
    });

  return updated ?? null;
}

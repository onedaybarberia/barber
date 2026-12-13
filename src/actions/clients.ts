"use server";

import { revalidateTag } from "next/cache";
import { auth } from "@/lib/auth";
import { db, users } from "@/lib/db";
import { eq } from "drizzle-orm";
import { logAudit } from "@/lib/utils/audit";
import type { ActionResult } from "@/types/api";
import { z } from "zod";

const LockClientSchema = z.object({
  clientId: z.string().uuid(),
  reason:   z.string().min(5, "El motivo es requerido.").max(500),
});

/**
 * Admin: lock a client account. Requires a written reason.
 */
export async function lockClient(
  formData: FormData
): Promise<ActionResult<void>> {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return { success: false, error: "No autorizado." };
  }

  const parsed = LockClientSchema.safeParse({
    clientId: formData.get("clientId"),
    reason:   formData.get("reason"),
  });
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  const { clientId, reason } = parsed.data;

  await db.update(users).set({
    isLocked:   true,
    status:     "locked",
    lockReason: reason,
    lockedAt:   new Date(),
    updatedAt:  new Date(),
  }).where(eq(users.id, clientId));

  await logAudit({
    actorId:    session.user.id,
    action:     "user.manual_lock",
    entityType: "user",
    entityId:   clientId,
    afterState: { status: "locked", reason },
  });

  revalidateTag("clients", "global");
  return { success: true, data: undefined };
}

/**
 * Admin: unlock a client account.
 */
export async function unlockClient(
  clientId: string
): Promise<ActionResult<void>> {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return { success: false, error: "No autorizado." };
  }

  await db.update(users).set({
    isLocked:   false,
    status:     "active",
    lockReason: null,
    lockedAt:   null,
    updatedAt:  new Date(),
  }).where(eq(users.id, clientId));

  await logAudit({
    actorId:    session.user.id,
    action:     "user.unlock",
    entityType: "user",
    entityId:   clientId,
    afterState: { status: "active" },
  });

  revalidateTag("clients", "global");
  return { success: true, data: undefined };
}

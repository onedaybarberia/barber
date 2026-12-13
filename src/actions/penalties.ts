"use server";

import { revalidateTag } from "next/cache";
import { auth } from "@/lib/auth";
import { db, penalties } from "@/lib/db";
import { eq } from "drizzle-orm";
import { logAudit } from "@/lib/utils/audit";
import type { ActionResult } from "@/types/api";
import { z } from "zod";

const WaivePenaltySchema = z.object({
  penaltyId: z.string().uuid(),
  reason:    z.string().min(5, "Por favor describe el motivo.").max(500),
});

/**
 * Admin: waive a penalty. Requires a written reason.
 */
export async function waivePenalty(
  formData: FormData
): Promise<ActionResult<void>> {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return { success: false, error: "No autorizado." };
  }

  const parsed = WaivePenaltySchema.safeParse({
    penaltyId: formData.get("penaltyId"),
    reason:    formData.get("reason"),
  });

  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  const { penaltyId, reason } = parsed.data;

  const [updated] = await db
    .update(penalties)
    .set({
      status:       "waived",
      waivedBy:     session.user.id,
      waivedReason: reason,
      updatedAt:    new Date(),
    })
    .where(eq(penalties.id, penaltyId))
    .returning();

  if (!updated) {
    return { success: false, error: "Penalización no encontrada." };
  }

  await logAudit({
    actorId:     session.user.id,
    action:      "penalty.waive",
    entityType:  "penalty",
    entityId:    penaltyId,
    afterState:  { status: "waived", reason },
  });

  revalidateTag("penalties", "global");
  return { success: true, data: undefined };
}

/**
 * Admin: mark penalty as collected in cash.
 */
export async function markPenaltyCollected(
  penaltyId: string
): Promise<ActionResult<void>> {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return { success: false, error: "No autorizado." };
  }

  const [updated] = await db
    .update(penalties)
    .set({ status: "paid", updatedAt: new Date() })
    .where(eq(penalties.id, penaltyId))
    .returning();

  if (!updated) {
    return { success: false, error: "Penalización no encontrada." };
  }

  await logAudit({
    actorId:    session.user.id,
    action:     "penalty.collect_cash",
    entityType: "penalty",
    entityId:   penaltyId,
    afterState: { status: "paid" },
  });

  revalidateTag("penalties", "global");
  return { success: true, data: undefined };
}

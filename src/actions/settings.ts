"use server";

import { revalidateTag } from "next/cache";
import { auth } from "@/lib/auth";
import { db, businessSettings } from "@/lib/db";
import { logAudit } from "@/lib/utils/audit";
import { UpdateBusinessSettingsSchema } from "@/lib/validations/settings";
import type { ActionResult } from "@/types/api";

/**
 * Admin: update business settings.
 * The singleton row is always upserted (there is exactly one settings row).
 */
export async function updateBusinessSettings(
  formData: FormData
): Promise<ActionResult<void>> {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return { success: false, error: "No autorizado." };
  }

  const raw: Record<string, unknown> = {};
  formData.forEach((value, key) => { raw[key] = value; });

  // Coerce numeric fields
  const numericFields = [
    "cancellationWindowHours", "noShowFeeAmount", "noShowLockThreshold",
    "bookingAdvanceDays", "minAdvanceHours", "slotIntervalMinutes",
  ];
  for (const f of numericFields) {
    if (raw[f] !== undefined) raw[f] = Number(raw[f]);
  }
  raw["noShowFeeEnabled"]    = raw["noShowFeeEnabled"]    === "true";
  raw["lateCancelFeeEnabled"] = raw["lateCancelFeeEnabled"] === "true";

  const parsed = UpdateBusinessSettingsSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  const data = {
    ...parsed.data,
    noShowFeeAmount:    String(parsed.data.noShowFeeAmount),
    updatedAt:          new Date(),
  };

  await db
    .insert(businessSettings)
    .values({ ...data, businessName: data.businessName })
    .onConflictDoUpdate({ target: businessSettings.singleton, set: data });

  await logAudit({
    actorId:    session.user.id,
    action:     "settings.update",
    entityType: "business_settings",
    entityId:   "singleton",
    afterState: parsed.data,
  });

  revalidateTag("business-settings", "global");
  return { success: true, data: undefined };
}

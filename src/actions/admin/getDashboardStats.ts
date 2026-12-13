"use server";

import { getDashboardStatsForDay } from "@/lib/admin";
import { adminDayQuerySchema } from "@/schemas/admin";
import type { ActionResult } from "@/types/api";

export async function getDashboardStats(
  input: unknown
): Promise<ActionResult<Awaited<ReturnType<typeof getDashboardStatsForDay>>>> {
  const parsed = adminDayQuerySchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      error:
        parsed.error.issues[0]?.message ??
        "No pudimos validar el día solicitado.",
    };
  }

  try {
    const stats = await getDashboardStatsForDay(parsed.data.date);
    return { success: true, data: stats };
  } catch {
    return {
      success: false,
      error: "No pudimos cargar las métricas del día.",
    };
  }
}

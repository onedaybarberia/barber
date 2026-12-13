"use server";

import { getDayAgendaForAdmin } from "@/lib/admin";
import { adminDayQuerySchema } from "@/schemas/admin";
import type { ActionResult } from "@/types/api";

export async function getDayAgenda(
  input: unknown
): Promise<ActionResult<Awaited<ReturnType<typeof getDayAgendaForAdmin>>>> {
  const parsed = adminDayQuerySchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      error:
        parsed.error.issues[0]?.message ??
        "No pudimos validar la fecha de la agenda.",
    };
  }

  try {
    const agenda = await getDayAgendaForAdmin(parsed.data.date);
    return { success: true, data: agenda };
  } catch {
    return {
      success: false,
      error: "No pudimos cargar la agenda del día.",
    };
  }
}

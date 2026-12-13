"use server";

import { getAppointmentsForAdmin } from "@/lib/admin";
import { appointmentStatusFilterSchema } from "@/schemas/admin";
import type { ActionResult } from "@/types/api";

export async function getAppointments(
  input: unknown
): Promise<ActionResult<Awaited<ReturnType<typeof getAppointmentsForAdmin>>>> {
  const parsed = appointmentStatusFilterSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      error:
        parsed.error.issues[0]?.message ??
        "No pudimos validar los filtros de citas.",
    };
  }

  try {
    const appointments = await getAppointmentsForAdmin(parsed.data);
    return { success: true, data: appointments };
  } catch {
    return {
      success: false,
      error: "No pudimos cargar las citas filtradas.",
    };
  }
}

"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { markAppointmentNoShow } from "@/lib/noShow";
import { markNoShowSchema } from "@/schemas/cancellation";
import type { ActionResult } from "@/types/api";

export interface MarkNoShowResult {
  appointmentId: string;
  penaltyApplied: boolean;
}

export async function markNoShow(
  input: unknown
): Promise<ActionResult<MarkNoShowResult>> {
  const session = await auth();

  if (!session?.user || session.user.role !== "admin") {
    return { success: false, error: "No autorizado." };
  }

  const parsed = markNoShowSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      error:
        parsed.error.issues[0]?.message ??
        "No pudimos validar el no show.",
    };
  }

  try {
    const result = await markAppointmentNoShow({
      appointmentId: parsed.data.appointmentId,
      actorId: session.user.id,
      notes: parsed.data.notes,
    });

    revalidatePath("/admin");
    revalidatePath("/admin/citas");
    revalidatePath("/admin/agenda");
    revalidatePath("/admin/penalizaciones");
    revalidatePath("/admin/usuarios");

    return {
      success: true,
      data: result,
    };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "No pudimos marcar la cita como no show.",
    };
  }
}

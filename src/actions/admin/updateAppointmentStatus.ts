"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { appointmentStatusHistory, appointments } from "@/lib/db";
import { getAppointmentStatusById } from "@/lib/admin";
import { markAppointmentNoShow } from "@/lib/noShow";
import { updateAppointmentStatusSchema } from "@/schemas/admin";
import type { ActionResult } from "@/types/api";

export interface UpdateAppointmentStatusPayload {
  appointmentId: string;
  newStatus: "completed" | "cancelled" | "no_show";
  cancellationReason?: string;
}

const statusLabel: Record<string, string> = {
  booked: "reservada",
  completed: "completada",
  cancelled: "cancelada",
  no_show: "marcada como no asistida",
};

export async function updateAppointmentStatus(
  input: UpdateAppointmentStatusPayload
): Promise<ActionResult<void>> {
  const session = await auth();

  if (!session?.user || session.user.role !== "admin") {
    return { success: false, error: "No autorizado." };
  }

  const parsed = updateAppointmentStatusSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      error:
        parsed.error.issues[0]?.message ??
        "No pudimos validar la actualización de la cita.",
    };
  }

  const current = await getAppointmentStatusById(parsed.data.appointmentId);

  if (!current) {
    return { success: false, error: "La cita ya no existe." };
  }

  if (current.status === parsed.data.newStatus) {
    return {
      success: false,
      error: `La cita ya está ${statusLabel[current.status]}.`,
    };
  }

  if (current.status !== "booked") {
    return {
      success: false,
      error: `No puedes mover una cita ${statusLabel[current.status]} a otro estado.`,
    };
  }

  if (parsed.data.newStatus === "no_show") {
    try {
      await markAppointmentNoShow({
        appointmentId: parsed.data.appointmentId,
        actorId: session.user.id,
        notes: parsed.data.cancellationReason,
      });

      revalidatePath("/admin");
      revalidatePath("/admin/citas");
      revalidatePath("/admin/agenda");
      revalidatePath("/admin/penalizaciones");
      revalidatePath("/admin/usuarios");

      return { success: true, data: undefined };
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

  try {
    await db.transaction(async (tx) => {
      const now = new Date();

      await tx
        .update(appointments)
        .set({
          status: parsed.data.newStatus,
          cancellationReason:
            parsed.data.newStatus === "cancelled"
              ? parsed.data.cancellationReason ?? null
              : current.cancellationReason,
          cancelledAt: parsed.data.newStatus === "cancelled" ? now : null,
          cancelledBy:
            parsed.data.newStatus === "cancelled" ? session.user.id : null,
          noShowRegisteredAt:
            parsed.data.newStatus === "no_show" ? now : null,
          noShowRegisteredBy:
            parsed.data.newStatus === "no_show" ? session.user.id : null,
          updatedAt: now,
        })
        .where(eq(appointments.id, parsed.data.appointmentId));

      await tx.insert(appointmentStatusHistory).values({
        appointmentId: parsed.data.appointmentId,
        previousStatus: current.status,
        newStatus: parsed.data.newStatus,
        changedBy: session.user.id,
        reason:
          parsed.data.newStatus === "cancelled"
            ? parsed.data.cancellationReason ?? null
            : null,
        metadata: null,
      });
    });

    revalidatePath("/admin");
    revalidatePath("/admin/citas");
    revalidatePath("/admin/agenda");
    revalidatePath("/admin/clientes");
    revalidatePath("/admin/penalizaciones");
    revalidatePath("/admin/usuarios");

    return { success: true, data: undefined };
  } catch {
    return {
      success: false,
      error: "No pudimos actualizar el estado de la cita.",
    };
  }
}

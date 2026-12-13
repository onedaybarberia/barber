import { eq } from "drizzle-orm";
import { db } from "@/db";
import { appointmentStatusHistory, appointments } from "@/db/schema";
import { CANCELLATION_WINDOW_HOURS } from "@/constants/business";
import { createPenalty } from "@/lib/penalties";

export interface CancellationResult {
  appointmentId: string;
  userId: string | null;
  penaltyApplied: boolean;
  lateCancellation: boolean;
}

export function canCancelWithoutPenalty(params: {
  startAt: Date;
  now?: Date;
}) {
  const now = params.now ?? new Date();
  return (
    params.startAt.getTime() - now.getTime() >=
    CANCELLATION_WINDOW_HOURS * 60 * 60 * 1000
  );
}

export async function cancelAppointmentWithPolicy(params: {
  appointmentId: string;
  actorId: string;
  isAdmin?: boolean;
  reason?: string;
  now?: Date;
}) {
  const now = params.now ?? new Date();

  return db.transaction(async (tx) => {
    const [appointment] = await tx
      .select({
        id: appointments.id,
        clientId: appointments.clientId,
        status: appointments.status,
        startAt: appointments.startAt,
        cancellationReason: appointments.cancellationReason,
      })
      .from(appointments)
      .where(eq(appointments.id, params.appointmentId))
      .limit(1);

    if (!appointment) {
      throw new Error("La cita ya no existe.");
    }

    if (!params.isAdmin && appointment.clientId !== params.actorId) {
      throw new Error("No puedes cancelar una cita que no te pertenece.");
    }

    if (appointment.status !== "booked") {
      throw new Error("Solo las citas reservadas pueden cancelarse.");
    }

    if (appointment.startAt.getTime() <= now.getTime()) {
      throw new Error(
        "La cita ya esta en curso o ya paso. Necesita revisarse desde administracion."
      );
    }

    const lateCancellation = !canCancelWithoutPenalty({
      startAt: appointment.startAt,
      now,
    });

    await tx
      .update(appointments)
      .set({
        status: "cancelled",
        cancellationReason:
          params.reason ??
          (lateCancellation
            ? "Cancelacion fuera de la ventana permitida."
            : appointment.cancellationReason),
        cancelledAt: now,
        cancelledBy: params.actorId,
        updatedAt: now,
      })
      .where(eq(appointments.id, appointment.id));

    await tx.insert(appointmentStatusHistory).values({
      appointmentId: appointment.id,
      previousStatus: appointment.status,
      newStatus: "cancelled",
      changedBy: params.actorId,
      reason: params.reason ?? null,
      metadata: {
        lateCancellation,
      },
    });

    let penaltyApplied = false;

    if (lateCancellation && appointment.clientId) {
      const penalty = await createPenalty({
        userId: appointment.clientId,
        appointmentId: appointment.id,
        reason: "late_cancellation",
        notes: params.reason,
        executor: tx,
      });
      penaltyApplied = penalty.created;
    }

    return {
      appointmentId: appointment.id,
      userId: appointment.clientId,
      penaltyApplied,
      lateCancellation,
    } satisfies CancellationResult;
  });
}

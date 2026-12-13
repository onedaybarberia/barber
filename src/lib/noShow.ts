import { and, eq, lt } from "drizzle-orm";
import { db } from "@/db";
import { appointmentStatusHistory, appointments } from "@/db/schema";
import { createPenalty } from "@/lib/penalties";

export interface PastAppointmentCandidate {
  id: string;
  clientId: string | null;
  startAt: Date;
  endAt: Date;
  bookingRef: string;
}

export interface MarkNoShowResult {
  appointmentId: string;
  penaltyApplied: boolean;
}

export async function getPastAppointmentsWithoutStatusUpdate(now = new Date()) {
  const rows = await db
    .select({
      id: appointments.id,
      clientId: appointments.clientId,
      startAt: appointments.startAt,
      endAt: appointments.endAt,
      bookingRef: appointments.bookingRef,
    })
    .from(appointments)
    .where(and(eq(appointments.status, "booked"), lt(appointments.endAt, now)));

  return rows satisfies PastAppointmentCandidate[];
}

export async function markAppointmentNoShow(params: {
  appointmentId: string;
  actorId?: string | null;
  notes?: string;
  now?: Date;
}) {
  const now = params.now ?? new Date();

  return db.transaction(async (tx) => {
    const [appointment] = await tx
      .select({
        id: appointments.id,
        clientId: appointments.clientId,
        status: appointments.status,
        endAt: appointments.endAt,
      })
      .from(appointments)
      .where(eq(appointments.id, params.appointmentId))
      .limit(1);

    if (!appointment) {
      throw new Error("La cita ya no existe.");
    }

    if (appointment.status === "no_show") {
      return {
        appointmentId: appointment.id,
        penaltyApplied: false,
      } satisfies MarkNoShowResult;
    }

    if (appointment.status !== "booked") {
      throw new Error("Solo una cita reservada puede marcarse como no show.");
    }

    if (appointment.endAt.getTime() > now.getTime()) {
      throw new Error(
        "Solo puedes marcar como no show una cita que ya termino."
      );
    }

    await tx
      .update(appointments)
      .set({
        status: "no_show",
        noShowRegisteredAt: now,
        noShowRegisteredBy: params.actorId ?? null,
        updatedAt: now,
      })
      .where(eq(appointments.id, appointment.id));

    if (params.actorId) {
      await tx.insert(appointmentStatusHistory).values({
        appointmentId: appointment.id,
        previousStatus: appointment.status,
        newStatus: "no_show",
        changedBy: params.actorId,
        reason: params.notes ?? null,
        metadata: null,
      });
    }

    const penalty = appointment.clientId ? await createPenalty({
      userId: appointment.clientId,
      appointmentId: appointment.id,
      reason: "no_show",
      notes: params.notes,
      executor: tx,
    }) : null;

    return {
      appointmentId: appointment.id,
      penaltyApplied: penalty?.created ?? false,
    } satisfies MarkNoShowResult;
  });
}

export async function processNoShows(now = new Date()) {
  const candidates = await getPastAppointmentsWithoutStatusUpdate(now);
  let processedCount = 0;
  let penaltyCount = 0;

  for (const appointment of candidates) {
    try {
      const result = await markAppointmentNoShow({
        appointmentId: appointment.id,
        actorId: null,
        notes: "Deteccion automatica de no show.",
        now,
      });
      processedCount += 1;
      if (result.penaltyApplied) {
        penaltyCount += 1;
      }
    } catch {
      continue;
    }
  }

  return {
    processedCount,
    penaltyCount,
  };
}

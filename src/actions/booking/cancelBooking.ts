"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { cancelAppointmentWithPolicy } from "@/lib/cancellation";
import { cancelBookingSchema } from "@/schemas/cancellation";
import type { ActionResult } from "@/types/api";

export interface CancelBookingResult {
  appointmentId: string;
  penaltyApplied: boolean;
  lateCancellation: boolean;
}

export async function cancelBooking(
  input: unknown
): Promise<ActionResult<CancelBookingResult>> {
  const session = await auth();

  if (!session?.user) {
    return { success: false, error: "No autorizado." };
  }

  const parsed = cancelBookingSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      error:
        parsed.error.issues[0]?.message ??
        "No pudimos validar la cancelacion.",
    };
  }

  if (
    parsed.data.userId &&
    session.user.role !== "admin" &&
    parsed.data.userId !== session.user.id
  ) {
    return {
      success: false,
      error: "No puedes cancelar una cita de otro usuario.",
    };
  }

  try {
    const result = await cancelAppointmentWithPolicy({
      appointmentId: parsed.data.appointmentId,
      actorId: session.user.id,
      isAdmin: session.user.role === "admin",
      reason: parsed.data.reason,
    });

    revalidatePath("/reservar");
    revalidatePath("/admin");
    revalidatePath("/admin/citas");
    revalidatePath("/admin/penalizaciones");
    revalidatePath("/admin/usuarios");
    revalidatePath("/cuenta/citas");
    revalidatePath("/cuenta/estado");

    return {
      success: true,
      data: {
        appointmentId: result.appointmentId,
        penaltyApplied: result.penaltyApplied,
        lateCancellation: result.lateCancellation,
      },
    };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "No pudimos cancelar la cita.",
    };
  }
}

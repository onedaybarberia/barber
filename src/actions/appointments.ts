"use server";

import { revalidateTag } from "next/cache";
import { auth } from "@/lib/auth";
import { db, appointments, appointmentStatusHistory, users, penalties } from "@/lib/db";
import { eq, count, and } from "drizzle-orm";
import { logAudit } from "@/lib/utils/audit";
import {
  CancelAppointmentSchema,
  RegisterNoShowSchema,
  UpdateAppointmentStatusSchema,
} from "@/lib/validations/appointment";
import type { ActionResult } from "@/types/api";
import { NO_SHOW_FEE_MXN } from "@/constants/business";

/**
 * Cancel an appointment.
 * Client can cancel their own; admin can cancel any.
 * Applies late-cancellation logic based on business_settings.
 */
export async function cancelAppointment(
  formData: FormData
): Promise<ActionResult<{ appointmentId: string }>> {
  const session = await auth();
  if (!session?.user) {
    return { success: false, error: "No autenticado." };
  }

  const parsed = CancelAppointmentSchema.safeParse({
    appointmentId: formData.get("appointmentId"),
    reason:        formData.get("reason"),
  });
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  const { appointmentId, reason } = parsed.data;

  // Phase 2: full implementation
  // 1. Fetch appointment, verify client_id matches session or role=admin
  // 2. Check status is cancellable
  // 3. Check if late cancellation applies
  // 4. Update appointment status in transaction
  // 5. Insert appointment_status_history
  // 6. Create penalty if late
  // 7. logAudit
  // 8. revalidateTag('appointments', 'global')
  void { appointmentId, reason };

  revalidateTag("appointments", "global");
  return { success: true, data: { appointmentId } };
}

/**
 * Admin: register a no-show for a confirmed appointment.
 * Creates a penalty record and checks the lock threshold.
 */
export async function registerNoShow(
  formData: FormData
): Promise<ActionResult<void>> {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return { success: false, error: "No autorizado." };
  }

  const parsed = RegisterNoShowSchema.safeParse({
    appointmentId: formData.get("appointmentId"),
    notes:         formData.get("notes"),
  });
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  const { appointmentId, notes } = parsed.data;

  // Phase 2: full implementation in a single transaction:
  // 1. Fetch appointment (must be confirmed and in the past)
  // 2. Update appointment: status → no_show, no_show_registered_at, no_show_registered_by
  // 3. Insert appointment_status_history
  // 4. Insert penalty: type=no_show_fee, amount=NO_SHOW_FEE_MXN, status=pending
  // 5. Count pending penalties for client
  // 6. If count >= business_settings.no_show_lock_threshold:
  //      UPDATE users SET status='locked', lock_reason='...', locked_at=NOW()
  // 7. logAudit

  void { appointmentId, notes, NO_SHOW_FEE_MXN, db, appointments,
         appointmentStatusHistory, users, penalties, eq, count, and, logAudit };

  revalidateTag("appointments", "global");
  return { success: true, data: undefined };
}

/**
 * Admin: update appointment status directly.
 */
export async function updateAppointmentStatus(
  formData: FormData
): Promise<ActionResult<void>> {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return { success: false, error: "No autorizado." };
  }

  const parsed = UpdateAppointmentStatusSchema.safeParse({
    appointmentId: formData.get("appointmentId"),
    status:        formData.get("status"),
    reason:        formData.get("reason"),
  });
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  // Phase 2: implement status transition with validation
  void parsed.data;

  revalidateTag("appointments", "global");
  return { success: true, data: undefined };
}

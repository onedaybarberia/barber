import { z } from "zod";
import { PAYMENT_METHOD } from "@/constants/business";

export const CreateAppointmentSchema = z.object({
  serviceId:     z.string().uuid("Servicio inválido."),
  barberId:      z.string().uuid("Barbero inválido."),
  date:          z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida."),
  startTime:     z.string().regex(/^\d{2}:\d{2}$/, "Hora inválida."),
  paymentMethod: z.literal(PAYMENT_METHOD.CASH),
  clientNotes:   z.string().max(500).optional(),
  policyAcknowledged: z.literal(true, "Debes aceptar las políticas."),
});

export const CancelAppointmentSchema = z.object({
  appointmentId: z.string().uuid(),
  reason:        z.string().max(500).optional(),
});

export const RegisterNoShowSchema = z.object({
  appointmentId: z.string().uuid(),
  notes:         z.string().max(500).optional(),
});

export const UpdateAppointmentStatusSchema = z.object({
  appointmentId: z.string().uuid(),
  status:        z.enum(["booked", "completed", "cancelled", "no_show"]),
  reason:        z.string().max(500).optional(),
});

export type CreateAppointmentInput       = z.infer<typeof CreateAppointmentSchema>;
export type CancelAppointmentInput       = z.infer<typeof CancelAppointmentSchema>;
export type RegisterNoShowInput          = z.infer<typeof RegisterNoShowSchema>;
export type UpdateAppointmentStatusInput = z.infer<typeof UpdateAppointmentStatusSchema>;

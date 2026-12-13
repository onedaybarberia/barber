import { z } from "zod";

export const cancelBookingSchema = z.object({
  appointmentId: z.string().uuid("La cita no es valida."),
  userId: z.string().uuid("El usuario no es valido.").optional(),
  reason: z
    .string()
    .trim()
    .max(240, "La razon es demasiado larga.")
    .optional()
    .transform((value) => (value ? value : undefined)),
});

export const markNoShowSchema = z.object({
  appointmentId: z.string().uuid("La cita no es valida."),
  notes: z
    .string()
    .trim()
    .max(240, "La nota es demasiado larga.")
    .optional()
    .transform((value) => (value ? value : undefined)),
});

export type CancelBookingInput = z.infer<typeof cancelBookingSchema>;
export type MarkNoShowInput = z.infer<typeof markNoShowSchema>;

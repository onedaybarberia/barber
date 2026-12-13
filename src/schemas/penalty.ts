import { z } from "zod";

const optionalString = z.preprocess((value) => {
  if (typeof value !== "string") {
    return undefined;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}, z.string().optional());

export const bookingEligibilitySchema = z
  .object({
    userId: z.string().uuid("El usuario no es valido.").optional(),
    phone: optionalString,
  })
  .refine(
    (input) => Boolean(input.userId || input.phone),
    "Necesitamos un usuario o un telefono para validar la reserva."
  );

export const waivePenaltySchema = z.object({
  penaltyId: z.string().uuid("La penalizacion no es valida."),
  reason: optionalString.refine(
    (value) => Boolean(value && value.length >= 3),
    "Escribe una razon para retirar la penalizacion."
  ),
});

export const lockUserSchema = z.object({
  userId: z.string().uuid("El usuario no es valido."),
  reason: z
    .string()
    .trim()
    .min(5, "Escribe una razon clara para bloquear al usuario.")
    .max(240, "La razon es demasiado larga."),
});

export const unlockUserSchema = z.object({
  userId: z.string().uuid("El usuario no es valido."),
});

export const adminPenaltyStatusFilterSchema = z
  .enum(["all", "pending", "paid", "waived"])
  .default("all");

export const adminPenaltiesFilterSchema = z.object({
  status: adminPenaltyStatusFilterSchema.optional().default("all"),
  query: optionalString,
});

export const adminUserStatusFilterSchema = z
  .enum(["all", "active", "locked", "suspended"])
  .default("all");

export const adminUsersFilterSchema = z.object({
  status: adminUserStatusFilterSchema.optional().default("all"),
  query: optionalString,
});

export type BookingEligibilityInput = z.infer<typeof bookingEligibilitySchema>;
export type WaivePenaltyInput = z.infer<typeof waivePenaltySchema>;
export type LockUserInput = z.infer<typeof lockUserSchema>;
export type UnlockUserInput = z.infer<typeof unlockUserSchema>;
export type AdminPenaltiesFilterInput = z.infer<
  typeof adminPenaltiesFilterSchema
>;
export type AdminUsersFilterInput = z.infer<typeof adminUsersFilterSchema>;

import { z } from "zod";
import {
  getBusinessToday,
  isPastBusinessDate,
  isSunday,
  isTimeAligned,
  isTimeRangeWithinBusinessHours,
  isValidDateString,
  isValidTimeString,
  timeToMinutes,
} from "@/lib/time";

const optionalString = z.preprocess((value) => {
  if (typeof value !== "string") {
    return undefined;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}, z.string().optional());

const dayField = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida.")
  .refine(isValidDateString, "Fecha inválida.");

const timeField = z
  .string()
  .trim()
  .regex(/^\d{2}:\d{2}$/, "Hora inválida.")
  .refine(isValidTimeString, "Hora inválida.");

export const adminDayQuerySchema = z.object({
  date: dayField.optional().default(getBusinessToday()),
});

export const appointmentStatusFilterSchema = z.object({
  date: dayField.optional().default(getBusinessToday()),
  status: z
    .enum(["all", "booked", "completed", "cancelled", "no_show"])
    .optional()
    .default("all"),
});

export const updateAppointmentStatusSchema = z
  .object({
    appointmentId: z.string().uuid("La cita no es válida."),
    newStatus: z.enum(["completed", "cancelled", "no_show"]),
    cancellationReason: optionalString,
  })
  .superRefine((input, ctx) => {
    if (
      input.newStatus === "cancelled" &&
      (!input.cancellationReason || input.cancellationReason.length < 3)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Escribe una razón de cancelación.",
        path: ["cancellationReason"],
      });
    }
  });

export const adminBlockTimeSchema = z
  .object({
    barberId: optionalString.refine(
      (value) => !value || z.string().uuid().safeParse(value).success,
      "Barbero inválido."
    ),
    date: dayField,
    startTime: timeField.refine(
      (value) => isTimeAligned(value, 30),
      "La hora de inicio debe avanzar en bloques de 30 minutos."
    ),
    endTime: timeField.refine(
      (value) => isTimeAligned(value, 30),
      "La hora final debe avanzar en bloques de 30 minutos."
    ),
    reason: optionalString,
    source: z.enum(["manual", "walk_in"]).default("manual"),
  })
  .superRefine((input, ctx) => {
    if (isPastBusinessDate(input.date)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "No puedes operar sobre fechas pasadas.",
        path: ["date"],
      });
    }

    if (isSunday(input.date)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Los domingos la barbería permanece cerrada.",
        path: ["date"],
      });
    }

    if (timeToMinutes(input.endTime) <= timeToMinutes(input.startTime)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "La hora final debe ser posterior a la inicial.",
        path: ["endTime"],
      });
    }

    if (
      !isTimeRangeWithinBusinessHours(
        input.date,
        input.startTime,
        input.endTime
      )
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "El bloqueo debe quedar dentro del horario laboral.",
        path: ["startTime"],
      });
    }
  });

export const deleteBlockSchema = z.object({
  blockId: z.string().uuid("El bloqueo no es válido."),
});

export const clientsFilterSchema = z.object({
  query: optionalString,
});

export type AdminDayQueryInput = z.infer<typeof adminDayQuerySchema>;
export type AppointmentStatusFilterInput = z.infer<
  typeof appointmentStatusFilterSchema
>;
export type UpdateAppointmentStatusInput = z.infer<
  typeof updateAppointmentStatusSchema
>;
export type AdminBlockTimeInput = z.infer<typeof adminBlockTimeSchema>;
export type DeleteBlockInput = z.infer<typeof deleteBlockSchema>;
export type ClientsFilterInput = z.infer<typeof clientsFilterSchema>;

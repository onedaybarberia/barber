import { z } from "zod";
import { isValidDateString, isValidTimeString } from "@/lib/time";

export const dateField = z.string().regex(/^20\d{2}-/).refine(isValidDateString, "Elige una fecha válida.");
export const timeField = z.string().refine(isValidTimeString, "Elige una hora válida.");
export const monthField = z.string().regex(/^20\d\d-(0[1-9]|1[0-2])$/);
export const contactInput = z.object({
  name: z.string().trim().min(2, "Escribe tu nombre.").max(180).regex(/^[^\p{C}]+$/u, "Escribe un nombre válido."),
  phone: z.string().trim().regex(/^\+?[0-9 ()-]{10,23}$/, "Escribe un teléfono válido.")
    .transform((value) => {
      const digits = value.replace(/\D/g, "");
      return !value.startsWith("+") && digits.length === 10 ? `+52${digits}` : `+${digits}`;
    }).pipe(z.string().regex(/^\+[1-9]\d{9,14}$/, "Escribe un teléfono válido.")),
  email: z.union([z.literal(""), z.email("Escribe un correo válido.").max(255)]).default("").transform((value) => value.toLowerCase()),
});

export const bookingInput = contactInput.extend({
  serviceId: z.uuid(),
  date: dateField,
  time: timeField,
  key: z.uuidv4(),
  website: z.string().max(0).optional(),
});

export type BookingInput = z.output<typeof bookingInput>;

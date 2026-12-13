import { z } from "zod";
import { BLOCK_TYPE } from "@/constants/business";

export const CreateBlockSchema = z.object({
  barberId:          z.string().uuid("Barbero inválido."),
  date:              z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida."),
  startTime:         z.string().regex(/^\d{2}:\d{2}$/, "Hora de inicio inválida."),
  durationMinutes:   z.number().int().min(15).max(480),
  type:              z.enum([
    BLOCK_TYPE.WALK_IN,
    BLOCK_TYPE.BREAK,
    BLOCK_TYPE.PERSONAL,
    BLOCK_TYPE.ADMIN_BLOCK,
  ]),
  walkInClientName:  z.string().max(255).optional(),
  notes:             z.string().max(500).optional(),
});

export const UpdateBlockSchema = CreateBlockSchema.partial().extend({
  id: z.string().uuid(),
});

export type CreateBlockInput = z.infer<typeof CreateBlockSchema>;
export type UpdateBlockInput = z.infer<typeof UpdateBlockSchema>;

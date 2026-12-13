import { z } from "zod";

export const CreateServiceSchema = z.object({
  categoryId:      z.string().uuid().optional(),
  name:            z.string().min(2).max(255),
  slug:            z.string().min(2).max(255).regex(/^[a-z0-9-]+$/, "Solo letras minúsculas, números y guiones."),
  description:     z.string().max(1000).optional(),
  price:           z.number().nonnegative("El precio no puede ser negativo."),
  durationMinutes: z.number().int().min(15, "Mínimo 15 minutos.").max(480),
  isActive:        z.boolean().default(true),
  sortOrder:       z.number().int().default(0),
  imageUrl:        z.string().url().optional(),
});

export const UpdateServiceSchema = CreateServiceSchema.partial().extend({
  id: z.string().uuid(),
});

export type CreateServiceInput = z.infer<typeof CreateServiceSchema>;
export type UpdateServiceInput = z.infer<typeof UpdateServiceSchema>;

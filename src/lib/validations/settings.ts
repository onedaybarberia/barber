import { z } from "zod";

export const UpdateBusinessSettingsSchema = z.object({
  businessName:            z.string().min(2).max(255),
  tagline:                 z.string().max(255).optional(),
  addressLine1:            z.string().max(255),
  addressCity:             z.string().max(100),
  addressState:            z.string().max(100),
  addressZip:              z.string().max(20).optional(),
  phone:                   z.string().max(20),
  email:                   z.string().email(),
  instagramUrl:            z.string().url().optional().or(z.literal("")),
  facebookUrl:             z.string().url().optional().or(z.literal("")),
  whatsappNumber:          z.string().max(20).optional(),
  cancellationWindowHours: z.number().int().min(0).max(168),
  noShowFeeEnabled:        z.boolean(),
  noShowFeeAmount:         z.number().nonnegative(),
  noShowLockThreshold:     z.number().int().min(1).max(10),
  bookingAdvanceDays:      z.number().int().min(1).max(365),
  minAdvanceHours:         z.number().int().min(0).max(72),
  slotIntervalMinutes:     z.number().int().min(15).max(60),
});

export type UpdateBusinessSettingsInput = z.infer<typeof UpdateBusinessSettingsSchema>;

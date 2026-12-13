import { z } from "zod";

export const LoginSchema = z.object({
  email:    z.string().trim().email("Correo electrónico inválido.").max(255),
  password: z.string().min(8).max(128),
});

export const RegisterSchema = z.object({
  fullName: z
    .string()
    .min(2, "El nombre debe tener al menos 2 caracteres.")
    .max(100),
  email:    z.string().email("Correo electrónico inválido."),
  phone:    z
    .string()
    .regex(/^\d{10}$/, "El teléfono debe tener 10 dígitos.")
    .optional(),
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres.")
    .max(100),
});

export const UpdateProfileSchema = z.object({
  fullName: z.string().min(2).max(100),
  phone:    z.string().regex(/^\d{10}$/).optional(),
});

export const ForgotPasswordSchema = z.object({
  email: z.string().email("Correo electrónico inválido."),
});

export const ResetPasswordSchema = z
  .object({
    token:           z.string().min(1),
    password:        z.string().min(8).max(100),
    confirmPassword: z.string().min(8).max(100),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Las contraseñas no coinciden.",
    path: ["confirmPassword"],
  });

export type LoginInput          = z.infer<typeof LoginSchema>;
export type RegisterInput       = z.infer<typeof RegisterSchema>;
export type UpdateProfileInput  = z.infer<typeof UpdateProfileSchema>;
export type ForgotPasswordInput = z.infer<typeof ForgotPasswordSchema>;
export type ResetPasswordInput  = z.infer<typeof ResetPasswordSchema>;

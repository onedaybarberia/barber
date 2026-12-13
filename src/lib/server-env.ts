import { z } from "zod";

export function databaseUrl() {
  const parsed = z.url({ protocol: /^postgres(?:ql)?$/, hostname: /.+/ }).safeParse(process.env.DATABASE_URL);
  if (!parsed.success || new URL(parsed.data).pathname.length < 2) {
    throw new Error("Configura DATABASE_URL con una conexión PostgreSQL válida y su base de datos.");
  }
  return parsed.data;
}

export function authSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error("Configura AUTH_SECRET con al menos 32 caracteres aleatorios.");
  return secret;
}

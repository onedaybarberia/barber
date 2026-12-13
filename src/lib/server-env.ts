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

export function publicOrigin() {
  const value = process.env.NEXT_PUBLIC_APP_URL;
  if (!value) return null;
  try {
    const url = new URL(value);
    if (!/^https?:$/.test(url.protocol) || url.username || url.password || url.pathname !== "/" || url.search || url.hash) return null;
    if (url.protocol === "http:" && !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) return null;
    return url.origin;
  } catch {
    return null;
  }
}

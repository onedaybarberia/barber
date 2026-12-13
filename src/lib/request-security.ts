import { createHmac } from "node:crypto";
import { lt, sql } from "drizzle-orm";
import { db, rateLimits } from "@/lib/db";
import { authSecret, publicOrigin } from "@/lib/server-env";

export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (request.headers.get("sec-fetch-site") === "cross-site") return false;
  if (!origin) return true;
  const destination = new URL(request.url);
  // Next can reconstruct request.url with a different host than the incoming request.
  const incomingHost = request.headers.get("host");
  const protocol = process.env.VERCEL ? "https:" : destination.protocol;
  if (origin === destination.origin || origin === publicOrigin()) return true;
  return Boolean(incomingHost && origin === `${protocol}//${incomingHost}`);
}

export function requestAddress(headers: Headers) {
  // Vercel sets x-vercel-forwarded-for at the platform boundary.
  const value = process.env.VERCEL ? headers.get("x-vercel-forwarded-for") : headers.get("x-forwarded-for");
  return value?.split(",").at(-1)?.trim().slice(0, 80) || "unknown";
}

export async function takeRateLimit(scope: "booking" | "login", identifier: string, max: number, minutes: number) {
  const digest = createHmac("sha256", authSecret()).update(identifier).digest("hex");
  const key = `${scope}:${digest}`;
  const now = new Date();
  const expiresAt = new Date(+now + minutes * 60_000);
  const [row] = await db.insert(rateLimits).values({ key, count: 1, expiresAt })
    .onConflictDoUpdate({
      target: rateLimits.key,
      set: {
        count: sql`case when ${rateLimits.expiresAt} <= now() then 1 else ${rateLimits.count} + 1 end`,
        expiresAt: sql`case when ${rateLimits.expiresAt} <= now() then excluded.expires_at else ${rateLimits.expiresAt} end`,
      },
      setWhere: sql`${rateLimits.expiresAt} <= now() or ${rateLimits.count} < ${max}`,
    }).returning({ key: rateLimits.key });
  if (Math.random() < 0.01) await db.delete(rateLimits).where(lt(rateLimits.expiresAt, now));
  return Boolean(row);
}

import { createHmac } from "node:crypto";
import { lt, sql } from "drizzle-orm";
import { db, rateLimits } from "@/lib/db";
import { authSecret } from "@/lib/server-env";
import { requestOrigin } from "@/lib/origin";

export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (request.headers.get("sec-fetch-site") === "cross-site") return false;
  if (!origin) return true;
  return origin === requestOrigin(request);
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

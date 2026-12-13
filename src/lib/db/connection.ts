import postgres from "postgres";
import { databaseUrl } from "../server-env";

export function openPostgres({ migration = false } = {}) {
  const url = databaseUrl();
  const neon = new URL(url).hostname.endsWith(".neon.tech");
  return postgres(url, {
    prepare: false,
    max: migration ? 1 : 3,
    idle_timeout: 5,
    connect_timeout: 8,
    query_timeout: migration ? 60 : 12,
    ...(neon ? { ssl: "verify-full" } : {}),
  });
}

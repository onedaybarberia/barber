import type { Config } from "drizzle-kit";
import { loadLocalEnvironment } from "../scripts/load-env";
import { databaseUrl } from "../src/lib/server-env";

loadLocalEnvironment();

export default {
  schema: "./src/lib/db/schema/index.ts",
  out: "./drizzle/migrations",
  dialect: "postgresql",
  ...(process.env.DATABASE_URL ? { dbCredentials: { url: databaseUrl() } } : {}),
  verbose: true,
  strict: true,
} satisfies Config;

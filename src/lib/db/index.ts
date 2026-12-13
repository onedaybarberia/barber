import { drizzle } from "drizzle-orm/postgres-js";
import { openPostgres } from "./connection";
import * as schema from "./schema";

let client: ReturnType<typeof openPostgres> | undefined;
let database: ReturnType<typeof createDb> | undefined;

function createDb() {
  client = openPostgres();
  return drizzle(client, { schema });
}

export function getDb() {
  return database ??= createDb();
}

export async function closeDb() {
  await client?.end({ timeout: 5 });
  client = undefined;
  database = undefined;
}

export type DB = ReturnType<typeof createDb>;
export type Transaction = Parameters<Parameters<DB["transaction"]>[0]>[0];

export const db = new Proxy({} as DB, {
  get(_, property) {
    const instance = getDb();
    const member = Reflect.get(instance, property);
    return typeof member === "function" ? member.bind(instance) : member;
  },
});

// Re-export schema for convenience
export * from "./schema";

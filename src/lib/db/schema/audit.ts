import {
  pgTable, uuid, varchar, text, timestamp, jsonb,
} from "drizzle-orm/pg-core";
import { users } from "./users";

export const auditLogs = pgTable("audit_logs", {
  id:          uuid("id").primaryKey().defaultRandom(),
  actorId:     uuid("actor_id").references(() => users.id),
  action:      varchar("action", { length: 100 }).notNull(),
  entityType:  varchar("entity_type", { length: 50 }).notNull(),
  entityId:    uuid("entity_id").notNull(),
  beforeState: jsonb("before_state"),
  afterState:  jsonb("after_state"),
  ipAddress:   varchar("ip_address", { length: 45 }),
  userAgent:   text("user_agent"),
  createdAt:   timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

import {
  pgTable, uuid, text, timestamp, time, date, integer, boolean, pgEnum,
} from "drizzle-orm/pg-core";
import { barberProfiles } from "./barbers";
import { users } from "./users";

export const scheduleExceptionTypeEnum = pgEnum("schedule_exception_type", [
  "closed",
  "custom_hours",
]);

export const blockTypeEnum = pgEnum("block_type", [
  "walk_in",
  "break",
  "personal",
  "admin_block",
]);

export const blockSourceEnum = pgEnum("block_source", ["manual", "walk_in"]);

export const workingHours = pgTable("working_hours", {
  id:          uuid("id").primaryKey().defaultRandom(),
  barberId:    uuid("barber_id").notNull().references(() => barberProfiles.id),
  dayOfWeek:   integer("day_of_week").notNull(), // 0=Sunday
  startTime:   time("start_time").notNull(),
  endTime:     time("end_time").notNull(),
  isActive:    boolean("is_active").notNull().default(true),
});

export const scheduleExceptions = pgTable("schedule_exceptions", {
  id:        uuid("id").primaryKey().defaultRandom(),
  barberId:  uuid("barber_id").notNull().references(() => barberProfiles.id),
  date:      date("date").notNull(),
  type:      scheduleExceptionTypeEnum("type").notNull(),
  startTime: time("start_time"),
  endTime:   time("end_time"),
  reason:    text("reason"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const scheduleBlocks = pgTable("schedule_blocks", {
  id:                 uuid("id").primaryKey().defaultRandom(),
  barberId:           uuid("barber_id").notNull().references(() => barberProfiles.id),
  date:               date("date").notNull(),
  startTime:          time("start_time").notNull(),
  endTime:            time("end_time").notNull(),
  source:             blockSourceEnum("source").notNull().default("manual"),
  startAt:            timestamp("start_at", { withTimezone: true }).notNull(),
  endAt:              timestamp("end_at", { withTimezone: true }).notNull(),
  type:               blockTypeEnum("type").notNull(),
  reason:             text("reason"),
  walkInClientName:   text("walk_in_client_name"),
  notes:              text("notes"),
  createdBy:          uuid("created_by").notNull().references(() => users.id),
  createdAt:          timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt:          timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/*
 * IMPORTANT: After running migrations, apply this exclusion constraint manually
 * (Drizzle does not yet support EXCLUDE constraints natively):
 *
 * CREATE EXTENSION IF NOT EXISTS btree_gist;
 *
 * ALTER TABLE schedule_blocks
 *   ADD CONSTRAINT no_overlapping_blocks
 *   EXCLUDE USING GIST (
 *     barber_id WITH =,
 *     tstzrange(start_at, end_at) WITH &&
 *   );
 */

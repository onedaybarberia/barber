import {
  pgTable, uuid, varchar, text, timestamp, boolean,
  pgEnum,
} from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role", ["client", "admin", "barber"]);
export const userStatusEnum = pgEnum("user_status", ["active", "locked", "suspended"]);

export const users = pgTable("users", {
  id:               uuid("id").primaryKey().defaultRandom(),
  email:            varchar("email", { length: 255 }).notNull().unique(),
  phone:            varchar("phone", { length: 20 }),
  fullName:         varchar("full_name", { length: 255 }).notNull(),
  passwordHash:     text("password_hash"),
  role:             userRoleEnum("role").notNull().default("client"),
  status:           userStatusEnum("status").notNull().default("active"),
  isLocked:         boolean("is_locked").notNull().default(false),
  lockReason:       text("lock_reason"),
  lockedAt:         timestamp("locked_at", { withTimezone: true }),
  emailVerifiedAt:  timestamp("email_verified_at", { withTimezone: true }),
  phoneVerifiedAt:  timestamp("phone_verified_at", { withTimezone: true }),
  createdAt:        timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt:        timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

import {
  pgTable, uuid, varchar, boolean, numeric, integer, timestamp,
} from "drizzle-orm/pg-core";

export const businessSettings = pgTable("business_settings", {
  id:                       uuid("id").primaryKey().defaultRandom(),
  // Singleton pattern: only one row allowed. Enforced by unique(true) column.
  singleton:                boolean("singleton").notNull().default(true).unique(),
  businessName:             varchar("business_name", { length: 255 }).notNull(),
  tagline:                  varchar("tagline", { length: 255 }),
  addressLine1:             varchar("address_line1", { length: 255 }).notNull().default(""),
  addressCity:              varchar("address_city", { length: 100 }).notNull().default(""),
  addressState:             varchar("address_state", { length: 100 }).notNull().default(""),
  addressZip:               varchar("address_zip", { length: 20 }),
  phone:                    varchar("phone", { length: 20 }).notNull().default(""),
  email:                    varchar("email", { length: 255 }).notNull().default(""),
  instagramUrl:             varchar("instagram_url", { length: 500 }),
  facebookUrl:              varchar("facebook_url", { length: 500 }),
  whatsappNumber:           varchar("whatsapp_number", { length: 20 }),
  timezone:                 varchar("timezone", { length: 50 }).notNull().default("America/Monterrey"),
  cancellationWindowHours:  integer("cancellation_window_hours").notNull().default(24),
  lateCancelFeeEnabled:     boolean("late_cancel_fee_enabled").notNull().default(false),
  lateCancelFeeAmount:      numeric("late_cancel_fee_amount", { precision: 10, scale: 2 }).notNull().default("0"),
  noShowFeeEnabled:         boolean("no_show_fee_enabled").notNull().default(true),
  noShowFeeAmount:          numeric("no_show_fee_amount", { precision: 10, scale: 2 }).notNull().default("100.00"),
  noShowLockThreshold:      integer("no_show_lock_threshold").notNull().default(2),
  bookingAdvanceDays:       integer("booking_advance_days").notNull().default(30),
  minAdvanceHours:          integer("min_advance_hours").notNull().default(2),
  slotIntervalMinutes:      integer("slot_interval_minutes").notNull().default(60),
  maxActiveBookingsByPhone: integer("max_active_bookings_by_phone").notNull().default(2),
  updatedAt:                timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

import {
  pgTable, uuid, varchar, text, timestamp, jsonb, pgEnum, numeric, char, index,
} from "drizzle-orm/pg-core";
import { users } from "./users";
import { barberProfiles } from "./barbers";
import { services } from "./services";

export const appointmentStatusEnum = pgEnum("appointment_status", [
  "booked",
  "completed",
  "cancelled",
  "no_show",
]);

export const paymentMethodEnum = pgEnum("payment_method", [
  "mercadopago",
  "cash",
]);

export const appointmentPaymentStatusEnum = pgEnum(
  "appointment_payment_status",
  ["unpaid", "pending", "paid", "failed", "refunded", "waived"]
);

export const appointments = pgTable("appointments", {
  id:                   uuid("id").primaryKey().defaultRandom(),
  bookingRef:           varchar("booking_ref", { length: 20 }).notNull().unique(),
  clientId:             uuid("client_id").references(() => users.id),
  contactName:          varchar("contact_name", { length: 180 }),
  contactPhone:         varchar("contact_phone", { length: 20 }),
  contactEmail:         varchar("contact_email", { length: 255 }),
  bookingKey:           uuid("booking_key").unique(),
  bookingRequestHash:   char("booking_request_hash", { length: 64 }),
  barberId:             uuid("barber_id").notNull().references(() => barberProfiles.id),
  serviceId:            uuid("service_id").notNull().references(() => services.id),
  startAt:              timestamp("start_at", { withTimezone: true }).notNull(),
  endAt:                timestamp("end_at", { withTimezone: true }).notNull(),
  status:               appointmentStatusEnum("status").notNull().default("booked"),
  paymentMethod:        paymentMethodEnum("payment_method").notNull(),
  paymentStatus:        appointmentPaymentStatusEnum("payment_status").notNull().default("unpaid"),
  totalPrice:           numeric("total_price", { precision: 10, scale: 2 }).notNull(),
  currency:             char("currency", { length: 3 }).notNull().default("MXN"),
  externalReference:    varchar("external_reference", { length: 64 }).notNull().unique(),
  clientNotes:          text("client_notes"),
  internalNotes:        text("internal_notes"),
  cancellationReason:   text("cancellation_reason"),
  cancelledAt:          timestamp("cancelled_at", { withTimezone: true }),
  cancelledBy:          uuid("cancelled_by").references(() => users.id),
  noShowRegisteredAt:   timestamp("no_show_registered_at", { withTimezone: true }),
  noShowRegisteredBy:   uuid("no_show_registered_by").references(() => users.id),
  // Snapshot: preserves service name/price/duration at time of booking
  serviceSnapshot:      jsonb("service_snapshot").notNull().$type<{
    name: string;
    price: number;
    durationMinutes: number;
  }>(),
  createdAt:            timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt:            timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index("appointments_start_at_idx").on(table.startAt),
  index("appointments_contact_phone_status_idx").on(table.contactPhone, table.status),
]);

export const appointmentStatusHistory = pgTable("appointment_status_history", {
  id:             uuid("id").primaryKey().defaultRandom(),
  appointmentId:  uuid("appointment_id").notNull().references(() => appointments.id),
  previousStatus: varchar("previous_status", { length: 20 }),
  newStatus:      varchar("new_status", { length: 20 }).notNull(),
  changedBy:      uuid("changed_by").references(() => users.id),
  reason:         text("reason"),
  metadata:       jsonb("metadata"),
  changedAt:      timestamp("changed_at", { withTimezone: true }).notNull().defaultNow(),
});

/*
 * IMPORTANT: Apply after migration to prevent double-bookings at DB level:
 *
 * CREATE EXTENSION IF NOT EXISTS btree_gist;
 *
 * ALTER TABLE appointments
 *   ADD CONSTRAINT no_overlapping_appointments
 *   EXCLUDE USING GIST (
 *     barber_id WITH =,
 *     tstzrange(start_at, end_at) WITH &&
 *   )
 *   WHERE (status NOT IN ('cancelled', 'no_show'));
 */

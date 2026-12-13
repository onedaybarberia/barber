import {
  pgTable, uuid, numeric, varchar, char, text, timestamp, pgEnum, jsonb,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { appointments } from "./appointments";
import { users } from "./users";

export const paymentStatusEnum = pgEnum("payment_status", [
  "pending",
  "approved",
  "rejected",
  "failed",
  "refunded",
  "cash_pending",
  "cash_paid",
]);

export const paymentProviderEnum = pgEnum("payment_provider", [
  "mercadopago",
  "cash",
]);

export const penaltyReasonEnum = pgEnum("penalty_reason", [
  "no_show",
  "late_cancellation",
]);

export const penaltyStatusEnum = pgEnum("penalty_status", [
  "pending",
  "paid",
  "waived",
]);

export const payments = pgTable("payments", {
  id:                      uuid("id").primaryKey().defaultRandom(),
  appointmentId:           uuid("appointment_id").notNull().references(() => appointments.id),
  provider:                paymentProviderEnum("provider").notNull(),
  status:                  paymentStatusEnum("status").notNull().default("pending"),
  amount:                  numeric("amount", { precision: 10, scale: 2 }).notNull(),
  currency:                char("currency", { length: 3 }).notNull().default("MXN"),
  providerPaymentId:       varchar("provider_payment_id", { length: 255 }),
  providerPreferenceId:    varchar("provider_preference_id", { length: 255 }),
  providerMerchantOrderId: varchar("provider_merchant_order_id", { length: 255 }),
  externalReference:       varchar("external_reference", { length: 64 }).notNull(),
  rawResponse:             jsonb("raw_response").$type<Record<string, unknown> | null>(),
  paidAt:                  timestamp("paid_at", { withTimezone: true }),
  refundedAt:              timestamp("refunded_at", { withTimezone: true }),
  refundAmount:            numeric("refund_amount", { precision: 10, scale: 2 }),
  notes:                   text("notes"),
  createdAt:               timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt:               timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const penalties = pgTable(
  "penalties",
  {
    id:           uuid("id").primaryKey().defaultRandom(),
    userId:       uuid("user_id").notNull().references(() => users.id),
    appointmentId: uuid("appointment_id")
      .notNull()
      .references(() => appointments.id),
    reason:       penaltyReasonEnum("reason").notNull(),
    amount:       numeric("amount", { precision: 10, scale: 2 })
      .notNull()
      .default("100.00"),
    currency:     char("currency", { length: 3 }).notNull().default("MXN"),
    status:       penaltyStatusEnum("status").notNull().default("pending"),
    waivedBy:     uuid("waived_by").references(() => users.id),
    waivedReason: text("waived_reason"),
    notes:        text("notes"),
    createdAt:    timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt:    timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    appointmentReasonUnique: uniqueIndex("penalties_appointment_reason_idx").on(
      table.appointmentId,
      table.reason
    ),
  })
);

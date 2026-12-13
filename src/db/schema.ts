export {
  appointmentPaymentStatusEnum,
  appointmentStatusHistory,
  appointments,
  appointmentStatusEnum,
  barberProfiles,
  blockSourceEnum,
  businessSettings,
  penaltyReasonEnum,
  penaltyStatusEnum,
  paymentMethodEnum,
  paymentProviderEnum,
  paymentStatusEnum,
  payments,
  penalties,
  scheduleBlocks as blockedTimes,
  services,
  users,
} from "@/lib/db";

import {
  appointmentStatusHistory,
  appointments,
  barberProfiles,
  businessSettings,
  payments,
  penalties,
  scheduleBlocks,
  services,
  users,
} from "@/lib/db";

export type UserRow = typeof users.$inferSelect;
export type NewUserRow = typeof users.$inferInsert;

export type ServiceRow = typeof services.$inferSelect;
export type NewServiceRow = typeof services.$inferInsert;

export type AppointmentRow = typeof appointments.$inferSelect;
export type NewAppointmentRow = typeof appointments.$inferInsert;

export type AppointmentStatusHistoryRow =
  typeof appointmentStatusHistory.$inferSelect;

export type PaymentRow = typeof payments.$inferSelect;
export type NewPaymentRow = typeof payments.$inferInsert;

export type PenaltyRow = typeof penalties.$inferSelect;
export type NewPenaltyRow = typeof penalties.$inferInsert;

export type BlockedTimeRow = typeof scheduleBlocks.$inferSelect;
export type NewBlockedTimeRow = typeof scheduleBlocks.$inferInsert;

export type BarberProfileRow = typeof barberProfiles.$inferSelect;
export type BusinessSettingsRow = typeof businessSettings.$inferSelect;

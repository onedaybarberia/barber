/** Business rule constants — override these via business_settings DB table at runtime */

export const CANCELLATION_WINDOW_HOURS = 4;
export const PENALTY_FEE_MXN = 100;
export const NO_SHOW_FEE_MXN = 100;
export const NO_SHOW_LOCK_THRESHOLD = 1;
export const BOOKING_ADVANCE_DAYS = 30;
export const MIN_ADVANCE_HOURS = 2;
export const SLOT_INTERVAL_MINUTES = 30;

export const APPOINTMENT_STATUS = {
  BOOKED: "booked",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
  NO_SHOW: "no_show",
} as const;

export const PAYMENT_METHOD = {
  CASH: "cash",
} as const;

export const PAYMENT_STATUS = {
  UNPAID: "unpaid",
  PENDING: "pending",
  PAID: "paid",
  FAILED: "failed",
  REFUNDED: "refunded",
  WAIVED: "waived",
} as const;

export const PAYMENT_RECORD_STATUS = {
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
  FAILED: "failed",
  REFUNDED: "refunded",
  CASH_PENDING: "cash_pending",
  CASH_PAID: "cash_paid",
} as const;

export const USER_STATUS = {
  ACTIVE: "active",
  LOCKED: "locked",
  SUSPENDED: "suspended",
} as const;

export const USER_ROLE = {
  CLIENT: "client",
  ADMIN: "admin",
  BARBER: "barber",
} as const;

export const PENALTY_TYPE = {
  NO_SHOW_FEE: "no_show",
  LATE_CANCEL_FEE: "late_cancellation",
} as const;

export const PENALTY_STATUS = {
  PENDING: "pending",
  PAID: "paid",
  WAIVED: "waived",
} as const;

export const BLOCK_TYPE = {
  WALK_IN: "walk_in",
  BREAK: "break",
  PERSONAL: "personal",
  ADMIN_BLOCK: "admin_block",
} as const;

export type AppointmentStatus =
  (typeof APPOINTMENT_STATUS)[keyof typeof APPOINTMENT_STATUS];
export type PaymentMethod =
  (typeof PAYMENT_METHOD)[keyof typeof PAYMENT_METHOD];
export type PaymentStatus =
  (typeof PAYMENT_STATUS)[keyof typeof PAYMENT_STATUS];
export type UserStatus = (typeof USER_STATUS)[keyof typeof USER_STATUS];
export type UserRole = (typeof USER_ROLE)[keyof typeof USER_ROLE];
export type PenaltyType = (typeof PENALTY_TYPE)[keyof typeof PENALTY_TYPE];
export type PenaltyStatus =
  (typeof PENALTY_STATUS)[keyof typeof PENALTY_STATUS];
export type BlockType = (typeof BLOCK_TYPE)[keyof typeof BLOCK_TYPE];

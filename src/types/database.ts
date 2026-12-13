/**
 * Database entity types.
 * These are hand-authored until Drizzle schema is set up,
 * at which point they'll be replaced with:
 *   export type User = typeof users.$inferSelect
 */

export interface User {
  id: string;
  email: string;
  phone: string | null;
  fullName: string;
  passwordHash: string | null;
  role: "client" | "admin" | "barber";
  status: "active" | "locked" | "suspended";
  isLocked: boolean;
  lockReason: string | null;
  lockedAt: Date | null;
  emailVerifiedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface BarberProfile {
  id: string;
  userId: string;
  bio: string | null;
  specialty: string | null;
  photoUrl: string | null;
  isAcceptingBookings: boolean;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
}

export interface Service {
  id: string;
  categoryId: string | null;
  name: string;
  slug: string;
  description: string | null;
  price: string; // numeric as string from DB
  durationMinutes: number;
  isActive: boolean;
  sortOrder: number;
  imageUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface WorkingHours {
  id: string;
  barberId: string;
  dayOfWeek: number; // 0 = Sunday
  startTime: string; // HH:MM
  endTime: string;
  isActive: boolean;
}

export interface ScheduleException {
  id: string;
  barberId: string;
  date: string; // YYYY-MM-DD
  type: "closed" | "custom_hours";
  startTime: string | null;
  endTime: string | null;
  reason: string | null;
  createdAt: Date;
}

export interface ScheduleBlock {
  id: string;
  barberId: string;
  date: string;
  startTime: string;
  endTime: string;
  source: "manual" | "walk_in";
  startAt: Date;
  endAt: Date;
  type: "walk_in" | "break" | "personal" | "admin_block";
  reason: string | null;
  walkInClientName: string | null;
  notes: string | null;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ServiceSnapshot {
  name: string;
  price: number;
  durationMinutes: number;
}

export interface Appointment {
  id: string;
  bookingRef: string;
  clientId: string;
  barberId: string;
  serviceId: string;
  startAt: Date;
  endAt: Date;
  status: "booked" | "completed" | "cancelled" | "no_show";
  paymentMethod: "mercadopago" | "cash";
  paymentStatus: "unpaid" | "pending" | "paid" | "failed" | "refunded" | "waived";
  totalPrice: string;
  currency: string;
  externalReference: string;
  clientNotes: string | null;
  internalNotes: string | null;
  cancellationReason: string | null;
  cancelledAt: Date | null;
  cancelledBy: string | null;
  noShowRegisteredAt: Date | null;
  noShowRegisteredBy: string | null;
  serviceSnapshot: ServiceSnapshot;
  createdAt: Date;
  updatedAt: Date;
}

export interface AppointmentStatusHistory {
  id: string;
  appointmentId: string;
  previousStatus: string | null;
  newStatus: string;
  changedBy: string;
  reason: string | null;
  metadata: Record<string, unknown> | null;
  changedAt: Date;
}

export interface Payment {
  id: string;
  appointmentId: string;
  provider: "mercadopago" | "cash";
  amount: string;
  currency: string;
  status:
    | "pending"
    | "approved"
    | "rejected"
    | "failed"
    | "refunded"
    | "cash_pending"
    | "cash_paid";
  providerPaymentId: string | null;
  providerPreferenceId: string | null;
  providerMerchantOrderId: string | null;
  externalReference: string;
  rawResponse: Record<string, unknown> | null;
  paidAt: Date | null;
  refundedAt: Date | null;
  refundAmount: string | null;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Penalty {
  id: string;
  userId: string;
  appointmentId: string;
  reason: "no_show" | "late_cancellation";
  amount: string;
  currency: string;
  status: "pending" | "paid" | "waived";
  waivedBy: string | null;
  waivedReason: string | null;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface BusinessSettings {
  id: string;
  businessName: string;
  tagline: string | null;
  addressLine1: string;
  addressCity: string;
  addressState: string;
  addressZip: string | null;
  phone: string;
  email: string;
  instagramUrl: string | null;
  facebookUrl: string | null;
  whatsappNumber: string | null;
  timezone: string;
  cancellationWindowHours: number;
  lateCancelFeeEnabled: boolean;
  lateCancelFeeAmount: string;
  noShowFeeEnabled: boolean;
  noShowFeeAmount: string;
  noShowLockThreshold: number;
  bookingAdvanceDays: number;
  minAdvanceHours: number;
  slotIntervalMinutes: number;
  updatedAt: Date;
}

export interface GalleryItem {
  id: string;
  imageUrl: string;
  altText: string;
  title: string | null;
  barberId: string | null;
  sortOrder: number;
  isPublished: boolean;
  createdAt: Date;
}

export interface Testimonial {
  id: string;
  clientName: string;
  clientId: string | null;
  content: string;
  rating: number;
  isPublished: boolean;
  sortOrder: number;
  createdAt: Date;
}

export interface AuditLog {
  id: string;
  actorId: string | null;
  action: string;
  entityType: string;
  entityId: string;
  beforeState: Record<string, unknown> | null;
  afterState: Record<string, unknown> | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: Date;
}

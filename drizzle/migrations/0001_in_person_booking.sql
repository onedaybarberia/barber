CREATE TABLE "rate_limits" (
	"key" varchar(100) PRIMARY KEY NOT NULL,
	"count" integer NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "appointment_status_history" ALTER COLUMN "changed_by" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "appointments" ALTER COLUMN "client_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "business_settings" ALTER COLUMN "timezone" SET DEFAULT 'America/Monterrey';--> statement-breakpoint
ALTER TABLE "business_settings" ALTER COLUMN "slot_interval_minutes" SET DEFAULT 60;--> statement-breakpoint
ALTER TABLE "appointments" ADD COLUMN "contact_name" varchar(180);--> statement-breakpoint
ALTER TABLE "appointments" ADD COLUMN "contact_phone" varchar(20);--> statement-breakpoint
ALTER TABLE "appointments" ADD COLUMN "contact_email" varchar(255);--> statement-breakpoint
ALTER TABLE "appointments" ADD COLUMN "booking_key" uuid;--> statement-breakpoint
ALTER TABLE "appointments" ADD COLUMN "booking_request_hash" char(64);--> statement-breakpoint
ALTER TABLE "business_settings" ADD COLUMN "max_active_bookings_by_phone" integer DEFAULT 2 NOT NULL;--> statement-breakpoint
CREATE INDEX "appointments_start_at_idx" ON "appointments" USING btree ("start_at");--> statement-breakpoint
CREATE INDEX "appointments_contact_phone_status_idx" ON "appointments" USING btree ("contact_phone","status");--> statement-breakpoint
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_booking_key_unique" UNIQUE("booking_key");
--> statement-breakpoint
-- Survey legacy appointments first. If active appointments overlap, stop
-- and resolve their status explicitly before applying this migration.
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_no_active_overlap"
  EXCLUDE USING gist (tstzrange("start_at", "end_at", '[)') WITH &&)
  WHERE ("status" = 'booked');
--> statement-breakpoint
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_guest_slot_requirements"
  CHECK ("booking_key" IS NULL OR (
    "start_at" + interval '1 hour' = "end_at" AND "payment_method" = 'cash'
    AND nullif("contact_name", '') IS NOT NULL AND nullif("contact_phone", '') IS NOT NULL
    AND "booking_request_hash" IS NOT NULL
  ));
--> statement-breakpoint
UPDATE "business_settings"
  SET "timezone" = 'America/Monterrey', "slot_interval_minutes" = 60
  WHERE "singleton" = true;

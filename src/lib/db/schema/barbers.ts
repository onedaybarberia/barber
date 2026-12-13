import {
  pgTable, uuid, varchar, text, boolean, integer, timestamp,
} from "drizzle-orm/pg-core";
import { users } from "./users";

export const barberProfiles = pgTable("barber_profiles", {
  id:                  uuid("id").primaryKey().defaultRandom(),
  userId:              uuid("user_id").notNull().unique().references(() => users.id),
  bio:                 text("bio"),
  specialty:           varchar("specialty", { length: 255 }),
  photoUrl:            varchar("photo_url", { length: 500 }),
  isAcceptingBookings: boolean("is_accepting_bookings").notNull().default(true),
  displayOrder:        integer("display_order").notNull().default(0),
  createdAt:           timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt:           timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

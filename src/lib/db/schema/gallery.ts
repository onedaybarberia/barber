import {
  pgTable, uuid, varchar, text, integer, boolean, timestamp, smallint,
} from "drizzle-orm/pg-core";
import { users } from "./users";
import { barberProfiles } from "./barbers";

export const galleryItems = pgTable("gallery_items", {
  id:          uuid("id").primaryKey().defaultRandom(),
  imageUrl:    varchar("image_url", { length: 500 }).notNull(),
  altText:     varchar("alt_text", { length: 255 }).notNull(),
  title:       varchar("title", { length: 255 }),
  barberId:    uuid("barber_id").references(() => barberProfiles.id),
  sortOrder:   integer("sort_order").notNull().default(0),
  isPublished: boolean("is_published").notNull().default(true),
  createdAt:   timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const testimonials = pgTable("testimonials", {
  id:          uuid("id").primaryKey().defaultRandom(),
  clientName:  varchar("client_name", { length: 255 }).notNull(),
  clientId:    uuid("client_id").references(() => users.id),
  content:     text("content").notNull(),
  rating:      smallint("rating").notNull().default(5),
  isPublished: boolean("is_published").notNull().default(false),
  sortOrder:   integer("sort_order").notNull().default(0),
  createdAt:   timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

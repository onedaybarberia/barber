import {
  pgTable, uuid, varchar, text, numeric, integer, boolean, timestamp,
} from "drizzle-orm/pg-core";

export const serviceCategories = pgTable("service_categories", {
  id:        uuid("id").primaryKey().defaultRandom(),
  name:      varchar("name", { length: 100 }).notNull(),
  slug:      varchar("slug", { length: 100 }).notNull().unique(),
  sortOrder: integer("sort_order").notNull().default(0),
  isActive:  boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const services = pgTable("services", {
  id:              uuid("id").primaryKey().defaultRandom(),
  categoryId:      uuid("category_id").references(() => serviceCategories.id),
  name:            varchar("name", { length: 255 }).notNull(),
  slug:            varchar("slug", { length: 255 }).notNull().unique(),
  description:     text("description"),
  price:           numeric("price", { precision: 10, scale: 2 }).notNull(),
  durationMinutes: integer("duration_minutes").notNull(),
  isActive:        boolean("is_active").notNull().default(true),
  sortOrder:       integer("sort_order").notNull().default(0),
  imageUrl:        varchar("image_url", { length: 500 }),
  createdAt:       timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt:       timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

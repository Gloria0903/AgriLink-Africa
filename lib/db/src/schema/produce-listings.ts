import { pgTable, text, serial, timestamp, integer, real, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const produceListingsTable = pgTable("produce_listings", {
  id: serial("id").primaryKey(),
  farmerId: integer("farmer_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  cropName: text("crop_name").notNull(),
  quantity: real("quantity").notNull(),
  unit: text("unit").notNull(),
  pricePerUnit: real("price_per_unit").notNull(),
  location: text("location").notNull(),
  description: text("description"),
  imageUrl: text("image_url"),
  available: boolean("available").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertProduceListingSchema = createInsertSchema(produceListingsTable).omit({ id: true, createdAt: true });
export type InsertProduceListing = z.infer<typeof insertProduceListingSchema>;
export type ProduceListing = typeof produceListingsTable.$inferSelect;

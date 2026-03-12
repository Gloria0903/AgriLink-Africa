import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const farmerProfilesTable = pgTable("farmer_profiles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }).unique(),
  farmName: text("farm_name").notNull(),
  location: text("location").notNull(),
  farmSize: text("farm_size"),
  cropsGrown: text("crops_grown").notNull().default("[]"),
  bio: text("bio"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertFarmerProfileSchema = createInsertSchema(farmerProfilesTable).omit({ id: true, createdAt: true });
export type InsertFarmerProfile = z.infer<typeof insertFarmerProfileSchema>;
export type FarmerProfile = typeof farmerProfilesTable.$inferSelect;

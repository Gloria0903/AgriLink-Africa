import { pgTable, text, serial, timestamp, integer, real, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const recordTypeEnum = pgEnum("record_type", ["expense", "harvest", "note"]);

export const farmRecordsTable = pgTable("farm_records", {
  id: serial("id").primaryKey(),
  farmerId: integer("farmer_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  type: recordTypeEnum("type").notNull(),
  title: text("title").notNull(),
  amount: real("amount"),
  quantity: real("quantity"),
  unit: text("unit"),
  notes: text("notes"),
  date: timestamp("date").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertFarmRecordSchema = createInsertSchema(farmRecordsTable).omit({ id: true, createdAt: true });
export type InsertFarmRecord = z.infer<typeof insertFarmRecordSchema>;
export type FarmRecord = typeof farmRecordsTable.$inferSelect;

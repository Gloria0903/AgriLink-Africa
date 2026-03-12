import { Router } from "express";
import { db, farmRecordsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { requireFarmer, type AuthRequest } from "../middlewares/auth.js";
import { CreateFarmRecordBody, DeleteFarmRecordParams } from "@workspace/api-zod";

const router = Router();

router.get("/", requireFarmer, async (req: AuthRequest, res) => {
  try {
    const records = await db
      .select()
      .from(farmRecordsTable)
      .where(eq(farmRecordsTable.farmerId, req.user!.id))
      .orderBy(sql`${farmRecordsTable.date} DESC`);

    res.json(records);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/", requireFarmer, async (req: AuthRequest, res) => {
  try {
    const body = CreateFarmRecordBody.parse(req.body);

    const [record] = await db
      .insert(farmRecordsTable)
      .values({
        farmerId: req.user!.id,
        type: body.type as "expense" | "harvest" | "note",
        title: body.title,
        amount: body.amount,
        quantity: body.quantity,
        unit: body.unit,
        notes: body.notes,
        date: new Date(body.date),
      })
      .returning();

    res.status(201).json(record);
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
});

router.delete("/:id", requireFarmer, async (req: AuthRequest, res) => {
  try {
    const { id } = DeleteFarmRecordParams.parse({ id: parseInt(req.params.id) });

    const [existing] = await db.select().from(farmRecordsTable).where(eq(farmRecordsTable.id, id)).limit(1);
    if (!existing || existing.farmerId !== req.user!.id) {
      res.status(404).json({ message: "Record not found or unauthorized" });
      return;
    }

    await db.delete(farmRecordsTable).where(eq(farmRecordsTable.id, id));
    res.json({ success: true, message: "Record deleted" });
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
});

export default router;

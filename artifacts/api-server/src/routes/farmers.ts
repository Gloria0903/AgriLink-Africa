import { Router } from "express";
import { db, farmerProfilesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireFarmer, type AuthRequest } from "../middlewares/auth.js";
import { UpsertFarmerProfileBody } from "@workspace/api-zod";

const router = Router();

router.get("/profile", requireFarmer, async (req: AuthRequest, res) => {
  try {
    const [profile] = await db
      .select()
      .from(farmerProfilesTable)
      .where(eq(farmerProfilesTable.userId, req.user!.id))
      .limit(1);

    if (!profile) {
      res.status(404).json({ message: "Profile not found" });
      return;
    }

    res.json({
      ...profile,
      cropsGrown: JSON.parse(profile.cropsGrown || "[]"),
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

router.put("/profile", requireFarmer, async (req: AuthRequest, res) => {
  try {
    const body = UpsertFarmerProfileBody.parse(req.body);
    const cropsGrown = JSON.stringify(body.cropsGrown || []);

    const [existing] = await db
      .select()
      .from(farmerProfilesTable)
      .where(eq(farmerProfilesTable.userId, req.user!.id))
      .limit(1);

    let profile;
    if (existing) {
      [profile] = await db
        .update(farmerProfilesTable)
        .set({
          farmName: body.farmName,
          location: body.location,
          farmSize: body.farmSize,
          cropsGrown,
          bio: body.bio,
        })
        .where(eq(farmerProfilesTable.userId, req.user!.id))
        .returning();
    } else {
      [profile] = await db
        .insert(farmerProfilesTable)
        .values({
          userId: req.user!.id,
          farmName: body.farmName,
          location: body.location,
          farmSize: body.farmSize,
          cropsGrown,
          bio: body.bio,
        })
        .returning();
    }

    res.json({
      ...profile,
      cropsGrown: JSON.parse(profile.cropsGrown || "[]"),
    });
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
});

export default router;

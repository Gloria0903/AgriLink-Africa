import { Router } from "express";
import { db, produceListingsTable, usersTable } from "@workspace/db";
import { eq, and, gte, lte, ilike, sql } from "drizzle-orm";
import { requireAuth, requireFarmer, type AuthRequest } from "../middlewares/auth.js";
import {
  CreateProduceListingBody,
  UpdateProduceListingBody,
  ListProduceQueryParams,
  GetProduceListingParams,
  UpdateProduceListingParams,
  DeleteProduceListingParams,
} from "@workspace/api-zod";

const router = Router();

function buildProduceResponse(listing: any, farmerName: string) {
  return {
    id: listing.id,
    farmerId: listing.farmerId,
    farmerName,
    cropName: listing.cropName,
    quantity: listing.quantity,
    unit: listing.unit,
    pricePerUnit: listing.pricePerUnit,
    location: listing.location,
    description: listing.description,
    imageUrl: listing.imageUrl,
    available: listing.available,
    createdAt: listing.createdAt,
  };
}

router.get("/", async (req, res) => {
  try {
    const query = ListProduceQueryParams.parse(req.query);
    const conditions = [];

    if (query.cropName) conditions.push(ilike(produceListingsTable.cropName, `%${query.cropName}%`));
    if (query.location) conditions.push(ilike(produceListingsTable.location, `%${query.location}%`));
    if (query.minPrice !== undefined) conditions.push(gte(produceListingsTable.pricePerUnit, query.minPrice));
    if (query.maxPrice !== undefined) conditions.push(lte(produceListingsTable.pricePerUnit, query.maxPrice));

    const results = await db
      .select({
        listing: produceListingsTable,
        farmerName: usersTable.name,
      })
      .from(produceListingsTable)
      .leftJoin(usersTable, eq(produceListingsTable.farmerId, usersTable.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(
        // Kenya listings first, then rest alphabetically by location, then newest
        sql`CASE WHEN LOWER(${produceListingsTable.location}) LIKE '%kenya%' THEN 0 ELSE 1 END`,
        sql`${produceListingsTable.createdAt} DESC`
      );

    res.json(results.map(r => buildProduceResponse(r.listing, r.farmerName || "Unknown")));
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
});

router.get("/my", requireFarmer, async (req: AuthRequest, res) => {
  try {
    const results = await db
      .select({
        listing: produceListingsTable,
        farmerName: usersTable.name,
      })
      .from(produceListingsTable)
      .leftJoin(usersTable, eq(produceListingsTable.farmerId, usersTable.id))
      .where(eq(produceListingsTable.farmerId, req.user!.id))
      .orderBy(sql`${produceListingsTable.createdAt} DESC`);

    res.json(results.map(r => buildProduceResponse(r.listing, r.farmerName || "Unknown")));
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/", requireFarmer, async (req: AuthRequest, res) => {
  try {
    const body = CreateProduceListingBody.parse(req.body);
    const [listing] = await db
      .insert(produceListingsTable)
      .values({
        farmerId: req.user!.id,
        cropName: body.cropName,
        quantity: body.quantity,
        unit: body.unit,
        pricePerUnit: body.pricePerUnit,
        location: body.location,
        description: body.description,
        imageUrl: body.imageUrl,
        available: body.available ?? true,
      })
      .returning();

    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.user!.id)).limit(1);
    res.status(201).json(buildProduceResponse(listing, user.name));
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const { id } = GetProduceListingParams.parse({ id: parseInt(req.params.id) });
    const [result] = await db
      .select({ listing: produceListingsTable, farmerName: usersTable.name })
      .from(produceListingsTable)
      .leftJoin(usersTable, eq(produceListingsTable.farmerId, usersTable.id))
      .where(eq(produceListingsTable.id, id))
      .limit(1);

    if (!result) {
      res.status(404).json({ message: "Listing not found" });
      return;
    }

    res.json(buildProduceResponse(result.listing, result.farmerName || "Unknown"));
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
});

router.put("/:id", requireFarmer, async (req: AuthRequest, res) => {
  try {
    const { id } = UpdateProduceListingParams.parse({ id: parseInt(req.params.id) });
    const body = UpdateProduceListingBody.parse(req.body);

    const [existing] = await db.select().from(produceListingsTable).where(eq(produceListingsTable.id, id)).limit(1);
    if (!existing || existing.farmerId !== req.user!.id) {
      res.status(404).json({ message: "Listing not found or unauthorized" });
      return;
    }

    const [listing] = await db
      .update(produceListingsTable)
      .set({ ...body })
      .where(eq(produceListingsTable.id, id))
      .returning();

    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.user!.id)).limit(1);
    res.json(buildProduceResponse(listing, user.name));
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
});

router.delete("/:id", requireFarmer, async (req: AuthRequest, res) => {
  try {
    const { id } = DeleteProduceListingParams.parse({ id: parseInt(req.params.id) });
    const [existing] = await db.select().from(produceListingsTable).where(eq(produceListingsTable.id, id)).limit(1);

    if (!existing || existing.farmerId !== req.user!.id) {
      res.status(404).json({ message: "Listing not found or unauthorized" });
      return;
    }

    await db.delete(produceListingsTable).where(eq(produceListingsTable.id, id));
    res.json({ success: true, message: "Listing deleted" });
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
});

export default router;

import { Router } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth.js";
import farmersRouter from "./farmers.js";
import produceRouter from "./produce.js";
import diseaseRouter from "./disease.js";
import weatherRouter from "./weather.js";
import farmRecordsRouter from "./farm-records.js";

const router = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/farmers", farmersRouter);
router.use("/produce", produceRouter);
router.use("/disease", diseaseRouter);
router.use("/weather", weatherRouter);
router.use("/farm-records", farmRecordsRouter);

export default router;

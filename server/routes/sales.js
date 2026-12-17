import express from "express";
import { getSales } from "../controllers/sales.js";
import { protect } from "../middleware/auth.js";
import wrap from "../middleware/asyncHandler.js";

const router = express.Router();
router.use(protect);
router.get("/sales", wrap(getSales));

export default router;

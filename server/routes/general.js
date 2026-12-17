import express from "express";
import { getUser, getDashboardStats } from "../controllers/general.js";
import { protect } from "../middleware/auth.js";
import wrap from "../middleware/asyncHandler.js";
import validateObjectId from "../middleware/validateObjectId.js";

const router = express.Router();
router.use(protect);

router.get("/user/:id", validateObjectId("id"), wrap(getUser));
router.get("/dashboard", wrap(getDashboardStats));

export default router;

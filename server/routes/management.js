import express from "express";
import { getAdmins, getUserPerformance } from "../controllers/management.js";
import { protect, restrictTo } from "../middleware/auth.js";
import wrap from "../middleware/asyncHandler.js";
import validateObjectId from "../middleware/validateObjectId.js";

const router = express.Router();
router.use(protect, restrictTo("admin", "superadmin"));

router.get("/admins", wrap(getAdmins));
router.get("/performance/:id", validateObjectId("id"), wrap(getUserPerformance));

export default router;

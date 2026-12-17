import express from "express";
import rateLimit from "express-rate-limit";
import { register, login, me } from "../controllers/auth.js";
import { registerSchema, loginSchema } from "../validators/auth.js";
import { protect } from "../middleware/auth.js";
import validate from "../middleware/validate.js";
import asyncHandler from "../middleware/asyncHandler.js";

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many attempts, try again later" },
});

router.post("/register", authLimiter, validate(registerSchema), asyncHandler(register));
router.post("/login", authLimiter, validate(loginSchema), asyncHandler(login));
router.get("/me", protect, me);

export default router;

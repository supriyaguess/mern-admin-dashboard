import express from "express";
import { createLimiter } from "../lib/rateLimit.js";
import { createChatHandler } from "../controllers/chat.js";
import { chatSchema } from "../validators/chat.js";
import { getModelClient } from "../services/chat/gemini.js";
import { protect } from "../middleware/auth.js";
import validate from "../middleware/validate.js";
import wrap from "../middleware/asyncHandler.js";

// the model client can be swapped (tests pass a fake one)
export const createChatRouter = (getClient = getModelClient) => {
  const router = express.Router();

  const chatLimiter = createLimiter({
    prefix: "chat",
    windowMs: 60 * 1000,
    limit: 20,
    message: { message: "Too many questions, wait a moment" },
  });

  router.post("/", protect, chatLimiter, validate(chatSchema), wrap(createChatHandler(getClient)));
  return router;
};

export default createChatRouter();

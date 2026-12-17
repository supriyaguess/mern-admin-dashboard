import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { createLimiter } from "./lib/rateLimit.js";
import { redisStatus } from "./lib/redis.js";

import authRoutes from "./routes/auth.js";
import clientRoutes from "./routes/client.js";
import generalRoutes from "./routes/general.js";
import managementRoutes from "./routes/management.js";
import salesRoutes from "./routes/sales.js";
import chatRoutes from "./routes/chat.js";
import errorHandler from "./middleware/errorHandler.js";

/* CONFIG */
for (const key of ["MONGO_URL", "JWT_SECRET"]) {
  if (!process.env[key]) throw new Error(`${key} is not defined in .env file`);
}

/* MIDDLEWARE */
const app = express();
app.use(express.json({ limit: "100kb" }));
app.use(helmet());
app.use(helmet.crossOriginResourcePolicy({ policy: "cross-origin" }));
app.use(morgan("common"));
// CLIENT_URL can hold several comma-separated origins
app.use(
  cors({
    // tolerate spaces and trailing slashes, e.g. "https://app.example.com/"
    origin: (process.env.CLIENT_URL || "http://localhost:3000")
      .split(",")
      .map((url) => url.trim().replace(/\/+$/, ""))
      .filter(Boolean),
  })
);
app.use(
  createLimiter({
    prefix: "global",
    windowMs: 15 * 60 * 1000,
    limit: Number(process.env.RATE_LIMIT_MAX) || 500,
    message: { message: "Too many requests, try again later" },
  })
);

/* HEALTH CHECK */
app.get("/", (req, res) => {
  res.status(200).json({ status: "OK", message: "MERN Admin Dashboard Backend is running", cache: redisStatus() });
});

/* ROUTES */
app.use("/auth", authRoutes);
app.use("/client", clientRoutes);
app.use("/general", generalRoutes);
app.use("/management", managementRoutes);
app.use("/sales", salesRoutes);
app.use("/chat", chatRoutes);

/* ERROR HANDLER (must be last) */
app.use(errorHandler);

/* DB + SERVER */
const PORT = process.env.PORT || 9000;

mongoose
  .connect(process.env.MONGO_URL)
  .then(() => app.listen(PORT, () => console.log(`Server running on port ${PORT}`)))
  .catch((error) => console.error("MongoDB connection failed:", error.message));

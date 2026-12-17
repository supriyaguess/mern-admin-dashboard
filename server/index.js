import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";

import authRoutes from "./routes/auth.js";
import clientRoutes from "./routes/client.js";
import generalRoutes from "./routes/general.js";
import managementRoutes from "./routes/management.js";
import salesRoutes from "./routes/sales.js";
import errorHandler from "./middleware/errorHandler.js";

/* CONFIG */
dotenv.config();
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
    origin: (process.env.CLIENT_URL || "http://localhost:3000").split(","),
  })
);
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 500, standardHeaders: true, legacyHeaders: false }));

/* HEALTH CHECK */
app.get("/", (req, res) => {
  res.status(200).json({ status: "OK", message: "MERN Admin Dashboard Backend is running 🚀" });
});

/* ROUTES */
app.use("/auth", authRoutes);
app.use("/client", clientRoutes);
app.use("/general", generalRoutes);
app.use("/management", managementRoutes);
app.use("/sales", salesRoutes);

/* ERROR HANDLER (must be last) */
app.use(errorHandler);

/* DB + SERVER */
const PORT = process.env.PORT || 9000;

mongoose
  .connect(process.env.MONGO_URL)
  .then(() => app.listen(PORT, () => console.log(`Server running on port ${PORT}`)))
  .catch((error) => console.error("MongoDB connection failed:", error.message));

// Usage: node scripts/syncProductImages.js
// Adds the demo photos to products that already exist, matched by name.
// Products without a match are left alone, so it is safe to re-run.
import mongoose from "mongoose";
import dotenv from "dotenv";
import Product from "../models/Product.js";
import { PRODUCT_IMAGES } from "./demo/images.js";

dotenv.config();
await mongoose.connect(process.env.MONGO_URL);

const ops = Object.entries(PRODUCT_IMAGES).map(([name, image]) => ({
  updateOne: { filter: { name }, update: { $set: image } },
}));
const result = await Product.bulkWrite(ops);
console.log(`matched ${result.matchedCount} products, updated ${result.modifiedCount}`);

await mongoose.disconnect();

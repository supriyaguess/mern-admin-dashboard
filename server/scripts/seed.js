// Usage: node scripts/seed.js
// Fills only the empty collections, so it is safe to run more than once.
import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Product from "../models/Product.js";
import ProductStat from "../models/ProductStat.js";
import Transaction from "../models/Transaction.js";
import OverallStat from "../models/OverallStat.js";
import AffiliateStat from "../models/AffiliateStat.js";
import {
  dataUser, dataProduct, dataProductStat,
  dataTransaction, dataOverallStat, dataAffiliateStat,
} from "../data/index.js";

dotenv.config();
await mongoose.connect(process.env.MONGO_URL);

const seedIfEmpty = async (Model, data, label, transform) => {
  if ((await Model.estimatedDocumentCount()) > 0) return console.log(`skip ${label} (already has data)`);
  await Model.insertMany(transform ? await transform(data) : data);
  console.log(`seeded ${label}: ${data.length}`);
};

// the seed file stores plaintext passwords, so hash them before inserting
await seedIfEmpty(User, dataUser, "users", (rows) =>
  Promise.all(rows.map(async (u) => ({ ...u, password: await bcrypt.hash(u.password, 10) })))
);
await seedIfEmpty(Product, dataProduct, "products");
await seedIfEmpty(ProductStat, dataProductStat, "productStats");
await seedIfEmpty(Transaction, dataTransaction, "transactions");
await seedIfEmpty(OverallStat, dataOverallStat, "overallStats");
await seedIfEmpty(AffiliateStat, dataAffiliateStat, "affiliateStats");

await mongoose.disconnect();

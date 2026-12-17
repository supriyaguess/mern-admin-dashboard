// Usage:
//   node scripts/seed.js            fill empty collections only (safe to re-run)
//   node scripts/seed.js --reset    back up, then replace the demo data
//
// --reset removes products, orders, affiliate stats and the demo customers
// (the old seed users and anything @demo.shop). Accounts you registered
// yourself, including superadmins, are kept.
import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Product from "../models/Product.js";
import Transaction from "../models/Transaction.js";
import AffiliateStat from "../models/AffiliateStat.js";
import { buildDemoData, DEMO_EMAIL_DOMAIN } from "./demo/build.js";
import { backupDatabase } from "./backup.js";

dotenv.config();
await mongoose.connect(process.env.MONGO_URL);

const reset = process.argv.includes("--reset");

if (reset) {
  console.log("backup written to", await backupDatabase());

  // ids of the users from the original tutorial seed, if the file is still around
  let oldIds = [];
  try {
    oldIds = (await import("../data/index.js")).dataUser.map((u) => u._id);
  } catch {
    // data file removed, nothing to clean up
  }
  const removed = await User.deleteMany({
    $or: [{ _id: { $in: oldIds } }, { email: new RegExp(`@${DEMO_EMAIL_DOMAIN.replace(".", "\\.")}$`, "i") }],
  });
  console.log(`removed ${removed.deletedCount} demo users`);
  await Promise.all([Product.deleteMany({}), Transaction.deleteMany({}), AffiliateStat.deleteMany({})]);
} else if ((await Transaction.estimatedDocumentCount()) > 0) {
  console.log("orders already exist, nothing to do (use --reset to replace the demo data)");
  await mongoose.disconnect();
  process.exit(0);
}

// the last full day, so "today" is never a half-empty data point
const endDate = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
const demo = buildDemoData({ endDate, passwordHash: await bcrypt.hash("demo-customer-not-for-login", 10) });

await User.insertMany(demo.users);
await Product.insertMany(demo.products);
await Transaction.insertMany(demo.orders, { ordered: false });
await AffiliateStat.insertMany(demo.affiliateStats);

console.log(`seeded ${demo.users.length} users, ${demo.products.length} products, ${demo.orders.length} orders (through ${endDate})`);
await mongoose.disconnect();

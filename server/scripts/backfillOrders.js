// Usage: node scripts/backfillOrders.js
// Adds status and placedAt to orders that were created before those fields
// existed. Orders that already have a placedAt are left alone.
import mongoose from "mongoose";
import dotenv from "dotenv";
import Transaction from "../models/Transaction.js";
import OverallStat from "../models/OverallStat.js";
import { demoStatus, demoPlacedAt } from "../lib/demoOrderFields.js";

dotenv.config();
await mongoose.connect(process.env.MONGO_URL);

const stat = await OverallStat.findOne().sort({ year: -1 }).lean();
const days = stat.dailyData.map((d) => d.date).sort();
const [firstDay, lastDay] = [days[0], days[days.length - 1]];

// the raw collection is used because mongoose would fill in the defaults
const orders = await Transaction.collection
  .find({ placedAt: { $exists: false } }, { projection: { _id: 1 } })
  .sort({ _id: 1 })
  .toArray();

if (orders.length) {
  await Transaction.collection.bulkWrite(
    orders.map((o, i) => ({
      updateOne: {
        filter: { _id: o._id },
        update: { $set: { status: demoStatus(i), placedAt: demoPlacedAt(i, firstDay, lastDay) } },
      },
    }))
  );
}
console.log(`updated ${orders.length} orders`);
await mongoose.disconnect();

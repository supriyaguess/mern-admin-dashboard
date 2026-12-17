import mongoose from "mongoose";

export const ORDER_STATUSES = ["paid", "pending", "refunded"];

const TransactionSchema = new mongoose.Schema(
  {
    userId: String,
    cost: { type: Number, required: true, min: 0 },
    products: { type: [mongoose.Schema.Types.ObjectId], default: [] },
    status: { type: String, enum: ORDER_STATUSES, default: "paid" },
    placedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

TransactionSchema.index({ placedAt: -1 });

const Transaction = mongoose.model("Transaction", TransactionSchema);
export default Transaction;

import mongoose from "mongoose";

export const ORDER_STATUSES = ["paid", "pending", "refunded"];

const ItemSchema = new mongoose.Schema(
  {
    productId: mongoose.Schema.Types.ObjectId,
    name: String,
    category: String,
    qty: { type: Number, min: 1, default: 1 },
    price: { type: Number, min: 0 },
  },
  { _id: false }
);

const TransactionSchema = new mongoose.Schema(
  {
    userId: String,
    // copied from the customer when the order is placed, so lists and reports
    // don't need a join
    customerName: String,
    country: String,
    cost: { type: Number, required: true, min: 0 },
    shipping: { type: Number, min: 0, default: 0 },
    products: { type: [mongoose.Schema.Types.ObjectId], default: [] },
    items: { type: [ItemSchema], default: [] },
    status: { type: String, enum: ORDER_STATUSES, default: "paid" },
    placedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

TransactionSchema.index({ placedAt: -1 });

const Transaction = mongoose.model("Transaction", TransactionSchema);
export default Transaction;

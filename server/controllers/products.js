import Product from "../models/Product.js";
import Transaction from "../models/Transaction.js";
import { respondCached } from "../lib/cache.js";
import { refreshEmbeddingInBackground } from "../services/chat/embeddings.js";
import { CACHE_KEYS, invalidateAfterProductChange } from "../services/cacheKeys.js";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Units and revenue per product and month, from paid orders.
const loadProducts = async () => {
  const [products, rows] = await Promise.all([
    Product.find().lean(),
    Transaction.aggregate([
      { $match: { status: "paid" } },
      { $unwind: "$items" },
      {
        $group: {
          _id: { id: "$items.productId", year: { $year: "$placedAt" }, month: { $month: "$placedAt" } },
          units: { $sum: "$items.qty" },
          sales: { $sum: { $multiply: ["$items.qty", "$items.price"] } },
        },
      },
    ]),
  ]);

  const stats = new Map();
  for (const { _id, units, sales } of rows) {
    const key = String(_id.id);
    const stat = stats.get(key) || { year: _id.year, yearlySalesTotal: 0, yearlyTotalSoldUnits: 0, monthlyData: MONTHS.map((month) => ({ month, totalSales: 0, totalUnits: 0 })) };
    stat.year = Math.max(stat.year, _id.year);
    stat.yearlySalesTotal += sales;
    stat.yearlyTotalSoldUnits += units;
    stat.monthlyData[_id.month - 1].totalSales += sales;
    stat.monthlyData[_id.month - 1].totalUnits += units;
    stats.set(key, stat);
  }

  return products.map((product) => ({ ...product, stat: stats.has(String(product._id)) ? [stats.get(String(product._id))] : [] }));
};

export const getProducts = (req, res) => respondCached(req, res, CACHE_KEYS.products, loadProducts);

export const createProduct = async (req, res) => {
  const product = await Product.create(req.body);
  await invalidateAfterProductChange();
  refreshEmbeddingInBackground(product);
  res.status(201).json(product);
};

export const updateProduct = async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!product) return res.status(404).json({ message: "Product not found" });
  await invalidateAfterProductChange();
  refreshEmbeddingInBackground(product);
  res.status(200).json(product);
};

export const deleteProduct = async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ message: "Product not found" });

  await invalidateAfterProductChange();
  res.status(200).json({ message: "Product deleted" });
};

import Product from "../models/Product.js";
import ProductStat from "../models/ProductStat.js";
import { respondCached } from "../lib/cache.js";
import { CACHE_KEYS, invalidateAfterProductChange } from "../services/cacheKeys.js";

const loadProducts = async () => {
  const products = await Product.find().lean();

  // dailyData (365 rows per product) isn't used by the list, so leave it out
  const stats = await ProductStat.find({
    productId: { $in: products.map((p) => String(p._id)) },
  })
    .select("-dailyData")
    .lean();

  const statsByProduct = {};
  for (const stat of stats) {
    (statsByProduct[stat.productId] ||= []).push(stat);
  }

  return products.map((product) => ({
    ...product,
    stat: statsByProduct[String(product._id)] || [],
  }));
};

export const getProducts = (req, res) => respondCached(req, res, CACHE_KEYS.products, loadProducts);

export const createProduct = async (req, res) => {
  const product = await Product.create(req.body);
  await invalidateAfterProductChange();
  res.status(201).json(product);
};

export const updateProduct = async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!product) return res.status(404).json({ message: "Product not found" });
  await invalidateAfterProductChange();
  res.status(200).json(product);
};

export const deleteProduct = async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ message: "Product not found" });

  await ProductStat.deleteMany({ productId: String(product._id) });
  await invalidateAfterProductChange();
  res.status(200).json({ message: "Product deleted" });
};

import Product from "../models/Product.js";
import ProductStat from "../models/ProductStat.js";

export const getProducts = async (req, res) => {
  const products = await Product.find().lean();

  const stats = await ProductStat.find({
    productId: { $in: products.map((p) => String(p._id)) },
  }).lean();

  const statsByProduct = {};
  for (const stat of stats) {
    (statsByProduct[stat.productId] ||= []).push(stat);
  }

  res.status(200).json(
    products.map((product) => ({
      ...product,
      stat: statsByProduct[String(product._id)] || [],
    }))
  );
};

export const createProduct = async (req, res) => {
  const product = await Product.create(req.body);
  res.status(201).json(product);
};

export const updateProduct = async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!product) return res.status(404).json({ message: "Product not found" });
  res.status(200).json(product);
};

export const deleteProduct = async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ message: "Product not found" });

  await ProductStat.deleteMany({ productId: String(product._id) });
  res.status(200).json({ message: "Product deleted" });
};

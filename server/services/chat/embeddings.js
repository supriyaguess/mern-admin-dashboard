import Product from "../../models/Product.js";
import { getModelClient } from "./gemini.js";

// the text that represents a product in vector search
export const productText = (p) => [p.name, p.category, p.description].filter(Boolean).join(". ");

// Embeds one product and stores the vector. One call per product on purpose:
// gemini-embedding-2 merges a list of inputs into a single embedding.
export const embedProduct = async (client, product) => {
  const embedding = await client.embed(productText(product));
  await Product.updateOne({ _id: product._id }, { $set: { embedding } });
};

// Used after a product is created or edited. Runs in the background and only
// logs failures, so saving a product never depends on the assistant.
export const refreshEmbeddingInBackground = (product) => {
  const client = getModelClient();
  if (!client || !product) return;
  embedProduct(client, product).catch((err) => console.error("Embedding failed:", err.message));
};

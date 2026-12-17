// Usage: node scripts/embedProducts.js
// Creates the vector for every product (name, category and description) so the
// assistant can search products by meaning. Needs GEMINI_API_KEY.
// Safe to re-run; run it again after reseeding or after bulk-editing products.
//
// Atlas Vector Search: for fast search on Atlas, create an index on the
// "products" collection in the Atlas UI (Search > Create Search Index > JSON editor),
// named "product_embeddings" (or whatever PRODUCT_VECTOR_INDEX says):
//
//   {
//     "fields": [
//       { "type": "vector", "path": "embedding", "numDimensions": 768, "similarity": "cosine" }
//     ]
//   }
//
// Without the index the assistant still works: it compares vectors in memory,
// which is fine for a small catalogue.
import mongoose from "mongoose";
import dotenv from "dotenv";
import Product from "../models/Product.js";
import { createModelClient } from "../services/chat/gemini.js";
import { embedProduct } from "../services/chat/embeddings.js";

dotenv.config();
if (!process.env.GEMINI_API_KEY) {
  console.error("GEMINI_API_KEY is not set");
  process.exit(1);
}

await mongoose.connect(process.env.MONGO_URL);
const client = createModelClient();

const products = await Product.find().select("name category description").lean();
let done = 0;
for (const product of products) {
  try {
    await embedProduct(client, product);
    done++;
  } catch (err) {
    console.error(`skipped "${product.name}": ${err.message}`);
  }
}
console.log(`embedded ${done} of ${products.length} products`);
await mongoose.disconnect();

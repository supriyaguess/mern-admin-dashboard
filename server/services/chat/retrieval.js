import Product from "../../models/Product.js";

const INDEX_NAME = () => process.env.PRODUCT_VECTOR_INDEX || "product_embeddings";
const FIELDS = { name: 1, category: 1, description: 1, price: 1, rating: 1, supply: 1 };

const toResult = (p, score) => ({
  name: p.name,
  category: p.category,
  description: p.description,
  price: p.price,
  rating: p.rating,
  supply: p.supply,
  score: Math.round(score * 1000) / 1000,
});

const cosine = (a, b) => {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return na && nb ? dot / Math.sqrt(na * nb) : 0;
};

// Atlas Vector Search. Throws on a plain MongoDB without the index.
const atlasSearch = async (vector, k) => {
  const rows = await Product.aggregate([
    { $vectorSearch: { index: INDEX_NAME(), path: "embedding", queryVector: vector, numCandidates: 100, limit: k } },
    { $project: { ...FIELDS, score: { $meta: "vectorSearchScore" } } },
  ]);
  return rows.map((p) => toResult(p, p.score));
};

// Fallback when there is no Atlas index: compare in memory. Fine for a small catalogue.
const memorySearch = async (vector, k) => {
  const products = await Product.find({ "embedding.0": { $exists: true } }).select("+embedding").lean();
  return products
    .map((p) => ({ p, score: cosine(vector, p.embedding) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
    .map(({ p, score }) => toResult(p, score));
};

// Last resort when no product has an embedding yet: match words in the text.
const keywordSearch = async (query, k) => {
  const words = query.toLowerCase().split(/\W+/).filter((w) => w.length >= 3);
  if (!words.length) return [];
  const patterns = words.map((w) => new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"));
  const products = await Product.find({
    $or: patterns.flatMap((re) => [{ name: re }, { description: re }, { category: re }]),
  })
    .select(FIELDS)
    .lean();

  const hits = (p) => patterns.filter((re) => re.test(`${p.name} ${p.category} ${p.description}`)).length;
  return products
    .map((p) => ({ p, score: hits(p) / words.length }))
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
    .map(({ p, score }) => toResult(p, score));
};

// Semantic product search: Atlas vector index, then in-memory cosine, then keywords.
export const searchProducts = async (query, { client, k = 5 } = {}) => {
  const hasEmbeddings = client && (await Product.exists({ "embedding.0": { $exists: true } }));
  if (!hasEmbeddings) return keywordSearch(query, k);

  const vector = await client.embed(query);
  try {
    const rows = await atlasSearch(vector, k);
    if (rows.length) return rows;
  } catch {
    // no Atlas index here; use the in-memory search below
  }
  return memorySearch(vector, k);
};

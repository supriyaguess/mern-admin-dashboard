import { z } from "zod";
import Product from "../../models/Product.js";
import Transaction, { ORDER_STATUSES } from "../../models/Transaction.js";
import { getDashboardMetrics, getSalesSummary, RANGE_KEYS, LOW_STOCK_THRESHOLD } from "../metrics.js";
import { loadGeography } from "../../controllers/client.js";
import { getOrSet } from "../../lib/cache.js";
import { CACHE_KEYS } from "../cacheKeys.js";
import { searchProducts } from "./retrieval.js";

// Tools the model can call. They only read, and they only return totals and
// product details: no customer names, emails, phone numbers or ids, because
// what we send to the model leaves our servers.
//
// Every number comes from the same services the dashboard uses.

// a real calendar day, e.g. 2025-02-30 is rejected
const isRealDate = (d) => {
  const time = Date.parse(`${d}T00:00:00Z`);
  return !Number.isNaN(time) && new Date(time).toISOString().slice(0, 10) === d;
};
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "use YYYY-MM-DD").refine(isRealDate, "not a real date");

// same cache keys as the HTTP endpoints, so both show identical numbers
const cached = async (key, load) => JSON.parse((await getOrSet(key, load)).body);

const NOTE = "All amounts are in Indian rupees (INR). This is demo data.";

const tools = [
  {
    name: "get_dashboard_summary",
    label: "Looking at the dashboard numbers...",
    description:
      "Revenue, units, orders, average order value, active customers and refund rate for a time range, each compared with the previous period, plus sales by category and top products.",
    schema: z.object({ range: z.enum(RANGE_KEYS).default("30d").describe("7d, 30d, 90d or 1y, counted back from the latest order") }),
    run: async ({ range }) => {
      const data = await cached(CACHE_KEYS.dashboard(range), () => getDashboardMetrics(range));
      if (!data) return { error: "There are no orders yet" };
      const { key, days, from, to, hasPrevious, prevFrom, prevTo } = data.range;
      return {
        note: NOTE,
        range: { key, days, from, to, hasPrevious, ...(hasPrevious && { prevFrom, prevTo }) },
        kpis: data.kpis,
        categories: data.categories,
        topProducts: data.topProducts.map(({ name, category, units, revenue }) => ({ name, category, units, revenue })),
        lowStockCount: data.lowStock.count,
      };
    },
  },
  {
    name: "get_sales_summary",
    label: "Checking sales history...",
    description: "Whole-history sales: totals, revenue/units/orders per month, and revenue by category.",
    schema: z.object({}),
    run: async () => {
      const data = await cached(CACHE_KEYS.salesSummary, getSalesSummary);
      if (!data) return { error: "There are no orders yet" };
      const best = [...data.monthly].sort((a, b) => b.sales - a.sales)[0];
      return {
        note: NOTE,
        totals: data.totals,
        registeredCustomers: data.totalCustomers,
        monthly: data.monthly.map(({ date, sales, units, orders }) => ({ month: date.slice(0, 7), sales, units, orders })),
        bestMonth: { month: best.date.slice(0, 7), sales: best.sales },
        categories: data.categories,
      };
    },
  },
  {
    name: "get_geography",
    label: "Looking at sales by country...",
    description: "Top countries by registered customers, paid orders or revenue. Countries are ISO 3166 alpha-3 codes.",
    schema: z.object({
      metric: z.enum(["customers", "orders", "revenue"]).default("revenue"),
      top: z.number().int().min(1).max(20).default(5),
    }),
    run: async ({ metric, top }) => {
      const rows = await cached(CACHE_KEYS.geography, loadGeography);
      const ranked = [...rows].sort((a, b) => b[metric] - a[metric]).slice(0, top);
      return { note: NOTE, metric, countries: ranked.map(({ id, customers, orders, revenue }) => ({ country: id, customers, orders, revenue })) };
    },
  },
  {
    name: "get_low_stock",
    label: "Checking stock levels...",
    description: "Products whose remaining stock is below the low-stock threshold, lowest first.",
    schema: z.object({}),
    run: async () => {
      const filter = { supply: { $lt: LOW_STOCK_THRESHOLD } };
      const [count, items] = await Promise.all([
        Product.countDocuments(filter),
        Product.find(filter).sort({ supply: 1 }).limit(15).select("name category supply price").lean(),
      ]);
      return {
        threshold: LOW_STOCK_THRESHOLD,
        count,
        products: items.map(({ name, category, supply, price }) => ({ name, category, supply, price })),
      };
    },
  },
  {
    name: "search_products",
    label: "Searching products...",
    description: "Find products by meaning, for example 'good for summer' or 'gifts for kids'. Returns the closest matches with price, rating and stock.",
    schema: z.object({ query: z.string().trim().min(1).max(200), limit: z.number().int().min(1).max(10).default(5) }),
    run: async ({ query, limit }, { client }) => ({ note: NOTE, products: await searchProducts(query, { client, k: limit }) }),
  },
  {
    name: "get_order_stats",
    label: "Counting orders...",
    description: "Number of orders and their value per status (paid, pending, refunded), optionally for one status and a date window. Only paid orders count as revenue.",
    schema: z
      .object({ status: z.enum(ORDER_STATUSES).optional(), from: date.optional(), to: date.optional() })
      .refine((a) => !a.from || !a.to || a.from <= a.to, "from must not be after to"),
    run: async ({ status, from, to }) => {
      const match = {};
      if (status) match.status = status;
      if (from || to) {
        match.placedAt = {
          ...(from && { $gte: new Date(`${from}T00:00:00Z`) }),
          ...(to && { $lte: new Date(`${to}T23:59:59.999Z`) }),
        };
      }
      const rows = await Transaction.aggregate([
        { $match: match },
        { $group: { _id: "$status", orders: { $sum: 1 }, orderValue: { $sum: "$cost" } } },
      ]);
      const byStatus = ORDER_STATUSES.map((s) => {
        const row = rows.find((r) => r._id === s);
        return { status: s, orders: row?.orders || 0, orderValue: Math.round(row?.orderValue || 0) };
      }).filter((r) => !status || r.status === status);
      return { note: NOTE, from: from || null, to: to || null, byStatus, totalOrders: byStatus.reduce((n, r) => n + r.orders, 0) };
    },
  },
];

const byName = new Map(tools.map((t) => [t.name, t]));

// what we hand to the model
export const toolDeclarations = tools.map((t) => {
  const { $schema, ...parametersJsonSchema } = z.toJSONSchema(t.schema, { io: "input" });
  return { name: t.name, description: t.description, parametersJsonSchema };
});

export const toolLabel = (name) => byName.get(name)?.label || "Working on it...";

// Runs one tool call. Never throws: problems go back to the model as { error }.
export const runTool = async (name, args, ctx = {}) => {
  const tool = byName.get(name);
  if (!tool) return { error: `Unknown tool: ${name}` };

  const parsed = tool.schema.safeParse(args || {});
  if (!parsed.success) {
    return { error: `Invalid arguments: ${parsed.error.issues.map((i) => `${i.path.join(".") || "args"} ${i.message}`).join("; ")}` };
  }
  try {
    return await tool.run(parsed.data, ctx);
  } catch (err) {
    console.error(`Tool ${name} failed:`, err.message);
    return { error: "That lookup failed, try again or answer without it" };
  }
};

import Product from "../models/Product.js";
import Transaction from "../models/Transaction.js";
import User from "../models/User.js";

export const RANGE_KEYS = ["7d", "30d", "90d", "1y"];
export const LOW_STOCK_THRESHOLD = Number(process.env.LOW_STOCK_THRESHOLD) || 50;

const DAY_MS = 24 * 60 * 60 * 1000;
const toTime = (date) => Date.parse(`${date}T00:00:00Z`);
const toDate = (time) => new Date(time).toISOString().slice(0, 10);
const sum = (rows, key) => rows.reduce((total, row) => total + row[key], 0);
const round = (n, digits = 0) => Math.round(n * 10 ** digits) / 10 ** digits;

// Revenue means money actually collected: paid orders only. Pending orders
// aren't collected yet and refunded ones were paid back.
const PAID = { $eq: ["$status", "paid"] };
const ifPaid = (value) => ({ $cond: [PAID, value, 0] });
const unitsInOrder = { $sum: "$items.qty" };

const windowMatch = (from, to) => ({
  placedAt: { $gte: new Date(`${from}T00:00:00Z`), $lte: new Date(`${to}T23:59:59.999Z`) },
});

// Ranges are measured back from the newest order, not from today's date, so
// the dashboard still makes sense if the data stops at some point.
const getDataBounds = async () => {
  const [first, last] = await Promise.all([
    Transaction.findOne().sort({ placedAt: 1 }).select("placedAt").lean(),
    Transaction.findOne().sort({ placedAt: -1 }).select("placedAt").lean(),
  ]);
  if (!first) return null;
  return { first: first.placedAt.toISOString().slice(0, 10), last: last.placedAt.toISOString().slice(0, 10) };
};

export const resolveRange = ({ first, last }, key) => {
  const fullDays = Math.round((toTime(last) - toTime(first)) / DAY_MS) + 1;
  const days = key === "1y" ? fullDays : Math.min(parseInt(key), fullDays);

  const from = toDate(toTime(last) - (days - 1) * DAY_MS);
  const prevTo = toDate(toTime(from) - DAY_MS);
  const prevFrom = toDate(toTime(from) - days * DAY_MS);
  // there is only a comparison window when it fits inside the data we have
  const hasPrevious = prevFrom >= first;

  return { key, days, from, to: last, prevFrom, prevTo, hasPrevious };
};

const changePct = (current, previous) =>
  previous ? round(((current - previous) / previous) * 100, 1) : null;

// one row per calendar day, with empty days filled in so every window has the right length
const dailyRows = async (from, to) => {
  const rows = await Transaction.aggregate([
    { $match: windowMatch(from, to) },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$placedAt" } },
        orders: { $sum: 1 },
        paidOrders: { $sum: ifPaid(1) },
        refundedOrders: { $sum: { $cond: [{ $eq: ["$status", "refunded"] }, 1, 0] } },
        sales: { $sum: ifPaid("$cost") },
        units: { $sum: ifPaid(unitsInOrder) },
      },
    },
  ]);
  const byDay = new Map(rows.map((r) => [r._id, r]));

  const days = [];
  for (let t = toTime(from); t <= toTime(to); t += DAY_MS) {
    const date = toDate(t);
    const r = byDay.get(date);
    days.push({ date, orders: r?.orders || 0, paidOrders: r?.paidOrders || 0, refundedOrders: r?.refundedOrders || 0, sales: r?.sales || 0, units: r?.units || 0 });
  }
  return days;
};

const activeCustomers = async (from, to) => {
  const rows = await Transaction.aggregate([
    { $match: { ...windowMatch(from, to), status: "paid" } },
    { $group: { _id: "$userId" } },
    { $count: "n" },
  ]);
  return rows[0]?.n || 0;
};

// totals for one window; the dashboard compares two of these
const summarise = async (from, to) => {
  const days = await dailyRows(from, to);
  const revenue = sum(days, "sales");
  const paidOrders = sum(days, "paidOrders");
  const orders = sum(days, "orders");
  return {
    days,
    revenue,
    units: sum(days, "units"),
    orders,
    aov: paidOrders ? round(revenue / paidOrders) : 0,
    refundRate: orders ? round((sum(days, "refundedOrders") / orders) * 100, 1) : 0,
    customers: await activeCustomers(from, to),
  };
};

// Chart points: daily for short ranges, calendar weeks (Monday start) for long
// ones. Weeks that are cut off by the window edge are dropped, because a
// part-week would look like a revenue dip.
const toSeries = (days) => {
  if (days.length <= 120) return days.map((d) => ({ date: d.date, sales: d.sales, units: d.units }));

  const weeks = new Map();
  for (const d of days) {
    const dow = (new Date(`${d.date}T00:00:00Z`).getUTCDay() + 6) % 7;
    const key = toDate(toTime(d.date) - dow * DAY_MS);
    const week = weeks.get(key) || { date: key, sales: 0, units: 0, n: 0 };
    week.sales += d.sales;
    week.units += d.units;
    week.n += 1;
    weeks.set(key, week);
  }
  return [...weeks.values()].filter((w) => w.n === 7).map(({ n, ...w }) => w);
};

const revenueByCategory = async (from, to) => {
  const rows = await Transaction.aggregate([
    { $match: { ...windowMatch(from, to), status: "paid" } },
    { $unwind: "$items" },
    { $group: { _id: "$items.category", value: { $sum: { $multiply: ["$items.qty", "$items.price"] } } } },
    { $sort: { value: -1 } },
  ]);
  return rows.filter((r) => r._id).map((r) => ({ name: r._id, value: round(r.value) }));
};

const topProducts = async (from, to, limit = 5) => {
  const rows = await Transaction.aggregate([
    { $match: { ...windowMatch(from, to), status: "paid" } },
    { $unwind: "$items" },
    {
      $group: {
        _id: "$items.productId",
        name: { $first: "$items.name" },
        category: { $first: "$items.category" },
        units: { $sum: "$items.qty" },
        revenue: { $sum: { $multiply: ["$items.qty", "$items.price"] } },
      },
    },
    { $sort: { revenue: -1 } },
    { $limit: limit },
  ]);
  const images = await Product.find({ _id: { $in: rows.map((r) => r._id) } }).select("imageUrl").lean();
  const imageById = new Map(images.map((p) => [String(p._id), p.imageUrl]));
  return rows.map((r) => ({
    _id: r._id,
    name: r.name,
    category: r.category,
    imageUrl: imageById.get(String(r._id)),
    units: r.units,
    revenue: round(r.revenue),
  }));
};

// Single source for dashboard numbers, so any other consumer (e.g. a chatbot
// tool) reports exactly what the UI shows.
export const getDashboardMetrics = async (rangeKey = "30d") => {
  const bounds = await getDataBounds();
  if (!bounds) return null;

  const range = resolveRange(bounds, rangeKey);
  const [current, previous, categories, top, lowStockCount, lowStockItems, recentOrders] = await Promise.all([
    summarise(range.from, range.to),
    range.hasPrevious ? summarise(range.prevFrom, range.prevTo) : null,
    revenueByCategory(range.from, range.to),
    topProducts(range.from, range.to),
    Product.countDocuments({ supply: { $lt: LOW_STOCK_THRESHOLD } }),
    Product.find({ supply: { $lt: LOW_STOCK_THRESHOLD } }).sort({ supply: 1 }).limit(5).lean(),
    Transaction.find().sort({ placedAt: -1 }).limit(8).lean(),
  ]);

  const kpi = (key) => ({
    value: current[key],
    previous: previous ? previous[key] : null,
    changePct: previous ? changePct(current[key], previous[key]) : null,
  });

  return {
    range: { ...range, dataStart: bounds.first, dataThrough: range.to },
    kpis: {
      revenue: kpi("revenue"),
      units: kpi("units"),
      orders: kpi("orders"),
      aov: kpi("aov"),
      customers: kpi("customers"),
      refundRate: kpi("refundRate"),
    },
    series: {
      current: toSeries(current.days),
      previous: previous ? toSeries(previous.days) : null,
      bucket: range.days > 120 ? "week" : "day",
    },
    categories,
    topProducts: top,
    year: Number(range.to.slice(0, 4)),
    lowStock: { threshold: LOW_STOCK_THRESHOLD, count: lowStockCount, items: lowStockItems },
    recentOrders,
  };
};

// Whole-dataset view for the Sales page, built from the same orders.
export const getSalesSummary = async () => {
  const bounds = await getDataBounds();
  if (!bounds) return null;

  const days = await dailyRows(bounds.first, bounds.last);
  const daily = days.map((d) => ({ date: d.date, sales: d.sales, units: d.units, orders: d.orders }));

  const byMonth = {};
  for (const d of daily) {
    const key = d.date.slice(0, 7);
    byMonth[key] ||= { date: `${key}-01`, sales: 0, units: 0, orders: 0 };
    byMonth[key].sales += d.sales;
    byMonth[key].units += d.units;
    byMonth[key].orders += d.orders;
  }

  const paidOrders = sum(days, "paidOrders");
  const revenue = sum(days, "sales");
  return {
    year: Number(bounds.last.slice(0, 4)),
    totals: {
      revenue,
      units: sum(days, "units"),
      orders: sum(days, "orders"),
      aov: paidOrders ? round(revenue / paidOrders) : 0,
    },
    totalCustomers: await User.countDocuments({ role: "user" }),
    monthly: Object.values(byMonth),
    daily,
    categories: await revenueByCategory(bounds.first, bounds.last),
  };
};

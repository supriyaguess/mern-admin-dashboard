import OverallStat from "../models/OverallStat.js";
import Product from "../models/Product.js";
import Transaction from "../models/Transaction.js";
import User from "../models/User.js";

export const RANGE_KEYS = ["7d", "30d", "90d", "1y"];
export const LOW_STOCK_THRESHOLD = Number(process.env.LOW_STOCK_THRESHOLD) || 300;

const DAY_MS = 24 * 60 * 60 * 1000;
const toTime = (date) => Date.parse(`${date}T00:00:00Z`);
const toDate = (time) => new Date(time).toISOString().slice(0, 10);
const sum = (rows, key) => rows.reduce((total, row) => total + row[key], 0);

// The dataset ends in 2021, so every range is measured back from the last
// date we have data for, never from today's date.
export const getDataAnchor = (dailyData) => dailyData[dailyData.length - 1].date;

export const resolveRange = (dailyData, key) => {
  const first = dailyData[0].date;
  const to = getDataAnchor(dailyData);
  const fullDays = Math.round((toTime(to) - toTime(first)) / DAY_MS) + 1;
  const days = key === "1y" ? fullDays : Math.min(parseInt(key), fullDays);

  const from = toDate(toTime(to) - (days - 1) * DAY_MS);
  const prevTo = toDate(toTime(from) - DAY_MS);
  const prevFrom = toDate(toTime(from) - days * DAY_MS);
  // there is only a comparison window when it fits inside the data we have
  const hasPrevious = prevFrom >= first;

  return { key, days, from, to, prevFrom, prevTo, hasPrevious };
};

const inWindow = (rows, from, to) => rows.filter((r) => r.date >= from && r.date <= to);

const changePct = (current, previous) =>
  previous ? Math.round(((current - previous) / previous) * 1000) / 10 : null;

// chart points: daily for short ranges, weekly buckets for long ones
const toSeries = (rows, days) => {
  const size = days > 120 ? 7 : 1;
  const points = [];
  for (let i = 0; i < rows.length; i += size) {
    const chunk = rows.slice(i, i + size);
    points.push({ date: chunk[0].date, sales: sum(chunk, "totalSales"), units: sum(chunk, "totalUnits") });
  }
  return points;
};

const countOrders = (from, to) =>
  Transaction.countDocuments({
    placedAt: { $gte: new Date(`${from}T00:00:00Z`), $lte: new Date(`${to}T23:59:59.999Z`) },
  });

// Single source for dashboard numbers, so any other consumer (e.g. a chatbot
// tool) reports exactly what the UI shows.
export const getDashboardMetrics = async (rangeKey = "30d") => {
  const stat = await OverallStat.findOne().sort({ year: -1 }).lean();
  if (!stat) return null;

  const dailyData = [...stat.dailyData].sort((a, b) => a.date.localeCompare(b.date));
  const range = resolveRange(dailyData, rangeKey);

  const current = inWindow(dailyData, range.from, range.to);
  const previous = range.hasPrevious ? inWindow(dailyData, range.prevFrom, range.prevTo) : null;

  const revenue = sum(current, "totalSales");
  const units = sum(current, "totalUnits");
  const orders = await countOrders(range.from, range.to);
  const prevOrders = previous ? await countOrders(range.prevFrom, range.prevTo) : null;

  const [customerCount, lowStockCount, lowStockItems, recentOrders] = await Promise.all([
    User.countDocuments({ role: "user" }),
    Product.countDocuments({ supply: { $lt: LOW_STOCK_THRESHOLD } }),
    Product.find({ supply: { $lt: LOW_STOCK_THRESHOLD } }).sort({ supply: 1 }).limit(5).lean(),
    Transaction.find().sort({ placedAt: -1 }).limit(8).lean(),
  ]);

  const kpi = (value, prev) => ({
    value,
    previous: prev,
    changePct: prev === null ? null : changePct(value, prev),
  });

  return {
    range: { ...range, dataStart: dailyData[0].date, dataThrough: range.to },
    kpis: {
      revenue: kpi(revenue, previous && sum(previous, "totalSales")),
      units: kpi(units, previous && sum(previous, "totalUnits")),
      orders: kpi(orders, prevOrders),
    },
    totalCustomers: customerCount,
    series: {
      current: toSeries(current, range.days),
      previous: previous ? toSeries(previous, range.days) : null,
    },
    categories: Object.entries(stat.salesByCategory).map(([name, value]) => ({ name, value })),
    year: stat.year,
    lowStock: { threshold: LOW_STOCK_THRESHOLD, count: lowStockCount, items: lowStockItems },
    recentOrders,
  };
};

// Yearly view for the Sales page. Everything is derived from the daily rows so
// the totals here always agree with the dashboard.
export const getSalesSummary = async () => {
  const stat = await OverallStat.findOne().sort({ year: -1 }).lean();
  if (!stat) return null;

  const daily = [...stat.dailyData]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((d) => ({ date: d.date, sales: d.totalSales, units: d.totalUnits }));

  const byMonth = {};
  for (const d of daily) {
    const key = d.date.slice(0, 7);
    byMonth[key] ||= { date: `${key}-01`, sales: 0, units: 0 };
    byMonth[key].sales += d.sales;
    byMonth[key].units += d.units;
  }

  return {
    year: stat.year,
    totals: {
      revenue: daily.reduce((sum, d) => sum + d.sales, 0),
      units: daily.reduce((sum, d) => sum + d.units, 0),
    },
    totalCustomers: await User.countDocuments({ role: "user" }),
    monthly: Object.values(byMonth),
    daily,
    categories: Object.entries(stat.salesByCategory).map(([name, value]) => ({ name, value })),
  };
};

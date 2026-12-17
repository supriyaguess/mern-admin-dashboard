import User from "../models/User.js";
import Transaction from "../models/Transaction.js";
import getCountryIso3 from "country-iso-2-to-3";
import { respondCached } from "../lib/cache.js";
import { CACHE_KEYS } from "../services/cacheKeys.js";

// one row per country: registered customers, and orders/revenue from paid orders
export const loadGeography = async () => {
  const [users, orders] = await Promise.all([
    User.find({ role: "user" }).select("country"),
    Transaction.aggregate([
      { $match: { status: "paid", country: { $exists: true } } },
      { $group: { _id: "$country", orders: { $sum: 1 }, revenue: { $sum: "$cost" } } },
    ]),
  ]);

  const rows = {};
  const row = (country) => {
    const iso3 = getCountryIso3(country);
    if (!iso3) return null;
    return (rows[iso3] ||= { id: iso3, customers: 0, orders: 0, revenue: 0 });
  };

  for (const { country } of users) {
    const r = row(country);
    if (r) r.customers += 1;
  }
  for (const o of orders) {
    const r = row(o._id);
    if (r) {
      r.orders += o.orders;
      r.revenue += Math.round(o.revenue);
    }
  }
  return Object.values(rows);
};

export const getGeography = (req, res) => respondCached(req, res, CACHE_KEYS.geography, loadGeography);

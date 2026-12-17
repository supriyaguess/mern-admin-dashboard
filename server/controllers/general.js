import { z } from "zod";
import User from "../models/User.js";
import { getDashboardMetrics, RANGE_KEYS } from "../services/metrics.js";
import { respondCached } from "../lib/cache.js";
import { CACHE_KEYS } from "../services/cacheKeys.js";

const rangeSchema = z.enum(RANGE_KEYS).default("30d");

export const getUser = async (req, res) => {
  const { id } = req.params;
  // users can read their own profile; admins can read anyone's
  const isSelf = String(req.user._id) === id;
  const isAdmin = ["admin", "superadmin"].includes(req.user.role);
  if (!isSelf && !isAdmin) return res.status(403).json({ message: "Forbidden" });

  const user = await User.findById(id);
  if (!user) return res.status(404).json({ message: "User not found" });
  res.status(200).json(user);
};

export const getDashboardStats = async (req, res) => {
  const parsed = rangeSchema.safeParse(req.query.range || undefined);
  if (!parsed.success) {
    return res.status(400).json({ message: `range must be one of ${RANGE_KEYS.join(", ")}` });
  }

  const range = parsed.data;
  await respondCached(req, res, CACHE_KEYS.dashboard(range), () => getDashboardMetrics(range));
};

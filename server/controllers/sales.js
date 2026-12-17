import { getSalesSummary } from "../services/metrics.js";
import { respondCached } from "../lib/cache.js";
import { CACHE_KEYS } from "../services/cacheKeys.js";

export const getSales = (req, res) => respondCached(req, res, CACHE_KEYS.salesSummary, getSalesSummary);

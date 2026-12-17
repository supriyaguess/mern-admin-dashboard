import { invalidate } from "../lib/cache.js";
import { RANGE_KEYS } from "./metrics.js";

export const CACHE_KEYS = {
  dashboard: (range) => `dashboard:${range}`,
  salesSummary: "sales:summary",
  geography: "geography",
  products: "products:list",
};

const dashboardKeys = RANGE_KEYS.map(CACHE_KEYS.dashboard);

// What depends on what:
//   dashboard    -> orders, products (low stock), customers (customer count)
//   products     -> products
//   sales page   -> customers (customer count)
//   geography    -> customers
export const invalidateAfterOrderChange = () => invalidate(...dashboardKeys);
export const invalidateAfterProductChange = () => invalidate(CACHE_KEYS.products, ...dashboardKeys);
export const invalidateAfterCustomerChange = () =>
  invalidate(CACHE_KEYS.geography, CACHE_KEYS.salesSummary, ...dashboardKeys);

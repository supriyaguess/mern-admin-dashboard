const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const usdCompact = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
});
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

const usdWhole = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export const formatCurrencyWhole = (value) => usdWhole.format(Number(value) || 0);
export const formatCurrency = (value) => usd.format(Number(value) || 0);
export const formatCurrencyCompact = (value) => usdCompact.format(Number(value) || 0);
export const formatNumber = (value) => new Intl.NumberFormat("en-US").format(Number(value) || 0);
export const formatCompact = (value) => compact.format(Number(value) || 0);

// "2021-12-31" -> "31 Dec 2021"   (date strings are treated as UTC calendar dates)
export const formatDate = (value, withYear = true) =>
  new Date(value.length === 10 ? `${value}T00:00:00Z` : value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    ...(withYear && { year: "numeric" }),
    timeZone: "UTC",
  });

export const shortId = (id) => (id ? `#${String(id).slice(-6).toUpperCase()}` : "");

export const capitalize = (text = "") => text.charAt(0).toUpperCase() + text.slice(1);

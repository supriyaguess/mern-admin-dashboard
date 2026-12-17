const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 0 });
const inrCompact = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  notation: "compact",
  maximumFractionDigits: 1,
});
const compact = new Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 });

const inrWhole = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

export const formatCurrencyWhole = (value) => inrWhole.format(Number(value) || 0);
export const formatCurrency = (value) => inr.format(Number(value) || 0);
export const formatCurrencyCompact = (value) => inrCompact.format(Number(value) || 0);
export const formatNumber = (value) => new Intl.NumberFormat("en-IN").format(Number(value) || 0);
export const formatCompact = (value) => compact.format(Number(value) || 0);

// "2021-12-31" -> "31 Dec 2021"   (date strings are treated as UTC calendar dates)
// Older records may have no date at all, so a missing value renders as a dash.
export const formatDate = (value, withYear = true) => {
  if (!value) return "–";
  const date = new Date(value.length === 10 ? `${value}T00:00:00Z` : value);
  if (Number.isNaN(date.getTime())) return "–";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    ...(withYear && { year: "numeric" }),
    timeZone: "UTC",
  });
};

export const shortId = (id) => (id ? `#${String(id).slice(-6).toUpperCase()}` : "");

export const capitalize = (text = "") => text.charAt(0).toUpperCase() + text.slice(1);

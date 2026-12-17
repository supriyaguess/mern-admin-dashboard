// The original seed orders have no status or order date. These helpers give
// them stable values (the same order always gets the same result), so demo
// data stays consistent between re-seeds instead of changing randomly.

const DAY_MS = 24 * 60 * 60 * 1000;

export const demoStatus = (index) => {
  const r = (index * 7) % 20;
  if (r < 16) return "paid";
  if (r < 18) return "pending";
  return "refunded";
};

// spreads orders across [startDate, endDate] (both "YYYY-MM-DD")
export const demoPlacedAt = (index, startDate, endDate) => {
  const start = Date.parse(`${startDate}T00:00:00Z`);
  const days = Math.round((Date.parse(`${endDate}T00:00:00Z`) - start) / DAY_MS) + 1;
  const day = (index * 37) % days;
  const hour = 8 + ((index * 13) % 12);
  return new Date(start + day * DAY_MS + hour * 60 * 60 * 1000);
};

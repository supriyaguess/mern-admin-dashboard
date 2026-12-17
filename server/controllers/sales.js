import { getSalesSummary } from "../services/metrics.js";

export const getSales = async (req, res) => {
  const summary = await getSalesSummary();
  if (!summary) return res.status(404).json({ message: "No sales data" });
  res.status(200).json(summary);
};

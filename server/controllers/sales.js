import OverallStat from "../models/OverallStat.js";

export const getSales = async (req, res) => {
  const stat = await OverallStat.findOne().sort({ year: -1 });
  if (!stat) return res.status(404).json({ message: "No sales data" });
  res.status(200).json(stat);
};

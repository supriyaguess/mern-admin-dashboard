import User from "../models/User.js";
import OverallStat from "../models/OverallStat.js";
import Transaction from "../models/Transaction.js";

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
  // use the most recent year in the dataset; its last month/day count as "current"
  const overallStat = await OverallStat.findOne().sort({ year: -1 });
  if (!overallStat) return res.status(404).json({ message: "No stats found" });

  const {
    totalCustomers,
    yearlyTotalSoldUnits,
    yearlySalesTotal,
    monthlyData,
    dailyData,
    salesByCategory,
  } = overallStat;

  const thisMonthStats = monthlyData[monthlyData.length - 1];
  const todayStats = dailyData[dailyData.length - 1];

  const transactions = await Transaction.find().sort({ createdAt: -1 }).limit(50);

  res.status(200).json({
    totalCustomers,
    yearlyTotalSoldUnits,
    yearlySalesTotal,
    monthlyData,
    salesByCategory,
    thisMonthStats,
    todayStats,
    transactions,
  });
};

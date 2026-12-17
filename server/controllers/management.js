import mongoose from "mongoose";
import User from "../models/User.js";
import Transaction from "../models/Transaction.js";

export const getAdmins = async (req, res) => {
  const admins = await User.find({ role: "admin" });
  res.status(200).json(admins);
};

export const getUserPerformance = async (req, res) => {
  const { id } = req.params;

  const userWithStats = await User.aggregate([
    { $match: { _id: new mongoose.Types.ObjectId(id) } },
    { $project: { password: 0 } }, // select:false doesn't apply inside aggregate()
    {
      $lookup: {
        from: "affiliatestats",
        localField: "_id",
        foreignField: "userId",
        as: "affiliateStats",
      },
    },
    { $unwind: "$affiliateStats" },
  ]);

  if (!userWithStats.length) {
    return res.status(404).json({ message: "No performance data for this user" });
  }

  const sales = await Transaction.find({
    _id: { $in: userWithStats[0].affiliateStats.affiliateSales },
  });

  res.status(200).json({ user: userWithStats[0], sales });
};

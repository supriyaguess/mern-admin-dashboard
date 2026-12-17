import User from "../models/User.js";
import getCountryIso3 from "country-iso-2-to-3";

export const getGeography = async (req, res) => {
  const users = await User.find({ role: "user" }).select("country");

  const counts = {};
  for (const { country } of users) {
    const iso3 = getCountryIso3(country);
    if (iso3) counts[iso3] = (counts[iso3] || 0) + 1;
  }

  res.status(200).json(
    Object.entries(counts).map(([id, value]) => ({ id, value }))
  );
};

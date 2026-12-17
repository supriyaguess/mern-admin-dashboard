import User from "../models/User.js";
import getCountryIso3 from "country-iso-2-to-3";
import { respondCached } from "../lib/cache.js";
import { CACHE_KEYS } from "../services/cacheKeys.js";

const loadGeography = async () => {
  const users = await User.find({ role: "user" }).select("country");

  const counts = {};
  for (const { country } of users) {
    const iso3 = getCountryIso3(country);
    if (iso3) counts[iso3] = (counts[iso3] || 0) + 1;
  }

  return Object.entries(counts).map(([id, value]) => ({ id, value }));
};

export const getGeography = (req, res) => respondCached(req, res, CACHE_KEYS.geography, loadGeography);

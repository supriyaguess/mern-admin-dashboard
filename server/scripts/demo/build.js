// Builds a year of demo store data. It is seeded, so the same end date gives
// the same data every time. Only the amounts and dates are made up; the shapes
// match what the real app writes.
import mongoose from "mongoose";
import { CATALOG, REFUND_RATE } from "./catalog.js";
import { PRODUCT_IMAGES } from "./images.js";
import { FIRST, LAST, PLACES, OCCUPATIONS } from "./people.js";

const DAY_MS = 24 * 60 * 60 * 1000;

// small seeded generator (mulberry32)
const makeRandom = (seed) => {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const pickWeighted = (rand, entries, weightOf) => {
  const total = entries.reduce((s, e) => s + weightOf(e), 0);
  let r = rand() * total;
  for (const e of entries) {
    r -= weightOf(e);
    if (r <= 0) return e;
  }
  return entries[entries.length - 1];
};

const round2 = (n) => Math.round(n * 100) / 100;

export const DEMO_EMAIL_DOMAIN = "demo.shop";

export const buildDemoData = ({ endDate, passwordHash, customers = 400, admins = 5 }) => {
  const rand = makeRandom(20260101);
  const end = Date.parse(`${endDate}T00:00:00Z`);
  const year = new Date(end).getUTCFullYear();
  const start = Date.UTC(year, 0, 1);

  // products: a few best sellers carry most of the volume
  const products = CATALOG.map(([name, category, price, description]) => ({
    _id: new mongoose.Types.ObjectId(),
    name,
    category,
    price,
    description,
    rating: Math.round((3.4 + rand() * 1.5) * 10) / 10,
    supply: Math.floor(10 + rand() * 390),
    ...PRODUCT_IMAGES[name],
  }));
  const ranked = [...products].sort(() => rand() - 0.5);
  // cheaper products also sell more often
const weight = new Map(ranked.map((p, i) => [p._id.toString(), 1 / Math.pow(i + 1, 0.6) / Math.pow(p.price, 0.5)]));

  const makeUser = (i, role) => {
    const first = FIRST[Math.floor(rand() * FIRST.length)];
    const last = LAST[Math.floor(rand() * LAST.length)];
    const [country, , cities] = pickWeighted(rand, PLACES, (p) => p[1]);
    const [city, state] = cities[Math.floor(rand() * cities.length)];
    return {
      _id: new mongoose.Types.ObjectId(),
      name: `${first} ${last}`,
      email: `${first}.${last}.${i}@${DEMO_EMAIL_DOMAIN}`.toLowerCase(),
      password: passwordHash,
      city,
      state,
      country,
      occupation: OCCUPATIONS[Math.floor(rand() * OCCUPATIONS.length)],
      phoneNumber: String(Math.floor(6000000000 + rand() * 3999999999)),
      role,
    };
  };
  const users = Array.from({ length: customers }, (_, i) => makeUser(i, "user"));
  const adminUsers = Array.from({ length: admins }, (_, i) => makeUser(customers + i, "admin"));

  // some customers order far more often than others
  const userEntries = users.map((u) => [u, Math.pow(rand(), 2.2) + 0.02]);

  const orders = [];
  for (let day = start; day <= end; day += DAY_MS) {
    const date = new Date(day);
    const month = date.getUTCMonth();
    const dayOfMonth = date.getUTCDate();
    const progress = (day - start) / (end - start || 1);
    let volume = 45 * (0.85 + 0.3 * progress);
    if ([5, 6].includes((date.getUTCDay() + 6) % 7)) volume *= 1.15; // weekends
    if ((month === 9 && dayOfMonth >= 15) || (month === 10 && dayOfMonth <= 15)) volume *= 1.6; // festive season
    if (month === 11) volume *= 1.2;
    const count = Math.max(5, Math.round(volume * (0.85 + rand() * 0.3)));

    for (let n = 0; n < count; n++) {
      const customer = pickWeighted(rand, userEntries, (e) => e[1])[0];
      const lines = pickWeighted(rand, [[1, 62], [2, 27], [3, 9], [4, 2]], (e) => e[1])[0];
      const items = [];
      for (let l = 0; l < lines; l++) {
        const product = pickWeighted(rand, products, (p) => weight.get(p._id.toString()));
        if (items.some((it) => it.productId.equals(product._id))) continue;
        const qty = rand() < 0.85 ? 1 : rand() < 0.8 ? 2 : 3;
        items.push({ productId: product._id, name: product.name, category: product.category, qty, price: product.price });
      }
      const subtotal = items.reduce((s, it) => s + it.qty * it.price, 0);
      const shipping = subtotal >= 999 ? 0 : 49 + Math.floor(rand() * 51);
      const discount = rand() < 0.1 ? subtotal * (0.05 + rand() * 0.1) : 0;

      const refundRate = REFUND_RATE[items[0].category] ?? 0.05;
      const recent = end - day < 3 * DAY_MS;
      const roll = rand();
      let status = "paid";
      if (roll < refundRate) status = "refunded";
      else if (roll < refundRate + (recent ? 0.25 : 0.015)) status = "pending";

      orders.push({
        _id: new mongoose.Types.ObjectId(),
        userId: String(customer._id),
        customerName: customer.name,
        country: customer.country,
        cost: round2(subtotal + shipping - discount),
        shipping,
        products: items.map((it) => it.productId),
        items,
        status,
        placedAt: new Date(day + (4 + Math.floor(rand() * 15)) * 3600 * 1000 + Math.floor(rand() * 60) * 60000),
      });
    }
  }

  // each admin gets a slice of paid orders as their affiliate sales
  const paid = orders.filter((o) => o.status === "paid");
  const affiliateStats = adminUsers.map((admin) => ({
    userId: admin._id,
    affiliateSales: Array.from({ length: 60 + Math.floor(rand() * 90) }, () => paid[Math.floor(rand() * paid.length)]._id),
  }));

  return { products, users: [...users, ...adminUsers], orders, affiliateStats, year };
};

import Transaction from "../models/Transaction.js";
import User from "../models/User.js";
import { invalidateAfterOrderChange } from "../services/cacheKeys.js";

const SORTABLE_FIELDS = ["_id", "customerName", "cost", "status", "placedAt"];

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// sort query param looks like {"field":"cost","sort":"desc"}
const parseSort = (raw) => {
  if (!raw) return {};
  const { field, sort } = JSON.parse(raw);
  if (!SORTABLE_FIELDS.includes(field)) return {};
  return { [field]: sort === "asc" ? 1 : -1 };
};

const buildSearchFilter = (search) => {
  const term = search.trim();
  if (!term) return {};

  const conditions = [
    { customerName: { $regex: escapeRegex(term), $options: "i" } },
    { userId: { $regex: escapeRegex(term), $options: "i" } },
    { status: { $regex: escapeRegex(term), $options: "i" } },
  ];
  if (!Number.isNaN(Number(term))) conditions.push({ cost: Number(term) });
  return { $or: conditions };
};

export const getTransactions = async (req, res) => {
  const page = Math.max(parseInt(req.query.page) || 0, 0);
  const pageSize = Math.min(Math.max(parseInt(req.query.pageSize) || 20, 1), 100);

  let sort;
  try {
    sort = parseSort(req.query.sort);
    if (!Object.keys(sort).length) sort = { placedAt: -1 };
  } catch {
    return res.status(400).json({ message: "Invalid sort parameter" });
  }

  const filter = buildSearchFilter(req.query.search || "");

  const [transactions, total] = await Promise.all([
    Transaction.find(filter)
      .sort(sort)
      .skip(page * pageSize)
      .limit(pageSize),
    Transaction.countDocuments(filter),
  ]);

  res.status(200).json({ transactions, total });
};

export const createTransaction = async (req, res) => {
  const body = { ...req.body };
  // orders store the customer's name, so look it up when it wasn't sent
  if (!body.customerName && /^[a-f\d]{24}$/i.test(body.userId)) {
    const customer = await User.findById(body.userId).select("name country");
    if (customer) Object.assign(body, { customerName: customer.name, country: customer.country });
  }
  const transaction = await Transaction.create(body);
  await invalidateAfterOrderChange();
  res.status(201).json(transaction);
};

export const deleteTransaction = async (req, res) => {
  const transaction = await Transaction.findByIdAndDelete(req.params.id);
  if (!transaction) return res.status(404).json({ message: "Transaction not found" });
  await invalidateAfterOrderChange();
  res.status(200).json({ message: "Transaction deleted" });
};

import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { invalidateAfterCustomerChange } from "../services/cacheKeys.js";

export const getCustomers = async (req, res) => {
  const customers = await User.find({ role: "user" });
  res.status(200).json(customers);
};

export const createCustomer = async (req, res) => {
  const password = await bcrypt.hash(req.body.password, 12);
  const customer = await User.create({ ...req.body, password, role: "user" });

  await invalidateAfterCustomerChange();
  const { password: _omit, ...rest } = customer.toObject();
  res.status(201).json(rest);
};

export const updateCustomer = async (req, res) => {
  const customer = await User.findOneAndUpdate(
    { _id: req.params.id, role: "user" },
    req.body,
    { new: true, runValidators: true }
  );
  if (!customer) return res.status(404).json({ message: "Customer not found" });
  await invalidateAfterCustomerChange();
  res.status(200).json(customer);
};

export const deleteCustomer = async (req, res) => {
  const customer = await User.findOneAndDelete({ _id: req.params.id, role: "user" });
  if (!customer) return res.status(404).json({ message: "Customer not found" });
  await invalidateAfterCustomerChange();
  res.status(200).json({ message: "Customer deleted" });
};

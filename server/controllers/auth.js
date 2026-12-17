import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  });

const withoutPassword = (user) => {
  const { password, ...rest } = user.toObject();
  return rest;
};

export const register = async (req, res) => {
  const exists = await User.findOne({ email: req.body.email });
  if (exists) return res.status(409).json({ message: "Email already registered" });

  // role is never read from the body; the schema default ("user") applies
  const password = await bcrypt.hash(req.body.password, 12);
  const user = await User.create({ ...req.body, password });

  res.status(201).json({ token: signToken(user), user: withoutPassword(user) });
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select("+password");

  // same response for unknown email and wrong password
  const valid = user && (await bcrypt.compare(password, user.password));
  if (!valid) return res.status(401).json({ message: "Invalid email or password" });

  res.status(200).json({ token: signToken(user), user: withoutPassword(user) });
};

export const me = (req, res) => res.status(200).json(req.user);

// Usage: node scripts/createAdmin.js you@example.com "StrongPass123" "Your Name"
// /auth/register always creates a plain "user", so the first admin is created here.
import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import User from "../models/User.js";

dotenv.config();
const [email, password, name = "Admin"] = process.argv.slice(2);
if (!email || !password) {
  console.error('Usage: node scripts/createAdmin.js <email> <password> ["Name"]');
  process.exit(1);
}
await mongoose.connect(process.env.MONGO_URL);
await User.findOneAndUpdate(
  { email: email.toLowerCase() },
  { name, email: email.toLowerCase(), password: await bcrypt.hash(password, 12), role: "superadmin" },
  { upsert: true, new: true, setDefaultsOnInsert: true }
);
console.log(`superadmin ready: ${email}`);
await mongoose.disconnect();

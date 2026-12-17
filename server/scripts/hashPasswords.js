// Usage: node scripts/hashPasswords.js
// Hashes plaintext passwords left over from the old seed data.
// Safe to re-run: values that already look like bcrypt hashes ("$2...") are skipped.
import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import User from "../models/User.js";

dotenv.config();
await mongoose.connect(process.env.MONGO_URL);

const users = await User.find().select("+password");
let n = 0;
for (const u of users) {
  if (u.password.startsWith("$2")) continue;
  await User.updateOne({ _id: u._id }, { password: await bcrypt.hash(u.password, 10) });
  n++;
}
console.log(`hashed ${n} passwords`);
await mongoose.disconnect();

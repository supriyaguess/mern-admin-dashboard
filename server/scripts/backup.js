// Usage: node scripts/backup.js
// Dumps every collection to backups/<timestamp>/<collection>.json so a reseed
// can be undone by hand. The folder is git-ignored.
import mongoose from "mongoose";
import dotenv from "dotenv";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const backupDatabase = async () => {
  const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "backups", new Date().toISOString().replace(/[:.]/g, "-"));
  fs.mkdirSync(dir, { recursive: true });

  const collections = await mongoose.connection.db.listCollections().toArray();
  for (const { name } of collections) {
    const docs = await mongoose.connection.db.collection(name).find().toArray();
    fs.writeFileSync(path.join(dir, `${name}.json`), JSON.stringify(docs));
    console.log(`backed up ${name}: ${docs.length}`);
  }
  return dir;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  dotenv.config();
  await mongoose.connect(process.env.MONGO_URL);
  console.log("backup written to", await backupDatabase());
  await mongoose.disconnect();
}

import "dotenv/config";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Pool } from "pg";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL is required to run db:seed");

const pool = new Pool({ connectionString: databaseUrl });
try {
  const seed = await readFile(path.join(root, "server/db/seed.sql"), "utf8");
  await pool.query(seed);
  console.log("Database seed applied");
} finally {
  await pool.end();
}

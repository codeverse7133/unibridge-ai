import "dotenv/config";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Pool } from "pg";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL is required to run db:migrate");

const pool = new Pool({ connectionString: databaseUrl });
try {
  const schema = await readFile(path.join(root, "server/db/schema.sql"), "utf8");
  await pool.query(schema);
  console.log("Database schema applied");
} finally {
  await pool.end();
}

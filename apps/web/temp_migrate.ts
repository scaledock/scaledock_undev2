import { config } from "dotenv";
import postgres from "postgres";
import fs from "fs";
import path from "path";

config({ path: ".env.local" });

async function run() {
  const sql = postgres(process.env.DATABASE_URL!);
  const migration = fs.readFileSync(path.join(process.cwd(), "server/db/migrations/0004_ai_insights.sql"), "utf-8");
  
  try {
    await sql.unsafe(migration);
    console.log("Migration successful!");
  } catch (err) {
    console.error("Migration failed:", err);
  } finally {
    await sql.end();
  }
}

run();

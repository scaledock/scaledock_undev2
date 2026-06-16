import postgres from 'postgres';
import 'dotenv/config';

// Load from .env.local
import fs from 'fs';
const envFile = fs.readFileSync('.env.local', 'utf8');
const dbUrlMatch = envFile.match(/DATABASE_URL=(.+)/);
if (!dbUrlMatch) throw new Error("DATABASE_URL not found");
const dbUrl = dbUrlMatch[1].trim();

const client = postgres(dbUrl);

async function run() {
  try {
    await client`CREATE EXTENSION IF NOT EXISTS pgcrypto;`;
    console.log("pgcrypto extension enabled successfully.");
  } catch (e) {
    console.error("Failed:", e);
  } finally {
    process.exit(0);
  }
}
run();

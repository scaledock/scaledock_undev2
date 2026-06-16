const postgres = require('postgres');
const fs = require('fs');
require('dotenv').config({ path: '.env.local' });

async function run() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL missing");
  const sql = postgres(connectionString, { prepare: false });
  const migration = fs.readFileSync('server/db/migrations/0002_profitability_module.sql', 'utf8');
  console.log("Running migration...");
  await sql.unsafe(migration);
  console.log("Migration successful!");
  await sql.end();
}

run().catch(console.error);

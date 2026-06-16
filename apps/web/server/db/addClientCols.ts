import * as dotenv from 'dotenv';
import path from 'path';
// Force load env before importing db
dotenv.config({ path: path.join(process.cwd(), '.env.local') });

import postgres from 'postgres';

async function migrate() {
  console.log("DB URL start:", process.env.DATABASE_URL?.substring(0, 20));
  
  if (!process.env.DATABASE_URL) {
    throw new Error("Missing DATABASE_URL");
  }
  
  const sql = postgres(process.env.DATABASE_URL, { max: 1 });
  
  try {
    console.log("Adding provides_ads_service and ad_spend_budget to clients table...");
    
    // Add columns if they don't exist
    await sql`
      ALTER TABLE clients 
      ADD COLUMN IF NOT EXISTS provides_ads_service BOOLEAN DEFAULT false,
      ADD COLUMN IF NOT EXISTS ad_spend_budget INTEGER DEFAULT 0;
    `;
    
    console.log("Migration successful!");
  } catch (error) {
    console.error("Migration failed:", error);
  } finally {
    await sql.end();
  }
}

migrate();

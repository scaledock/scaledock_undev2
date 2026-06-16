import { sql } from 'drizzle-orm';
import { db } from './server/db';
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

async function main() {
  console.log("Starting settings migration...");
  
  try {
    // Add legal_entity to agencies
    await db.execute(sql`
      ALTER TABLE agencies ADD COLUMN IF NOT EXISTS legal_entity TEXT;
    `);
    console.log("Added legal_entity to agencies");

    // Add address to agencies
    await db.execute(sql`
      ALTER TABLE agencies ADD COLUMN IF NOT EXISTS address TEXT;
    `);
    console.log("Added address to agencies");

    console.log("Migration completed successfully!");
  } catch (error) {
    console.error("Migration failed:", error);
  }
  process.exit(0);
}

main();

import { db } from './server/db';
import { sql } from 'drizzle-orm';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

async function main() {
  try {
    console.log("Starting clients migration...");
    
    await db.execute(sql`
      ALTER TABLE clients ADD COLUMN IF NOT EXISTS contact_phone TEXT;
    `);

    console.log("Successfully migrated clients table.");
    process.exit(0);
  } catch (error) {
    console.error("Migration failed:", error);
    process.exit(1);
  }
}

main();

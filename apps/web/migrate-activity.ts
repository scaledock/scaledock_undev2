import { db } from './server/db';
import { sql } from 'drizzle-orm';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

async function main() {
  try {
    console.log("Starting Dashboard Revamp migration...");
    
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS activity_logs (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        action_type TEXT NOT NULL,
        entity_id UUID NOT NULL,
        entity_type TEXT NOT NULL,
        description TEXT NOT NULL,
        link TEXT,
        created_at TIMESTAMP DEFAULT now()
      );
    `);

    console.log("Successfully migrated activity_logs table.");
    process.exit(0);
  } catch (error) {
    console.error("Migration failed:", error);
    process.exit(1);
  }
}

main();

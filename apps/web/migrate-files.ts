import { db } from './server/db';
import { sql } from 'drizzle-orm';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

async function main() {
  try {
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS client_folders (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        agency_id UUID NOT NULL REFERENCES agencies(id),
        client_id UUID NOT NULL REFERENCES clients(id),
        name TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT now()
      );
    `);

    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS client_files (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        folder_id UUID NOT NULL REFERENCES client_folders(id),
        agency_id UUID NOT NULL REFERENCES agencies(id),
        client_id UUID NOT NULL REFERENCES clients(id),
        name TEXT NOT NULL,
        url TEXT NOT NULL,
        size TEXT,
        type TEXT,
        created_at TIMESTAMP DEFAULT now()
      );
    `);

    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS client_discussions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        agency_id UUID NOT NULL REFERENCES agencies(id),
        client_id UUID NOT NULL REFERENCES clients(id),
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        status TEXT DEFAULT 'Open',
        created_at TIMESTAMP DEFAULT now()
      );
    `);

    console.log("Successfully created new tables for files and discussions.");
    process.exit(0);
  } catch (error) {
    console.error("Failed:", error);
    process.exit(1);
  }
}

main();

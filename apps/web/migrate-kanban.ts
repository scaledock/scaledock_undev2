import { db } from './server/db';
import { sql } from 'drizzle-orm';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

async function main() {
  try {
    console.log("Starting Kanban migration...");
    
    // Modify projects
    await db.execute(sql`
      ALTER TABLE projects 
      ADD COLUMN IF NOT EXISTS start_date TIMESTAMP,
      ADD COLUMN IF NOT EXISTS owner_id UUID REFERENCES users(id);
    `);

    // Modify tasks
    await db.execute(sql`
      ALTER TABLE tasks 
      ADD COLUMN IF NOT EXISTS priority TEXT DEFAULT 'Medium' NOT NULL,
      ADD COLUMN IF NOT EXISTS sort_order INTEGER DEFAULT 0 NOT NULL,
      ADD COLUMN IF NOT EXISTS checklist JSONB DEFAULT '[]'::jsonb;
    `);

    // Create task_assignees
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS task_assignees (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        created_at TIMESTAMP DEFAULT now()
      );
    `);

    // Create task_comments
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS task_comments (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        content TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT now(),
        updated_at TIMESTAMP DEFAULT now()
      );
    `);

    console.log("Successfully migrated Kanban schema.");
    process.exit(0);
  } catch (error) {
    console.error("Migration failed:", error);
    process.exit(1);
  }
}

main();

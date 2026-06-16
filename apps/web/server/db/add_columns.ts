import { db } from './index';
import { sql } from 'drizzle-orm';

async function main() {
  try {
    await db.execute(sql`ALTER TABLE "team_invitations" ADD COLUMN IF NOT EXISTS "personal_email" text;`);
    await db.execute(sql`ALTER TABLE "team_invitations" ADD COLUMN IF NOT EXISTS "personal_phone" text;`);
    await db.execute(sql`ALTER TABLE "team_invitations" ADD COLUMN IF NOT EXISTS "gender" text;`);
    await db.execute(sql`ALTER TABLE "team_invitations" ADD COLUMN IF NOT EXISTS "personal_address" text;`);
    await db.execute(sql`ALTER TABLE "team_invitations" ADD COLUMN IF NOT EXISTS "emergency_contact_name" text;`);
    await db.execute(sql`ALTER TABLE "team_invitations" ADD COLUMN IF NOT EXISTS "emergency_contact_phone" text;`);
    await db.execute(sql`ALTER TABLE "team_invitations" ADD COLUMN IF NOT EXISTS "internal_notes" text;`);
    console.log("Columns added successfully!");
  } catch (e) {
    console.error("Error adding columns:", e);
  }
  process.exit(0);
}

main();

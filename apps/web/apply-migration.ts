import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

async function run() {
  console.log("Applying manual migration...");
  // Use port 5432 instead of 6543 to avoid IPv6 pooler issues
  const connectionString = process.env.DATABASE_URL!.replace(':6543/', ':5432/');
  const client = postgres(connectionString, { prepare: false });
  const db = drizzle(client);

  await db.execute(sql.raw(`
    ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "source" text;
    ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "contact_name" text;
    ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "contact_email" text;
    ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "contact_phone" text;
    ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "notes" text;
    ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "estimated_close_date" timestamp;
    ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "assigned_to" uuid;

    DO $$ BEGIN
     ALTER TABLE "leads" ADD CONSTRAINT "leads_assigned_to_users_id_fk" FOREIGN KEY ("assigned_to") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
    EXCEPTION
     WHEN duplicate_object THEN null;
    END $$;
  `));
  console.log("Migration applied successfully!");
  process.exit(0);
}
run().catch((err) => {
  console.error(err);
  process.exit(1);
});

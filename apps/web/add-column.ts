import * as dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
import { sql } from "drizzle-orm";
import { db } from "./server/db";

async function main() {
  try {
    console.log("Adding columns to agencies...");
    await db.execute(sql`ALTER TABLE "agencies" ADD COLUMN IF NOT EXISTS "plan" text DEFAULT 'trial';`);
    await db.execute(sql`ALTER TABLE "agencies" ADD COLUMN IF NOT EXISTS "billing_email" text;`);
    await db.execute(sql`ALTER TABLE "agencies" ADD COLUMN IF NOT EXISTS "trial_ends_at" timestamp;`);
    await db.execute(sql`ALTER TABLE "agencies" ADD COLUMN IF NOT EXISTS "subscription_ends_at" timestamp;`);
    await db.execute(sql`ALTER TABLE "agencies" ADD COLUMN IF NOT EXISTS "subscription_id" text;`);
    await db.execute(sql`ALTER TABLE "agencies" ADD COLUMN IF NOT EXISTS "subscription_status" text;`);
    await db.execute(sql`ALTER TABLE "agencies" ADD COLUMN IF NOT EXISTS "razorpay_customer_id" text;`);
    await db.execute(sql`ALTER TABLE "agencies" ADD COLUMN IF NOT EXISTS "legal_entity" text;`);
    await db.execute(sql`ALTER TABLE "agencies" ADD COLUMN IF NOT EXISTS "address" text;`);

    console.log("Done.");
  } catch (error) {
    console.error("DB Error:", error);
  }
  process.exit(0);
}
main();

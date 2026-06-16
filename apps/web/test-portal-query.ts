import * as dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
import { sql } from "drizzle-orm";
import { db } from "./server/db";

async function main() {
  try {
    const res = await db.execute(sql`select "id", "name", "logo_url", "primary_color", "secondary_color", "website", "support_email", "timezone", "gst_number", "plan", "billing_email", "trial_ends_at", "subscription_ends_at", "subscription_id", "subscription_status", "razorpay_customer_id", "legal_entity", "address", "created_at", "updated_at" from "agencies" limit 1;`);
    console.log("Success! Fetched agencies.");
  } catch (error) {
    console.error("DB Error:", error);
  }
  process.exit(0);
}
main();

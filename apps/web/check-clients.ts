import * as dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
import { db } from "./server/db";
import { sql } from "drizzle-orm";

async function main() {
  try {
    const res = await db.execute(sql`SELECT id, name, clerk_id, email, agency_id, created_at FROM users WHERE clerk_id = 'user_3E8PQAQ3hpZziH7ksyfDPeyzpUh';`);
    console.log("Clients for agency:", JSON.stringify(res, null, 2));
  } catch (error) {
    console.error("DB Error:", error);
  }
  process.exit(0);
}
main();

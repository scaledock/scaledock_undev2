import * as dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
import { sql } from "drizzle-orm";
import { db } from "./server/db";

async function main() {
  try {
    const res = await db.execute(sql`select "id", "agency_id", "email", "name", "role", "role_id", "department_id", "employment_type", "job_title", "status", "created_at", "updated_at" from "team_invitations" where "email" = 'hodanoj319@fanchatu.com'`);
    console.log("Success!", res);
  } catch (error) {
    console.error("DB Error:", error);
  }
  process.exit(0);
}
main();

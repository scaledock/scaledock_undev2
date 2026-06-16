import { db } from './server/db';
import { sql } from 'drizzle-orm';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

async function main() {
  try {
    await db.execute(sql`UPDATE client_invitations SET email = TRIM(LOWER(email));`);
    console.log("Successfully trimmed emails in database.");
    process.exit(0);
  } catch (error) {
    console.error("Failed:", error);
    process.exit(1);
  }
}

main();

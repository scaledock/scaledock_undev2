import { db } from './server/db';
import { client_invitations } from './server/db/schema';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

async function main() {
  const invites = await db.select().from(client_invitations);
  console.log("All invites:", invites);
  process.exit(0);
}

main();

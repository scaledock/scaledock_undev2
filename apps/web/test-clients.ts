import { config } from "dotenv";
config({ path: ".env.local" });
import { db } from "./server/db";
import { clients } from "./server/db/schema";

async function run() {
  const allClients = await db.select().from(clients);
  console.log(allClients.map(c => c.name));
  process.exit(0);
}
run();

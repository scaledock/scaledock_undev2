import { config } from "dotenv";
config({ path: ".env.local" });
import { db } from "./server/db";
import { roles } from "./server/db/schema";

async function run() {
  const allRoles = await db.select().from(roles);
  console.log(allRoles.map(r => ({ id: r.id, name: r.name })));
  process.exit(0);
}
run();

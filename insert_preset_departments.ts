import { db } from "./apps/web/server/db";
import { departments } from "./apps/web/server/db/schema";
import { isNull } from "drizzle-orm";

async function run() {
  const existing = await db.select().from(departments).where(isNull(departments.agency_id));
  const presets = ["Design", "Development", "Marketing", "Sales", "Operations", "HR", "Finance", "Management"];
  
  for (const preset of presets) {
    if (!existing.find(e => e.name === preset)) {
      console.log("Inserting preset department:", preset);
      await db.insert(departments).values({ name: preset, agency_id: null });
    }
  }
  console.log("Done inserting preset departments.");
  process.exit(0);
}

run().catch(console.error);

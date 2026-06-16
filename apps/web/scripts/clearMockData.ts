import { db } from '../server/db/index';
import { users, agency_overhead, tool_costs, team_salary_allocations, client_revenue_entries, client_misc_costs, profitability_alerts } from '../server/db/schema';
import * as dotenv from 'dotenv';
import path from 'path';
import { eq, or, isNotNull } from 'drizzle-orm';

dotenv.config({ path: path.join(__dirname, '../.env.local') });

async function run() {
  console.log("Clearing mock profitability data...");
  
  await db.delete(client_revenue_entries);
  await db.delete(client_misc_costs);
  await db.delete(team_salary_allocations);
  await db.delete(agency_overhead);
  await db.delete(tool_costs);
  await db.delete(profitability_alerts);
  
  // Reset salaries
  await db.update(users).set({ salary_inr: null }).where(isNotNull(users.salary_inr));
  
  console.log("All mock data deleted. You can now enter real data from the UI.");
}

run().catch(console.error).finally(() => process.exit(0));

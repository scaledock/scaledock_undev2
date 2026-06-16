import { db } from '../server/db/index';
import { users, agencies, client_revenue_entries } from '../server/db/schema';
import { eq } from 'drizzle-orm';
import * as dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../.env.local') });

async function run() {
  const me = await db.select().from(users).where(eq(users.email, 'anamahmedtech@gmail.com'));
  const myAgencyId = me[0]?.agency_id;
  console.log('My Agency:', myAgencyId);
  const rev = await db.select().from(client_revenue_entries);
  console.log('Rev Agency:', rev[0]?.agencyId);

  if (myAgencyId && rev[0]?.agencyId && myAgencyId !== rev[0]?.agencyId) {
    console.log("Mismatch! Updating all profitability data to match my agency...");
    
    const { agency_overhead, tool_costs, team_salary_allocations, client_misc_costs, clients } = await import('../server/db/schema');
    
    const myClients = await db.select().from(clients).where(eq(clients.agency_id, myAgencyId));
    if (myClients.length > 0) {
      await db.update(client_revenue_entries).set({ agencyId: myAgencyId, clientId: myClients[0].id });
      await db.update(client_misc_costs).set({ agencyId: myAgencyId, clientId: myClients[0].id });
      await db.update(team_salary_allocations).set({ agencyId: myAgencyId, clientId: myClients[0].id });
      
      await db.update(agency_overhead).set({ agencyId: myAgencyId });
      await db.update(tool_costs).set({ agencyId: myAgencyId });
      console.log("Data migrated to my agency.");
    } else {
      console.log("I have no clients to assign data to!");
    }
  } else {
    console.log("Agency matches, data is present.");
  }
}

run().catch(console.error).finally(() => process.exit(0));

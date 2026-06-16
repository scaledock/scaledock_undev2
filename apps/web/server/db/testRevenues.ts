import * as dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(process.cwd(), '.env.local') });

async function run() {
  const { db } = await import('./index');
  const { client_revenue_entries, clients } = await import('./schema');
  
  try {
    const revs = await db.select().from(client_revenue_entries);
    console.log("Revenues:", revs);
    
    const cls = await db.select().from(clients);
    console.log("Clients:", cls.map((c: any) => ({ name: c.name, budget: c.monthly_budget })));
  } catch (error) {
    console.error("Test failed with error:");
    console.error(error);
  }
}
run();

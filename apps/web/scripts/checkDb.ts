import { db } from '../server/db/index';
import { clients, client_revenue_entries } from '../server/db/schema';
import * as dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../.env.local') });

async function run() {
  const c = await db.select().from(clients);
  console.log('Clients:', c.map(x => ({id: x.id, status: x.status})));
  const rev = await db.select().from(client_revenue_entries);
  console.log('Revs:', rev.map(x => ({cId: x.clientId, amt: x.amountInr, month: x.month})));
}

run().catch(console.error).finally(() => process.exit(0));

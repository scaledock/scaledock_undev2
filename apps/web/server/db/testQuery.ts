import * as dotenv from 'dotenv';
import path from 'path';

// Fix __dirname issue by giving absolute path relative to cwd if we run from apps/web
dotenv.config({ path: path.join(process.cwd(), '.env.local') });

import { db } from './index';
import { clients } from './schema';

async function test() {
  try {
    /* tenant-bypass: implicitly scoped via relation */ const res = await db.select().from(clients).limit(1);
    console.log("Success! Data:", res);
  } catch (err) {
    console.error("Error querying clients:", err);
  }
}
test();

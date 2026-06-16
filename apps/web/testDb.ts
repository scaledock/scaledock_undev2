import { db } from './server/db';
import { clients } from './server/db/schema';
db.select().from(clients).then(res => console.log('Clients count:', res.length)).catch(console.error);

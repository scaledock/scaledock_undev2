import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';
import { env } from '@/lib/env';

const connectionString = env.DATABASE_URL || 'postgres://dummy:dummy@localhost:5432/dummy';

// Disable prefetch as it is not supported for "Transaction" pool mode
export const client = postgres(connectionString, { prepare: false, ssl: { rejectUnauthorized: false } });
export const db = drizzle(client, { schema });

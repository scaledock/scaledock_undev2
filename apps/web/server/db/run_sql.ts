import { config } from 'dotenv';
config({ path: '.env.local' });
import { env } from '../../lib/env';
import postgres from 'postgres';
import fs from 'fs';

const connectionString = env.DATABASE_URL;
const sql = postgres(connectionString, { max: 1, ssl: { rejectUnauthorized: false } });

async function main() {
  const filePath = process.argv[2];
  if (!filePath) {
    throw new Error('Please provide a file path');
  }
  const content = fs.readFileSync(filePath, 'utf8');
  await sql.unsafe(content);
  console.log('SQL executed successfully!');
  process.exit(0);
}

main().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});

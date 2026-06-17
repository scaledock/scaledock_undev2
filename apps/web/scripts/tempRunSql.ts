import postgres from 'postgres';
import fs from 'fs';
import * as dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../.env') });
dotenv.config({ path: path.join(__dirname, '../.env.local') });

async function run() {
  const sql = fs.readFileSync(process.argv[2], 'utf-8');
  const sqlClient = postgres(process.env.DATABASE_URL!, { prepare: false, ssl: { rejectUnauthorized: false } });
  
  try {
    console.log('Connected. Running SQL...');
    await sqlClient.unsafe(sql);
    console.log('Success!');
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await sqlClient.end();
  }
}

run();

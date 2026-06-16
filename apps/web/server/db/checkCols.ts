import postgres from 'postgres';
import * as dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../.env.local') });

async function run() {
  const sql = postgres(process.env.DATABASE_URL!);
  
  try {
    const res = await sql`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'clients';
    `;
    
    console.log("Columns in clients table:");
    res.forEach(r => console.log(r.column_name));
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await sql.end();
  }
}

run();

import postgres from 'postgres';
const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/scaledock';
const client = postgres(connectionString);
async function run() {
    try {
        const res = await client `
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'users';
    `;
        console.log("Users columns:", res.map(r => r.column_name));
    }
    catch (e) {
        console.error(e);
    }
    process.exit(0);
}
run();

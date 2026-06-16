require('dotenv').config({path: '.env.local'});
const postgres = require('postgres');
const sql = postgres(process.env.DATABASE_URL);
sql`SELECT id, name, monthly_budget FROM clients`.then(r => {
  console.log(r);
  process.exit(0);
});

import postgres from 'postgres';

const client = postgres('postgresql://postgres.oyyjujfczymhnzvlsolz:anamahmed636@aws-1-ap-northeast-1.pooler.supabase.com:6543/postgres');

async function run() {
  try {
    const res = await client`SELECT table_name, column_name FROM information_schema.columns WHERE table_schema = 'public'`;
    console.log(JSON.stringify(res));
  } catch (e) {
    console.error(e);
  } finally {
    process.exit(0);
  }
}
run();

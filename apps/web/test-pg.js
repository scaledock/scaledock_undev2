import postgres from 'postgres';
const client = postgres('postgresql://postgres.oyyjujfczymhnzvlsolz:anamahmed636@aws-1-ap-northeast-1.pooler.supabase.com:6543/postgres');

async function run() {
  try {
    const res = await client`SELECT current_setting('app.current_agency_id', true)::uuid`;
    console.log(res);
  } catch (e) {
    console.error(e);
  } finally {
    process.exit(0);
  }
}
run();

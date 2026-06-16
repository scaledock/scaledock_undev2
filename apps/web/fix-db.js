import postgres from 'postgres';
const client = postgres('postgresql://postgres.oyyjujfczymhnzvlsolz:anamahmed636@aws-1-ap-northeast-1.pooler.supabase.com:6543/postgres');

async function run() {
  try {
    await client`ALTER TABLE "agencies" ADD COLUMN IF NOT EXISTS "ai_data_consent" boolean DEFAULT false`;
    console.log("Added ai_data_consent to agencies");
  } catch (e) {
    console.error("Failed:", e);
  } finally {
    process.exit(0);
  }
}
run();

import { client } from './server/db/index.js';

async function runRLS() {
  try {
    await client`ALTER TABLE "ai_provider_config" ENABLE ROW LEVEL SECURITY;`;
    console.log("RLS enabled.");
    await client`
      CREATE POLICY "Enable ALL for users based on agency_id" 
      ON "ai_provider_config" 
      AS PERMISSIVE 
      FOR ALL 
      TO public 
      USING ((auth.uid() IN ( SELECT users.id FROM users WHERE (users.agency_id = ai_provider_config.agency_id))));
    `;
    console.log("Policy created.");
  } catch (e: any) {
    if (e.message.includes('already exists')) {
      console.log('Policy already exists.');
    } else {
      console.error(e);
    }
  } finally {
    process.exit(0);
  }
}

runRLS();

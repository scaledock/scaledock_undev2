import { client } from './server/db/index.js';

async function updateSchema() {
  try {
    await client`ALTER TABLE "agencies" ADD COLUMN IF NOT EXISTS "onboarding_completed" boolean DEFAULT false NOT NULL;`;
    await client`ALTER TABLE "agencies" ADD COLUMN IF NOT EXISTS "onboarding_steps_completed" text[] DEFAULT '{}'::text[];`;
    console.log("Schema updated.");
  } catch (e) {
    console.error(e);
  } finally {
    process.exit(0);
  }
}

updateSchema();

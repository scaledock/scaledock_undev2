import { client } from '../server/db';

async function main() {
  try {
    console.log('Running query...');
    await client`
      CREATE TABLE IF NOT EXISTS "ai_provider_config" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "agency_id" uuid NOT NULL REFERENCES "agencies"("id") ON DELETE CASCADE UNIQUE,
        "provider" text NOT NULL DEFAULT 'groq',
        "encrypted_api_key" text NOT NULL,
        "is_active" boolean NOT NULL DEFAULT false,
        "tested_at" timestamp,
        "created_at" timestamp NOT NULL DEFAULT now(),
        "updated_at" timestamp NOT NULL DEFAULT now()
      );
    `;
    console.log('Table created successfully');
    process.exit(0);
  } catch (error) {
    console.error('Failed to create table:', error);
    process.exit(1);
  }
}

main();

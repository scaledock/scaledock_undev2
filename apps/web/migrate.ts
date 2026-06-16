import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
import postgres from 'postgres';
const sql = postgres(process.env.DATABASE_URL!);

async function main() {
  console.log("Running manual SQL migrations for Team Management...");

  // 1. Alter users table
  await sql`
    ALTER TABLE "users" 
    ADD COLUMN IF NOT EXISTS "personal_email" text,
    ADD COLUMN IF NOT EXISTS "personal_phone" text,
    ADD COLUMN IF NOT EXISTS "date_of_birth" timestamp,
    ADD COLUMN IF NOT EXISTS "gender" text,
    ADD COLUMN IF NOT EXISTS "personal_address" text,
    ADD COLUMN IF NOT EXISTS "profile_photo_url" text,
    ADD COLUMN IF NOT EXISTS "emergency_contact_name" text,
    ADD COLUMN IF NOT EXISTS "emergency_contact_phone" text,
    ADD COLUMN IF NOT EXISTS "department_id" uuid,
    ADD COLUMN IF NOT EXISTS "employment_type" text,
    ADD COLUMN IF NOT EXISTS "job_title" text,
    ADD COLUMN IF NOT EXISTS "reporting_manager_id" uuid,
    ADD COLUMN IF NOT EXISTS "date_of_joining" timestamp,
    ADD COLUMN IF NOT EXISTS "status" text DEFAULT 'Active' NOT NULL,
    ADD COLUMN IF NOT EXISTS "internal_notes" text;
  `;
  console.log("Updated users table");

  // 2. Alter team_invitations table
  await sql`
    ALTER TABLE "team_invitations"
    ADD COLUMN IF NOT EXISTS "department_id" uuid,
    ADD COLUMN IF NOT EXISTS "employment_type" text,
    ADD COLUMN IF NOT EXISTS "job_title" text;
  `;
  console.log("Updated team_invitations table");

  // 3. Create departments table
  await sql`
    CREATE TABLE IF NOT EXISTS "departments" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
      "agency_id" uuid REFERENCES "agencies"("id") ON DELETE CASCADE,
      "name" text NOT NULL,
      "created_at" timestamp DEFAULT now()
    );
  `;
  console.log("Created departments table");

  // 4. Create team_salary table
  await sql`
    CREATE TABLE IF NOT EXISTS "team_salary" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
      "user_id" uuid REFERENCES "users"("id") ON DELETE CASCADE NOT NULL,
      "agency_id" uuid REFERENCES "agencies"("id") ON DELETE CASCADE NOT NULL,
      "salary_type" text NOT NULL,
      "monthly_amount" integer,
      "hourly_rate" integer,
      "project_rate" integer,
      "payment_mode" text,
      "bank_account_number_encrypted" text,
      "ifsc_code" text,
      "upi_id" text,
      "pan_number_encrypted" text,
      "tds_applicable" boolean DEFAULT false,
      "effective_from" timestamp DEFAULT now() NOT NULL,
      "created_at" timestamp DEFAULT now()
    );
  `;
  console.log("Created team_salary table");

  // 5. Create client_time_allocation table
  await sql`
    CREATE TABLE IF NOT EXISTS "client_time_allocation" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
      "user_id" uuid REFERENCES "users"("id") ON DELETE CASCADE NOT NULL,
      "client_id" uuid REFERENCES "clients"("id") ON DELETE CASCADE NOT NULL,
      "agency_id" uuid REFERENCES "agencies"("id") ON DELETE CASCADE NOT NULL,
      "month" timestamp NOT NULL,
      "allocation_percentage" integer NOT NULL,
      "calculated_cost" integer DEFAULT 0 NOT NULL,
      "is_overridden" boolean DEFAULT false NOT NULL,
      "override_amount" integer,
      "created_at" timestamp DEFAULT now(),
      "updated_at" timestamp DEFAULT now()
    );
  `;
  console.log("Created client_time_allocation table");

  // 6. Create team_audit_log table
  await sql`
    CREATE TABLE IF NOT EXISTS "team_audit_log" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
      "agency_id" uuid REFERENCES "agencies"("id") ON DELETE CASCADE NOT NULL,
      "actor_id" uuid REFERENCES "users"("id") NOT NULL,
      "target_user_id" uuid REFERENCES "users"("id") NOT NULL,
      "action" text NOT NULL,
      "changes_json" json,
      "created_at" timestamp DEFAULT now()
    );
  `;
  console.log("Created team_audit_log table");

  console.log("Manual SQL migrations applied successfully!");
  process.exit(0);
}

main().catch((err) => {
  console.error("Migration failed", err);
  process.exit(1);
});

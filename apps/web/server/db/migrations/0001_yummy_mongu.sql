CREATE TABLE "ai_provider_config" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"agency_id" uuid NOT NULL,
	"provider" text DEFAULT 'groq' NOT NULL,
	"encrypted_api_key" text NOT NULL,
	"is_active" boolean DEFAULT false NOT NULL,
	"tested_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "ai_provider_config_agency_id_unique" UNIQUE("agency_id")
);
--> statement-breakpoint
CREATE TABLE "ai_usage_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"agency_id" uuid NOT NULL,
	"used_at" timestamp DEFAULT now() NOT NULL,
	"tokens_used" integer,
	"model" text
);
--> statement-breakpoint
CREATE TABLE "audit_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"agency_id" uuid NOT NULL,
	"user_id" text NOT NULL,
	"action" text NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
ALTER TABLE "team_invitations" ADD COLUMN "personal_email" text;--> statement-breakpoint
ALTER TABLE "team_invitations" ADD COLUMN "personal_phone" text;--> statement-breakpoint
ALTER TABLE "team_invitations" ADD COLUMN "gender" text;--> statement-breakpoint
ALTER TABLE "team_invitations" ADD COLUMN "personal_address" text;--> statement-breakpoint
ALTER TABLE "team_invitations" ADD COLUMN "emergency_contact_name" text;--> statement-breakpoint
ALTER TABLE "team_invitations" ADD COLUMN "emergency_contact_phone" text;--> statement-breakpoint
ALTER TABLE "team_invitations" ADD COLUMN "internal_notes" text;--> statement-breakpoint
ALTER TABLE "ai_provider_config" ADD CONSTRAINT "ai_provider_config_agency_id_agencies_id_fk" FOREIGN KEY ("agency_id") REFERENCES "public"."agencies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_usage_logs" ADD CONSTRAINT "ai_usage_logs_agency_id_agencies_id_fk" FOREIGN KEY ("agency_id") REFERENCES "public"."agencies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_agency_id_agencies_id_fk" FOREIGN KEY ("agency_id") REFERENCES "public"."agencies"("id") ON DELETE cascade ON UPDATE no action;
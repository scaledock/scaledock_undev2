ALTER TABLE "agencies" ADD COLUMN "dunning_status" text DEFAULT 'none';
ALTER TABLE "agencies" ADD COLUMN "dunning_updated_at" timestamp;

ALTER TABLE "invoices" ADD COLUMN "subscription_id" text;
ALTER TABLE "invoices" ADD COLUMN "billing_reason" text;
ALTER TABLE "invoices" ADD COLUMN "hosted_invoice_url" text;

CREATE TABLE IF NOT EXISTS "webhook_events" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "event_id" text NOT NULL UNIQUE,
  "event_type" text NOT NULL,
  "processed_at" timestamp DEFAULT now(),
  "status" text DEFAULT 'processed' NOT NULL,
  "error_message" text
);

CREATE TABLE invoice_sequences (
  agency_id UUID NOT NULL,
  financial_year TEXT NOT NULL,
  last_number INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (agency_id, financial_year)
);

ALTER TABLE "agencies" ADD COLUMN "gst_state_code" text DEFAULT '27' NOT NULL;

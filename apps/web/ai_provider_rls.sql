-- RLS for ai_provider_config
ALTER TABLE "ai_provider_config" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable ALL for users based on agency_id" 
ON "ai_provider_config" 
AS PERMISSIVE 
FOR ALL 
TO public 
USING ((auth.uid() IN ( SELECT users.id FROM users WHERE (users.agency_id = ai_provider_config.agency_id))));

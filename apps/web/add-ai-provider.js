const fs = require('fs');
fs.appendFileSync('C:/anam files/ScaleDock Anti v1/apps/web/server/db/schema.ts', `
export const ai_provider_config = pgTable("ai_provider_config", {
  id: uuid("id").primaryKey().defaultRandom(),
  agency_id: uuid("agency_id").references(() => agencies.id, { onDelete: 'cascade' }).notNull().unique(),
  provider: text("provider").notNull().default('groq'), // 'groq' | 'openai' | 'gemini'
  encrypted_api_key: text("encrypted_api_key").notNull(),
  is_active: boolean("is_active").notNull().default(false),
  tested_at: timestamp("tested_at"),
  created_at: timestamp("created_at").defaultNow().notNull(),
  updated_at: timestamp("updated_at").defaultNow().notNull(),
});
`);

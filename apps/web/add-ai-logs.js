const fs = require('fs');
fs.appendFileSync('C:/anam files/ScaleDock Anti v1/apps/web/server/db/schema.ts', `
export const ai_usage_logs = pgTable("ai_usage_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  agency_id: uuid("agency_id").references(() => agencies.id, { onDelete: 'cascade' }).notNull(),
  used_at: timestamp("used_at").defaultNow().notNull(),
  tokens_used: integer("tokens_used"),
  model: text("model"),
});
`);

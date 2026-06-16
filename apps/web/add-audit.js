const fs = require('fs');
fs.appendFileSync('C:/anam files/ScaleDock Anti v1/apps/web/server/db/schema.ts', `
export const audit_logs = pgTable("audit_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  agency_id: uuid("agency_id").references(() => agencies.id, { onDelete: 'cascade' }).notNull(),
  user_id: text("user_id").notNull(),
  action: text("action").notNull(),
  created_at: timestamp("created_at").defaultNow(),
});
`);

const fs = require('fs');
const path = 'C:/anam files/ScaleDock Anti v1/apps/web/server/db/schema.ts';
let content = fs.readFileSync(path, 'utf8');

// Add onboarding fields to agencies table
const agenciesTarget = `  created_at: timestamp('created_at').defaultNow(),`;
const agenciesReplacement = `  onboarding_completed: boolean('onboarding_completed').notNull().default(false),
  onboarding_steps_completed: text('onboarding_steps_completed').array().default([]),
  created_at: timestamp('created_at').defaultNow(),`;

if (!content.includes('onboarding_completed: boolean')) {
  content = content.replace(agenciesTarget, agenciesReplacement);
  fs.writeFileSync(path, content);
}

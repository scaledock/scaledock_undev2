const fs = require('fs');
const path = 'C:/anam files/ScaleDock Anti v1/apps/web/server/routers/aiInsights.ts';
let content = fs.readFileSync(path, 'utf8');

// Add imports
if (!content.includes("ai_provider_config")) {
  content = content.replace("import { ai_insights, agencies, ai_usage_logs } from '../db/schema';", "import { ai_insights, agencies, ai_usage_logs, ai_provider_config } from '../db/schema';");
}
if (!content.includes("import { decrypt }")) {
  content = content.replace("import { env } from '@/lib/env';", "import { env } from '@/lib/env';\nimport { decrypt } from '../../lib/encryption';");
}

// Modify generateInsights
const targetSection = `      const safeSnapshot = sanitizeForAI(snapshot);
      
      let summary = { title: 'Summary Generation Failed', body: 'The AI was unable to generate a summary for this week.' };`;

const replacementSection = `      const safeSnapshot = sanitizeForAI(snapshot);
      
      const aiConfig = await db.query.ai_provider_config.findFirst({
        where: and(
          eq(ai_provider_config.agency_id, ctx.agencyId),
          eq(ai_provider_config.is_active, true)
        )
      });
      
      let apiKey: string | undefined = undefined;
      let aiProvider: string | undefined = undefined;
      
      if (aiConfig) {
        apiKey = decrypt(aiConfig.encrypted_api_key);
        aiProvider = aiConfig.provider;
      }
      
      let summary = { title: 'Summary Generation Failed', body: 'The AI was unable to generate a summary for this week.' };`;

content = content.replace(targetSection, replacementSection);

const oldPromiseAll = `        const results = await Promise.allSettled([
          generateWeeklySummary(safeSnapshot as any),
          detectAnomalies(safeSnapshot as any),
          generateRecommendations(safeSnapshot as any)
        ]);

        await db.insert(ai_usage_logs).values({
          agency_id: ctx.agencyId,
          model: 'llama-3.3-70b-versatile',
        });`;

const newPromiseAll = `        const results = await Promise.allSettled([
          generateWeeklySummary(safeSnapshot as any, apiKey, aiProvider),
          detectAnomalies(safeSnapshot as any, apiKey, aiProvider),
          generateRecommendations(safeSnapshot as any, apiKey, aiProvider)
        ]);

        const usedModel = aiProvider === 'openai' ? 'gpt-4o' : aiProvider === 'gemini' ? 'gemini-1.5-flash' : 'llama-3.3-70b-versatile';
        await db.insert(ai_usage_logs).values({
          agency_id: ctx.agencyId,
          model: usedModel,
        });`;

content = content.replace(oldPromiseAll, newPromiseAll);

fs.writeFileSync(path, content);

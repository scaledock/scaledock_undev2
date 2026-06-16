const fs = require('fs');
const path = 'C:/anam files/ScaleDock Anti v1/apps/web/server/routers/aiInsights.ts';
let content = fs.readFileSync(path, 'utf8');

// Add imports
content = content.replace(
  "import { ai_insights, agencies } from '../db/schema';",
  "import { ai_insights, agencies, ai_usage_logs } from '../db/schema';\nimport { sanitizeForAI } from '@/lib/sanitize-for-ai';\nimport { gte } from 'drizzle-orm';\nimport { sql } from 'drizzle-orm';"
);

const dailyLimitsString = `const DAILY_LIMITS: Record<string, number> = {
  'starter': 20,
  'growth': 100,
  'agency_pro': 500,
  'trial': 100,
};`;

content = content.replace(
  "export const aiInsightsRouter = router({",
  `${dailyLimitsString}\n\nexport const aiInsightsRouter = router({`
);

const generateInsightsStart = `  generateInsights: protectedProcedure
    .mutation(async ({ ctx }) => {
      if (env.AI_ENABLED !== 'true') {
        throw new TRPCError({ code: "BAD_REQUEST", message: "AI Insights are not enabled" });
      }

      const [agency] = await db.select({ ai_data_consent: agencies.ai_data_consent }).from(agencies).where(eq(agencies.id, ctx.agencyId));
      if (!agency?.ai_data_consent) {
        throw new TRPCError({ code: "FORBIDDEN", message: "AI Insights are disabled for this agency due to privacy settings. Enable them in settings." });
      }`;

const generateInsightsReplacement = `  generateInsights: protectedProcedure
    .mutation(async ({ ctx }) => {
      if (env.AI_ENABLED !== 'true') {
        throw new TRPCError({ code: "BAD_REQUEST", message: "AI Insights are not enabled" });
      }

      const [agency] = await db.select({ ai_data_consent: agencies.ai_data_consent, plan: agencies.plan }).from(agencies).where(eq(agencies.id, ctx.agencyId));
      if (!agency?.ai_data_consent) {
        throw new TRPCError({ code: "FORBIDDEN", message: "AI Insights are disabled for this agency due to privacy settings. Enable them in settings." });
      }

      const plan = agency.plan || 'starter';
      if (plan === 'starter') {
        throw new TRPCError({ 
          code: 'FORBIDDEN', 
          message: 'AI Insights is available on Growth plan and above. Upgrade to unlock.' 
        });
      }

      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);

      const todayUsage = await db.select({ count: sql<number>\`cast(count(*) as integer)\` })
        .from(ai_usage_logs)
        .where(
          and(
            eq(ai_usage_logs.agency_id, ctx.agencyId),
            gte(ai_usage_logs.used_at, todayStart)
          )
        );

      const usageCount = todayUsage[0]?.count ?? 0;
      const dailyLimit = DAILY_LIMITS[plan] ?? 20;

      if (usageCount >= dailyLimit) {
        throw new TRPCError({ 
          code: 'TOO_MANY_REQUESTS', 
          message: \`Daily AI limit reached (\${dailyLimit} reports/day on \${plan} plan). Resets at midnight.\` 
        });
      }`;

content = content.replace(generateInsightsStart, generateInsightsReplacement);

const sanitizeCall = `      const snapshot = await collectAgencySnapshot(ctx.agencyId, from, now);`;
const sanitizeReplacement = `      const snapshot = await collectAgencySnapshot(ctx.agencyId, from, now);
      const safeSnapshot = sanitizeForAI(snapshot);`;

content = content.replace(sanitizeCall, sanitizeReplacement);

const promiseCall = `        const results = await Promise.allSettled([
          generateWeeklySummary(snapshot),
          detectAnomalies(snapshot),
          generateRecommendations(snapshot)
        ]);`;
const promiseReplacement = `        const results = await Promise.allSettled([
          generateWeeklySummary(safeSnapshot as any),
          detectAnomalies(safeSnapshot as any),
          generateRecommendations(safeSnapshot as any)
        ]);

        await db.insert(ai_usage_logs).values({
          agency_id: ctx.agencyId,
          model: 'llama-3.3-70b-versatile',
        });`;

content = content.replace(promiseCall, promiseReplacement);

const newEndpoint = `
  getAIUsageToday: protectedProcedure.query(async ({ ctx }) => {
    const [agency] = await db.select({ plan: agencies.plan }).from(agencies).where(eq(agencies.id, ctx.agencyId));
    const plan = agency?.plan || 'starter';
    const dailyLimit = DAILY_LIMITS[plan] || 20;

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const todayUsage = await db.select({ count: sql<number>\`cast(count(*) as integer)\` })
      .from(ai_usage_logs)
      .where(
        and(
          eq(ai_usage_logs.agency_id, ctx.agencyId),
          gte(ai_usage_logs.used_at, todayStart)
        )
      );

    return {
      used: todayUsage[0]?.count ?? 0,
      limit: dailyLimit,
      plan
    };
  }),
});`;

content = content.replace("});", newEndpoint);

fs.writeFileSync(path, content);

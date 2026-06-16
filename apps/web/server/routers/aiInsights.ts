import { z } from 'zod';
import { protectedProcedure, router } from '../trpc';
import { db } from '../db';
import { ai_insights, agencies, ai_usage_logs, ai_provider_config } from '../db/schema';
import { sanitizeForAI } from '@/lib/sanitize-for-ai';
import { gte, sql, eq, and, desc } from 'drizzle-orm';
import { collectAgencySnapshot } from '../services/ai/dataCollector';
import { generateWeeklySummary, detectAnomalies, generateRecommendations } from '../services/ai/groqService';
import { env } from '@/lib/env';
import { decrypt } from '../../lib/encryption';
import { TRPCError } from '@trpc/server';

function getWeekStartStr(): string {
  const now = new Date();
  const day = now.getUTCDay(); // use UTC to avoid timezone drift
  const diff = day === 0 ? -6 : 1 - day;
  const weekStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + diff));
  return weekStart.toISOString().split('T')[0]; // e.g. "2026-06-02"
}

const DAILY_LIMITS: Record<string, number> = {
  'starter': 20,
  'growth': 100,
  'agency_pro': 500,
  'trial': 100,
};

export const aiInsightsRouter = router({
  getInsights: protectedProcedure
    .query(async ({ ctx }) => {
      const weekStartStr = getWeekStartStr();

      const insights = await db.select()
        .from(ai_insights)
        .where(
          and(
            eq(ai_insights.agency_id, ctx.agencyId),
            eq(ai_insights.week_start, weekStartStr),
            eq(ai_insights.is_dismissed, false)
          )
        )
        .orderBy(desc(ai_insights.severity), desc(ai_insights.generated_at));

      return {
        summary: insights.find(i => i.type === 'summary'),
        anomalies: insights.filter(i => i.type === 'anomaly'),
        recommendations: insights.filter(i => i.type === 'recommendation')
      };
    }),

  generateInsights: protectedProcedure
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

      const todayUsage = await db.select({ count: sql<number>`cast(count(*) as integer)` })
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
          message: `Daily AI limit reached (${dailyLimit} reports/day on ${plan} plan). Resets at midnight.` 
        });
      }

      const now = new Date();
      const weekStartStr = getWeekStartStr();

      const from = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      
      const snapshot = await collectAgencySnapshot(ctx.agencyId, from, now);
      const safeSnapshot = sanitizeForAI(snapshot);
      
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
      
      let summary = { title: 'Summary Generation Failed', body: 'The AI was unable to generate a summary for this week.' };
      let anomalies: any[] = [];
      let recommendations: any[] = [];

      try {
        const results = await Promise.allSettled([
          generateWeeklySummary(safeSnapshot as any, apiKey, aiProvider),
          detectAnomalies(safeSnapshot as any, apiKey, aiProvider),
          generateRecommendations(safeSnapshot as any, apiKey, aiProvider)
        ]);

        const usedModel = aiProvider === 'openai' ? 'gpt-4o' : aiProvider === 'gemini' ? 'gemini-1.5-flash' : 'llama-3.3-70b-versatile';
        await db.insert(ai_usage_logs).values({
          agency_id: ctx.agencyId,
          model: usedModel,
        });

        if (results[0].status === 'fulfilled') summary = results[0].value;
        else console.error('Failed to generate summary:', results[0].reason);

        if (results[1].status === 'fulfilled') anomalies = results[1].value;
        else console.error('Failed to generate anomalies:', results[1].reason);

        if (results[2].status === 'fulfilled') recommendations = results[2].value;
        else console.error('Failed to generate recommendations:', results[2].reason);
      } catch (error: any) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: error.message ?? 'Groq API call failed completely.',
        });
      }

      // Delete existing insights for this week before re-inserting (prevents duplicates)
      await db.delete(ai_insights).where(
        and(
          eq(ai_insights.agency_id, ctx.agencyId),
          eq(ai_insights.week_start, weekStartStr)
        )
      );

      const insertData = [
        {
          agency_id: ctx.agencyId,
          type: 'summary',
          title: summary.title,
          body: summary.body,
          week_start: weekStartStr,
        },
        ...anomalies.map(a => ({
          agency_id: ctx.agencyId,
          type: 'anomaly',
          title: a.title,
          body: a.body,
          severity: a.severity,
          metadata: { action: a.action },
          week_start: weekStartStr,
        })),
        ...recommendations.map(r => ({
          agency_id: ctx.agencyId,
          type: 'recommendation',
          title: r.title,
          body: r.body,
          week_start: weekStartStr,
        }))
      ];

      await db.insert(ai_insights).values(insertData);

      // Return fresh insights immediately
      const insights = await db.select()
        .from(ai_insights)
        .where(
          and(
            eq(ai_insights.agency_id, ctx.agencyId),
            eq(ai_insights.week_start, weekStartStr),
            eq(ai_insights.is_dismissed, false)
          )
        )
        .orderBy(desc(ai_insights.severity), desc(ai_insights.generated_at));

      return {
        summary: insights.find(i => i.type === 'summary'),
        anomalies: insights.filter(i => i.type === 'anomaly'),
        recommendations: insights.filter(i => i.type === 'recommendation')
      };
    }),

  dismissInsight: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await db.update(ai_insights)
        .set({ is_dismissed: true })
        .where(
          and(
            eq(ai_insights.id, input.id),
            eq(ai_insights.agency_id, ctx.agencyId)
          )
        );
      return { success: true };
    }),

  getDigestPreview: protectedProcedure
    .query(async ({ ctx }) => {
      const weekStartStr = getWeekStartStr();
      const insights = await db.select()
        .from(ai_insights)
        .where(
          and(
            eq(ai_insights.agency_id, ctx.agencyId),
            eq(ai_insights.week_start, weekStartStr),
            eq(ai_insights.is_dismissed, false)
          )
        );

      const summary = insights.find(i => i.type === 'summary');
      const anomalies = insights.filter(i => i.type === 'anomaly');
      const recommendations = insights.filter(i => i.type === 'recommendation');

      const agency = await db.select().from(agencies).where(eq(agencies.id, ctx.agencyId)).limit(1);
      const agencyName = agency[0]?.name ?? 'Your Agency';

      // Build week range string e.g. "Jun 2 - Jun 8, 2026"
      const weekStart = new Date(weekStartStr);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      const fmt = (d: Date) => d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
      const weekRange = `${fmt(weekStart)} - ${fmt(weekEnd)}, ${weekEnd.getFullYear()}`;

      const { render } = await import('@react-email/render');
      const { WeeklyDigest } = await import('@/emails/WeeklyDigest');

      const html = await render(
        WeeklyDigest({
          agencyName,
          weekRange,
          summary: summary?.body ?? 'No summary available yet. Generate insights first.',
          anomalies: anomalies.map(a => ({
            title: a.title,
            body: a.body,
            severity: (a.severity ?? 'low') as 'low' | 'medium' | 'high',
            action: (a.metadata as any)?.action ?? '',
          })),
          recommendations: recommendations.map(r => ({ title: r.title, body: r.body })),
          appUrl: process.env.NEXT_PUBLIC_APP_URL ?? 'https://app.scaledock.in',
        })
      );

      return html;
    }),

  getAIUsageToday: protectedProcedure.query(async ({ ctx }) => {
    const [agency] = await db.select({ plan: agencies.plan }).from(agencies).where(eq(agencies.id, ctx.agencyId));
    const plan = agency?.plan || 'starter';
    const dailyLimit = DAILY_LIMITS[plan] || 20;

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const todayUsage = await db.select({ count: sql<number>`cast(count(*) as integer)` })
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
});

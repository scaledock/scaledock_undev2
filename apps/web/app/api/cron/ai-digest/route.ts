import { NextResponse } from 'next/server';
import { db } from '@/server/db';
import { agencies, ai_insights, ai_digests, users } from '@/server/db/schema';
import { eq, ne, and } from 'drizzle-orm';
import { collectAgencySnapshot } from '@/server/services/ai/dataCollector';
import { generateWeeklySummary, detectAnomalies, generateRecommendations } from '@/server/services/ai/groqService';
import { env } from '@/lib/env';
import { Resend } from 'resend';

// Initialize Resend
const resend = new Resend(process.env.RESEND_API_KEY || 'dummy_key');

// QStash calls this endpoint
export async function POST(req: Request) {
  try {
    // Basic verification - in production, verify QStash signature here.
    
    if (env.AI_ENABLED !== 'true') {
      return NextResponse.json({ message: 'AI Insights disabled' }, { status: 200 });
    }

    const allAgencies = await db.select({ id: agencies.id, name: agencies.name, plan: agencies.plan }).from(agencies);
    
    // Filter agencies based on billing
    const targetAgencies = allAgencies.filter(a => {
      if (process.env.BILLING_ENABLED === 'true') {
        return a.plan !== 'trial';
      }
      return true; // if billing off, all agencies get it
    });

    const now = new Date();
    const day = now.getUTCDay();
    const diff = day === 0 ? -6 : 1 - day;
    const weekStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + diff));
    const weekStartStr = weekStart.toISOString().split('T')[0];

    const from = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    for (const agency of targetAgencies) {
      try {
        const snapshot = await collectAgencySnapshot(agency.id, from, now);
        
        const summary = await generateWeeklySummary(snapshot);
        const anomalies = await detectAnomalies(snapshot);
        const recommendations = await generateRecommendations(snapshot);

        const insertData = [
          {
            agency_id: agency.id,
            type: 'summary',
            title: summary.title,
            body: summary.body,
            week_start: weekStartStr,
          },
          ...anomalies.map(a => ({
            agency_id: agency.id,
            type: 'anomaly',
            title: a.title,
            body: a.body,
            severity: a.severity,
            metadata: { action: a.action },
            week_start: weekStartStr,
          })),
          ...recommendations.map(r => ({
            agency_id: agency.id,
            type: 'recommendation',
            title: r.title,
            body: r.body,
            week_start: weekStartStr,
          }))
        ];

        // Deduplication delete
        await db.delete(ai_insights).where(
          and(
            eq(ai_insights.agency_id, agency.id),
            eq(ai_insights.week_start, weekStartStr)
          )
        );

        await db.insert(ai_insights).values(insertData);

        // Fetch the agency owner email (simplification: find first user in agency with role 'owner' or just first user)
        // Usually, `agencies.billing_email` or `users` table handles this.
        const agencyUsers = await db.select().from(users).where(eq(users.agency_id, agency.id));
        const owner = agencyUsers.length > 0 ? agencyUsers[0] : null;

        if (owner && owner.email) {
          const { render } = await import('@react-email/render');
          const { WeeklyDigest } = await import('@/emails/WeeklyDigest');

          const weekStartObj = new Date(weekStartStr);
          const weekEndObj = new Date(weekStartObj);
          weekEndObj.setDate(weekStartObj.getDate() + 6);
          const fmt = (d: Date) => d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
          const weekRange = `${fmt(weekStartObj)} - ${fmt(weekEndObj)}, ${weekEndObj.getFullYear()}`;

          const summaryHtml = await render(
            WeeklyDigest({
              agencyName: agency.name,
              weekRange,
              summary: summary.body,
              anomalies: anomalies.map(a => ({
                title: a.title,
                body: a.body,
                severity: a.severity as 'low' | 'medium' | 'high',
                action: a.action,
              })),
              recommendations,
              appUrl: process.env.NEXT_PUBLIC_APP_URL ?? 'https://app.scaledock.in',
            })
          );
          
          if (process.env.RESEND_API_KEY) {
            await resend.emails.send({
              from: 'notify@scaledock.in', // Make sure this is verified in Resend
              to: owner.email,
              subject: `Your ScaleDock Weekly Digest - ${weekStartStr}`,
              html: summaryHtml,
            });
          }

          await db.insert(ai_digests).values({
            agency_id: agency.id,
            week_start: weekStartStr,
            summary_html: summaryHtml,
          });
        }
      } catch (err) {
        console.error(`Failed processing digest for agency ${agency.id}:`, err);
        // Continue with next agency
      }
    }

    return NextResponse.json({ success: true, processed: targetAgencies.length }, { status: 200 });
  } catch (error: any) {
    console.error("Cron AI digest error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

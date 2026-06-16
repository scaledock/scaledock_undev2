import { NextResponse } from 'next/server';
import { verifySignatureAppRouter } from '@upstash/qstash/dist/nextjs';
import { db } from '@/server/db';
import { reportSchedules, clients, agencies } from '@/server/db/schema';
import { eq } from 'drizzle-orm';
import { queueEmail } from '@/lib/email';

async function handler(req: Request) {
  try {
    const body = await req.json();
    const { scheduleId } = body;

    if (!scheduleId) {
      return NextResponse.json({ error: 'Missing scheduleId' }, { status: 400 });
    }

    const schedule = await db.select().from(reportSchedules).where(eq(reportSchedules.id, scheduleId)).limit(1);
    if (!schedule.length || !schedule[0].isActive) {
      return NextResponse.json({ message: 'Schedule not found or inactive' });
    }

    const clientInfo = await db.select().from(clients).where(eq(clients.id, schedule[0].clientId)).limit(1);
    const agencyInfo = await db.select().from(agencies).where(eq(agencies.id, schedule[0].agencyId)).limit(1);
    
    if (!clientInfo.length || !agencyInfo.length) {
      return NextResponse.json({ error: 'Client or Agency not found' }, { status: 404 });
    }

    const agencyName = agencyInfo[0].name;
    const clientName = clientInfo[0].name;

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const reportUrl = `${appUrl}/portal/reports`;

    // Mock getting the top KPIs (in real app, this would call getMonthSummary or similar)
    const topKpisHtml = `
      <div style="background-color: #f8fafc; padding: 16px; border-radius: 8px; margin: 24px 0;">
        <h3 style="margin-top: 0; color: #0f172a;">Quick Summary</h3>
        <ul style="color: #475569; padding-left: 20px;">
          <li>Overall performance is on track</li>
          <li>Ad spend is within budget</li>
          <li>New leads generated this period</li>
        </ul>
      </div>
    `;

    const html = `
      <div style="font-family: sans-serif; max-w: 600px; margin: 0 auto; color: #1e293b;">
        <h2>Your latest report is ready</h2>
        <p>Hi ${clientName},</p>
        <p>We've prepared your ${schedule[0].frequency} performance report.</p>
        ${topKpisHtml}
        <div style="margin: 32px 0;">
          <a href="${reportUrl}" style="background-color: #2563eb; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: bold; display: inline-block;">View Full Report &rarr;</a>
        </div>
        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 32px 0;" />
        <p style="color: #64748b; font-size: 12px;">
          You're receiving this because ${agencyName} set up automated reports for you. Manage preferences in your portal settings.
        </p>
      </div>
    `;

    await queueEmail({
      to: schedule[0].sendToEmails,
      subject: `${agencyName} — Your ${schedule[0].frequency === 'weekly' ? 'Weekly' : 'Monthly'} Performance Report is Ready`,
      html,
    });

    // Update lastSentAt
    await db.update(reportSchedules).set({ lastSentAt: new Date() }).where(eq(reportSchedules.id, scheduleId));

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Scheduled report error:", err);
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}

const hasQStashKeys = !!process.env.QSTASH_CURRENT_SIGNING_KEY && !!process.env.QSTASH_NEXT_SIGNING_KEY;
export const POST = process.env.NODE_ENV === 'development' || !hasQStashKeys ? handler : verifySignatureAppRouter(handler);

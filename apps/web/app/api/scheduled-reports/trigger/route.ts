import { NextResponse } from 'next/server';
import { Client } from '@upstash/qstash';
import { db } from '@/server/db';
import { reportSchedules } from '@/server/db/schema';
import { eq, and, lte } from 'drizzle-orm';

const qstashClient = new Client({
  token: process.env.UPSTASH_QSTASH_TOKEN || 'mock_token',
});

function calculateNextSendAt(frequency: string, dayOfWeek?: number | null, dayOfMonth?: number | null): Date {
  const now = new Date()
  if (frequency === 'weekly' && dayOfWeek !== undefined && dayOfWeek !== null) {
    const next = new Date(now)
    const daysUntil = (dayOfWeek - now.getDay() + 7) % 7 || 7
    next.setDate(now.getDate() + daysUntil)
    next.setHours(9, 0, 0, 0)
    if (next <= now) next.setDate(next.getDate() + 7)
    return next
  }
  if (frequency === 'monthly' && dayOfMonth !== undefined && dayOfMonth !== null) {
    const next = new Date(now.getFullYear(), now.getMonth(), dayOfMonth, 9, 0, 0)
    if (next <= now) next.setMonth(next.getMonth() + 1)
    return next
  }
  const next = new Date(now);
  next.setDate(next.getDate() + 7);
  return next;
}

export async function GET(req: Request) {
  try {
    const authHeader = req.headers.get('authorization');
    if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const now = new Date();
    
    // Find all due schedules
    const dueSchedules = await db.select()
      .from(reportSchedules)
      .where(and(
        eq(reportSchedules.isActive, true),
        lte(reportSchedules.nextSendAt, now)
      ));

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    let sentCount = 0;

    for (const schedule of dueSchedules) {
      if (!process.env.UPSTASH_QSTASH_TOKEN) {
        console.warn("Skipping report schedule because no QStash token is set", schedule.id);
        continue;
      }

      await qstashClient.publishJSON({
        url: `${appUrl}/api/scheduled-reports`,
        body: { scheduleId: schedule.id },
      });

      // Update nextSendAt for the next cycle
      const nextSend = calculateNextSendAt(schedule.frequency, schedule.dayOfWeek, schedule.dayOfMonth);
      await db.update(reportSchedules)
        .set({ nextSendAt: nextSend })
        .where(eq(reportSchedules.id, schedule.id));

      sentCount++;
    }

    return NextResponse.json({ success: true, processed: sentCount });
  } catch (err) {
    console.error("Trigger reports error:", err);
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}

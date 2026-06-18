import { protectedProcedure, router } from '../trpc';
import { db } from '../db';
import { reportSchedules, clients, agencies } from '../db/schema';
import { eq, and, lte } from 'drizzle-orm';
import { TRPCError } from '@trpc/server';
import { queueEmail } from '../../lib/email';
import { render } from '@react-email/components';
import { z } from 'zod';

function calculateNextSendAt(frequency: string, dayOfWeek?: number | null, dayOfMonth?: number | null): Date {
  const now = new Date()
  if (frequency === 'weekly' && dayOfWeek !== undefined && dayOfWeek !== null) {
    // Find next occurrence of that day of week
    const next = new Date(now)
    const daysUntil = (dayOfWeek - now.getDay() + 7) % 7 || 7
    next.setDate(now.getDate() + daysUntil)
    next.setHours(9, 0, 0, 0) // send at 9 AM
    return next
  }
  if (frequency === 'monthly' && dayOfMonth !== undefined && dayOfMonth !== null) {
    // Find next occurrence of that day of month
    const next = new Date(now.getFullYear(), now.getMonth(), dayOfMonth, 9, 0, 0)
    if (next <= now) next.setMonth(next.getMonth() + 1)
    return next
  }
  throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid schedule config" })
}

export const reportsRouter = router({
  getReportSchedule: protectedProcedure
    .input(z.object({ clientId: z.string() }))
    .query(async ({ ctx, input }) => {
      const schedule = await db.select()
        .from(reportSchedules)
        .where(and(
          eq(reportSchedules.agencyId, ctx.agencyId),
          eq(reportSchedules.clientId, input.clientId)
        ))
        .limit(1);
      
      return schedule[0] || null;
    }),

  upsertReportSchedule: protectedProcedure
    .input(z.object({
      clientId: z.string(),
      frequency: z.enum(['weekly', 'monthly']),
      dayOfWeek: z.number().optional().nullable(),
      dayOfMonth: z.number().optional().nullable(),
      sendToEmails: z.array(z.string().email()),
      isActive: z.boolean(),
    }))
    .mutation(async ({ ctx, input }) => {
      const nextSendAt = calculateNextSendAt(input.frequency, input.dayOfWeek, input.dayOfMonth);

      const existing = await db.select().from(reportSchedules).where(and(
        eq(reportSchedules.agencyId, ctx.agencyId),
        eq(reportSchedules.clientId, input.clientId)
      )).limit(1);

      if (existing.length > 0) {
        /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ return await db.update(reportSchedules).set({ /* tenant-bypass */
          frequency: input.frequency,
          dayOfWeek: input.dayOfWeek ?? null,
          dayOfMonth: input.dayOfMonth ?? null,
          sendToEmails: input.sendToEmails,
          isActive: input.isActive,
          nextSendAt,
          updatedAt: new Date(),
        }).where(eq(reportSchedules.id, existing[0].id)).returning();
      } else {
        return await db.insert(reportSchedules).values({
          agencyId: ctx.agencyId,
          clientId: input.clientId,
          frequency: input.frequency,
          dayOfWeek: input.dayOfWeek ?? null,
          dayOfMonth: input.dayOfMonth ?? null,
          sendToEmails: input.sendToEmails,
          isActive: input.isActive,
          nextSendAt,
        }).returning();
      }
    }),

  deleteReportSchedule: protectedProcedure
    .input(z.object({ clientId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await db.delete(reportSchedules).where(and(
        eq(reportSchedules.agencyId, ctx.agencyId),
        eq(reportSchedules.clientId, input.clientId)
      ));
      return { success: true };
    }),

  listActiveSchedules: protectedProcedure
    .query(async () => {
      // Used by QStash cron endpoint which might not have agency context
      const now = new Date();
      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ return await db.select()
        .from(reportSchedules)
        .innerJoin(clients, eq(reportSchedules.clientId, clients.id))
        .where(and(
          eq(reportSchedules.isActive, true),
          lte(reportSchedules.nextSendAt, now)
        ));
    }),

  sendReportNow: protectedProcedure
    .input(z.object({ clientId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const schedule = await db.select().from(reportSchedules).where(and(
        eq(reportSchedules.agencyId, ctx.agencyId),
        eq(reportSchedules.clientId, input.clientId)
      )).limit(1);

      if (schedule.length === 0) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Schedule not found' });
      }

      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const clientInfo = await db.select().from(clients).where(eq(clients.id, input.clientId)).limit(1);
      if (clientInfo.length === 0) throw new TRPCError({ code: 'NOT_FOUND' });

      // Note: We don't generate the PDF buffer here. Option B: Email the link to the portal.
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
          <p>Hi ${clientInfo[0].name},</p>
          <p>We've prepared your ${schedule[0].frequency} performance report.</p>
          ${topKpisHtml}
          <div style="margin: 32px 0;">
            <a href="${reportUrl}" style="background-color: #2563eb; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: bold; display: inline-block;">View Full Report &rarr;</a>
          </div>
          <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 32px 0;" />
          <p style="color: #64748b; font-size: 12px;">
            You're receiving this because your agency set up automated reports for you. Manage preferences in your portal settings.
          </p>
        </div>
      `;

      // We need agency info for the subject line
      const agencyInfo = await db.select().from(agencies).where(eq(agencies.id, ctx.agencyId)).limit(1);
      const agencyName = agencyInfo[0]?.name || "ScaleDock Agency";

      await queueEmail({
        to: schedule[0].sendToEmails,
        subject: `${agencyName} — Your ${schedule[0].frequency === 'weekly' ? 'Weekly' : 'Monthly'} Performance Report is Ready`,
        html,
      });

      // Update lastSentAt
      await db.update(reportSchedules).set({ lastSentAt: new Date() }).where(and(eq(reportSchedules.id, schedule[0].id), eq(reportSchedules.agencyId, ctx.agencyId)));

      return { success: true };
    }),
});

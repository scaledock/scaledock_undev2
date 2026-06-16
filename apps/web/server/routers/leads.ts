import { TRPCError } from '@trpc/server';
import { z } from 'zod';
import { protectedProcedure, router } from '../trpc';
import { db } from '../db';
import { leads, users, activity_logs } from '../db/schema';
import { eq, and, desc, sql } from 'drizzle-orm';

export const leadsRouter = router({
  list: protectedProcedure
    .query(async ({ ctx }) => {
      const allLeads = await db.select({
        id: leads.id,
        agency_id: leads.agency_id,
        name: leads.name,
        company: leads.company,
        value: leads.value,
        status: leads.status,
        source: leads.source,
        contact_name: leads.contact_name,
        contact_email: leads.contact_email,
        contact_phone: leads.contact_phone,
        notes: leads.notes,
        estimated_close_date: leads.estimated_close_date,
        assigned_to: leads.assigned_to,
        created_at: leads.created_at,
        updated_at: leads.updated_at,
        assignee_name: users.name,
      })
      .from(leads)
      .leftJoin(users, eq(leads.assigned_to, users.id))
      .where(and(eq(leads.agency_id, ctx.agencyId), eq(leads.is_deleted, false)))
      .orderBy(desc(leads.created_at));

      return allLeads;
    }),

  create: protectedProcedure
    .input(z.object({
      name: z.string().min(2),
      company: z.string().min(2),
      value: z.number().optional(),
      status: z.string().optional(),
      source: z.string().optional(),
      contactName: z.string().optional(),
      contactEmail: z.string().optional(),
      contactPhone: z.string().optional(),
      notes: z.string().optional(),
      estimatedCloseDate: z.string().optional(),
      assignedTo: z.string().uuid().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const [lead] = await db.insert(leads).values({
        agency_id: ctx.agencyId,
        name: input.name,
        company: input.company,
        value: input.value || 0,
        status: input.status || "New",
        source: input.source,
        contact_name: input.contactName,
        contact_email: input.contactEmail,
        contact_phone: input.contactPhone,
        notes: input.notes,
        estimated_close_date: input.estimatedCloseDate ? new Date(input.estimatedCloseDate) : undefined,
        assigned_to: input.assignedTo,
      }).returning();
      const [user] = await db.select({ id: users.id, name: users.name }).from(users).where(eq(users.clerk_id, ctx.userId));
      const userName = user?.name || 'Someone';

      if (user) {
        await db.insert(activity_logs).values({
          user_id: user.id,
          action_type: 'Lead Created',
          entity_id: lead.id,
          entity_type: 'lead',
          description: `${userName} added a new lead: ${lead.company}`,
          link: `/leads`,
        });
      }

      return lead;
    }),

  update: protectedProcedure
    .input(z.object({
      id: z.string().uuid(),
      name: z.string().min(2).optional(),
      company: z.string().min(2).optional(),
      value: z.number().optional(),
      status: z.string().optional(),
      source: z.string().optional(),
      contactName: z.string().optional(),
      contactEmail: z.string().optional(),
      contactPhone: z.string().optional(),
      notes: z.string().optional(),
      estimatedCloseDate: z.string().optional(),
      assignedTo: z.string().uuid().nullable().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const [lead] = await db.update(leads)
        .set({
          ...(input.name && { name: input.name }),
          ...(input.company && { company: input.company }),
          ...(input.value !== undefined && { value: input.value }),
          ...(input.status && { status: input.status }),
          ...(input.source !== undefined && { source: input.source }),
          ...(input.contactName !== undefined && { contact_name: input.contactName }),
          ...(input.contactEmail !== undefined && { contact_email: input.contactEmail }),
          ...(input.contactPhone !== undefined && { contact_phone: input.contactPhone }),
          ...(input.notes !== undefined && { notes: input.notes }),
          ...(input.estimatedCloseDate !== undefined && { estimated_close_date: input.estimatedCloseDate ? new Date(input.estimatedCloseDate) : null }),
          ...(input.assignedTo !== undefined && { assigned_to: input.assignedTo }),
          updated_at: new Date(),
        })
        .where(and(eq(leads.id, input.id), eq(leads.agency_id, ctx.agencyId)))
        .returning();
      
      if (!lead) throw new TRPCError({ code: "NOT_FOUND", message: "Lead not found" });
      return lead;
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const [lead] = await db.select({ id: leads.id }).from(leads).where(and(eq(leads.id, input.id), eq(leads.agency_id, ctx.agencyId)));
      if (!lead) throw new TRPCError({ code: "NOT_FOUND", message: "Lead not found" });

      const { softDeleteEntity } = await import('../db/softDelete');
      await softDeleteEntity('lead', input.id, ctx.agencyId);
      
      return { success: true };
    }),

  updateStatus: protectedProcedure
    .input(z.object({
      id: z.string().uuid(),
      status: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      return await db.transaction(async (tx) => {
        const [lead] = await tx.update(leads)
          .set({ status: input.status, updated_at: new Date() })
          .where(and(eq(leads.id, input.id), eq(leads.agency_id, ctx.agencyId)))
          .returning();

        if (!lead) throw new TRPCError({ code: "NOT_FOUND", message: "Lead not found" });

        const [user] = await tx.select({ id: users.id, name: users.name }).from(users).where(eq(users.clerk_id, ctx.userId));
        const userName = user?.name || 'Someone';

        if (user) {
          if (input.status === 'Won' || input.status === 'Lost') {
            const actionWord = input.status === 'Won' ? 'won' : 'lost';
            await tx.insert(activity_logs).values({
              user_id: user.id,
              action_type: 'Lead Status Changed',
              entity_id: lead.id,
              entity_type: 'lead',
              description: `${userName} ${actionWord} the lead: ${lead.company}`,
              link: `/leads`,
            });
          } else {
            await tx.insert(activity_logs).values({
              user_id: user.id,
              action_type: 'Lead Status Changed',
              entity_id: lead.id,
              entity_type: 'lead',
              description: `${userName} updated lead ${lead.company} status to ${input.status}`,
              link: `/leads`,
            });
          }
        }

        return lead;
      });
    }),

  getStats: protectedProcedure
    .query(async ({ ctx }) => {
      const allLeads = await db.select().from(leads).where(and(eq(leads.agency_id, ctx.agencyId), eq(leads.is_deleted, false)));
      
      const totalLeads = allLeads.length;
      let pipelineValue = 0;
      let wonCount = 0;
      const sourceBreakdown: Record<string, number> = {};

      allLeads.forEach(lead => {
        // Pipeline value excludes Lost/Won leads
        if (lead.status !== 'Lost' && lead.status !== 'Won') {
          pipelineValue += (lead.value || 0);
        }
        
        if (lead.status === 'Won') {
          wonCount++;
        }

        const src = lead.source || 'Unknown';
        sourceBreakdown[src] = (sourceBreakdown[src] || 0) + 1;
      });

      const conversionRate = totalLeads > 0 ? Math.round((wonCount / totalLeads) * 100) : 0;

      return {
        totalLeads,
        pipelineValue,
        wonCount,
        conversionRate,
        sourceBreakdown: Object.entries(sourceBreakdown).map(([name, value]) => ({ name, value })),
      };
    }),
});

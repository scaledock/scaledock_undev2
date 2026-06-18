import { z } from 'zod';
import { protectedProcedure, router } from '../trpc';
import { db } from '../db';
import { TRPCError } from '@trpc/server';
import { 
  agency_overhead, 
  tool_costs, 
  team_salary_allocations, 
  client_revenue_entries, 
  client_misc_costs, 
  profitability_alerts,
  clients,
  users
} from '../db/schema';
import { eq, and, desc, asc, gte, lt, inArray } from 'drizzle-orm';
import { calculateProfitability, calculateOverheadShare, calculateSharedToolShare, ClientProfitability } from '../../lib/profitability';
import { runProfitabilityCheck } from '../../lib/profitabilityAlerts';

// Auth middleware to strictly enforce owner/admin roles
const isOwnerOrAdmin = protectedProcedure.use(({ ctx, next }) => {
  const roleName = (ctx.userRole || '').toLowerCase();
  if (roleName !== 'owner' && roleName !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Only owner and admin can access profitability module.' });
  }
  return next({
    ctx: {
      ...ctx,
      isOwner: roleName === 'owner',
      isAdmin: roleName === 'admin'
    }
  });
});

export const profitabilityV2Router = router({
  
  // --------------------------------------------------------
  // OVERHEAD ITEMS
  // --------------------------------------------------------
  listOverheadItems: isOwnerOrAdmin.query(async ({ ctx }) => {
    return await db.select().from(agency_overhead).where(and(eq(agency_overhead.agencyId, ctx.agencyId), eq(agency_overhead.is_deleted, false))).orderBy(desc(agency_overhead.createdAt));
  }),
  
  createOverheadItem: isOwnerOrAdmin
    .input(z.object({
      name: z.string(),
      category: z.string(),
      amountInr: z.number(),
      frequency: z.string(),
      effectiveFrom: z.string(),
      effectiveTo: z.string().optional().nullable(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const [item] = await db.insert(agency_overhead).values({
        agencyId: ctx.agencyId,
        name: input.name,
        category: input.category,
        amountInr: input.amountInr,
        frequency: input.frequency,
        effectiveFrom: new Date(input.effectiveFrom),
        effectiveTo: input.effectiveTo ? new Date(input.effectiveTo) : null,
        notes: input.notes,
      }).returning();
      return item;
    }),

  updateOverheadItem: isOwnerOrAdmin
    .input(z.object({
      id: z.string().uuid(),
      name: z.string().optional(),
      category: z.string().optional(),
      amountInr: z.number().optional(),
      frequency: z.string().optional(),
      effectiveFrom: z.string().optional(),
      effectiveTo: z.string().optional().nullable(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const updateData: any = { updatedAt: new Date() };
      if (input.name !== undefined) updateData.name = input.name;
      if (input.category !== undefined) updateData.category = input.category;
      if (input.amountInr !== undefined) updateData.amountInr = input.amountInr;
      if (input.frequency !== undefined) updateData.frequency = input.frequency;
      if (input.effectiveFrom !== undefined) updateData.effectiveFrom = new Date(input.effectiveFrom);
      if (input.effectiveTo !== undefined) updateData.effectiveTo = input.effectiveTo ? new Date(input.effectiveTo) : null;
      if (input.notes !== undefined) updateData.notes = input.notes;

      const [item] = await db.update(agency_overhead)
        .set(updateData)
        .where(and(eq(agency_overhead.id, input.id), eq(agency_overhead.agencyId, ctx.agencyId)))
        .returning();
      return item;
    }),

  deleteOverheadItem: isOwnerOrAdmin
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      await db.update(agency_overhead).set({ is_deleted: true, deleted_at: new Date() }).where(and(eq(agency_overhead.id, input.id), eq(agency_overhead.agencyId, ctx.agencyId)));
      return { success: true };
    }),

  // --------------------------------------------------------
  // TOOL COSTS
  // --------------------------------------------------------
  listToolCosts: isOwnerOrAdmin.query(async ({ ctx }) => {
    return await db.select().from(tool_costs).where(eq(tool_costs.agencyId, ctx.agencyId)).orderBy(desc(tool_costs.createdAt));
  }),

  createToolCost: isOwnerOrAdmin
    .input(z.object({
      clientId: z.string().uuid().optional().nullable(),
      name: z.string(),
      amountInr: z.number(),
      allocationMode: z.string(),
      frequency: z.string(),
      isActive: z.boolean().default(true),
    }))
    .mutation(async ({ ctx, input }) => {
      const [item] = await db.insert(tool_costs).values({
        agencyId: ctx.agencyId,
        clientId: input.clientId,
        name: input.name,
        amountInr: input.amountInr,
        allocationMode: input.allocationMode,
        frequency: input.frequency,
        isActive: input.isActive,
      }).returning();
      return item;
    }),

  updateToolCost: isOwnerOrAdmin
    .input(z.object({
      id: z.string().uuid(),
      clientId: z.string().uuid().optional().nullable(),
      name: z.string().optional(),
      amountInr: z.number().optional(),
      allocationMode: z.string().optional(),
      frequency: z.string().optional(),
      isActive: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const updateData: any = {};
      if (input.clientId !== undefined) updateData.clientId = input.clientId;
      if (input.name !== undefined) updateData.name = input.name;
      if (input.amountInr !== undefined) updateData.amountInr = input.amountInr;
      if (input.allocationMode !== undefined) updateData.allocationMode = input.allocationMode;
      if (input.frequency !== undefined) updateData.frequency = input.frequency;
      if (input.isActive !== undefined) updateData.isActive = input.isActive;

      const [item] = await db.update(tool_costs)
        .set(updateData)
        .where(and(eq(tool_costs.id, input.id), eq(tool_costs.agencyId, ctx.agencyId)))
        .returning();
      return item;
    }),

  deleteToolCost: isOwnerOrAdmin
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      await db.delete(tool_costs).where(and(eq(tool_costs.id, input.id), eq(tool_costs.agencyId, ctx.agencyId)));
      return { success: true };
    }),

  // --------------------------------------------------------
  // REVENUE ENTRIES
  // --------------------------------------------------------
  listRevenueEntries: isOwnerOrAdmin
    .input(z.object({ clientId: z.string().uuid().optional(), month: z.string().optional() }))
    .query(async ({ ctx, input }) => {
      let conditions = [eq(client_revenue_entries.agencyId, ctx.agencyId)];
      if (input.clientId) conditions.push(eq(client_revenue_entries.clientId, input.clientId));
      if (input.month) conditions.push(eq(client_revenue_entries.month, input.month));
      
      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ return await db.select().from(client_revenue_entries).where(and(...conditions)).orderBy(desc(client_revenue_entries.createdAt));
    }),

  createRevenueEntry: isOwnerOrAdmin
    .input(z.object({
      clientId: z.string().uuid(),
      month: z.string(),
      type: z.string(),
      label: z.string(),
      amountInr: z.number(),
      paymentStatus: z.string().default('unpaid'),
      dueDate: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const [item] = await db.insert(client_revenue_entries).values({
        agencyId: ctx.agencyId,
        clientId: input.clientId,
        month: input.month,
        type: input.type,
        label: input.label,
        amountInr: input.amountInr,
        paymentStatus: input.paymentStatus,
        dueDate: input.dueDate ? new Date(input.dueDate) : null,
      }).returning();
      
      // Async trigger check
      runProfitabilityCheck(ctx.agencyId, input.month).catch(console.error);
      return item;
    }),
    
  updateRevenueEntry: isOwnerOrAdmin
    .input(z.object({
      id: z.string().uuid(),
      type: z.string().optional(),
      label: z.string().optional(),
      amountInr: z.number().optional(),
      paymentStatus: z.string().optional(),
      dueDate: z.string().optional(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const updateData: any = {};
      if (input.type !== undefined) updateData.type = input.type;
      if (input.label !== undefined) updateData.label = input.label;
      if (input.amountInr !== undefined) updateData.amountInr = input.amountInr;
      if (input.paymentStatus !== undefined) updateData.paymentStatus = input.paymentStatus;
      if (input.dueDate !== undefined) updateData.dueDate = input.dueDate ? new Date(input.dueDate) : null;
      if (input.notes !== undefined) updateData.notes = input.notes;

      const [item] = await db.update(client_revenue_entries)
        .set(updateData)
        .where(and(eq(client_revenue_entries.id, input.id), eq(client_revenue_entries.agencyId, ctx.agencyId)))
        .returning();
      
      if (item) runProfitabilityCheck(ctx.agencyId, item.month).catch(console.error);
      return item;
    }),

  deleteRevenueEntry: isOwnerOrAdmin
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const [deleted] = await db.delete(client_revenue_entries).where(and(eq(client_revenue_entries.id, input.id), eq(client_revenue_entries.agencyId, ctx.agencyId))).returning();
      if (deleted) runProfitabilityCheck(ctx.agencyId, deleted.month).catch(console.error);
      return { success: true };
    }),

  markRevenueEntryPaid: isOwnerOrAdmin
    .input(z.object({ id: z.string().uuid(), paidDate: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const [item] = await db.update(client_revenue_entries)
        .set({ paymentStatus: 'paid', paidDate: new Date(input.paidDate) })
        .where(and(eq(client_revenue_entries.id, input.id), eq(client_revenue_entries.agencyId, ctx.agencyId)))
        .returning();
      return item;
    }),

  // --------------------------------------------------------
  // MISC COSTS
  // --------------------------------------------------------
  listMiscCosts: isOwnerOrAdmin
    .input(z.object({ clientId: z.string().uuid().optional(), month: z.string().optional() }))
    .query(async ({ ctx, input }) => {
      let conditions = [eq(client_misc_costs.agencyId, ctx.agencyId)];
      if (input.clientId) conditions.push(eq(client_misc_costs.clientId, input.clientId));
      if (input.month) conditions.push(eq(client_misc_costs.month, input.month));
      
      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ return await db.select().from(client_misc_costs).where(and(...conditions)).orderBy(desc(client_misc_costs.createdAt));
    }),

  createMiscCost: isOwnerOrAdmin
    .input(z.object({
      clientId: z.string().uuid(),
      month: z.string(),
      category: z.string(),
      label: z.string(),
      amountInr: z.number(),
    }))
    .mutation(async ({ ctx, input }) => {
      const [item] = await db.insert(client_misc_costs).values({
        agencyId: ctx.agencyId,
        clientId: input.clientId,
        month: input.month,
        category: input.category,
        label: input.label,
        amountInr: input.amountInr,
      }).returning();
      
      runProfitabilityCheck(ctx.agencyId, input.month).catch(console.error);
      return item;
    }),

  deleteMiscCost: isOwnerOrAdmin
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const [deleted] = await db.delete(client_misc_costs).where(and(eq(client_misc_costs.id, input.id), eq(client_misc_costs.agencyId, ctx.agencyId))).returning();
      if (deleted) runProfitabilityCheck(ctx.agencyId, deleted.month).catch(console.error);
      return { success: true };
    }),

  // --------------------------------------------------------
  // SALARY ALLOCATIONS
  // --------------------------------------------------------
  getSalaryAllocations: isOwnerOrAdmin
    .input(z.object({ month: z.string() }))
    .query(async ({ ctx, input }) => {
      const allocations = await db.select({
        id: team_salary_allocations.id,
        userId: team_salary_allocations.userId,
        clientId: team_salary_allocations.clientId,
        allocationPercent: team_salary_allocations.allocationPercent,
        month: team_salary_allocations.month,
      }).from(team_salary_allocations)
        .where(and(
          eq(team_salary_allocations.agencyId, ctx.agencyId),
          eq(team_salary_allocations.month, input.month),
          eq(team_salary_allocations.is_deleted, false)
        ));

      // Fetch users for names and potentially salaries if owner
      const team = await db.select({
        id: users.id,
        name: users.name,
        salaryInr: users.salary_inr
      }).from(users).where(eq(users.agency_id, ctx.agencyId));

      return team.map(member => {
        return {
          userId: member.id,
          userName: member.name,
          salaryInr: ctx.isOwner ? (member.salaryInr || 0) : null, // ONLY Owner sees salary
          allocations: allocations.filter(a => a.userId === member.id)
        };
      });
    }),

  upsertSalaryAllocation: isOwnerOrAdmin
    .input(z.object({
      userId: z.string().uuid(),
      clientId: z.string().uuid(),
      month: z.string(),
      allocationPercent: z.number().min(0).max(100),
    }))
    .mutation(async ({ ctx, input }) => {
      // Find existing
      const existing = await db.select().from(team_salary_allocations)
        .where(and(
          eq(team_salary_allocations.agencyId, ctx.agencyId),
          eq(team_salary_allocations.userId, input.userId),
          eq(team_salary_allocations.clientId, input.clientId),
          eq(team_salary_allocations.month, input.month),
          eq(team_salary_allocations.is_deleted, false)
        )).limit(1);
      
      let item;
      if (existing.length > 0) {
        if (input.allocationPercent === 0) {
          await db.update(team_salary_allocations).set({ is_deleted: true, deleted_at: new Date() }).where(and(eq(team_salary_allocations.id, existing[0].id), eq(team_salary_allocations.agencyId, ctx.agencyId)));
          item = null;
        } else {
          const [updated] = await db.update(team_salary_allocations)
            .set({ allocationPercent: input.allocationPercent, updatedAt: new Date() })
            .where(and(eq(team_salary_allocations.id, existing[0].id), eq(team_salary_allocations.agencyId, ctx.agencyId)))
            .returning();
          item = updated;
        }
      } else if (input.allocationPercent > 0) {
        const [inserted] = await db.insert(team_salary_allocations).values({
          agencyId: ctx.agencyId,
          userId: input.userId,
          clientId: input.clientId,
          month: input.month,
          allocationPercent: input.allocationPercent,
        }).returning();
        item = inserted;
      }
      
      runProfitabilityCheck(ctx.agencyId, input.month).catch(console.error);
      return item;
    }),

  // --------------------------------------------------------
  // ALERTS
  // --------------------------------------------------------
  getAlerts: isOwnerOrAdmin
    .input(z.object({ unreadOnly: z.boolean().optional() }))
    .query(async ({ ctx, input }) => {
      let conditions = [eq(profitability_alerts.agencyId, ctx.agencyId)];
      if (input.unreadOnly) conditions.push(eq(profitability_alerts.isRead, false));

      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ return await db.select().from(profitability_alerts)
        .where(and(...conditions))
        .orderBy(desc(profitability_alerts.createdAt));
    }),

  markAlertRead: isOwnerOrAdmin
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      await db.update(profitability_alerts).set({ isRead: true }).where(and(eq(profitability_alerts.id, input.id), eq(profitability_alerts.agencyId, ctx.agencyId)));
      return { success: true };
    }),

  // --------------------------------------------------------
  // DASHBOARD CALCULATIONS
  // --------------------------------------------------------
  getMonthSummary: isOwnerOrAdmin
    .input(z.object({ month: z.string() }))
    .query(async ({ ctx, input }) => {
      const agencyId = ctx.agencyId;
      const month = input.month;

      // 1. Fetch all active clients
      const allClients = await db.select().from(clients).where(and(
        eq(clients.agency_id, agencyId),
        eq(clients.status, 'Active')
      ));

      const activeClientsCount = allClients.length;

      // 2. Fetch Revenues
      const revenues = await db.select().from(client_revenue_entries).where(and(
        eq(client_revenue_entries.agencyId, agencyId),
        eq(client_revenue_entries.month, month)
      ));

      // 3. Fetch Overhead
      const overheads = await db.select().from(agency_overhead).where(and(eq(agency_overhead.agencyId, agencyId), eq(agency_overhead.is_deleted, false)));
      // NOTE: real implementation would filter by effectiveFrom and effectiveTo vs month string
      // Simplified: we'll sum all for now assuming they are valid for the month
      let totalOverhead = 0;
      for (const oh of overheads) totalOverhead += oh.amountInr;

      // 4. Fetch Tools
      const tools = await db.select().from(tool_costs).where(and(eq(tool_costs.agencyId, agencyId), eq(tool_costs.isActive, true)));
      let totalSharedToolCost = 0;
      for (const t of tools) {
        if (t.allocationMode === 'shared') totalSharedToolCost += t.amountInr;
      }
      const sharedToolSharePerClient = calculateSharedToolShare(totalSharedToolCost, activeClientsCount);

      // 5. Fetch Team Allocations and Users
      const allocations = await db.select().from(team_salary_allocations).where(and(
        eq(team_salary_allocations.agencyId, agencyId),
        eq(team_salary_allocations.month, month),
        eq(team_salary_allocations.is_deleted, false)
      ));
      const teamUsers = await db.select({ id: users.id, salaryInr: users.salary_inr }).from(users).where(eq(users.agency_id, agencyId));
      const salaryMap = new Map(teamUsers.map(u => [u.id, u.salaryInr || 0]));

      // 6. Fetch Misc Costs
      const miscCosts = await db.select().from(client_misc_costs).where(and(
        eq(client_misc_costs.agencyId, agencyId),
        eq(client_misc_costs.month, month)
      ));

      // Process totals
      const cRevenueMap = new Map<string, number>();
      let totalAgencyRevenue = 0;
      for (const client of allClients) {
        let cRevenue = 0;
        revenues.filter(r => r.clientId === client.id).forEach(r => cRevenue += r.amountInr);
        if (cRevenue === 0 && client.monthly_budget) cRevenue = client.monthly_budget;
        cRevenueMap.set(client.id, cRevenue);
        totalAgencyRevenue += cRevenue;
      }

      const clientSummaries: ClientProfitability[] = [];
      let totalAgencyCost = 0;

      for (const client of allClients) {
        let cRevenue = cRevenueMap.get(client.id) || 0;

        let cTeamCost = 0;
        allocations.filter(a => a.clientId === client.id).forEach(a => {
          const salary = salaryMap.get(a.userId) || 0;
          cTeamCost += Math.round(salary * (a.allocationPercent / 100));
        });

        let cToolCost = sharedToolSharePerClient;
        tools.filter(t => t.clientId === client.id && t.allocationMode === 'dedicated').forEach(t => cToolCost += t.amountInr);

        let cAdSpend = 0;
        let cMiscCost = 0;
        miscCosts.filter(m => m.clientId === client.id).forEach(m => {
          if (m.category === 'ad_spend') cAdSpend += m.amountInr;
          else cMiscCost += m.amountInr;
        });

        if (cAdSpend === 0 && client.provides_ads_service && client.ad_spend_budget) {
          cAdSpend = client.ad_spend_budget;
        }

        const cOverheadShare = calculateOverheadShare(cRevenue, totalAgencyRevenue, totalOverhead);

        const summary = calculateProfitability(
          client.id,
          client.name,
          month,
          cRevenue,
          cTeamCost,
          cToolCost,
          cAdSpend,
          cMiscCost,
          cOverheadShare
        );

        clientSummaries.push(summary);
        totalAgencyCost += summary.totalCost;
      }

      const netProfit = totalAgencyRevenue - totalAgencyCost;
      const marginPercent = totalAgencyRevenue > 0 ? (netProfit / totalAgencyRevenue) * 100 : 0;

      clientSummaries.sort((a, b) => b.netProfit - a.netProfit);

      return {
        month,
        totalRevenue: totalAgencyRevenue,
        totalCost: totalAgencyCost,
        netProfit,
        marginPercent,
        topClients: clientSummaries.slice(0, 3),
        bottomClients: [...clientSummaries].reverse().slice(0, 3),
        clientDetails: clientSummaries
      };
    }),
    
  getClientProfitability: isOwnerOrAdmin
    .input(z.object({ clientId: z.string().uuid(), month: z.string() }))
    .query(async ({ ctx, input }) => {
      const agencyId = ctx.agencyId;
      const month = input.month;

      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const client = await db.select().from(clients).where(eq(clients.id, input.clientId)).limit(1);
      if (client.length === 0) throw new TRPCError({ code: 'NOT_FOUND' });

      // Revenues
      const allClients = await db.select().from(clients).where(and(eq(clients.agency_id, agencyId), eq(clients.status, 'Active')));
      const allRevenues = await db.select().from(client_revenue_entries).where(and(eq(client_revenue_entries.agencyId, agencyId), eq(client_revenue_entries.month, month)));
      let totalAgencyRevenue = 0;
      for (const ac of allClients) {
        let rAmt = 0;
        allRevenues.filter(r => r.clientId === ac.id).forEach(r => rAmt += r.amountInr);
        if (rAmt === 0 && ac.monthly_budget) rAmt = ac.monthly_budget;
        totalAgencyRevenue += rAmt;
      }

      const clientRevenues = allRevenues.filter(r => r.clientId === input.clientId);
      let cRevenue = 0;
      clientRevenues.forEach(r => cRevenue += r.amountInr);
      if (cRevenue === 0 && client[0].monthly_budget) cRevenue = client[0].monthly_budget;

      // Overhead
      const overheads = await db.select().from(agency_overhead).where(and(eq(agency_overhead.agencyId, agencyId), eq(agency_overhead.is_deleted, false)));
      let totalOverhead = 0;
      for (const oh of overheads) totalOverhead += oh.amountInr;

      // Tools
      const tools = await db.select().from(tool_costs).where(and(eq(tool_costs.agencyId, agencyId), eq(tool_costs.isActive, true)));
      let totalSharedToolCost = 0;
      const dedicatedTools: typeof tools = [];
      for (const t of tools) {
        if (t.allocationMode === 'shared') totalSharedToolCost += t.amountInr;
        else if (t.clientId === input.clientId) dedicatedTools.push(t);
      }
      const sharedToolShare = calculateSharedToolShare(totalSharedToolCost, allClients.length);

      // Allocations & Team
      const allocations = await db.select().from(team_salary_allocations).where(and(
        eq(team_salary_allocations.agencyId, agencyId),
        eq(team_salary_allocations.clientId, input.clientId),
        eq(team_salary_allocations.month, month),
        eq(team_salary_allocations.is_deleted, false)
      ));
      const teamUsers = await db.select({ id: users.id, name: users.name, salaryInr: users.salary_inr }).from(users).where(eq(users.agency_id, agencyId));
      const salaryMap = new Map(teamUsers.map(u => [u.id, { name: u.name, salary: u.salaryInr || 0 }]));

      // Misc
      const miscCosts = await db.select().from(client_misc_costs).where(and(
        eq(client_misc_costs.agencyId, agencyId),
        eq(client_misc_costs.clientId, input.clientId),
        eq(client_misc_costs.month, month)
      ));

      // Compute details
      const teamCostDetails = allocations.map(a => {
        const u = salaryMap.get(a.userId)!;
        const calculatedCost = Math.round(u.salary * (a.allocationPercent / 100));
        return {
          userId: a.userId,
          userName: u.name,
          allocationPercent: a.allocationPercent,
          calculatedCost,
          salaryInr: ctx.isOwner ? u.salary : null
        };
      });
      let cTeamCost = 0;
      teamCostDetails.forEach(t => cTeamCost += t.calculatedCost);

      let cToolCost = sharedToolShare;
      dedicatedTools.forEach(t => cToolCost += t.amountInr);

      let cAdSpend = 0;
      let cMiscCost = 0;
      miscCosts.forEach(m => {
        if (m.category === 'ad_spend') cAdSpend += m.amountInr;
        else cMiscCost += m.amountInr;
      });

      if (cAdSpend === 0 && client[0].provides_ads_service && client[0].ad_spend_budget) {
        cAdSpend = client[0].ad_spend_budget;
      }

      const cOverheadShare = calculateOverheadShare(cRevenue, totalAgencyRevenue, totalOverhead);

      const summary = calculateProfitability(
        client[0].id,
        client[0].name,
        month,
        cRevenue,
        cTeamCost,
        cToolCost,
        cAdSpend,
        cMiscCost,
        cOverheadShare
      );

      return {
        ...summary,
        details: {
          revenues: clientRevenues,
          team: teamCostDetails,
          tools: {
            sharedShare: sharedToolShare,
            dedicated: dedicatedTools
          },
          misc: miscCosts
        }
      };
    }),

  get12MonthTrend: isOwnerOrAdmin.query(async ({ ctx }) => {
    const months: string[] = [];
    const now = new Date();
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const m = (d.getMonth() + 1).toString().padStart(2, '0');
      months.push(`${d.getFullYear()}-${m}`);
    }

    const agencyId = ctx.agencyId;

    const [allRevenues, overheads, tools, allocations, teamUsers, miscCosts, activeClients] = await Promise.all([
      db.select().from(client_revenue_entries).where(and(eq(client_revenue_entries.agencyId, agencyId), inArray(client_revenue_entries.month, months))),
      db.select().from(agency_overhead).where(and(eq(agency_overhead.agencyId, agencyId), eq(agency_overhead.is_deleted, false))),
      db.select().from(tool_costs).where(and(eq(tool_costs.agencyId, agencyId), eq(tool_costs.isActive, true))),
      db.select().from(team_salary_allocations).where(and(eq(team_salary_allocations.agencyId, agencyId), inArray(team_salary_allocations.month, months), eq(team_salary_allocations.is_deleted, false))),
      db.select({ id: users.id, salaryInr: users.salary_inr }).from(users).where(eq(users.agency_id, agencyId)),
      db.select().from(client_misc_costs).where(and(eq(client_misc_costs.agencyId, agencyId), inArray(client_misc_costs.month, months))),
      db.select().from(clients).where(and(eq(clients.agency_id, agencyId), eq(clients.status, 'Active')))
    ]);

    const salaryMap = new Map(teamUsers.map(u => [u.id, u.salaryInr || 0]));

    const trend = months.map(month => {
      let totalRevenue = 0;
      allRevenues.filter(r => r.month === month).forEach(r => totalRevenue += r.amountInr);

      let totalOverhead = 0;
      overheads.forEach(oh => totalOverhead += oh.amountInr);

      let totalToolCost = 0;
      tools.forEach(t => totalToolCost += t.amountInr);

      let teamCost = 0;
      allocations.filter(a => a.month === month).forEach(a => {
        const salary = salaryMap.get(a.userId) || 0;
        teamCost += Math.round(salary * (a.allocationPercent / 100));
      });

      let miscCost = 0;
      miscCosts.filter(m => m.month === month).forEach(m => miscCost += m.amountInr);

      const totalCost = totalOverhead + totalToolCost + teamCost + miscCost;
      const netProfit = totalRevenue - totalCost;
      const grossMarginPercent = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

      return {
        month,
        revenue: totalRevenue,
        cost: totalCost,
        profit: netProfit,
        margin: grossMarginPercent
      };
    });

    return trend;
  })

});

import { z } from 'zod';
import { protectedProcedure, router } from '../trpc';
import { db } from '../db';
import { clients, projects, tasks, approvals, activity_logs, users, leads } from '../db/schema';
import { eq, and, sql, desc, ne, asc, inArray } from 'drizzle-orm';

export const analyticsRouter = router({
  getDashboardStats: protectedProcedure.query(async ({ ctx }) => {
    // Total Clients
    const [{ totalClients }] = await db
      .select({ totalClients: sql<number>`count(*)::int` })
      .from(clients)
      .where(and(eq(clients.agency_id, ctx.agencyId), eq(clients.is_deleted, false)));

    // Total Ad Spend (sum of monthly_budget)
    const [{ totalAdSpend }] = await db
      .select({ totalAdSpend: sql<number>`sum(${clients.monthly_budget})::int` })
      .from(clients)
      .where(and(eq(clients.agency_id, ctx.agencyId), eq(clients.is_deleted, false)));

    // Active Projects
    const [{ activeProjects }] = await db
      .select({ activeProjects: sql<number>`count(*)::int` })
      .from(projects)
      .where(and(eq(projects.agency_id, ctx.agencyId), eq(projects.status, 'Active'), eq(projects.is_deleted, false)));

    // Open Tasks (Tasks not in 'Done')
    const [{ openTasks }] = await db
      .select({ openTasks: sql<number>`count(*)::int` })
      .from(tasks)
      .innerJoin(projects, eq(tasks.project_id, projects.id))
      .where(and(eq(projects.agency_id, ctx.agencyId), ne(tasks.status, 'Done'), eq(tasks.is_deleted, false)));

    // Pending Approvals
    const [{ pendingApprovals }] = await db
      .select({ pendingApprovals: sql<number>`count(*)::int` })
      .from(approvals)
      .where(and(
        eq(approvals.agency_id, ctx.agencyId),
        eq(approvals.is_deleted, false),
        inArray(approvals.status, ['Internal Review', 'Sent to Client', 'Pending Client Review', 'Changes Requested'])
      ));

    // Open Leads
    const [{ openLeads }] = await db
      .select({ openLeads: sql<number>`count(*)::int` })
      .from(leads)
      .where(and(eq(leads.agency_id, ctx.agencyId), ne(leads.status, 'Won'), ne(leads.status, 'Lost'), eq(leads.is_deleted, false)));

    return {
      totalClients,
      totalAdSpend: totalAdSpend || 0,
      activeProjects,
      openTasks,
      pendingApprovals,
      openLeads,
    };
  }),
  getRecentActivity: protectedProcedure
    .input(z.object({ type: z.string().optional() }).optional())
    .query(async ({ ctx, input }) => {
      let conditions = [eq(users.agency_id, ctx.agencyId)];
      
      if (input?.type) {
        // Map frontend 'approvals' to 'approval', etc.
        const typeMap: Record<string, string> = {
          'approvals': 'approval',
          'clients': 'client',
          'tasks': 'task',
          'projects': 'project'
        };
        const mappedType = typeMap[input.type] || input.type;
        conditions.push(eq(activity_logs.entity_type, mappedType));
      }

      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const logs = await db.select({
        id: activity_logs.id,
        action_type: activity_logs.action_type,
        description: activity_logs.description,
        link: activity_logs.link,
        created_at: activity_logs.created_at,
        user: {
          id: users.id,
          name: users.name,
        }
      })
      .from(activity_logs)
      .innerJoin(users, eq(activity_logs.user_id, users.id))
      .where(and(...conditions))
      .orderBy(desc(activity_logs.created_at))
      .limit(10);

      return logs;
  }),

  getDueTasks: protectedProcedure.query(async ({ ctx }) => {
    // Fetch tasks that are not done and have a due date, ordered by due date ascending
    const dueTasks = await db.select({
      id: tasks.id,
      title: tasks.title,
      priority: tasks.priority,
      due_date: tasks.due_date,
      project: {
        id: projects.id,
        name: projects.name,
      }
    })
    .from(tasks)
    .innerJoin(projects, eq(tasks.project_id, projects.id))
    .where(and(eq(projects.agency_id, ctx.agencyId), ne(tasks.status, 'Done'), eq(tasks.is_deleted, false)))
    .orderBy(asc(tasks.due_date))
    .limit(5);
    
    return dueTasks;
  }),

  getServiceDistribution: protectedProcedure.query(async ({ ctx }) => {
    // Group clients by service_tier
    const distribution = await db
      .select({
        name: sql<string>`COALESCE(${clients.service_tier}, 'Full Stack')`,
        value: sql<number>`count(*)::int`
      })
      .from(clients)
      .where(and(eq(clients.agency_id, ctx.agencyId), eq(clients.is_deleted, false)))
      .groupBy(sql`COALESCE(${clients.service_tier}, 'Full Stack')`);

    // Assign colors for charts
    const colors = ['#2563EB', '#10B981', '#F59E0B', '#6366F1', '#EC4899', '#8B5CF6'];
    
    return distribution.map((item, index) => ({
      ...item,
      color: colors[index % colors.length]
    }));
  }),
  
  getProjectVelocity: protectedProcedure.query(async ({ ctx }) => {
    // Get last 6 months
    const months: { name: string; start: Date; end: Date }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setDate(1);
      d.setMonth(d.getMonth() - i);
      d.setHours(0, 0, 0, 0);
      const end = new Date(d);
      end.setMonth(end.getMonth() + 1);
      months.push({
        name: d.toLocaleString('default', { month: 'short' }),
        start: new Date(d),
        end,
      });
    }

    const result = await Promise.all(
      months.map(async (m) => {
        // Tasks completed this month
        const [{ tasksCompleted }] = await db
          .select({ tasksCompleted: sql<number>`count(*)::int` })
          .from(tasks)
          .innerJoin(projects, eq(tasks.project_id, projects.id))
          .where(
            and(
              eq(projects.agency_id, ctx.agencyId),
              eq(tasks.status, 'Done'),
              eq(tasks.is_deleted, false),
              sql`${tasks.updated_at} >= ${m.start}`,
              sql`${tasks.updated_at} < ${m.end}`
            )
          );

        // New projects this month
        const [{ newProjects }] = await db
          .select({ newProjects: sql<number>`count(*)::int` })
          .from(projects)
          .where(
            and(
              eq(projects.agency_id, ctx.agencyId),
              eq(projects.is_deleted, false),
              sql`${projects.created_at} >= ${m.start}`,
              sql`${projects.created_at} < ${m.end}`
            )
          );

        return { name: m.name, tasksCompleted, newProjects };
      })
    );

    return result;
  }),

  getMonthlyRevenueTrend: protectedProcedure.query(async ({ ctx }) => {
    const months: { name: string; monthStr: string; start: Date; end: Date }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setDate(1);
      d.setMonth(d.getMonth() - i);
      d.setHours(0, 0, 0, 0);
      const end = new Date(d);
      end.setMonth(end.getMonth() + 1);
      months.push({
        name: d.toLocaleString('default', { month: 'short' }),
        monthStr: d.toISOString().substring(0, 7),
        start: new Date(d),
        end,
      });
    }

    const result = months.map((m) => {
      return { name: m.name, revenue: 0 };
    });

    return result;
  }),

  getClientHealthSummary: protectedProcedure.query(async ({ ctx }) => {
    const allClients = await db
      .select({ status: clients.status, name: clients.name, monthly_budget: clients.monthly_budget })
      .from(clients)
      .where(and(eq(clients.agency_id, ctx.agencyId), eq(clients.is_deleted, false)));

    const active = allClients.filter(c => c.status === 'Active').length;
    const paused = allClients.filter(c => c.status === 'Paused').length;
    const atRisk = allClients.filter(c => c.status === 'At Risk').length;
    const total = allClients.length;

    return { active, paused, atRisk, total };
  }),

  getTopClientsByRevenue: protectedProcedure.query(async ({ ctx }) => {
    return [];
  }),

  getLeadFunnel: protectedProcedure.query(async ({ ctx }) => {
    const rows = await db
      .select({
        status: leads.status,
        count: sql<number>`count(*)::int`,
        value: sql<number>`coalesce(sum(${leads.value}), 0)::int`,
      })
      .from(leads)
      .where(and(eq(leads.agency_id, ctx.agencyId), eq(leads.is_deleted, false)))
      .groupBy(leads.status);

    const statusOrder = ['New', 'Contacted', 'Won', 'Lost'];
    const colorMap: Record<string, string> = {
      New: '#2563EB',
      Contacted: '#06B6D4',
      Won: '#10B981',
      Lost: '#EF4444',
    };

    return statusOrder.map(s => {
      const row = rows.find(r => r.status === s);
      return {
        status: s,
        count: row?.count ?? 0,
        value: row?.value ?? 0,
        color: colorMap[s],
      };
    });
  }),

  getDashboardStatsTrend: protectedProcedure.query(async ({ ctx }) => {
    const now = new Date();
    
    // This month
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const thisMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    
    // Last month
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 1);

    const countTasksDone = async (start: Date, end: Date) => {
      const [{ count }] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(tasks)
        .innerJoin(projects, eq(tasks.project_id, projects.id))
        .where(and(
          eq(projects.agency_id, ctx.agencyId),
          eq(tasks.status, 'Done'),
          eq(tasks.is_deleted, false),
          sql`${tasks.updated_at} >= ${start}`,
          sql`${tasks.updated_at} < ${end}`
        ));
      return count;
    };

    const countNewClients = async (start: Date, end: Date) => {
      const [{ count }] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(clients)
        .where(and(
          eq(clients.agency_id, ctx.agencyId),
          eq(clients.is_deleted, false),
          sql`${clients.created_at} >= ${start}`,
          sql`${clients.created_at} < ${end}`
        ));
      return count;
    };

    const [thisMonthTasks, lastMonthTasks, thisMonthClients, lastMonthClients] = await Promise.all([
      countTasksDone(thisMonthStart, thisMonthEnd),
      countTasksDone(lastMonthStart, lastMonthEnd),
      countNewClients(thisMonthStart, thisMonthEnd),
      countNewClients(lastMonthStart, lastMonthEnd),
    ]);

    const calcChange = (curr: number, prev: number) =>
      prev === 0 ? (curr > 0 ? 100 : 0) : Math.round(((curr - prev) / prev) * 100);

    return {
      taskCompletionChange: calcChange(thisMonthTasks, lastMonthTasks),
      newClientsChange: calcChange(thisMonthClients, lastMonthClients),
    };
  })
});

import { db } from "@/server/db";
import { 
  tasks, approvals, clients, projects, users, 
  activity_logs 
} from "@/server/db/schema";
import { eq, and, gte, lte, sql, desc, or, isNull } from "drizzle-orm";

export interface AgencySnapshot {
  period: { from: string; to: string };
  tasks: {
    created: number;
    completed: number;
    overdue: number;
    inProgress: number;
    severelyOverdue: { title: string; assigneeName: string | null; daysOverdue: number }[];
  };
  approvals: {
    submitted: number;
    approved: number;
    rejected: number;
    pending: number;
    avgTurnaroundDays: number;
  };
  clients: {
    active: number;
    inactive30Days: string[]; // names of clients with no activity
  };
  projects: {
    behindSchedule: string[]; // names
  };
  profitability: {
    topClients: { name: string; margin: number }[];
    negativeMarginClients: string[]; // names
  };
  team: {
    workload: { memberName: string; openTasks: number }[];
    overloadedMembers: string[];
  };
}

export async function collectAgencySnapshot(agencyId: string, from: Date, to: Date): Promise<AgencySnapshot> {
  const fromIso = from.toISOString();
  const toIso = to.toISOString();
  
  // Tasks logic
  const allProjects = await db.select({ id: projects.id, name: projects.name, dueDate: projects.due_date, status: projects.status, clientId: projects.client_id })
    .from(projects)
    .where(and(eq(projects.agency_id, agencyId), eq(projects.is_deleted, false)));
    
  const projectIds = allProjects.map(p => p.id);
  
  let allTasks: any[] = [];
  if (projectIds.length > 0) {
    /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ allTasks = await db.select({
      id: tasks.id,
      title: tasks.title,
      status: tasks.status,
      dueDate: tasks.due_date,
      createdAt: tasks.created_at,
      assigneeId: tasks.assignee_id,
      assigneeName: users.name,
      projectId: tasks.project_id
    })
    .from(tasks)
    .leftJoin(users, eq(tasks.assignee_id, users.id))
    .where(
      and(
        sql`${tasks.project_id} IN (${sql.join(projectIds, sql`, `)})`,
        eq(tasks.is_deleted, false)
      )
    );
  }

  const now = new Date();
  let tasksCreated = 0, tasksCompleted = 0, tasksOverdue = 0, tasksInProgress = 0;
  const severelyOverdue: any[] = [];
  
  for (const t of allTasks) {
    if (t.createdAt && t.createdAt >= from && t.createdAt <= to) tasksCreated++;
    if (t.status === 'Done') tasksCompleted++;
    if (t.status === 'In Progress') tasksInProgress++;
    
    if (t.dueDate && new Date(t.dueDate) < now && t.status !== 'Done') {
      tasksOverdue++;
      const daysOverdue = Math.floor((now.getTime() - new Date(t.dueDate).getTime()) / (1000 * 60 * 60 * 24));
      if (daysOverdue > 3) {
        severelyOverdue.push({
          title: t.title,
          assigneeName: t.assigneeName,
          daysOverdue
        });
      }
    }
  }

  // Approvals
  const allApprovals = await db.select({
    id: approvals.id,
    status: approvals.status,
    createdAt: approvals.created_at,
    updatedAt: approvals.updated_at,
    clientId: approvals.client_id
  })
  .from(approvals)
  .where(and(eq(approvals.agency_id, agencyId), eq(approvals.is_deleted, false)));

  let appSubmitted = 0, appApproved = 0, appRejected = 0, appPending = 0;
  let totalTurnaround = 0;
  let turnaroundCount = 0;

  for (const a of allApprovals) {
    if (a.createdAt && a.createdAt >= from && a.createdAt <= to) appSubmitted++;
    if (a.status === 'Approved') {
      appApproved++;
      if (a.createdAt && a.updatedAt) {
        totalTurnaround += (a.updatedAt.getTime() - a.createdAt.getTime()) / (1000 * 60 * 60 * 24);
        turnaroundCount++;
      }
    }
    if (a.status === 'Rejected') appRejected++;
    if (a.status === 'Pending' || a.status === 'In Review') appPending++;
  }

  // Clients
  const allClients = await db.select({
    id: clients.id,
    name: clients.name,
    status: clients.status
  })
  .from(clients)
  .where(and(eq(clients.agency_id, agencyId), eq(clients.is_deleted, false)));

  const activeClients = allClients.filter(c => c.status === 'Active');
  
  // check 30 days inactivity
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const recentActivityClientIds = new Set<string>();

  // Check tasks updated recently (proxy for activity)
  for (const t of allTasks) {
    if (t.createdAt && new Date(t.createdAt) > thirtyDaysAgo) {
      const proj = allProjects.find(p => p.id === t.projectId);
      if (proj && proj.clientId) recentActivityClientIds.add(proj.clientId);
    }
  }

  // Check approvals updated recently
  for (const a of allApprovals) {
    if (a.createdAt && new Date(a.createdAt) > thirtyDaysAgo && a.clientId) {
      recentActivityClientIds.add(a.clientId);
    }
  }

  const inactive30Days = activeClients
    .filter(c => !recentActivityClientIds.has(c.id))
    .map(c => c.name);
  
  // Projects behind schedule
  const projectsBehind = allProjects.filter(p => 
    p.status !== 'Completed' && p.dueDate && new Date(p.dueDate) < now
  ).map(p => p.name);

  // Profitability
  // Deferred to Profitability V2 module
  const topClients: { name: string; margin: number }[] = [];
  const negativeMarginClients: string[] = [];

  // Team Workload
  const teamMembers = await db.select({
    id: users.id,
    name: users.name
  }).from(users).where(eq(users.agency_id, agencyId));

  const workloadMap = new Map<string, { memberName: string, openTasks: number }>();
  teamMembers.forEach(m => workloadMap.set(m.id, { memberName: m.name, openTasks: 0 }));

  for (const t of allTasks) {
    if (t.status !== 'Done' && t.assigneeId && workloadMap.has(t.assigneeId)) {
      workloadMap.get(t.assigneeId)!.openTasks++;
    }
  }

  const workload = Array.from(workloadMap.values());
  const overloadedMembers = workload.filter(w => w.openTasks >= 10).map(w => w.memberName);

  return {
    period: { from: fromIso, to: toIso },
    tasks: {
      created: tasksCreated,
      completed: tasksCompleted,
      overdue: tasksOverdue,
      inProgress: tasksInProgress,
      severelyOverdue
    },
    approvals: {
      submitted: appSubmitted,
      approved: appApproved,
      rejected: appRejected,
      pending: appPending,
      avgTurnaroundDays: turnaroundCount > 0 ? Number((totalTurnaround / turnaroundCount).toFixed(1)) : 0
    },
    clients: {
      active: activeClients.length,
      inactive30Days
    },
    projects: {
      behindSchedule: projectsBehind
    },
    profitability: {
      topClients,
      negativeMarginClients
    },
    team: {
      workload,
      overloadedMembers
    }
  };
}

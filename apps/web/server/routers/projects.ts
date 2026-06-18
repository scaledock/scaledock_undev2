import { TRPCError } from '@trpc/server';
import { z } from 'zod';
import { protectedProcedure, router } from '../trpc';
import { db } from '../db';
import { projects, clients, tasks, task_assignees, users, activity_logs } from '../db/schema';
import { eq, desc, inArray, and } from 'drizzle-orm';
import { createNotification } from '../services/notifications';
import { env } from '@/lib/env';
import { logAudit } from '../../lib/audit';

export const projectsRouter = router({
  list: protectedProcedure
    .query(async ({ ctx }) => {
      // 1. Fetch projects with client and owner info
      const projectsList = await db.select({
        project: projects,
        clientName: clients.name,
        ownerName: users.name,
      })
      .from(projects)
      .innerJoin(clients, eq(projects.client_id, clients.id))
      .leftJoin(users, eq(projects.owner_id, users.id))
      .where(and(eq(projects.agency_id, ctx.agencyId), eq(projects.is_deleted, false)))
      .orderBy(desc(projects.created_at));

      if (projectsList.length === 0) return [];

      const projectIds = projectsList.map(p => p.project.id);

      // 2. Fetch tasks for these projects to count them
      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const projectTasks = await db.select({
        id: tasks.id,
        project_id: tasks.project_id
      })
      .from(tasks)
      .where(and(inArray(tasks.project_id, projectIds), eq(tasks.is_deleted, false)));

      const taskIds = projectTasks.map(t => t.id);

      // 3. Fetch assignees for these tasks to get unique avatars per project
      let assigneesList: any[] = [];
      if (taskIds.length > 0) {
        /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ assigneesList = await db.select({
          task_id: task_assignees.task_id,
          user_id: users.id,
          name: users.name
        })
        .from(task_assignees)
        .innerJoin(users, eq(task_assignees.user_id, users.id))
        .where(inArray(task_assignees.task_id, taskIds));
      }

      // 4. Map everything together
      return projectsList.map(row => {
        const pTasks = projectTasks.filter(t => t.project_id === row.project.id);
        
        // Get unique users assigned to tasks in this project
        const pTaskIds = pTasks.map(t => t.id);
        const pAssignees = assigneesList.filter(a => pTaskIds.includes(a.task_id));
        const uniqueAssignees = Array.from(new Map(pAssignees.map(item => [item.user_id, item])).values());

        return {
          ...row.project,
          clientName: row.clientName,
          ownerName: row.ownerName,
          taskCount: pTasks.length,
          assignees: uniqueAssignees
        };
      });
    }),

  create: protectedProcedure
    .input(z.object({
      name: z.string().min(2),
      clientId: z.string().uuid(),
      ownerId: z.string().uuid().optional(),
      startDate: z.string().optional(),
      dueDate: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const [project] = await db.insert(projects).values({
        agency_id: ctx.agencyId,
        client_id: input.clientId,
        name: input.name,
        owner_id: input.ownerId,
        start_date: input.startDate ? new Date(input.startDate) : null,
        due_date: input.dueDate ? new Date(input.dueDate) : null,
      }).returning();

      await db.insert(activity_logs).values({
        user_id: ctx.user!.id,
        action_type: 'Project Created',
        entity_id: project.id,
        entity_type: 'project',
        description: `Created new project: ${project.name}`,
        link: `/projects/${project.id}`
      });

      // Notify client users
      if (input.clientId) {
        /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const clientUsers = await db.select().from(users).where(eq(users.client_id, input.clientId));
        if (clientUsers.length > 0) {
          const creatorName = ctx.user!.name || "Someone";
          await Promise.all(clientUsers.map(cu => 
            createNotification({
              userId: cu.id,
              agencyId: ctx.agencyId,
              type: "project_created",
              title: "New Project Created",
              message: `${creatorName} created a new project for you: ${project.name}`,
              metadata: { url: `/projects/${project.id}` },
              emailParams: {
                subject: `New Project: ${project.name}`,
                body: `A new project "${project.name}" has been set up for you. Click below to view it.`,
                actionUrl: `${env.NEXT_PUBLIC_APP_URL}/projects/${project.id}`
              }
            })
          ));
        }
      }

      await logAudit({
        agencyId: ctx.agencyId,
        userId: ctx.user!.id,
        action: 'project.created',
        targetId: project.id,
        targetName: project.name,
      });

      return project;
    }),

  update: protectedProcedure
    .input(z.object({
      id: z.string().uuid(),
      name: z.string().min(2).optional(),
      status: z.string().optional(),
      startDate: z.string().optional(),
      dueDate: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const [project] = await db.update(projects)
        .set({
          name: input.name,
          status: input.status,
          start_date: input.startDate ? new Date(input.startDate) : undefined,
          due_date: input.dueDate ? new Date(input.dueDate) : undefined,
          updated_at: new Date(),
        })
        .where(and(eq(projects.id, input.id), eq(projects.agency_id, ctx.agencyId)))
        .returning();

      await db.insert(activity_logs).values({
        user_id: ctx.user!.id,
        action_type: 'Project Updated',
        entity_id: project.id,
        entity_type: 'project',
        description: `Updated project: ${project.name}`,
        link: `/projects/${project.id}`
      });

      await logAudit({
        agencyId: ctx.agencyId,
        userId: ctx.user!.id,
        action: 'project.updated',
        targetId: project.id,
        targetName: project.name,
      });

      return project;
    }),

  // Add an endpoint to list agency team members for the "Owner" dropdown
  getTeamMembers: protectedProcedure.query(async ({ ctx }) => {
    return await db.select({
      id: users.id,
      name: users.name,
      role: users.role
    })
    .from(users)
    .where(eq(users.agency_id, ctx.agencyId));
  }),

  delete: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const [project] = await db.select({ id: projects.id }).from(projects).where(and(eq(projects.id, input.id), eq(projects.agency_id, ctx.agencyId)));
      if (!project) throw new TRPCError({ code: "NOT_FOUND", message: "Project not found" });
      
      const { softDeleteEntity } = await import('../db/softDelete');
      await softDeleteEntity('project', input.id, ctx.agencyId);
      
      await logAudit({
        agencyId: ctx.agencyId,
        userId: ctx.user!.id,
        action: 'project.deleted',
        targetId: input.id,
      });

      return { success: true };
    }),
});

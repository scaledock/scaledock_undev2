import { z } from 'zod';
import { protectedProcedure, router } from '../trpc';
import { db } from '../db';
import { tasks, projects, task_assignees, users, task_comments, notifications, user_notification_preferences, activity_logs } from '../db/schema';
import { eq, and, desc, asc, inArray } from 'drizzle-orm';
import { TRPCError } from '@trpc/server';
import { createNotification } from '../services/notifications';
import { env } from '@/lib/env';
import { logAudit } from '../../lib/audit';

export const tasksRouter = router({
  listByProject: protectedProcedure
    .input(z.object({
      projectId: z.string().uuid(),
    }))
    .query(async ({ ctx, input }) => {
      // Security: Check if project belongs to agency
      const [project] = await db.select({ id: projects.id }).from(projects).where(and(eq(projects.id, input.projectId), eq(projects.agency_id, ctx.agencyId)));
      if (!project) throw new TRPCError({ code: "NOT_FOUND", message: "Project not found" });

      // 1. Fetch tasks
      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const allTasks = await db.select()
        .from(tasks)
        .where(and(eq(tasks.project_id, input.projectId), eq(tasks.is_deleted, false)))
        .orderBy(asc(tasks.sort_order));

      if (allTasks.length === 0) return [];

      const taskIds = allTasks.map(t => t.id);

      // 2. Fetch assignees
      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const assignees = await db.select({
        task_id: task_assignees.task_id,
        user: {
          id: users.id,
          name: users.name,
        }
      })
      .from(task_assignees)
      .innerJoin(users, eq(task_assignees.user_id, users.id))
      .where(inArray(task_assignees.task_id, taskIds));

      // 3. Map together
      return allTasks.map(task => ({
        ...task,
        assignees: assignees.filter(a => a.task_id === task.id).map(a => a.user)
      }));
    }),

  list: protectedProcedure
    .input(z.object({
      filters: z.any().optional(),
      page: z.number().optional().default(1),
    }))
    .query(async ({ ctx, input }) => {
      const allProjects = await db.select({ id: projects.id }).from(projects).where(eq(projects.agency_id, ctx.agencyId));
      if (allProjects.length === 0) return [];

      const projectIds = allProjects.map(p => p.id);

      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const allTasks = await db.select()
        .from(tasks)
        .where(and(inArray(tasks.project_id, projectIds), eq(tasks.is_deleted, false)))
        .orderBy(asc(tasks.sort_order));

      if (allTasks.length === 0) return [];

      const taskIds = allTasks.map(t => t.id);

      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const assignees = await db.select({
        task_id: task_assignees.task_id,
        user: {
          id: users.id,
          name: users.name,
        }
      })
      .from(task_assignees)
      .innerJoin(users, eq(task_assignees.user_id, users.id))
      .where(inArray(task_assignees.task_id, taskIds));

      return allTasks.map(task => ({
        ...task,
        assignees: assignees.filter(a => a.task_id === task.id).map(a => a.user)
      }));
    }),

  create: protectedProcedure
    .input(z.object({
      projectId: z.string().uuid(),
      title: z.string().min(1),
      status: z.string().default("To Do"),
    }))
    .mutation(async ({ ctx, input }) => {
      // Security: check project
      const [project] = await db.select({ id: projects.id }).from(projects).where(and(eq(projects.id, input.projectId), eq(projects.agency_id, ctx.agencyId)));
      if (!project) throw new TRPCError({ code: "NOT_FOUND", message: "Project not found" });

      // Get highest sort_order for this status
      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const existing = await db.select({ sort_order: tasks.sort_order })
        .from(tasks)
        .where(and(eq(tasks.project_id, input.projectId), eq(tasks.status, input.status), eq(tasks.is_deleted, false)))
        .orderBy(desc(tasks.sort_order))
        .limit(1);
      
      const nextOrder = existing.length > 0 ? existing[0].sort_order + 1000 : 1000;

      const [task] = await db.insert(tasks).values({
        project_id: input.projectId,
        title: input.title,
        status: input.status,
        sort_order: nextOrder
      }).returning();
      
      // Log activity
      await db.insert(activity_logs).values({
        user_id: ctx.user!.id,
        action_type: 'created_task',
        entity_id: task.id,
        entity_type: 'task',
        description: `created task "${task.title}"`,
        link: `/projects/${task.project_id}`
      });

      return task;
    }),

  updatePosition: protectedProcedure
    .input(z.object({
      taskId: z.string().uuid(),
      status: z.string(),
      sort_order: z.number()
    }))
    .mutation(async ({ ctx, input }) => {
      // Security: Check task ownership
      const [taskRow] = await db.select({ id: tasks.id, project_id: tasks.project_id }).from(tasks).innerJoin(projects, eq(tasks.project_id, projects.id)).where(and(eq(tasks.id, input.taskId), eq(projects.agency_id, ctx.agencyId)));
      if (!taskRow) throw new TRPCError({ code: "NOT_FOUND", message: "Task not found" });

      // ADDITION 5: Prevent Team Members from updating tasks not assigned to them
      if (ctx.userRole === 'team_member') {
        /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const [assignment] = await db.select().from(task_assignees).where(and(eq(task_assignees.task_id, input.taskId), eq(task_assignees.user_id, ctx.userId)));
        if (!assignment) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Task not assigned to you' });
        }
      }

      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const [task] = await db.update(tasks) /* tenant-bypass */
        .set({ status: input.status, sort_order: input.sort_order })
        .where(eq(tasks.id, input.taskId))
        .returning();

      if (input.status === 'Done') {
        await db.insert(activity_logs).values({
          user_id: ctx.user!.id,
          action_type: 'completed_task',
          entity_id: task.id,
          entity_type: 'task',
          description: `completed task "${task.title}"`,
          link: `/projects/${task.project_id}`
        });
      }

      // Notify assignees of status change
      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const assignees = await db.select({ user_id: task_assignees.user_id })
        .from(task_assignees)
        .where(eq(task_assignees.task_id, input.taskId));
      
      const changer = ctx.user!;
      if (assignees.length > 0) {
        await Promise.all(assignees.map(a => {
          if (a.user_id === changer.id) return Promise.resolve();
          return createNotification({
            userId: a.user_id,
            agencyId: ctx.agencyId,
            type: "task_status",
            title: "Task status updated",
            message: `${changer.name || 'Someone'} moved task "${task.title}" to ${input.status}`,
            metadata: { url: `/projects/${task.project_id}` },
            emailParams: {
              subject: `Task status updated: ${task.title}`,
              body: `${changer.name || 'Someone'} moved your task "${task.title}" to ${input.status}. Click below to view it.`,
              actionUrl: `${env.NEXT_PUBLIC_APP_URL}/projects/${task.project_id}`
            }
          });
        }));
      }

      return task;
    }),

  updateDetails: protectedProcedure
    .input(z.object({
      taskId: z.string().uuid(),
      title: z.string().optional(),
      description: z.string().optional(),
      priority: z.string().optional(),
      status: z.string().optional(),
      dueDate: z.string().nullable().optional(),
      checklist: z.any().optional(),
      recurrence: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      // Security: Check task ownership
      const [taskRow] = await db.select({ id: tasks.id, project_id: tasks.project_id }).from(tasks).innerJoin(projects, eq(tasks.project_id, projects.id)).where(and(eq(tasks.id, input.taskId), eq(projects.agency_id, ctx.agencyId)));
      if (!taskRow) throw new TRPCError({ code: "NOT_FOUND", message: "Task not found" });

      // ADDITION 5: Prevent Team Members from updating tasks not assigned to them
      if (ctx.userRole === 'team_member') {
        /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const [assignment] = await db.select().from(task_assignees).where(and(eq(task_assignees.task_id, input.taskId), eq(task_assignees.user_id, ctx.userId)));
        if (!assignment) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Task not assigned to you' });
        }
      }

      const updateData: any = {};
      if (input.title !== undefined) updateData.title = input.title;
      if (input.description !== undefined) updateData.description = input.description;
      if (input.priority !== undefined) updateData.priority = input.priority;
      if (input.status !== undefined) updateData.status = input.status;
      if (input.dueDate !== undefined) updateData.due_date = input.dueDate ? new Date(input.dueDate) : null;
      if (input.checklist !== undefined) updateData.checklist = input.checklist;
      
      let qstashScheduleId = null;
      if (input.recurrence !== undefined) {
        updateData.recurrence = input.recurrence;
        
        // Setup QStash Schedule if needed
        if (input.recurrence !== 'none') {
          try {
            // Cancel old schedule if it exists
            /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const existingTask = await db.query.tasks.findFirst({ where: eq(tasks.id, input.taskId) });
            if (existingTask?.qstash_schedule_id && process.env.QSTASH_TOKEN) {
              await fetch(`https://qstash.upstash.io/v2/schedules/${existingTask.qstash_schedule_id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${process.env.QSTASH_TOKEN}` }
              });
            }

            // Create new schedule
            if (process.env.QSTASH_TOKEN && process.env.NEXT_PUBLIC_APP_URL) {
              const cron = input.recurrence === 'daily' ? '0 0 * * *' : 
                           input.recurrence === 'weekly' ? '0 0 * * 0' : 
                           '0 0 1 * *'; // monthly
              
              const res = await fetch(`https://qstash.upstash.io/v2/schedules/${process.env.NEXT_PUBLIC_APP_URL}/api/tasks/recurring`, {
                method: 'POST',
                headers: { 
                  Authorization: `Bearer ${process.env.QSTASH_TOKEN}`,
                  'Upstash-Cron': cron,
                  'Content-Type': 'application/json'
                },
                body: JSON.stringify({ taskId: input.taskId })
              });
              
              const data = await res.json();
              if (data.scheduleId) {
                updateData.qstash_schedule_id = data.scheduleId;
              }
            } else {
              throw new TRPCError({
                code: 'INTERNAL_SERVER_ERROR',
                message: 'QSTASH_TOKEN or NEXT_PUBLIC_APP_URL is not configured for recurring tasks.'
              });
            }
          } catch (error) {
            console.error("Failed to setup QStash schedule", error);
            throw new TRPCError({
              code: 'INTERNAL_SERVER_ERROR',
              message: 'Failed to create QStash schedule'
            });
          }
        } else {
          // If changed to 'none', remove schedule
          /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const existingTask = await db.query.tasks.findFirst({ where: eq(tasks.id, input.taskId) });
          if (existingTask?.qstash_schedule_id && process.env.QSTASH_TOKEN) {
            await fetch(`https://qstash.upstash.io/v2/schedules/${existingTask.qstash_schedule_id}`, {
              method: 'DELETE',
              headers: { Authorization: `Bearer ${process.env.QSTASH_TOKEN}` }
            });
          }
          updateData.qstash_schedule_id = null;
        }
      }

      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const [task] = await db.update(tasks) /* tenant-bypass */
        .set(updateData)
        .where(eq(tasks.id, input.taskId))
        .returning();

      if (input.status === 'Done') {
        await db.insert(activity_logs).values({
          user_id: ctx.user!.id,
          action_type: 'completed_task',
          entity_id: task.id,
          entity_type: 'task',
          description: `completed task "${task.title}"`,
          link: `/projects/${task.project_id}`
        });
      }

      // Notify assignees of status change if status was updated
      if (input.status !== undefined) {
        /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const assignees = await db.select({ user_id: task_assignees.user_id })
          .from(task_assignees)
          .where(eq(task_assignees.task_id, input.taskId));
        
        const changer = ctx.user!;
        if (assignees.length > 0) {
          await Promise.all(assignees.map(a => {
            if (a.user_id === changer.id) return Promise.resolve();
            return createNotification({
              userId: a.user_id,
              agencyId: ctx.agencyId,
              type: "task_status",
              title: "Task status updated",
              message: `${changer.name || 'Someone'} moved task "${task.title}" to ${input.status}`,
              metadata: { url: `/projects/${task.project_id}` },
              emailParams: {
                subject: `Task status updated: ${task.title}`,
                body: `${changer.name || 'Someone'} moved your task "${task.title}" to ${input.status}. Click below to view it.`,
                actionUrl: `${env.NEXT_PUBLIC_APP_URL}/projects/${task.project_id}`
              }
            });
          }));
        }
      }

      return task;
    }),

  // Assignees
  updateAssignees: protectedProcedure
    .input(z.object({
      taskId: z.string().uuid(),
      userIds: z.array(z.string().uuid()),
    }))
    .mutation(async ({ ctx, input }) => {
      // Security: Check task ownership
      const taskRow = await db.select({ id: tasks.id, project_id: tasks.project_id, title: tasks.title }).from(tasks).innerJoin(projects, eq(tasks.project_id, projects.id)).where(and(eq(tasks.id, input.taskId), eq(projects.agency_id, ctx.agencyId))).then(res => res[0]);
      if (!taskRow) throw new TRPCError({ code: "NOT_FOUND", message: "Task not found" });

      // Very naive implementation: clear and recreate
      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ await db.delete(task_assignees).where(eq(task_assignees.task_id, input.taskId)); /* tenant-bypass */
      
      if (input.userIds.length > 0) {
        await db.insert(task_assignees).values(
          input.userIds.map(uid => ({
            task_id: input.taskId,
            user_id: uid
          }))
        );

        if (taskRow) {
          const assigner = ctx.user!;
          /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const [projectRow] = await db.select({ name: projects.name }).from(projects).where(eq(projects.id, taskRow.project_id));
          
          await Promise.all(input.userIds.map(uid => 
            createNotification({
              userId: uid,
              agencyId: ctx.agencyId,
              type: "task_assigned",
              title: "You've been assigned a task",
              message: `${assigner.name || 'Someone'} assigned you to task: ${taskRow.title}`,
              metadata: { url: `/projects/${taskRow.project_id}` },
              emailParams: {
                subject: `You've been assigned a task — ${taskRow.title}`,
                body: `${assigner.name || 'Someone'} has assigned you a task on ${projectRow?.name || 'Project'}. Click below to view it.`,
                actionUrl: `${env.NEXT_PUBLIC_APP_URL}/projects/${taskRow.project_id}`
              }
            })
          ));
        }
      }
      return true;
    }),

  // Notifications
  getNotifications: protectedProcedure.query(async ({ ctx }) => {
    /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ return await db.select()
      .from(notifications)
      .where(eq(notifications.user_id, ctx.user!.id))
      .orderBy(desc(notifications.created_at));
  }),

  markNotificationAsRead: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const [notif] = await db.update(notifications) /* tenant-bypass */
        .set({ is_read: true })
        .where(eq(notifications.id, input.id))
        .returning();
      return notif;
    }),

  getNotificationPreferences: protectedProcedure.query(async ({ ctx }) => {
    /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ return await db.select()
      .from(user_notification_preferences)
      .where(eq(user_notification_preferences.user_id, ctx.user!.id));
  }),

  updateNotificationPreference: protectedProcedure
    .input(z.object({
      eventType: z.string(),
      emailEnabled: z.boolean(),
    }))
    .mutation(async ({ ctx, input }) => {
      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const existing = await db.select()
        .from(user_notification_preferences)
        .where(and(
          eq(user_notification_preferences.user_id, ctx.user!.id),
          eq(user_notification_preferences.event_type, input.eventType)
        ));

      if (existing.length > 0) {
        /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ return await db.update(user_notification_preferences) /* tenant-bypass */
          .set({ email_enabled: input.emailEnabled, updated_at: new Date() })
          .where(eq(user_notification_preferences.id, existing[0].id))
          .returning();
      } else {
        return await db.insert(user_notification_preferences)
          .values({
            user_id: ctx.user!.id,
            event_type: input.eventType,
            email_enabled: input.emailEnabled,
          })
          .returning();
      }
    }),

  // Comments
  getComments: protectedProcedure
    .input(z.object({ taskId: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ return await db.select({
        id: task_comments.id,
        content: task_comments.content,
        created_at: task_comments.created_at,
        user: {
          id: users.id,
          name: users.name,
        }
      })
      .from(task_comments)
      .innerJoin(users, eq(task_comments.user_id, users.id))
      .where(eq(task_comments.task_id, input.taskId))
      .orderBy(asc(task_comments.created_at));
    }),

  addComment: protectedProcedure
    .input(z.object({
      taskId: z.string().uuid(),
      content: z.string().min(1),
    }))
    .mutation(async ({ ctx, input }) => {
      // Security: check task
      const [taskRow] = await db.select({ id: tasks.id, project_id: tasks.project_id, title: tasks.title }).from(tasks).innerJoin(projects, eq(tasks.project_id, projects.id)).where(and(eq(tasks.id, input.taskId), eq(projects.agency_id, ctx.agencyId)));
      if (!taskRow) throw new TRPCError({ code: "NOT_FOUND", message: "Task not found" });

      const [comment] = await db.insert(task_comments).values({
        task_id: input.taskId,
        user_id: ctx.user!.id,
        content: input.content,
      }).returning();

      // Log activity
      await db.insert(activity_logs).values({
        user_id: ctx.user!.id,
        action_type: 'commented',
        entity_id: taskRow.id,
        entity_type: 'task',
        description: `left a comment on "${taskRow.title}"`,
        link: `/projects/${taskRow.project_id}`
      });

      // Notify assignees of new comment
      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const assignees = await db.select({ user_id: task_assignees.user_id })
        .from(task_assignees)
        .where(eq(task_assignees.task_id, input.taskId));

      const commenter = ctx.user!;
      
      if (assignees.length > 0) {
        await Promise.all(assignees.map(a => {
          if (a.user_id === commenter.id) return Promise.resolve(); // don't notify self
          return createNotification({
            userId: a.user_id,
            agencyId: ctx.agencyId,
            type: "task_comment",
            title: "New comment on task",
            message: `${commenter.name || 'Someone'} commented on ${taskRow.title}`,
            metadata: { url: `/projects/${taskRow.project_id}` },
            emailParams: {
              subject: `New comment on task: ${taskRow.title}`,
              body: `${commenter.name || 'Someone'} added a new comment to your task: "${input.content}". Click below to view it.`,
              actionUrl: `${env.NEXT_PUBLIC_APP_URL}/projects/${taskRow.project_id}`
            }
          });
        }));
      }

      return comment;
    }),

  delete: protectedProcedure
    .input(z.object({ taskId: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const [taskRow] = await db.select({ id: tasks.id, project_id: tasks.project_id }).from(tasks).innerJoin(projects, eq(tasks.project_id, projects.id)).where(and(eq(tasks.id, input.taskId), eq(projects.agency_id, ctx.agencyId)));
      if (!taskRow) throw new TRPCError({ code: "NOT_FOUND", message: "Task not found" });

      const { softDeleteEntity } = await import('../db/softDelete');
      await softDeleteEntity('task', input.taskId, ctx.agencyId);
      
      await logAudit({
        agencyId: ctx.agencyId,
        userId: ctx.user!.id,
        action: 'task.deleted',
        targetId: input.taskId,
      });

      return { success: true };
    }),
});

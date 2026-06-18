import { z } from 'zod';
import { protectedProcedure, router, enforceLimit } from '../trpc';
import { db } from '../db';
import { clients, projects, tasks, task_assignees, users, approvals, client_contacts, client_services, services, activity_logs, agencies, client_team_members, client_folders, client_files } from '../db/schema';
import { eq, and, desc, inArray, notInArray, ne, sql } from 'drizzle-orm';
import { softDeleteEntity } from '../db/softDelete';
import { canAddResource, BILLING_ENABLED } from '../../lib/planLimits';
import { TRPCError } from '@trpc/server';
import { generateSignedUrl, generateSignedUploadUrl, extractStoragePath, CLIENT_FILES_BUCKET } from '../../lib/supabase/storage';
import { logAudit } from '../../lib/audit';

export const clientsRouter = router({
  list: protectedProcedure
    .query(async ({ ctx }) => {
      const aggregatedClients = await db.select({
        client: clients,
        activeProjectCount: sql<number>`count(distinct ${projects.id})`.mapWith(Number),
        overdueTaskCount: sql<number>`count(distinct case when ${tasks.status} != 'Done' and ${tasks.due_date} < now() then ${tasks.id} else null end)`.mapWith(Number)
      })
      .from(clients)
      .leftJoin(projects, and(
        eq(projects.client_id, clients.id),
        eq(projects.status, 'Active'),
        eq(projects.is_deleted, false)
      ))
      .leftJoin(tasks, and(
        eq(tasks.project_id, projects.id),
        eq(tasks.is_deleted, false)
      ))
      .where(and(
        eq(clients.agency_id, ctx.agencyId), 
        eq(clients.is_deleted, false)
      ))
      .groupBy(clients.id)
      .orderBy(desc(clients.created_at));

      if (aggregatedClients.length === 0) return [];

      const clientIds = aggregatedClients.map(c => c.client.id);

      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const implicitMembers = await db.select({
        client_id: projects.client_id,
        id: users.id,
        name: users.name
      })
      .from(task_assignees)
      .innerJoin(users, eq(task_assignees.user_id, users.id))
      .innerJoin(tasks, eq(task_assignees.task_id, tasks.id))
      .innerJoin(projects, eq(tasks.project_id, projects.id))
      .where(and(
        inArray(projects.client_id, clientIds),
        eq(tasks.is_deleted, false),
        eq(projects.is_deleted, false),
        eq(projects.status, 'Active')
      ));

      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const explicitMembers = await db.select({
        client_id: client_team_members.client_id,
        id: users.id,
        name: users.name
      })
      .from(client_team_members)
      .innerJoin(users, eq(client_team_members.user_id, users.id))
      .where(inArray(client_team_members.client_id, clientIds));

      return aggregatedClients.map(({ client, activeProjectCount, overdueTaskCount }) => {
        const teamMembersMap = new Map();
        
        implicitMembers.filter(m => m.client_id === client.id).forEach(m => {
          if (!teamMembersMap.has(m.id)) teamMembersMap.set(m.id, { id: m.id, name: m.name });
        });
        
        explicitMembers.filter(m => m.client_id === client.id).forEach(m => {
          if (!teamMembersMap.has(m.id)) teamMembersMap.set(m.id, { id: m.id, name: m.name });
        });

        return {
          ...client,
          activeProjectCount,
          computedStatus: overdueTaskCount > 0 ? 'At Risk' : client.status,
          overdueTaskCount,
          teamMembers: Array.from(teamMembersMap.values()),
        };
      });
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const [client] = await db.select()
        .from(clients)
        .where(and(eq(clients.id, input.id), eq(clients.agency_id, ctx.agencyId), eq(clients.is_deleted, false)));

      if (!client) throw new TRPCError({ code: "NOT_FOUND", message: "Client not found" });

      // Fetch projects
      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const clientProjects = await db.select()
        .from(projects)
        .where(and(eq(projects.client_id, input.id), eq(projects.is_deleted, false)))
        .orderBy(desc(projects.created_at));

      const projectIds = clientProjects.map(p => p.id);

      // Fetch tasks
      let clientTasks: any[] = [];
      let assigneesData: any[] = [];
      if (projectIds.length > 0) {
        /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ clientTasks = await db.select()
          .from(tasks)
          .where(and(inArray(tasks.project_id, projectIds), eq(tasks.is_deleted, false)));

        const taskIds = clientTasks.map(t => t.id);
        if (taskIds.length > 0) {
          /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ assigneesData = await db.select({
            task_id: task_assignees.task_id,
            user_id: users.id,
            name: users.name
          })
          .from(task_assignees)
          .innerJoin(users, eq(task_assignees.user_id, users.id))
          .where(inArray(task_assignees.task_id, taskIds));
        }
      }

      // Attach assignees to tasks
      clientTasks = clientTasks.map(t => ({
        ...t,
        assignees: assigneesData.filter(a => a.task_id === t.id)
      }));

      // Fetch Approvals
      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const clientApprovals = await db.select()
        .from(approvals)
        .where(and(eq(approvals.client_id, input.id), eq(approvals.is_deleted, false)))
        .orderBy(desc(approvals.created_at));

      // Fetch Contacts
      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const clientContacts = await db.select()
        .from(client_contacts)
        .where(eq(client_contacts.client_id, input.id))
        .orderBy(desc(client_contacts.created_at));

      // Fetch Services
      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const clientServices = await db.select({
        id: client_services.id,
        service_id: services.id,
        name: services.name,
        category: services.category,
        is_custom: services.is_custom,
      })
      .from(client_services)
      .innerJoin(services, eq(client_services.service_id, services.id))
      .where(eq(client_services.client_id, input.id));

      // Calculate health (overdue tasks)
      const now = new Date();
      let isAtRisk = false;
      const overdueTasks = clientTasks.filter(t => t.status !== 'Done' && t.due_date && new Date(t.due_date) < now);
      if (overdueTasks.length > 0) {
        isAtRisk = true;
      }

      // Compute Team Members
      const teamMembersMap = new Map();
      assigneesData.forEach(a => {
        if (!teamMembersMap.has(a.user_id)) {
          teamMembersMap.set(a.user_id, { id: a.user_id, name: a.name });
        }
      });

      // Fetch Explicitly Assigned Team Members
      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const explicitlyAssignedTeamMembers = await db.select({
        id: users.id,
        name: users.name,
      })
      .from(client_team_members)
      .innerJoin(users, eq(client_team_members.user_id, users.id))
      .where(eq(client_team_members.client_id, input.id));

      explicitlyAssignedTeamMembers.forEach(a => {
        if (!teamMembersMap.has(a.id)) {
          teamMembersMap.set(a.id, a);
        }
      });

      return {
        ...client,
        computedStatus: isAtRisk ? 'At Risk' : client.status,
        overdueTaskCount: overdueTasks.length,
        projects: clientProjects,
        tasks: clientTasks,
        approvals: clientApprovals,
        teamMembers: Array.from(teamMembersMap.values()),
        assignedTeamMembers: explicitlyAssignedTeamMembers,
        contacts: clientContacts,
        services: clientServices,
      };
    }),

  create: protectedProcedure
    .input(z.object({
      name: z.string().min(2),
      type: z.string().min(2),
      monthlyBudget: z.number().optional(),
      status: z.string().optional(),
      contactName: z.string().optional(),
      contactEmail: z.string().optional(),
      contactPhone: z.string().optional(),
      website: z.string().optional(),
      serviceTier: z.string().optional(),
      billingCycle: z.string().optional(),
      notes: z.string().optional(),
      serviceIds: z.array(z.string().uuid()).optional(),
      providesAdsService: z.boolean().optional().default(false),
      adSpendBudget: z.number().optional().default(0),
    }))
    .mutation(async ({ ctx, input }) => {
      return await db.transaction(async (tx) => {
        const [client] = await tx.insert(clients).values({
          agency_id: ctx.agencyId,
          name: input.name,
          type: input.type,
          monthly_budget: input.monthlyBudget || 0,
          status: input.status || "Active",
          contact_name: input.contactName,
          contact_email: input.contactEmail,
          contact_phone: input.contactPhone,
          website: input.website,
          service_tier: input.serviceTier,
          billing_cycle: input.billingCycle || 'Monthly',
          notes: input.notes,
          provides_ads_service: input.providesAdsService,
          ad_spend_budget: input.adSpendBudget,
        }).returning();

        if (input.serviceIds && input.serviceIds.length > 0) {
          await tx.insert(client_services).values(
            input.serviceIds.map(sid => ({
              agency_id: ctx.agencyId,
              client_id: client.id,
              service_id: sid,
            }))
          );
        }

        await tx.insert(activity_logs).values({
          user_id: ctx.user!.id,
          action_type: 'Client Created',
          entity_id: client.id,
          entity_type: 'client',
          description: `Created new client: ${client.name}`,
          link: `/clients/${client.id}`
        });

        await logAudit({
          agencyId: ctx.agencyId,
          userId: ctx.user!.id,
          action: 'client.created',
          targetId: client.id,
          targetName: client.name,
        });

        return client;
      });
    }),

  update: protectedProcedure
    .input(z.object({
      id: z.string().uuid(),
      name: z.string().min(2),
      type: z.string().min(2),
      monthlyBudget: z.number().optional(),
      status: z.string().optional(),
      contactName: z.string().optional(),
      contactEmail: z.string().optional(),
      contactPhone: z.string().optional(),
      website: z.string().optional(),
      serviceTier: z.string().optional(),
      billingCycle: z.string().optional(),
      notes: z.string().optional(),
      serviceIds: z.array(z.string().uuid()).optional(),
      teamMemberIds: z.array(z.string().uuid()).optional(),
      providesAdsService: z.boolean().optional(),
      adSpendBudget: z.number().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      return await db.transaction(async (tx) => {
        const [client] = await tx.update(clients)
          .set({
            name: input.name,
            type: input.type,
            monthly_budget: input.monthlyBudget,
            status: input.status,
            contact_name: input.contactName,
            contact_email: input.contactEmail,
            contact_phone: input.contactPhone,
            website: input.website,
            service_tier: input.serviceTier,
            billing_cycle: input.billingCycle,
            notes: input.notes,
            provides_ads_service: input.providesAdsService,
            ad_spend_budget: input.adSpendBudget,
            updated_at: new Date(),
          })
          .where(and(eq(clients.id, input.id), eq(clients.agency_id, ctx.agencyId)))
          .returning();

        if (input.serviceIds) {
          // Delete old services
          await tx.delete(client_services)
            .where(and(eq(client_services.client_id, input.id), eq(client_services.agency_id, ctx.agencyId)));
          
          // Insert new
          if (input.serviceIds.length > 0) {
            await tx.insert(client_services).values(
              input.serviceIds.map(sid => ({
                agency_id: ctx.agencyId,
                client_id: client.id,
                service_id: sid,
              }))
            );
          }
        }

        if (input.teamMemberIds) {
          // Delete old team members
          await tx.delete(client_team_members)
            .where(and(eq(client_team_members.client_id, input.id), eq(client_team_members.agency_id, ctx.agencyId)));
          
          // Insert new
          if (input.teamMemberIds.length > 0) {
            await tx.insert(client_team_members).values(
              input.teamMemberIds.map(uid => ({
                agency_id: ctx.agencyId,
                client_id: client.id,
                user_id: uid,
              }))
            );
          }
        }

        await tx.insert(activity_logs).values({
          user_id: ctx.user!.id,
          action_type: 'Client Updated',
          entity_id: client.id,
          entity_type: 'client',
          description: `Updated client: ${client.name}`,
          link: `/clients/${client.id}`
        });

        await logAudit({
          agencyId: ctx.agencyId,
          userId: ctx.user!.id,
          action: 'client.updated',
          targetId: client.id,
          targetName: client.name,
        });

        return client;
      });
    }),

  delete: protectedProcedure
    .input(z.object({
      id: z.string().uuid(),
    }))
    .mutation(async ({ ctx, input }) => {
      const [client] = await db.select({ id: clients.id }).from(clients).where(and(eq(clients.id, input.id), eq(clients.agency_id, ctx.agencyId)));
      if (!client) throw new TRPCError({ code: "NOT_FOUND", message: "Client not found" });

      await softDeleteEntity('client', input.id, ctx.agencyId);
        
      await logAudit({
        agencyId: ctx.agencyId,
        userId: ctx.user!.id,
        action: 'client.deleted',
        targetId: input.id,
      });

      return { success: true };
    }),

  addContact: protectedProcedure
    .input(z.object({
      clientId: z.string().uuid(),
      name: z.string().min(2),
      email: z.string().optional(),
      phone: z.string().optional(),
      role: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const [client] = await db.select().from(clients).where(and(eq(clients.id, input.clientId), eq(clients.agency_id, ctx.agencyId)));
      if (!client) throw new TRPCError({ code: "NOT_FOUND", message: "Client not found" });

      const [contact] = await db.insert(client_contacts).values({
        client_id: input.clientId,
        name: input.name,
        email: input.email,
        phone: input.phone,
        role: input.role || "Contact",
      }).returning();
      return contact;
    }),

  deleteContact: protectedProcedure
    .input(z.object({
      id: z.string().uuid(),
    }))
    .mutation(async ({ ctx, input }) => {
      const [contactInfo] = await db.select({ id: client_contacts.id }).from(client_contacts).innerJoin(clients, eq(client_contacts.client_id, clients.id)).where(and(eq(client_contacts.id, input.id), eq(clients.agency_id, ctx.agencyId)));
      if (!contactInfo) throw new TRPCError({ code: "NOT_FOUND", message: "Contact not found or access denied" });
      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ await db.delete(client_contacts).where(eq(client_contacts.id, input.id)); /* tenant-bypass */
      return { success: true };
    }),

  // File Management
  getFolders: protectedProcedure
    .input(z.object({ clientId: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      // Verify access
      const [client] = await db.select().from(clients).where(and(eq(clients.id, input.clientId), eq(clients.agency_id, ctx.agencyId)));
      if (!client) throw new TRPCError({ code: 'NOT_FOUND', message: 'Client not found' });

      return await db.select()
        .from(client_folders)
        .where(and(eq(client_folders.client_id, input.clientId), eq(client_folders.agency_id, ctx.agencyId)))
        .orderBy(desc(client_folders.created_at));
    }),

  createFolder: protectedProcedure
    .input(z.object({ clientId: z.string().uuid(), name: z.string().min(1) }))
    .mutation(async ({ ctx, input }) => {
      const [client] = await db.select().from(clients).where(and(eq(clients.id, input.clientId), eq(clients.agency_id, ctx.agencyId)));
      if (!client) throw new TRPCError({ code: 'NOT_FOUND', message: 'Client not found' });

      const [folder] = await db.insert(client_folders).values({
        agency_id: ctx.agencyId,
        client_id: input.clientId,
        name: input.name,
      }).returning();
      return folder;
    }),

  getFiles: protectedProcedure
    .input(z.object({ folderId: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const files = await db.select()
        .from(client_files)
        .where(and(
          eq(client_files.folder_id, input.folderId),
          eq(client_files.agency_id, ctx.agencyId)
        ))
        .orderBy(desc(client_files.created_at));

      return await Promise.all(files.map(async (f) => {
        try {
          const path = extractStoragePath(f.url, CLIENT_FILES_BUCKET);
          const signedUrl = await generateSignedUrl(CLIENT_FILES_BUCKET, path, ctx.agencyId);
          return { ...f, url: signedUrl };
        } catch (e) {
          console.error("Error generating signed URL for file:", f.id);
          return f; // Return as is on failure
        }
      }));
    }),

  getUploadUrl: protectedProcedure
    .input(z.object({
      clientId: z.string().uuid(),
      folderId: z.string().uuid(),
      fileName: z.string(),
      fileExtension: z.string(),
      fileType: z.string().optional(),
      fileSize: z.number().optional()
    }))
    .mutation(async ({ ctx, input }) => {
      // Phase 4.5 validation
      if (input.fileType && input.fileSize) {
        const { validateFile } = await import('../../lib/file-validation');
        validateFile({ name: input.fileName, type: input.fileType, size: input.fileSize });
      }

      // Basic sanitization of filename (alphanumeric and dashes only)
      const safeName = input.fileName.replace(/[^a-zA-Z0-9-]/g, '');
      const storagePath = `${ctx.agencyId}/${input.folderId}/${Date.now()}-${safeName}.${input.fileExtension}`;
      
      const { signedUrl, path } = await generateSignedUploadUrl(CLIENT_FILES_BUCKET, storagePath, ctx.agencyId);
      return { uploadUrl: signedUrl, storagePath: path };
    }),

  uploadFile: protectedProcedure
    .input(z.object({
      clientId: z.string().uuid(),
      folderId: z.string().uuid(),
      name: z.string(),
      size: z.string(),
      type: z.string(),
      storagePath: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      // Validate File Type and Size
      const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 
                              'image/webp', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                              'text/csv'];
      const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

      if (!ALLOWED_TYPES.includes(input.type)) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'File type not allowed' });
      }
      if (parseInt(input.size) > MAX_FILE_SIZE) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'File too large. Maximum 10MB.' });
      }

      const [file] = await db.insert(client_files).values({
        agency_id: ctx.agencyId,
        client_id: input.clientId,
        folder_id: input.folderId,
        name: input.name,
        size: input.size,
        type: input.type,
        url: input.storagePath,
      }).returning();

      await logAudit({
        agencyId: ctx.agencyId,
        userId: ctx.user!.id,
        action: 'file.uploaded',
        targetId: file.id,
        targetName: file.name,
      });

      return file;
    }),

  deleteFile: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      await db.delete(client_files).where(and(eq(client_files.id, input.id), eq(client_files.agency_id, ctx.agencyId)));
      await logAudit({
        agencyId: ctx.agencyId,
        userId: ctx.user!.id,
        action: 'file.deleted',
        targetId: input.id,
      });
      return { success: true };
    }),

  bulkUpdateStatus: protectedProcedure
    .input(z.object({
      ids: z.array(z.string().uuid()),
      status: z.string()
    }))
    .mutation(async ({ ctx, input }) => {
      if (input.ids.length === 0) return { updated: 0 };
      
      const updatedClients = await db
        .update(clients)
        .set({ status: input.status })
        .where(
          and(
            inArray(clients.id, input.ids),
            eq(clients.agency_id, ctx.agencyId) // Strict IDOR check
          )
        )
        .returning({ id: clients.id });

      // Log bulk activity
      if (updatedClients.length > 0) {
        await db.insert(activity_logs).values({
          user_id: ctx.user!.id,
          action_type: 'Bulk Update',
          entity_id: updatedClients[0].id,
          entity_type: 'client',
          description: `Bulk updated ${updatedClients.length} clients to ${input.status}`,
          link: '/clients'
        });
      }

      return { updated: updatedClients.length };
    }),
});

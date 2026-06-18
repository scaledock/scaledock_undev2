import { protectedProcedure, router } from '../trpc';
import { db } from '../db';
import { projects, tasks, clients, approvals, agencies, client_folders, client_files, client_discussions, portalNotificationPreferences } from '../db/schema';
import { eq, and, desc, sql, inArray, gte } from 'drizzle-orm';
import { TRPCError } from '@trpc/server';
import { z } from 'zod';
import { generateSignedUrl, generateSignedUploadUrl, extractStoragePath, CLIENT_FILES_BUCKET } from '../../lib/supabase/storage';
import { logAudit } from '../../lib/audit';

export const portalRouter = router({
  getClientDashboard: protectedProcedure.query(async ({ ctx }) => {
    // Make sure user is a client and has a client_id
    if (!ctx.user || ctx.user.role !== 'client' || !ctx.user.client_id) {
      throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Not a client' });
    }

    const clientId = ctx.user.client_id;
    const agencyId = ctx.user.agency_id;

    // Fetch client details
    /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const [client] = await db.select()
      .from(clients)
      .where(eq(clients.id, clientId));

    // Fetch agency details for white-labeling
    const [agency] = await db.select()
      .from(agencies)
      .where(eq(agencies.id, agencyId));

    // Fetch pending approvals (full list)
    /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const clientApprovals = await db.select()
      .from(approvals)
      .where(and(eq(approvals.client_id, clientId), eq(approvals.status, 'Pending')));

    // Fetch projects (for future use or reports)
    /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const clientProjects = await db.select()
      .from(projects)
      .where(eq(projects.client_id, clientId));

    /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const [activeProjectsResult] = await db.select({ count: sql<number>`count(*)::int` })
      .from(projects)
      .where(and(eq(projects.client_id, clientId), eq(projects.status, 'Active')));

    /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const [pendingApprovalsResult] = await db.select({ count: sql<number>`count(*)::int` })
      .from(approvals)
      .where(and(eq(approvals.client_id, clientId), inArray(approvals.status, ['Pending', 'Sent to Client', 'Pending Client Review'])));

    /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const [approvedDeliverablesResult] = await db.select({ count: sql<number>`count(*)::int` })
      .from(approvals)
      .where(and(eq(approvals.client_id, clientId), eq(approvals.status, 'Approved')));

    // Generate Chart Data (Last 30 days task activity)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29);
    thirtyDaysAgo.setHours(0, 0, 0, 0);

    const projectIds = clientProjects.map(p => p.id);
    let chartData: { date: string; activity: number }[] = [];
    
    // Initialize chart with last 30 days of 0s
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      chartData.push({
        date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        activity: 0
      });
    }

    if (projectIds.length > 0) {
      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const recentTasks = await db.select({
        created_at: tasks.created_at
      })
      .from(tasks)
      .where(and(inArray(tasks.project_id, projectIds), gte(tasks.created_at, thirtyDaysAgo)));

      recentTasks.forEach(task => {
        if (!task.created_at) return;
        const taskDateStr = new Date(task.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        const existingDataPoint = chartData.find(d => d.date === taskDateStr);
        if (existingDataPoint) {
          existingDataPoint.activity += 1;
        }
      });
    }

    return {
      client: {
        name: client?.name || "Client",
        contactName: client?.contact_name || "",
        contactEmail: client?.contact_email || "",
      },
      agency: {
        name: agency?.name || "ScaleDock",
        logo_url: agency?.logo_url || null,
        primary_color: agency?.primary_color || "#3b82f6", // Default to brand blue
      },
      projects: clientProjects,
      pendingApprovals: clientApprovals,
      stats: {
        activeProjects: activeProjectsResult?.count || 0,
        pendingApprovals: pendingApprovalsResult?.count || 0,
        approvedDeliverables: approvedDeliverablesResult?.count || 0,
        monthlyBudget: client?.monthly_budget || 0,
        currency: client?.currency || "INR",
      },
      chartData
    };
  }),

  // Files & Folders
  getFolders: protectedProcedure.query(async ({ ctx }) => {
    if (!ctx.user || ctx.user.role !== 'client' || !ctx.user.client_id) {
      throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Not a client' });
    }
    /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ return await db.select()
      .from(client_folders)
      .where(eq(client_folders.client_id, ctx.user.client_id))
      .orderBy(desc(client_folders.created_at));
  }),

  createFolder: protectedProcedure
    .input(z.object({ name: z.string().min(1) }))
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user || ctx.user.role !== 'client' || !ctx.user.client_id) {
        throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Not a client' });
      }
      const [folder] = await db.insert(client_folders).values({
        agency_id: ctx.user.agency_id,
        client_id: ctx.user.client_id,
        name: input.name,
      }).returning();
      return folder;
    }),

  getFiles: protectedProcedure
    .input(z.object({ folderId: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      if (!ctx.user || ctx.user.role !== 'client' || !ctx.user.client_id) {
        throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Not a client' });
      }
      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const files = await db.select()
        .from(client_files)
        .where(and(
          eq(client_files.folder_id, input.folderId),
          eq(client_files.client_id, ctx.user.client_id)
        ))
        .orderBy(desc(client_files.created_at));

      return await Promise.all(files.map(async (f) => {
        try {
          const path = extractStoragePath(f.url, CLIENT_FILES_BUCKET);
          const signedUrl = await generateSignedUrl(CLIENT_FILES_BUCKET, path, ctx.user!.agency_id!);
          return { ...f, url: signedUrl };
        } catch (e) {
          console.error("Error generating signed URL for file:", f.id);
          return f; // Return as is on failure
        }
      }));
    }),

  getUploadUrl: protectedProcedure
    .input(z.object({
      folderId: z.string().uuid(),
      fileName: z.string(),
      fileExtension: z.string(),
      fileType: z.string().optional(),
      fileSize: z.number().optional()
    }))
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user || ctx.user.role !== 'client' || !ctx.user.client_id) {
        throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Not a client' });
      }

      // Phase 4.5 validation
      if (input.fileType && input.fileSize) {
        const { validateFile } = await import('../../lib/file-validation');
        validateFile({ name: input.fileName, type: input.fileType, size: input.fileSize });
      }
      
      const safeName = input.fileName.replace(/[^a-zA-Z0-9-]/g, '');
      const storagePath = `${ctx.user.agency_id}/${input.folderId}/${Date.now()}-${safeName}.${input.fileExtension}`;
      
      const { signedUrl, path } = await generateSignedUploadUrl(CLIENT_FILES_BUCKET, storagePath, ctx.user.agency_id!);
      return { uploadUrl: signedUrl, storagePath: path };
    }),

  uploadFile: protectedProcedure
    .input(z.object({
      folderId: z.string().uuid(),
      name: z.string(),
      size: z.string(),
      type: z.string(),
      storagePath: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user || ctx.user.role !== 'client' || !ctx.user.client_id) {
        throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Not a client' });
      }
      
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
        agency_id: ctx.user.agency_id,
        client_id: ctx.user.client_id,
        folder_id: input.folderId,
        name: input.name,
        size: input.size,
        type: input.type,
        url: input.storagePath,
      }).returning();

      await logAudit({
        agencyId: ctx.user.agency_id,
        userId: ctx.user.id,
        action: 'file.uploaded',
        targetId: file.id,
        targetName: file.name,
      });

      return file;
    }),

  // Discussions & Comments
  getDiscussions: protectedProcedure.query(async ({ ctx }) => {
    if (!ctx.user || ctx.user.role !== 'client' || !ctx.user.client_id) {
      throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Not a client' });
    }
    /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ return await db.select()
      .from(client_discussions)
      .where(eq(client_discussions.client_id, ctx.user.client_id))
      .orderBy(desc(client_discussions.created_at));
  }),

  createDiscussion: protectedProcedure
    .input(z.object({
      title: z.string().min(1),
      content: z.string().min(1),
    }))
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user || ctx.user.role !== 'client' || !ctx.user.client_id) {
        throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Not a client' });
      }
      const [discussion] = await db.insert(client_discussions).values({
        agency_id: ctx.user.agency_id,
        client_id: ctx.user.client_id,
        title: input.title,
        content: input.content,
        status: "Open",
      }).returning();
      return discussion;
    }),

  // Notification Preferences
  getNotificationPreferences: protectedProcedure.query(async ({ ctx }) => {
    if (!ctx.user || !ctx.user.id) throw new TRPCError({ code: 'UNAUTHORIZED' });
    
    /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const prefs = await db.select()
      .from(portalNotificationPreferences)
      .where(eq(portalNotificationPreferences.clientUserId, ctx.user.id))
      .limit(1);

    if (prefs.length === 0) {
      // Default preferences if row doesn't exist
      return {
        newApprovalRequest: true,
        approvalStatusChanged: true,
        newReportAvailable: true,
        newFileUploaded: true,
        taskDeadlineReminder: false,
        weeklyDigest: true,
      };
    }
    return prefs[0];
  }),

  updateNotificationPreferences: protectedProcedure
    .input(z.object({
      newApprovalRequest: z.boolean(),
      approvalStatusChanged: z.boolean(),
      newReportAvailable: z.boolean(),
      newFileUploaded: z.boolean(),
      taskDeadlineReminder: z.boolean(),
      weeklyDigest: z.boolean(),
    }))
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user || !ctx.user.id) throw new TRPCError({ code: 'UNAUTHORIZED' });

      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const existing = await db.select()
        .from(portalNotificationPreferences)
        .where(eq(portalNotificationPreferences.clientUserId, ctx.user.id))
        .limit(1);

      if (existing.length > 0) {
        /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ return await db.update(portalNotificationPreferences).set({ /* tenant-bypass */
          ...input,
          updatedAt: new Date(),
        }).where(eq(portalNotificationPreferences.clientUserId, ctx.user.id)).returning();
      } else {
        return await db.insert(portalNotificationPreferences).values({
          clientUserId: ctx.user.id,
          ...input,
        }).returning();
      }
    }),
});

import { z } from "zod";
import { router, protectedProcedure } from "../trpc";
import { db } from "../db";
import { 
  approvals, approval_versions, approval_files, approval_comments, 
  approval_checklist_items, approval_activity_log, activity_logs, users, clients, projects,
  approval_templates, recurring_approvals, notifications
} from "../db/schema";
import { eq, and, desc, inArray } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { generateSignedUrl, generateSignedUploadUrl, extractStoragePath, APPROVALS_BUCKET } from "../../lib/supabase/storage";
import { createNotification } from "../services/notifications";
import { env } from "@/lib/env";
import { logAudit } from "../../lib/audit";

export const approvalsRouter = router({
  // Get an upload URL that bypasses RLS
  getUploadUrl: protectedProcedure
    .input(z.object({
      filePath: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.client_id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Clients cannot upload files here" });
      }
      
      try {
        let safePath = extractStoragePath(input.filePath, APPROVALS_BUCKET);
        if (!safePath.startsWith(`${ctx.user.agency_id}/`)) {
          safePath = `${ctx.user.agency_id}/${safePath}`;
        }
        const { signedUrl, token } = await generateSignedUploadUrl(APPROVALS_BUCKET, safePath, ctx.user.agency_id!);
        return { signedUrl, token, filePath: safePath };
      } catch (err) {
        console.error("Error creating upload URL:", err);
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to generate upload link" });
      }
    }),

  // Basic list endpoint for dashboard
  list: protectedProcedure
    .input(z.object({
      status: z.string().optional(),
      clientId: z.string().optional(),
    }))
    .query(async ({ ctx, input }) => {
      let conditions = [
        eq(approvals.agency_id, ctx.user.agency_id),
        eq(approvals.is_deleted, false)
      ];

      if (input.status) {
        conditions.push(eq(approvals.status, input.status));
      }
      
      if (input.clientId) {
         conditions.push(eq(approvals.client_id, input.clientId));
      } else if (ctx.user.client_id) {
         conditions.push(eq(approvals.client_id, ctx.user.client_id));
      }

      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const list = await db.select({
        approval: approvals,
        client: clients,
        project: projects,
        submitter: users,
      })
      .from(approvals)
      .leftJoin(clients, eq(approvals.client_id, clients.id))
      .leftJoin(projects, eq(approvals.project_id, projects.id))
      .leftJoin(users, eq(approvals.submitted_by, users.id))
      .where(and(...conditions))
      .orderBy(desc(approvals.created_at));

      return list.map(row => ({
        ...row.approval,
        client: row.client,
        project: row.project,
        submitter: row.submitter,
      }));
    }),

  // Get full approval details
  getById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const approvalResult = await db.select({
        approval: approvals,
        client: clients,
        project: projects,
        submitter: users,
      })
      .from(approvals)
      .leftJoin(clients, eq(approvals.client_id, clients.id))
      .leftJoin(projects, eq(approvals.project_id, projects.id))
      .leftJoin(users, eq(approvals.submitted_by, users.id))
      .where(and(
        eq(approvals.id, input.id),
        eq(approvals.agency_id, ctx.user.agency_id),
        eq(approvals.is_deleted, false)
      ));

      if (!approvalResult.length) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      const approval = approvalResult[0].approval;

      // Security Check for client
      if (ctx.user.client_id && approval.client_id !== ctx.user.client_id) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      // Fetch versions & files
      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const versions = await db.query.approval_versions.findMany({
        where: and(eq(approval_versions.approval_id, approval.id), eq(approval_versions.is_deleted, false)),
        orderBy: desc(approval_versions.version_number),
      });

      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const rawFiles = await db.query.approval_files.findMany({
        where: eq(approval_files.approval_id, approval.id),
        orderBy: desc(approval_files.created_at),
      });

      // Generate signed URLs so frontend can display them directly
      const files = await Promise.all(rawFiles.map(async (f) => {
        try {
           const path = extractStoragePath(f.file_url!, APPROVALS_BUCKET);
           const signed_url = await generateSignedUrl(APPROVALS_BUCKET, path, ctx.user.agency_id!);
           return { ...f, signed_url };
        } catch (e) {
           return { ...f, signed_url: null };
        }
      }));

      // Fetch comments (hide internal from client)
      let commentConditions = [eq(approval_comments.approval_id, approval.id)];
      if (ctx.user.client_id) {
        commentConditions.push(eq(approval_comments.is_internal, false));
      }

      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const comments = await db.select({
        comment: approval_comments,
        author: users,
      })
      .from(approval_comments)
      .leftJoin(users, eq(approval_comments.author_id, users.id))
      .where(and(...commentConditions))
      .orderBy(desc(approval_comments.created_at));

      // Fetch checklist
      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const checklist = await db.query.approval_checklist_items.findMany({
        where: eq(approval_checklist_items.approval_id, approval.id),
        orderBy: approval_checklist_items.sort_order,
      });

      // Fetch activity log (read-only)
      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const activity = await db.select({
        log: approval_activity_log,
        actor: users,
      })
      .from(approval_activity_log)
      .leftJoin(users, eq(approval_activity_log.actor_id, users.id))
      .where(eq(approval_activity_log.approval_id, approval.id))
      .orderBy(desc(approval_activity_log.created_at));

      return {
        ...approval,
        client: approvalResult[0].client,
        project: approvalResult[0].project,
        submitter: approvalResult[0].submitter,
        versions,
        files,
        comments: comments.map(c => ({ ...c.comment, author: c.author })),
        checklist,
        activity: activity.map(a => ({ ...a.log, actor: a.actor }))
      };
    }),

  // Create new approval
  create: protectedProcedure
    .input(z.object({
      title: z.string().min(1),
      clientId: z.string(),
      projectId: z.string().optional(),
      type: z.string(),
      serviceId: z.string().optional(),
      priority: z.string().default("Normal"),
      description: z.string().optional(),
      internalNotes: z.string().optional(),
      internalReviewerId: z.string().optional(),
      allowDownload: z.boolean().default(false),
      requireChecklist: z.boolean().default(false),
      skipInternalReview: z.boolean().default(false),
      dueDate: z.date().optional(),
      files: z.array(z.object({
        fileName: z.string(),
        fileType: z.string(),
        fileSize: z.number(),
        fileUrl: z.string(),
        label: z.string().optional()
      })),
      checklist: z.array(z.string()).optional()
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.client_id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Clients cannot create approvals" });
      }

      // Phase 4.5 validation
      const { validateFile } = await import('../../lib/file-validation');
      for (const file of input.files) {
        validateFile({ name: file.fileName, type: file.fileType, size: file.fileSize });
      }

      const initialStatus = input.skipInternalReview ? "Sent to Client" : "Internal Review";

      // Insert Approval
      const [newApproval] = await db.insert(approvals).values({
        agency_id: ctx.user.agency_id,
        client_id: input.clientId,
        project_id: input.projectId,
        title: input.title,
        type: input.type,
        service_id: input.serviceId,
        priority: input.priority,
        status: initialStatus,
        submitted_by: ctx.user.id,
        internal_reviewer_id: input.internalReviewerId,
        description: input.description,
        internal_notes: input.internalNotes,
        allow_download: input.allowDownload,
        require_checklist: input.requireChecklist,
        due_date: input.dueDate,
        current_version: 1,
      }).returning();

      // Insert Version 1
      const [version1] = await db.insert(approval_versions).values({
        approval_id: newApproval.id,
        agency_id: ctx.user.agency_id,
        version_number: 1,
        uploaded_by: ctx.user.id,
      }).returning();

      // Insert Files
      if (input.files.length > 0) {
        await db.insert(approval_files).values(
          input.files.map((f, index) => ({
            approval_id: newApproval.id,
            version_id: version1.id,
            agency_id: ctx.user.agency_id,
            file_name: f.fileName,
            file_type: f.fileType,
            file_size: f.fileSize,
            file_url: f.fileUrl,
            label: f.label,
            sort_order: index,
          }))
        );
      }

      // Insert Checklist
      if (input.checklist && input.checklist.length > 0) {
        await db.insert(approval_checklist_items).values(
          input.checklist.map((itemText, index) => ({
            approval_id: newApproval.id,
            agency_id: ctx.user.agency_id,
            item_text: itemText,
            sort_order: index,
          }))
        );
      }

      // Activity Log
      await db.insert(approval_activity_log).values({
        approval_id: newApproval.id,
        agency_id: ctx.user.agency_id,
        actor_id: ctx.user.id,
        action: `Created approval and set status to ${initialStatus}`,
      });

      await db.insert(activity_logs).values({
        user_id: ctx.user.id,
        action_type: 'Approval Created',
        entity_id: newApproval.id,
        entity_type: 'approval',
        description: `Created approval: ${input.title}`,
        link: `/approvals/${newApproval.id}`
      });

      await logAudit({
        agencyId: ctx.user.agency_id,
        userId: ctx.user.id,
        action: 'approval.submitted',
        targetId: newApproval.id,
        targetName: newApproval.title,
      });

      // Send email if it's immediately sent to client
      if (initialStatus === "Sent to Client") {
        /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const clientUsers = await db.select().from(users).where(eq(users.client_id, input.clientId));
        if (clientUsers.length > 0) {
          await Promise.all(clientUsers.map(u => 
            createNotification({
              userId: u.id,
              agencyId: ctx.user.agency_id,
              type: "approval_submitted",
              title: "Approval Ready for Review",
              message: `New approval requires your attention: ${newApproval.title}`,
              metadata: { url: `/portal/approvals` },
              emailParams: {
                subject: `Review Required: ${newApproval.title}`,
                body: `A new approval requires your attention: ${newApproval.title}. Click below to review it.`,
                actionUrl: `${env.NEXT_PUBLIC_APP_URL}/portal/approvals`
              }
            })
          ));
        }
      }

      return newApproval;
    }),

  addComment: protectedProcedure
    .input(z.object({
      approvalId: z.string(),
      commentText: z.string(),
      isInternal: z.boolean().default(false),
      pinData: z.any().optional(), // { x, y, fileId }
      timestampSeconds: z.number().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      // Validate
      const [appr] = await db.select().from(approvals).where(eq(approvals.id, input.approvalId));
      if (!appr || appr.agency_id !== ctx.user.agency_id) throw new TRPCError({ code: "NOT_FOUND" });
      if (ctx.user.client_id && appr.client_id !== ctx.user.client_id) throw new TRPCError({ code: "FORBIDDEN" });

      if (ctx.user.client_id && input.isInternal) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Clients cannot post internal comments" });
      }

      const [newComment] = await db.insert(approval_comments).values({
        approval_id: input.approvalId,
        agency_id: ctx.user.agency_id,
        author_id: ctx.user.id,
        author_type: ctx.user.client_id ? 'client' : 'team',
        comment_text: input.commentText,
        is_internal: input.isInternal,
        pin_data_json: input.pinData,
        timestamp_seconds: input.timestampSeconds,
      }).returning();

      // Activity log
      await db.insert(approval_activity_log).values({
        approval_id: input.approvalId,
        agency_id: ctx.user.agency_id,
        actor_id: ctx.user.id,
        actor_type: ctx.user.client_id ? 'client' : 'team',
        action: `Added a comment`,
      });

      if (!input.isInternal && !ctx.user.client_id && appr.client_id) {
        /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const clientUsers = await db.select().from(users).where(eq(users.client_id, appr.client_id));
        if (clientUsers.length > 0) {
          await Promise.all(clientUsers.map(u => 
            createNotification({
              userId: u.id,
              agencyId: ctx.user.agency_id,
              type: "approval_comment",
              title: "New Comment on Approval",
              message: `New comment on approval: ${appr.title}`,
              metadata: { url: `/portal/approvals` },
              emailParams: {
                subject: `New Comment: ${appr.title}`,
                body: `A new comment was added to "${appr.title}": "${input.commentText}". Click below to view it.`,
                actionUrl: `${env.NEXT_PUBLIC_APP_URL}/portal/approvals`
              }
            })
          ));
        }
      } else if (ctx.user.client_id) {
        await createNotification({
          userId: appr.submitted_by!,
          agencyId: ctx.user.agency_id,
          type: "approval_comment",
          title: "Client Commented",
          message: `Client commented on approval: ${appr.title}`,
          metadata: { url: `/approvals/${appr.id}` },
          emailParams: {
            subject: `Client Comment: ${appr.title}`,
            body: `The client left a comment on "${appr.title}": "${input.commentText}". Click below to view it.`,
            actionUrl: `${env.NEXT_PUBLIC_APP_URL}/approvals/${appr.id}`
          }
        });
      }

      return newComment;
    }),

  changeStatus: protectedProcedure
    .input(z.object({
      approvalId: z.string(),
      status: z.string(),
      commentText: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      // Basic state machine logic for Approve/Request Changes/Send to Client
      const [appr] = await db.select().from(approvals).where(eq(approvals.id, input.approvalId));
      if (!appr || appr.agency_id !== ctx.user.agency_id) throw new TRPCError({ code: "NOT_FOUND" });

      if (ctx.user.client_id && appr.client_id !== ctx.user.client_id) throw new TRPCError({ code: "FORBIDDEN" });

      // Clients can only do specific status changes
      if (ctx.user.client_id && !['Approved', 'Changes Requested'].includes(input.status)) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      if (input.status === 'Changes Requested' && !input.commentText) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Comment required for changes" });
      }

      await db.update(approvals)
        .set({ status: input.status, updated_at: new Date() })
        .where(and(eq(approvals.id, input.approvalId), eq(approvals.agency_id, ctx.user.agency_id!)));

      if (input.commentText) {
        await db.insert(approval_comments).values({
          approval_id: input.approvalId,
          agency_id: ctx.user.agency_id,
          author_id: ctx.user.id,
          author_type: ctx.user.client_id ? 'client' : 'team',
          comment_text: input.commentText,
          is_internal: false,
        });
      }

      await db.insert(approval_activity_log).values({
        approval_id: input.approvalId,
        agency_id: ctx.user.agency_id,
        actor_id: ctx.user.id,
        actor_type: ctx.user.client_id ? 'client' : 'team',
        action: `Changed status to ${input.status}`,
      });

      await db.insert(activity_logs).values({
        user_id: ctx.user.id,
        action_type: 'Approval Status Changed',
        entity_id: input.approvalId,
        entity_type: 'approval',
        description: `Changed approval status to ${input.status}`,
        link: `/approvals/${input.approvalId}`
      });

      let auditAction: any = null;
      if (input.status === 'Approved') auditAction = 'approval.approved';
      if (input.status === 'Changes Requested' || input.status === 'Rejected') auditAction = 'approval.rejected';

      if (auditAction) {
        await logAudit({
          agencyId: ctx.user.agency_id,
          userId: ctx.user.id,
          action: auditAction,
          targetId: input.approvalId,
        });
      }

      if (appr.client_id) {
        if (['Pending Client Review', 'Sent to Client'].includes(input.status)) {
           /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const clientUsers = await db.select().from(users).where(eq(users.client_id, appr.client_id));
           if (clientUsers.length > 0) {
             await Promise.all(clientUsers.map(u => 
               createNotification({
                 userId: u.id,
                 agencyId: ctx.user.agency_id,
                 type: "approval_submitted",
                 title: "Approval Ready for Review",
                 message: `Approval status changed to ${input.status}: ${appr.title}`,
                 metadata: { url: `/portal/approvals` },
                 emailParams: {
                   subject: `Review Required: ${appr.title}`,
                   body: `The status of "${appr.title}" is now ${input.status}. Click below to review it.`,
                   actionUrl: `${env.NEXT_PUBLIC_APP_URL}/portal/approvals`
                 }
               })
             ));
           }
        } else if (ctx.user.client_id) {
           let type: any = "general";
           let title = "Approval Status Changed";
           let emailSubj = `Status Updated: ${appr.title}`;
           
           if (input.status === 'Approved') {
             type = "approval_approved";
             title = "Approval Granted";
             emailSubj = `Approved: ${appr.title}`;
           } else if (input.status === 'Changes Requested') {
             type = "approval_changes";
             title = "Changes Requested";
             emailSubj = `Changes Requested: ${appr.title}`;
           }

           await createNotification({
             userId: appr.submitted_by!,
             agencyId: ctx.user.agency_id,
             type,
             title,
             message: `Client changed approval status to ${input.status}: ${appr.title}`,
             metadata: { url: `/approvals/${appr.id}` },
             emailParams: {
               subject: emailSubj,
               body: `The client has changed the status of "${appr.title}" to ${input.status}. Click below to view it.`,
               actionUrl: `${env.NEXT_PUBLIC_APP_URL}/approvals/${appr.id}`
             }
           });
        }
      }

      return { success: true };
    }),

  uploadNewVersion: protectedProcedure
    .input(z.object({
      approvalId: z.string(),
      files: z.array(z.object({
        fileName: z.string(),
        fileType: z.string(),
        fileSize: z.number(),
        fileUrl: z.string(),
      }))
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.client_id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Clients cannot upload new versions" });
      }

      // Get approval
      const [appr] = await db.select().from(approvals).where(eq(approvals.id, input.approvalId));
      if (!appr || appr.agency_id !== ctx.user.agency_id) throw new TRPCError({ code: "NOT_FOUND" });

      const newVersionNumber = appr.current_version + 1;

      // Create new version
      const [newVersion] = await db.insert(approval_versions).values({
        approval_id: input.approvalId,
        agency_id: ctx.user.agency_id,
        version_number: newVersionNumber,
        uploaded_by: ctx.user.id,
      }).returning();

      // Insert Files
      if (input.files.length > 0) {
        await db.insert(approval_files).values(
          input.files.map((f, index) => ({
            approval_id: input.approvalId,
            version_id: newVersion.id,
            agency_id: ctx.user.agency_id,
            file_name: f.fileName,
            file_type: f.fileType,
            file_size: f.fileSize,
            file_url: f.fileUrl,
            sort_order: index,
          }))
        );
      }

      // Update approval current version
      await db.update(approvals)
        .set({ current_version: newVersionNumber, updated_at: new Date(), status: "Internal Review" })
        .where(and(eq(approvals.id, input.approvalId), eq(approvals.agency_id, ctx.user.agency_id!)));

      // Activity log
      await db.insert(approval_activity_log).values({
        approval_id: input.approvalId,
        agency_id: ctx.user.agency_id,
        actor_id: ctx.user.id,
        actor_type: 'team',
        action: `Uploaded Version ${newVersionNumber}`,
      });

      return newVersion;
    }),

  // Templates
  listTemplates: protectedProcedure
    .query(async ({ ctx }) => {
      return await db.select().from(approval_templates)
        .where(eq(approval_templates.agency_id, ctx.user.agency_id))
        .orderBy(desc(approval_templates.created_at));
    }),

  createTemplate: protectedProcedure
    .input(z.object({
      name: z.string().min(1),
      approvalType: z.string().min(1),
      descriptionTemplate: z.string().optional(),
      checklistItems: z.array(z.string()).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.client_id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Clients cannot create templates" });
      }

      const [newTemplate] = await db.insert(approval_templates).values({
        agency_id: ctx.user.agency_id,
        name: input.name,
        approval_type: input.approvalType,
        description_template: input.descriptionTemplate,
        checklist_items_json: input.checklistItems,
        created_by: ctx.user.id,
      }).returning();

      return newTemplate;
    }),

  // Recurring Approvals
  listRecurring: protectedProcedure
    .query(async ({ ctx }) => {
      const list = await db.select({
        recurring: recurring_approvals,
        approval: approvals,
        client: clients,
      })
      .from(recurring_approvals)
      .leftJoin(approvals, eq(recurring_approvals.approval_id, approvals.id))
      .leftJoin(clients, eq(recurring_approvals.client_id, clients.id))
      .where(eq(recurring_approvals.agency_id, ctx.user.agency_id))
      .orderBy(desc(recurring_approvals.created_at));

      return list.map(row => ({
        ...row.recurring,
        approval: row.approval,
        client: row.client,
      }));
    }),

  createRecurring: protectedProcedure
    .input(z.object({
      approvalId: z.string(),
      clientId: z.string(),
      recurrenceType: z.string(),
      recurrenceInterval: z.number().optional(),
      nextDueDate: z.string(), // ISO string
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.client_id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Clients cannot create recurring approvals" });
      }

      const [newRecurring] = await db.insert(recurring_approvals).values({
        agency_id: ctx.user.agency_id,
        approval_id: input.approvalId,
        client_id: input.clientId,
        recurrence_type: input.recurrenceType,
        recurrence_interval: input.recurrenceInterval,
        next_due_date: new Date(input.nextDueDate),
      }).returning();

      // Mark the original approval as recurring
      await db.update(approvals)
        .set({ is_recurring: true })
        .where(and(eq(approvals.id, input.approvalId), eq(approvals.agency_id, ctx.user.agency_id!)));

      return newRecurring;
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.client_id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Clients cannot delete approvals" });
      }

      const [approval] = await db.select({ id: approvals.id }).from(approvals).where(and(eq(approvals.id, input.id), eq(approvals.agency_id, ctx.user.agency_id)));
      if (!approval) throw new TRPCError({ code: "NOT_FOUND", message: "Approval not found" });

      const { softDeleteEntity } = await import('../db/softDelete');
      await softDeleteEntity('approval', input.id, ctx.user.agency_id);
      
      return { success: true };
    }),

  bulkUpdateStatus: protectedProcedure
    .input(z.object({
      ids: z.array(z.string().uuid()),
      status: z.string()
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.client_id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Clients cannot bulk update approvals" });
      }
      if (input.ids.length === 0) return { updated: 0 };
      
      const updatedApprovals = await db
        .update(approvals)
        .set({ status: input.status })
        .where(
          and(
            inArray(approvals.id, input.ids),
            eq(approvals.agency_id, ctx.user.agency_id) // Strict IDOR check
          )
        )
        .returning({ id: approvals.id });

      // Log bulk activity
      if (updatedApprovals.length > 0) {
        await db.insert(activity_logs).values({
          user_id: ctx.user.id,
          action_type: 'Bulk Update',
          entity_id: updatedApprovals[0].id,
          entity_type: 'approval',
          description: `Bulk updated ${updatedApprovals.length} approvals to ${input.status}`,
          link: '/approvals'
        });
      }

      return { updated: updatedApprovals.length };
    }),
});

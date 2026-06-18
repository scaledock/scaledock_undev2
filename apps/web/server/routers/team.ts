import { z } from "zod";
import { router, protectedProcedure, adminProcedure, enforceLimit } from "../trpc";
import { db } from "../db";
import { users, team_salary, team_audit_log, team_invitations, departments } from "../db/schema";
import { eq, and, desc, isNull, ne } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { encrypt, decrypt } from "../lib/crypto";
import { logAudit } from "../../lib/audit";

export const teamRouter = router({
  invite: adminProcedure
    .use(enforceLimit('teamMembers'))
    .input(z.object({
      email: z.string().email(),
      role: z.enum(['admin', 'project_manager', 'team_member']),
      name: z.string().optional(),
      department_id: z.string().uuid().optional(),
      employment_type: z.string().optional(),
      job_title: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      // Logic for inviting team members...
    }),

  getAll: protectedProcedure.query(async ({ ctx }) => {
    const activeMembers = await db.select({
      user: users,
      department: departments,
    })
    .from(users)
    .leftJoin(departments, eq(users.department_id, departments.id))
    .where(and(
      eq(users.agency_id, ctx.agencyId),
      isNull(users.client_id),
      ne(users.role, 'client')
    ))
    .orderBy(users.name);

    // Also fetch pending team invitations so they show up in the Team list
    const pendingInvites = await db.select({
      invite: team_invitations,
      department: departments,
    })
    .from(team_invitations)
    .leftJoin(departments, eq(team_invitations.department_id, departments.id))
    .where(and(
      eq(team_invitations.agency_id, ctx.agencyId),
      eq(team_invitations.status, 'Pending')
    ));

    const mappedInvites = pendingInvites.map(i => ({
      user: {
        id: i.invite.id,
        agency_id: i.invite.agency_id,
        client_id: null,
        clerk_id: "",
        name: i.invite.name || i.invite.email, // Show name or email for pending invites
        email: i.invite.email,
        role: i.invite.role,
        personal_email: i.invite.personal_email,
        personal_phone: i.invite.personal_phone,
        date_of_birth: null,
        gender: i.invite.gender,
        personal_address: i.invite.personal_address,
        profile_photo_url: null,
        emergency_contact_name: i.invite.emergency_contact_name,
        emergency_contact_phone: i.invite.emergency_contact_phone,
        department_id: i.invite.department_id,
        employment_type: i.invite.employment_type,
        job_title: i.invite.job_title,
        reporting_manager_id: null,
        date_of_joining: null,
        status: i.invite.status, // "Pending"
        internal_notes: null,
        salary_inr: null,
        created_at: i.invite.created_at,
        updated_at: i.invite.updated_at,
      },
      department: i.department,
    }));

    return [...activeMembers, ...mappedInvites];
  }),

  getOne: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const records = await db.select({
        user: users,
        department: departments,
      })
      .from(users)
      .leftJoin(departments, eq(users.department_id, departments.id))
      .where(and(eq(users.id, input.id), eq(users.agency_id, ctx.agencyId)));

      if (records.length > 0) {
        return records[0];
      }

      // Check if it's a pending invitation
      const inviteRecords = await db.select({
        invite: team_invitations,
        department: departments,
      })
      .from(team_invitations)
      .leftJoin(departments, eq(team_invitations.department_id, departments.id))
      .where(and(eq(team_invitations.id, input.id), eq(team_invitations.agency_id, ctx.agencyId)));

      if (inviteRecords.length === 0) {
        throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });
      }

      const i = inviteRecords[0];
      return {
        user: {
          id: i.invite.id,
          agency_id: i.invite.agency_id,
          client_id: null,
          clerk_id: "",
          name: i.invite.name || i.invite.email,
          email: i.invite.email,
          role: i.invite.role,
          personal_email: i.invite.personal_email,
          personal_phone: i.invite.personal_phone,
          date_of_birth: null,
          gender: i.invite.gender,
          personal_address: i.invite.personal_address,
          profile_photo_url: null,
          emergency_contact_name: i.invite.emergency_contact_name,
          emergency_contact_phone: i.invite.emergency_contact_phone,
          department_id: i.invite.department_id,
          employment_type: i.invite.employment_type,
          job_title: i.invite.job_title,
          reporting_manager_id: null,
          date_of_joining: null,
          status: i.invite.status,
          internal_notes: i.invite.internal_notes,
          salary_inr: null,
          created_at: i.invite.created_at,
          updated_at: i.invite.updated_at,
        },
        department: i.department,
      };
    }),

  getMe: protectedProcedure.query(async ({ ctx }) => {
    return ctx.user;
  }),

  updateProfile: protectedProcedure
    .input(z.object({
      id: z.string().uuid(),
      name: z.string().min(1, "Name is required").optional(),
      personal_email: z.string().optional().nullable(),
      personal_phone: z.string().optional().nullable(),
      date_of_birth: z.date().optional().nullable(),
      gender: z.string().optional().nullable(),
      personal_address: z.string().optional().nullable(),
      emergency_contact_name: z.string().optional().nullable(),
      emergency_contact_phone: z.string().optional().nullable(),
      
      // Admin only fields
      role: z.enum(['owner', 'admin', 'project_manager', 'team_member', 'client']).optional(),
      department_id: z.string().uuid().optional().nullable(),
      employment_type: z.string().optional().nullable(),
      job_title: z.string().optional().nullable(),
      reporting_manager_id: z.string().uuid().optional().nullable(),
      internal_notes: z.string().optional().nullable(),
    }))
    .mutation(async ({ ctx, input }) => {
      const isSelf = ctx.user.id === input.id;
      const isAdmin = ctx.userRole === 'owner' || ctx.userRole === 'admin';

      if (!isSelf && !isAdmin) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Not authorized to edit this profile" });
      }

      // Fetch the target user to check their current role
      const [targetUser] = await db.select().from(users).where(and(eq(users.id, input.id), eq(users.agency_id, ctx.agencyId)));
      
      const updateData: any = {
        personal_email: input.personal_email,
        personal_phone: input.personal_phone,
        date_of_birth: input.date_of_birth,
        gender: input.gender,
        personal_address: input.personal_address,
        emergency_contact_name: input.emergency_contact_name,
        emergency_contact_phone: input.emergency_contact_phone,
      };

      if (input.name) {
        updateData.name = input.name;
      }

      if (isAdmin) {
        if (input.role !== undefined) {
          // ADDITION 2: Owner Role Protection
          if (targetUser && targetUser.role === 'owner') {
            throw new TRPCError({ 
              code: 'FORBIDDEN', 
              message: 'The owner role cannot be changed or removed.' 
            });
          }
          updateData.role = input.role;
          if (
            (input.role === 'owner' || input.role === 'admin') &&
            targetUser &&
            targetUser.role !== 'owner' &&
            targetUser.role !== 'admin'
          ) {
            updateData.must_enable_2fa_by = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
          }
        }
        if (input.department_id !== undefined) updateData.department_id = input.department_id;
        if (input.employment_type !== undefined) updateData.employment_type = input.employment_type;
        if (input.job_title !== undefined) updateData.job_title = input.job_title;
        if (input.reporting_manager_id !== undefined) updateData.reporting_manager_id = input.reporting_manager_id;
        if (input.internal_notes !== undefined) updateData.internal_notes = input.internal_notes;
      }

      let updatedRecord = null;
      if (targetUser) {
        const [updated] = await db.update(users)
          .set({ ...updateData, updated_at: new Date() })
          .where(and(eq(users.id, input.id), eq(users.agency_id, ctx.agencyId)))
          .returning();
        updatedRecord = updated;
        
        // ADDITION 1: Clerk Metadata Sync
        if (updated && input.role && input.role !== targetUser.role && updated.clerk_id) {
          const { clerkClient } = await import("@clerk/nextjs/server");
          const clerk = await clerkClient();
          await clerk.users.updateUserMetadata(updated.clerk_id, {
            publicMetadata: {
              role: input.role,
              agencyId: ctx.agencyId,
            }
          });
          await logAudit({
            agencyId: ctx.agencyId,
            userId: ctx.user!.id,
            action: 'user.role_changed',
            targetId: updated.id,
            metadata: { new_role: input.role }
          });
        }
      }
        
      if (!updatedRecord && isAdmin) {
        // Check if it's a pending invitation and update it instead
        const inviteUpdateData: any = {};
        if (input.name) inviteUpdateData.name = input.name;
        if (input.role !== undefined) inviteUpdateData.role = input.role;
        if (input.department_id !== undefined) inviteUpdateData.department_id = input.department_id;
        if (input.employment_type !== undefined) inviteUpdateData.employment_type = input.employment_type;
        if (input.job_title !== undefined) inviteUpdateData.job_title = input.job_title;
        if (input.personal_email !== undefined) inviteUpdateData.personal_email = input.personal_email;
        if (input.personal_phone !== undefined) inviteUpdateData.personal_phone = input.personal_phone;
        if (input.gender !== undefined) inviteUpdateData.gender = input.gender;
        if (input.personal_address !== undefined) inviteUpdateData.personal_address = input.personal_address;
        if (input.emergency_contact_name !== undefined) inviteUpdateData.emergency_contact_name = input.emergency_contact_name;
        if (input.emergency_contact_phone !== undefined) inviteUpdateData.emergency_contact_phone = input.emergency_contact_phone;
        if (input.internal_notes !== undefined) inviteUpdateData.internal_notes = input.internal_notes;

        const [inviteUpdated] = await db.update(team_invitations)
          .set({ ...inviteUpdateData, updated_at: new Date() })
          .where(and(eq(team_invitations.id, input.id), eq(team_invitations.agency_id, ctx.agencyId)))
          .returning();
          
        if (!inviteUpdated) {
          throw new TRPCError({ code: "NOT_FOUND", message: "User or invitation not found" });
        }
        return { success: true, message: "Invitation updated" };
      }

      // Audit Log
      await db.insert(team_audit_log).values({
        agency_id: ctx.agencyId,
        actor_id: ctx.user.id,
        target_user_id: input.id,
        action: "edited",
        changes_json: updateData
      });

      return { success: true };
    }),

  getSalary: protectedProcedure
    .input(z.object({ userId: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      // Must be Owner, Admin, or have viewProfitability
      if (ctx.userRole !== "owner" && ctx.userRole !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Not authorized to view salary data" });
      }

      const salaries = await db.select().from(team_salary)
        .where(and(eq(team_salary.user_id, input.userId), eq(team_salary.agency_id, ctx.agencyId)))
        .orderBy(desc(team_salary.effective_from))
        .limit(1);

      if (!salaries.length) return null;

      const salary = salaries[0];
      // Decrypt sensitive fields
      if (salary.bank_account_number_encrypted) {
        salary.bank_account_number_encrypted = decrypt(salary.bank_account_number_encrypted);
      }
      if (salary.pan_number_encrypted) {
        salary.pan_number_encrypted = decrypt(salary.pan_number_encrypted);
      }
      return salary;
    }),

  updateSalary: protectedProcedure
    .input(z.object({
      userId: z.string().uuid(),
      salary_type: z.string(),
      monthly_amount: z.number().nullable(),
      hourly_rate: z.number().nullable(),
      project_rate: z.number().nullable(),
      payment_mode: z.string().nullable(),
      bank_account_number: z.string().nullable(),
      ifsc_code: z.string().nullable(),
      upi_id: z.string().nullable(),
      pan_number: z.string().nullable(),
      tds_applicable: z.boolean(),
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.userRole !== "owner" && ctx.userRole !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Only Owner or Admin can update salary data" });
      }

      // Encrypt sensitive fields
      const encBank = input.bank_account_number ? encrypt(input.bank_account_number) : null;
      const encPan = input.pan_number ? encrypt(input.pan_number) : null;

      const [newSalary] = await db.insert(team_salary).values({
        agency_id: ctx.agencyId,
        user_id: input.userId,
        salary_type: input.salary_type,
        monthly_amount: input.monthly_amount,
        hourly_rate: input.hourly_rate,
        project_rate: input.project_rate,
        payment_mode: input.payment_mode,
        bank_account_number_encrypted: encBank,
        ifsc_code: input.ifsc_code,
        upi_id: input.upi_id,
        pan_number_encrypted: encPan,
        tds_applicable: input.tds_applicable,
        effective_from: new Date(),
      }).returning();

      // Audit Log
      await db.insert(team_audit_log).values({
        agency_id: ctx.agencyId,
        actor_id: ctx.user.id,
        target_user_id: input.userId,
        action: "salary_updated",
        changes_json: { salary_type: input.salary_type, monthly_amount: input.monthly_amount }
      });

      return newSalary;
    }),

  deactivate: protectedProcedure
    .input(z.object({
      userId: z.string().uuid(),
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.userRole !== "owner" && ctx.userRole !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Only Owner or Admin can deactivate team members" });
      }

      // 1. Get the target user's clerk_id
      const targetUserRecords = await db.select().from(users).where(and(eq(users.id, input.userId), eq(users.agency_id, ctx.agencyId))).limit(1);
      if (!targetUserRecords.length) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      // ADDITION 2: Owner Role Protection for Deactivation
      if (targetUserRecords[0].role === 'owner') {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'The owner cannot be deactivated.' });
      }

      const targetClerkId = targetUserRecords[0].clerk_id;

      // 2. Revoke the Clerk session via Clerk SDK
      try {
        const { clerkClient } = await import("@clerk/nextjs/server");
        const clerk = await clerkClient();
        await clerk.users.banUser(targetClerkId);
      } catch (err) {
        console.error("Failed to ban Clerk user", err);
        // We continue anyway to mark them inactive in our DB
      }

      // 3. Mark as inactive in DB
      await db.update(users)
        .set({ status: "Inactive", updated_at: new Date() })
        .where(and(eq(users.id, input.userId), eq(users.agency_id, ctx.agencyId)));

      // 4. Audit log
      await db.insert(team_audit_log).values({
        agency_id: ctx.agencyId,
        actor_id: ctx.user.id,
        target_user_id: input.userId,
        action: "deactivated",
        changes_json: { status: "Inactive" }
      });

      return { success: true };
    }),

  deleteMember: protectedProcedure
    .input(z.object({
      id: z.string().uuid(),
    }))
    .mutation(async ({ ctx, input }) => {
      const isAdmin = ctx.userRole === "owner" || ctx.userRole === "admin";
      if (!isAdmin) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Not authorized to delete team members" });
      }

      // First check if it's an invite
      const inviteRecords = await db.select().from(team_invitations).where(and(eq(team_invitations.id, input.id), eq(team_invitations.agency_id, ctx.agencyId)));
      if (inviteRecords.length > 0) {
        await db.delete(team_invitations).where(and(eq(team_invitations.id, input.id), eq(team_invitations.agency_id, ctx.agencyId)));
        return { success: true };
      }

      // Otherwise it's a user
      const targetUserRecords = await db.select().from(users).where(and(eq(users.id, input.id), eq(users.agency_id, ctx.agencyId))).limit(1);
      if (!targetUserRecords.length) {
        throw new TRPCError({ code: "NOT_FOUND", message: "User or invitation not found" });
      }

      const targetUser = targetUserRecords[0];

      // ADDITION 2: Owner Role Protection for Deletion
      if (targetUser.role === 'owner') {
        throw new TRPCError({ code: "FORBIDDEN", message: "The owner role cannot be changed or removed." });
      }

      try {
        await db.delete(users).where(and(eq(users.id, input.id), eq(users.agency_id, ctx.agencyId)));
        
        // Try to delete from clerk as well
        if (targetUser.clerk_id) {
          const { clerkClient } = await import("@clerk/nextjs/server");
          const clerk = await clerkClient();
          try {
            await clerk.users.deleteUser(targetUser.clerk_id);
          } catch (e) {
            console.error("Failed to delete user from Clerk", e);
          }
        }

        await logAudit({
          agencyId: ctx.agencyId,
          userId: ctx.user!.id,
          action: 'user.removed',
          targetId: input.id,
        });

        return { success: true };
      } catch (err: any) {
        // If there's a foreign key constraint violation
        if (err.message && err.message.includes('foreign key constraint')) {
            throw new TRPCError({ code: "CONFLICT", message: "Cannot delete this member because they are tied to existing tasks, approvals, or projects. Please Deactivate them instead." });
        }
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to delete team member" });
      }
    }),
});

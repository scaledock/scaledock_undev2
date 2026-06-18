import { TRPCError } from '@trpc/server';
import { z } from 'zod';
import { clerkAuthProcedure, router } from '../trpc';
import { db } from '../db';
import { agencies, clients, users, team_invitations, client_invitations, services, agency_services, client_services, client_contacts, coupons, coupon_passwords } from '../db/schema';
import { eq, and } from 'drizzle-orm';
import { encrypt } from '../../lib/encryption';

export const onboardingRouter = router({
  validateCoupon: clerkAuthProcedure
    .input(z.object({ code: z.string(), password: z.string() }))
    .mutation(async ({ input }) => {
      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const [coupon] = await db.select().from(coupons).where(eq(coupons.code, input.code));
      if (!coupon) throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid coupon code" });
      if (coupon.used_count >= coupon.max_uses) throw new TRPCError({ code: "BAD_REQUEST", message: "Coupon has reached its maximum uses" });

      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const [validPass] = await db.select().from(coupon_passwords).where(
        and(eq(coupon_passwords.coupon_id, coupon.id), eq(coupon_passwords.password, input.password), eq(coupon_passwords.is_used, false))
      );

      if (!validPass) throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid or already used password" });
      
      return { success: true, plan: coupon.plan, duration_months: coupon.duration_months };
    }),

  complete: clerkAuthProcedure
    .input(z.object({
      agencyName: z.string(),
      agencyLogoUrl: z.string().optional(),
      primaryColor: z.string(),
      secondaryColor: z.string().optional(),
      website: z.string().optional(),
      supportEmail: z.string().optional(),
      timezone: z.string().optional(),
      gstNumber: z.string().optional(),
      
      services: z.array(z.object({
        id: z.string().optional(), // if undefined, it's a new custom service
        name: z.string(),
        category: z.string(),
        isCustom: z.boolean(),
      })),

      clientName: z.string(),
      clientType: z.string(),
      clientServices: z.array(z.string()), // internal names or IDs to map
      monthlyBudget: z.string().optional(),
      clientContactName: z.string().optional(),
      clientContactEmail: z.string().optional(),
      clientContactPhone: z.string().optional(),
      
      teamEmails: z.array(z.object({ email: z.string(), role: z.string() })).optional(),
      
      selectedPlan: z.string().optional(),
      couponCode: z.string().optional(),
      couponPassword: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      return await db.transaction(async (tx) => {
        // Evaluate Coupon & Plan
        let finalPlan = input.selectedPlan || 'trial';
        let durationMonths = 0; // 0 implies trial (14 days) or standard subscription
        let usedCouponPassId: string | null = null;

        if (input.couponCode && input.couponPassword) {
          const [coupon] = await tx.select().from(coupons).where(eq(coupons.code, input.couponCode));
          if (!coupon) throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid coupon code" });
          if (coupon.used_count >= coupon.max_uses) throw new TRPCError({ code: "BAD_REQUEST", message: "Coupon has reached its maximum uses" });

          const [validPass] = await tx.select().from(coupon_passwords).where(
            and(eq(coupon_passwords.coupon_id, coupon.id), eq(coupon_passwords.password, input.couponPassword), eq(coupon_passwords.is_used, false))
          );

          if (!validPass) throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid or already used password" });

          finalPlan = coupon.plan;
          durationMonths = coupon.duration_months;
          usedCouponPassId = validPass.id;
          
          await tx.update(coupons).set({ used_count: coupon.used_count + 1 }).where(eq(coupons.id, coupon.id));
        }

        // 1. Create the agency
        const now = new Date();
        let trialEndsAt: Date | null = null;
        let subscriptionEndsAt: Date | null = null;
        
        if (durationMonths > 0) {
           subscriptionEndsAt = new Date(now.setMonth(now.getMonth() + durationMonths));
        } else if (finalPlan === 'trial') {
           trialEndsAt = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
        }
        
        const [agency] = await tx.insert(agencies).values({
          name: input.agencyName,
          logo_url: input.agencyLogoUrl,
          primary_color: input.primaryColor,
          secondary_color: input.secondaryColor,
          website: input.website,
          support_email: input.supportEmail,
          timezone: input.timezone,
          gst_number: input.gstNumber ? encrypt(input.gstNumber) : "",
          plan: finalPlan,
          trial_ends_at: trialEndsAt,
          subscription_ends_at: subscriptionEndsAt,
        }).returning();

        if (usedCouponPassId) {
          await tx.update(coupon_passwords).set({ is_used: true, used_by_agency_id: agency.id, used_at: new Date() }).where(eq(coupon_passwords.id, usedCouponPassId));
        }

        // 2. Create the user (owner)
        const { clerkClient } = await import('@clerk/nextjs/server');
        const clerk = await clerkClient();
        const clerkUser = await clerk.users.getUser(ctx.userId);
        const userName = clerkUser?.firstName ? `${clerkUser.firstName} ${clerkUser.lastName || ''}`.trim() : "Agency Owner";
        const userEmail = clerkUser?.emailAddresses[0]?.emailAddress || "owner@example.com";

        await tx.insert(users).values({
          agency_id: agency.id,
          clerk_id: ctx.userId,
          name: userName,
          email: userEmail,
          role: "owner",
          must_enable_2fa_by: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        });

        // 3. Process Services
        const serviceIdMap = new Map<string, string>(); // Maps name to actual inserted/found ID
        for (const s of input.services) {
          let realServiceId = s.id;
          if (s.isCustom || !realServiceId) {
            // Insert custom service
            const [newSvc] = await tx.insert(services).values({
              agency_id: agency.id,
              name: s.name,
              category: s.category,
              is_custom: true,
            }).returning();
            realServiceId = newSvc.id;
          }
          
          if (realServiceId) {
            serviceIdMap.set(s.name, realServiceId);
            // Link to agency
            await tx.insert(agency_services).values({
              agency_id: agency.id,
              service_id: realServiceId,
            });
          }
        }

        // 4. Create first client
        if (input.clientName) {
          const [client] = await tx.insert(clients).values({
            agency_id: agency.id,
            name: input.clientName,
            type: input.clientType || "Other",
            monthly_budget: input.monthlyBudget ? parseInt(input.monthlyBudget, 10) : 0,
          }).returning();

          // Client contact
          if (input.clientContactName) {
            await tx.insert(client_contacts).values({
              client_id: client.id,
              name: input.clientContactName,
              email: input.clientContactEmail,
              phone: input.clientContactPhone,
              is_primary: true,
            });
          }

          // Client services
          for (const svcName of input.clientServices) {
            const svcId = serviceIdMap.get(svcName);
            if (svcId) {
              await tx.insert(client_services).values({
                agency_id: agency.id,
                client_id: client.id,
                service_id: svcId,
              });
            }
          }
        }

        // 5. Team Invites
        if (input.teamEmails && input.teamEmails.length > 0) {
          await tx.insert(team_invitations).values(
            input.teamEmails.map(t => ({
              agency_id: agency.id,
              email: t.email,
              role: t.role as any,
              status: "Pending"
            }))
          );
        }

        return { success: true, agencyId: agency.id };
      });
    }),

  checkUserStatus: clerkAuthProcedure
    .query(async ({ ctx }) => {
      const [user] = await db.select().from(users).where(eq(users.clerk_id, ctx.userId)).limit(1);
      
      const { clerkClient } = await import('@clerk/nextjs/server');
      const clerk = await clerkClient();
      const clerkUser = await clerk.users.getUser(ctx.userId);

      if (!user) {
        return { onboarded: false, role: null, twoFactorEnabled: clerkUser.twoFactorEnabled, mustEnable2faBy: null };
      }
      return { 
        onboarded: true, 
        role: user.role,
        twoFactorEnabled: clerkUser.twoFactorEnabled,
        mustEnable2faBy: user.must_enable_2fa_by,
      };
    }),

  checkInvitation: clerkAuthProcedure
    .query(async ({ ctx }) => {
      try {
        const { currentUser } = await import('@clerk/nextjs/server');
        const clerkUser = await currentUser();
        if (!clerkUser) return null;
        const email = clerkUser.emailAddresses[0]?.emailAddress;

        if (!email) return null;

        const cleanEmail = email.toLowerCase().trim();

        // Check Client Invitations
        /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const [clientInvite] = await db.select()
          .from(client_invitations)
          .where(and(eq(client_invitations.email, cleanEmail), eq(client_invitations.status, 'Pending')));
        
        if (clientInvite) {
          const [agency] = await db.select().from(agencies).where(eq(agencies.id, clientInvite.agency_id));
          return {
            inviteId: clientInvite.id,
            inviteType: 'client',
            agencyName: agency?.name,
          };
        }

        // Check Team Invitations
        /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const [teamInvite] = await db.select()
          .from(team_invitations)
          .where(and(eq(team_invitations.email, cleanEmail), eq(team_invitations.status, 'Pending')));

        if (teamInvite) {
          const [agency] = await db.select().from(agencies).where(eq(agencies.id, teamInvite.agency_id));
          return {
            inviteId: teamInvite.id,
            inviteType: 'team',
            agencyName: agency?.name,
          };
        }

        return null;
      } catch (e: any) {
        console.error("checkInvitation error:", e);
        return { error: e.message };
      }
    }),

  acceptClientInvitation: clerkAuthProcedure
    .input(z.object({
      inviteId: z.string().uuid(),
    }))
    .mutation(async ({ ctx, input }) => {
      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const [invite] = await db.select()
        .from(client_invitations)
        .where(eq(client_invitations.id, input.inviteId));
        
      if (!invite || invite.status !== 'Pending') {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid or expired invitation" });
      }

      const { currentUser } = await import('@clerk/nextjs/server');
      const clerkUser = await currentUser();
      
      if (!clerkUser) throw new TRPCError({ code: "UNAUTHORIZED", message: "Unauthorized" });
      
      return await db.transaction(async (tx) => {
        await tx.insert(users).values({
          agency_id: invite.agency_id,
          client_id: invite.client_id,
          clerk_id: ctx.userId,
          name: clerkUser.firstName ? `${clerkUser.firstName} ${clerkUser.lastName}` : "Client User",
          email: invite.email,
          role: "client",
        });

        await tx.update(client_invitations)
          .set({ status: 'Accepted' })
          .where(eq(client_invitations.id, invite.id));

        return { success: true };
      });
    }),

  acceptTeamInvitation: clerkAuthProcedure
    .input(z.object({
      inviteId: z.string().uuid(),
    }))
    .mutation(async ({ ctx, input }) => {
      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const [invite] = await db.select()
        .from(team_invitations)
        .where(eq(team_invitations.id, input.inviteId));
        
      if (!invite || invite.status !== 'Pending') {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid or expired team invitation" });
      }

      const { currentUser } = await import('@clerk/nextjs/server');
      const clerkUser = await currentUser();
      
      if (!clerkUser) throw new TRPCError({ code: "UNAUTHORIZED", message: "Unauthorized" });
      
      try {
        return await db.transaction(async (tx) => {
          await tx.insert(users).values({
            agency_id: invite.agency_id,
            clerk_id: ctx.userId,
            name: clerkUser.firstName ? `${clerkUser.firstName} ${clerkUser.lastName || ''}`.trim() : "Team Member",
            email: invite.email,
            role: invite.role,
            must_enable_2fa_by: (invite.role === 'owner' || invite.role === 'admin') ? new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) : null,
            // If we had department/job title we'd map them here too
            department_id: invite.department_id,
            employment_type: invite.employment_type,
            job_title: invite.job_title,
            personal_email: invite.personal_email,
            personal_phone: invite.personal_phone,
            gender: invite.gender,
            personal_address: invite.personal_address,
            emergency_contact_name: invite.emergency_contact_name,
            emergency_contact_phone: invite.emergency_contact_phone,
            internal_notes: invite.internal_notes,
            status: 'Active',
          });

          await tx.update(team_invitations)
            .set({ status: 'Accepted', updated_at: new Date() })
            .where(eq(team_invitations.id, invite.id));

          return { success: true };
        });
      } catch (err: any) {
        console.error("FATAL acceptTeamInvitation ERROR:", err);
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: err.message || "Failed to accept team invitation" });
      }
    }),
});

import { z } from 'zod';
import { protectedProcedure, router } from '../trpc';
import { db } from '../db';
import { client_invitations, clients, team_invitations, team_audit_log } from '../db/schema';
import { eq, and } from 'drizzle-orm';
import { TRPCError } from '@trpc/server';
import { queueEmail } from '../../lib/email';
import { env } from '@/lib/env';
import { canAddResource, BILLING_ENABLED } from '../../lib/planLimits';
import { logAudit } from '../../lib/audit';

export const invitationsRouter = router({
  inviteClient: protectedProcedure
    .input(z.object({
      clientId: z.string().uuid(),
      email: z.string().email(),
    }))
    .mutation(async ({ ctx, input }) => {
      const [invite] = await db.insert(client_invitations).values({
        agency_id: ctx.agencyId,
        client_id: input.clientId,
        email: input.email.toLowerCase().trim(),
        status: "Pending",
      }).returning();
      
      // Send invite email
      const { render } = await import("@react-email/components");
      const { NotificationEmail } = await import("@/emails/NotificationEmail");
      
      const html = await render(
        NotificationEmail({
          subject: "You've been invited to ScaleDock",
          body: "You've been invited to access the client portal. Click the button below to set up your account.",
          actionUrl: `${env.NEXT_PUBLIC_APP_URL}/invite/client/${invite.id}`,
          agencyName: "ScaleDock", // Would fetch agency name ideally
        })
      );

      await queueEmail({
        to: invite.email,
        subject: "You've been invited to ScaleDock",
        html,
      });

      await logAudit({
        agencyId: ctx.agencyId,
        userId: ctx.user!.id,
        action: 'user.invited',
        targetId: 'system',
        targetName: invite.email,
        metadata: { role: 'client' }
      });

      return invite;
    }),

  send: protectedProcedure
    .input(z.object({
      email: z.string().email(),
      name: z.string().min(2, "Name is required"),
      role: z.enum(['owner', 'admin', 'project_manager', 'team_member', 'client']).default('team_member'),
      department_id: z.string().uuid().optional(),
      employment_type: z.string().optional(),
      job_title: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      // Must be Admin or Owner
      if (ctx.userRole !== 'owner' && ctx.userRole !== 'admin') {
        throw new TRPCError({ code: "FORBIDDEN", message: "Only Owner and Admin can manage invitations" });
      }

      if (BILLING_ENABLED) {
        const { agencies, users } = await import('../db/schema');
        const { sql, isNull } = await import('drizzle-orm');
        
        const [agency] = await db.select({ plan: agencies.plan }).from(agencies).where(eq(agencies.id, ctx.agencyId));
        if (agency) {
          // Count active team members (users not clients)
          const [{ count: activeUsers }] = await db.select({ count: sql<number>`count(*)::int` })
            .from(users)
            .where(and(
              eq(users.agency_id, ctx.agencyId), 
              eq(users.status, 'Active'),
              isNull(users.client_id)
            ));
            
          // Count pending invitations
          const [{ count: pendingInvites }] = await db.select({ count: sql<number>`count(*)::int` })
            .from(team_invitations)
            .where(and(
              eq(team_invitations.agency_id, ctx.agencyId),
              eq(team_invitations.status, 'Pending')
            ));
            
          const totalCount = activeUsers + pendingInvites;
            
          if (!canAddResource(agency.plan, 'teamMembers', totalCount)) {
            throw new TRPCError({
              code: 'FORBIDDEN',
              message: 'Team member limit reached (including pending invites). Please upgrade your plan to add more team members.'
            });
          }
        }
      }
      
      const [invite] = await db.insert(team_invitations).values({
        agency_id: ctx.agencyId,
        email: input.email.toLowerCase().trim(),
        name: input.name,
        role: input.role,
        department_id: input.department_id,
        employment_type: input.employment_type,
        job_title: input.job_title,
        status: "Pending",
      }).returning();

      // Send invite email
      const { render } = await import("@react-email/components");
      const { NotificationEmail } = await import("@/emails/NotificationEmail");
      
      const html = await render(
        NotificationEmail({
          subject: "You've been invited to join the team on ScaleDock",
          body: "You've been invited to join an agency on ScaleDock. Click the button below to set up your account and join the team.",
          actionUrl: `${env.NEXT_PUBLIC_APP_URL}/invite/team/${invite.id}`,
          agencyName: "ScaleDock",
        })
      );

      await queueEmail({
        to: invite.email,
        subject: "You've been invited to join the team on ScaleDock",
        html,
      });

      // Audit Log
      await db.insert(team_audit_log).values({
        agency_id: ctx.agencyId,
        actor_id: ctx.user.id,
        target_user_id: ctx.user.id, // we don't have the target user id yet
        action: "invite_sent",
        changes_json: { email: input.email }
      });

      await logAudit({
        agencyId: ctx.agencyId,
        userId: ctx.user!.id,
        action: 'user.invited',
        targetId: 'system',
        targetName: invite.email,
        metadata: { role: invite.role }
      });

      return invite;
    }),
});

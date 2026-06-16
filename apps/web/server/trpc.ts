import { initTRPC, TRPCError } from '@trpc/server';
import { getAuth } from '@clerk/nextjs/server';
import { FetchCreateContextFnOptions } from '@trpc/server/adapters/fetch';
import { NextRequest } from 'next/server';

export const createContext = async (opts: FetchCreateContextFnOptions) => {
  const req = opts.req as NextRequest;
  let userId: string | null = null;
  
  try {
    const authObj = getAuth(req);
    userId = authObj.userId;
  } catch (e) {
    console.error("Clerk getAuth error:", e);
  }
  
  return {
    userId,
  };
};

const t = initTRPC.context<typeof createContext>().create();

export const router = t.router;
export const publicProcedure = t.procedure;

import { db } from './db';
import { users, roles, agencies } from './db/schema';
import { eq, desc } from 'drizzle-orm';
import { BILLING_ENABLED } from '../lib/planLimits';

const isAuth = t.middleware(async ({ ctx, next }) => {
  if (!ctx.userId) {
    throw new TRPCError({ code: 'UNAUTHORIZED' });
  }

  const userRecords = await db
    .select({ user: users })
    .from(users)
    .where(eq(users.clerk_id, ctx.userId))
    .orderBy(desc(users.created_at))
    .limit(1);

  const record = userRecords[0];

  if (!record || !record.user) {
    throw new TRPCError({ code: 'UNAUTHORIZED', message: 'User not found in database' });
  }

  const userRole = record.user.role as 'owner' | 'admin' | 'project_manager' | 'team_member' | 'client';

  if (!record.user.agency_id) {
    throw new TRPCError({ code: 'UNAUTHORIZED', message: 'No agency context' });
  }

  return next({
    ctx: {
      userId: ctx.userId,
      agencyId: record.user.agency_id,
      userRole,
      user: record.user,
    },
  });
});

const isClerkAuth = t.middleware(({ ctx, next }) => {
  if (!ctx.userId) {
    throw new TRPCError({ code: 'UNAUTHORIZED' });
  }
  return next({
    ctx: {
      userId: ctx.userId,
    },
  });
});

export const protectedProcedure = t.procedure.use(isAuth);
export const clerkAuthProcedure = t.procedure.use(isClerkAuth);

// Role-based Procedures
export const ownerProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.userRole !== 'owner') throw new TRPCError({ code: 'FORBIDDEN', message: 'Owner access required' });
  return next({ ctx });
});

export const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (!['owner', 'admin'].includes(ctx.userRole)) throw new TRPCError({ code: 'FORBIDDEN', message: 'Admin access required' });
  return next({ ctx });
});

export const managerProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (!['owner', 'admin', 'project_manager'].includes(ctx.userRole)) throw new TRPCError({ code: 'FORBIDDEN', message: 'Manager access required' });
  return next({ ctx });
});

export const memberProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (!['owner', 'admin', 'project_manager', 'team_member'].includes(ctx.userRole)) throw new TRPCError({ code: 'FORBIDDEN', message: 'Team member access required' });
  return next({ ctx });
});

export const planProtectedProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  if (!BILLING_ENABLED) {
    return next({ ctx });
  }

  // We need the agency to check its plan
  if (!ctx.agencyId) {
    throw new TRPCError({ code: 'UNAUTHORIZED', message: 'No agency associated with this user.' });
  }

  const [agency] = await db.select()
    .from(agencies)
    .where(eq(agencies.id, ctx.agencyId));

  if (!agency) {
    throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Agency not found.' });
  }

  const plan = agency.plan || 'trial';
  
  if (plan === 'trial') {
    // Check if trial is expired
    if (agency.trial_ends_at && new Date() > new Date(agency.trial_ends_at)) {
      throw new TRPCError({ code: 'FORBIDDEN', message: 'Trial expired. Please upgrade your plan.' });
    }
  } else {
    // Check if subscription is active
    if (agency.subscription_status !== 'active') {
      throw new TRPCError({ code: 'FORBIDDEN', message: 'Active subscription required. Please upgrade your plan.' });
    }
  }

  return next({ ctx });
});

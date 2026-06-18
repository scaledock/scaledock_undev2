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
  
  const ip = req.headers.get('x-forwarded-for') ?? req.headers.get('x-real-ip') ?? '127.0.0.1';

  return {
    userId,
    ip,
  };
};

import { sanitizeError } from '../lib/sanitize-error';

const t = initTRPC.context<typeof createContext>().create({
  errorFormatter({ shape, error }) {
    const sanitized = sanitizeError(error);
    return {
      ...shape,
      message: sanitized.message,
      data: {
        ...shape.data,
        code: sanitized.code || shape.data.code,
      },
    };
  },
});

export const router = t.router;

const globalRateLimiter = t.middleware(async ({ type, ctx, next }) => {
  if (type === 'mutation') {
    const identifier = ctx.userId || ctx.ip;
    const { success } = await mutationRatelimit.limit(identifier);
    if (!success) {
      throw new TRPCError({ code: 'TOO_MANY_REQUESTS', message: 'Too many requests. Please try again later.' });
    }
  }
  return next({ ctx });
});

export const publicProcedure = t.procedure.use(globalRateLimiter);

import { db } from './db';
import { users, roles, agencies, clients } from './db/schema';
import { eq, desc } from 'drizzle-orm';
import { BILLING_ENABLED, canWrite, canAddResource } from '../lib/planLimits';
import { mutationsRateLimit as mutationRatelimit } from '../lib/ratelimit';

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

export const protectedProcedure = t.procedure.use(globalRateLimiter).use(isAuth);
export const clerkAuthProcedure = t.procedure.use(globalRateLimiter).use(isClerkAuth);

export const enforceLimit = (resourceType: 'clients' | 'teamMembers') => t.middleware(async ({ ctx, next }) => {
  const agencyId = (ctx as any).agencyId;
  if (!agencyId) {
    throw new TRPCError({ code: 'UNAUTHORIZED' });
  }

  const [agency] = await db.select().from(agencies).where(eq(agencies.id, agencyId));
  if (!agency) {
    throw new TRPCError({ code: 'NOT_FOUND', message: 'Agency not found' });
  }

  let currentCount = 0;
  if (resourceType === 'clients') {
    const records = await db.select().from(clients).where(eq(clients.agency_id, agencyId));
    currentCount = records.length;
  } else if (resourceType === 'teamMembers') {
    const records = await db.select().from(users).where(eq(users.agency_id, agencyId));
    currentCount = records.length;
  }

  if (!canAddResource(agency.plan, resourceType, currentCount)) {
    throw new TRPCError({
      code: 'FORBIDDEN',
      message: `Plan limit reached for ${resourceType}. Please upgrade your plan.`,
    });
  }

  return next({ ctx });
});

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

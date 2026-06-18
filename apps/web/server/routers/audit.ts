import { z } from 'zod';
import { router, adminProcedure } from '../trpc';
import { db } from '../db';
import { audit_logs, users } from '../db/schema';
import { eq, desc } from 'drizzle-orm';

export const auditRouter = router({
  list: adminProcedure
    .input(z.object({
      limit: z.number().min(1).max(100).default(50),
      cursor: z.number().nullish(), // we can just use offset
    }))
    .query(async ({ ctx, input }) => {
      const offset = input.cursor ?? 0;
      
      const logs = await db
        .select({
          id: audit_logs.id,
          action: audit_logs.action,
          createdAt: audit_logs.created_at,
          user: {
            id: users.id,
            name: users.name,
            email: users.email,
          }
        })
        .from(audit_logs)
        .leftJoin(users, eq(audit_logs.user_id, users.clerk_id))
        .where(eq(audit_logs.agency_id, ctx.agencyId))
        .orderBy(desc(audit_logs.created_at))
        .limit(input.limit + 1)
        .offset(offset);

      let nextCursor: typeof input.cursor | undefined = undefined;
      if (logs.length > input.limit) {
        logs.pop();
        nextCursor = offset + input.limit;
      }

      return {
        items: logs,
        nextCursor,
      };
    }),
});

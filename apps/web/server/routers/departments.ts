import { z } from "zod";
import { router, protectedProcedure } from "../trpc";
import { db } from "../db";
import { departments } from "../db/schema";
import { eq, or, and, isNull } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

export const departmentsRouter = router({
  getAll: protectedProcedure.query(async ({ ctx }) => {
    return await db.select().from(departments)
      .where(and(
        or(
          isNull(departments.agency_id),
          eq(departments.agency_id, ctx.agencyId)
        ),
        eq(departments.is_deleted, false)
      ))
      .orderBy(departments.name);
  }),

  create: protectedProcedure
    .input(z.object({
      name: z.string().min(1),
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.userRole !== 'owner' && ctx.userRole !== 'admin') {
        throw new TRPCError({ code: "FORBIDDEN", message: "You do not have permission to manage departments." });
      }

      const [newDept] = await db.insert(departments).values({
        agency_id: ctx.agencyId,
        name: input.name,
      }).returning();
      
      return newDept;
    }),

  delete: protectedProcedure
    .input(z.object({
      id: z.string().uuid(),
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.userRole !== 'owner' && ctx.userRole !== 'admin') {
        throw new TRPCError({ code: "FORBIDDEN", message: "You do not have permission to manage departments." });
      }

      const target = await db.select().from(departments).where(and(eq(departments.id, input.id), eq(departments.agency_id, ctx.agencyId))).limit(1);
      if (!target.length) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Department not found or is a preset." });
      }

      const { softDeleteEntity } = await import('../db/softDelete');
      await softDeleteEntity('department', input.id, ctx.agencyId);
      return { success: true };
    }),
});

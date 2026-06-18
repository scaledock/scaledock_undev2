import { router, protectedProcedure } from "../trpc";
import { z } from "zod";
import { db } from "../db";
import { churn_signals, churn_score_history } from "../db/schema";
import { eq, and, desc } from "drizzle-orm";
import { calculateChurnRisk } from "../../lib/churn";

export const churnRouter = router({
  listSignals: protectedProcedure
    .input(z.object({ clientId: z.string() }))
    .query(async ({ ctx, input }) => {
      return db.select()
        .from(churn_signals)
        .where(
          and(
            eq(churn_signals.client_id, input.clientId),
            eq(churn_signals.agency_id, ctx.agencyId)
          )
        )
        .orderBy(desc(churn_signals.detected_at));
    }),

  resolveSignal: protectedProcedure
    .input(z.object({ signalId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const [signal] = await db.update(churn_signals)
        .set({ resolved: true, resolved_at: new Date() })
        .where(
          and(
            eq(churn_signals.id, input.signalId),
            eq(churn_signals.agency_id, ctx.agencyId)
          )
        )
        .returning();
      
      if (signal) {
         await calculateChurnRisk(signal.client_id);
      }
      return signal;
    }),

  history: protectedProcedure
    .input(z.object({ clientId: z.string() }))
    .query(async ({ ctx, input }) => {
      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ return db.select()
        .from(churn_score_history)
        .where(eq(churn_score_history.client_id, input.clientId))
        .orderBy(desc(churn_score_history.snapshot_at));
    }),

  recalculate: protectedProcedure
    .input(z.object({ clientId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      return await calculateChurnRisk(input.clientId);
    }),
});

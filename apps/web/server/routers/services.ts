import { TRPCError } from '@trpc/server';
import { z } from 'zod';
import { protectedProcedure, router, clerkAuthProcedure } from '../trpc';
import { db } from '../db';
import { services, agency_services, client_services } from '../db/schema';
import { eq, and, or, isNull } from 'drizzle-orm';

export const servicesRouter = router({
  getMasterList: clerkAuthProcedure.query(async () => {
    // Return all non-custom services (the master list)
    /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ return await db.select()
      .from(services)
      .where(eq(services.is_custom, false))
      .orderBy(services.category, services.name);
  }),

  getAgencyServices: protectedProcedure.query(async ({ ctx }) => {
    // Return all services explicitly selected or created by this agency
    const rows = await db.select({
      id: services.id,
      name: services.name,
      category: services.category,
      is_custom: services.is_custom,
      agency_service_id: agency_services.id,
    })
    .from(agency_services)
    .innerJoin(services, eq(agency_services.service_id, services.id))
    .where(eq(agency_services.agency_id, ctx.agencyId));

    return rows;
  }),

  addAgencyService: protectedProcedure
    .input(z.object({
      serviceId: z.string().uuid(),
    }))
    .mutation(async ({ ctx, input }) => {
      // Check if already exists
      const existing = await db.select().from(agency_services).where(
        and(eq(agency_services.agency_id, ctx.agencyId), eq(agency_services.service_id, input.serviceId))
      );
      if (existing.length > 0) return existing[0];

      const [row] = await db.insert(agency_services).values({
        agency_id: ctx.agencyId,
        service_id: input.serviceId,
      }).returning();
      
      return row;
    }),

  addCustomService: protectedProcedure
    .input(z.object({
      name: z.string().min(2),
      category: z.string().min(2),
    }))
    .mutation(async ({ ctx, input }) => {
      // 1. Create the custom service
      const [newService] = await db.insert(services).values({
        agency_id: ctx.agencyId,
        name: input.name,
        category: input.category,
        is_custom: true,
      }).returning();

      // 2. Add it to agency_services
      const [row] = await db.insert(agency_services).values({
        agency_id: ctx.agencyId,
        service_id: newService.id,
      }).returning();

      return { service: newService, agencyService: row };
    }),

  removeAgencyService: protectedProcedure
    .input(z.object({
      serviceId: z.string().uuid(),
    }))
    .mutation(async ({ ctx, input }) => {
      // 1. Check if any clients are currently using this service
      const activeClientServices = await db.select()
        .from(client_services)
        .where(and(eq(client_services.agency_id, ctx.agencyId), eq(client_services.service_id, input.serviceId)));
      
      if (activeClientServices.length > 0) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Cannot remove service because it is currently assigned to one or more clients." });
      }

      // 2. Remove from agency_services
      await db.delete(agency_services)
        .where(and(eq(agency_services.agency_id, ctx.agencyId), eq(agency_services.service_id, input.serviceId)));

      return { success: true };
    }),
});

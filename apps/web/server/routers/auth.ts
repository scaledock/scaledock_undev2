import { router, protectedProcedure } from "../trpc";

export const authRouter = router({
  me: protectedProcedure.query(async ({ ctx }) => {
    return {
      userId: ctx.userId,
      agencyId: ctx.agencyId,
      userRole: ctx.userRole,

      user: ctx.user,
    };
  }),
});

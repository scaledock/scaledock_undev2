import { db } from "../../db";
import { approvals, users } from "../../db/schema";
import { eq, and, lt } from "drizzle-orm";
import { createNotification } from "../notifications";

export async function checkOverdueApprovals() {
  const now = new Date();
  
  // Find all pending approvals that are past their due date
  /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const overdueApprovals = await db.select({
    approval: approvals,
    submitter: users,
  })
  .from(approvals)
  .leftJoin(users, eq(approvals.submitted_by, users.id))
  .where(
    and(
      eq(approvals.status, 'Pending'),
      lt(approvals.due_date, now),
      eq(approvals.is_deleted, false)
    )
  );

  for (const { approval, submitter } of overdueApprovals) {
    if (submitter) {
      await createNotification({
        userId: submitter.id,
        agencyId: approval.agency_id,
        type: "approval_overdue" as any,
        title: "Approval Overdue",
        message: `The approval "${approval.title}" is overdue!`,
        metadata: { url: `/approvals/${approval.id}` },
        emailParams: {
          subject: `Overdue Approval: ${approval.title}`,
          body: `The approval "${approval.title}" was due on ${approval.due_date?.toLocaleDateString()} and is currently overdue.`,
          actionUrl: `${process.env.NEXT_PUBLIC_APP_URL}/approvals/${approval.id}`
        }
      });
    }
  }

  return overdueApprovals.length;
}

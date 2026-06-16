import { NextRequest, NextResponse } from "next/server";
import { db } from "@/server/db";
import { 
  recurring_approvals, approvals, approval_versions, approval_templates, approval_checklist_items, approval_activity_log,
  users, notifications
} from "@/server/db/schema";
import { eq, and, lte } from "drizzle-orm";
import { queueEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  try {
    const now = new Date();
    
    // Find all active recurring approvals where next_due_date <= now
    const dueRecurring = await db.query.recurring_approvals.findMany({
      where: and(
        eq(recurring_approvals.is_active, true),
        lte(recurring_approvals.next_due_date, now)
      )
    });

    if (dueRecurring.length === 0) {
      return NextResponse.json({ message: "No recurring approvals due" });
    }

    let createdCount = 0;

    for (const recurring of dueRecurring) {
      // Find original approval to clone details
      const [original] = await db.select().from(approvals).where(eq(approvals.id, recurring.approval_id));
      if (!original) continue;

      // 1. Create Draft Approval
      const [newApproval] = await db.insert(approvals).values({
        agency_id: original.agency_id,
        client_id: original.client_id,
        project_id: original.project_id,
        title: `${original.title} (Auto-generated)`,
        type: original.type,
        service_id: original.service_id,
        priority: original.priority,
        status: "Draft",
        submitted_by: original.submitted_by, // assigned to same creator
        internal_reviewer_id: original.internal_reviewer_id,
        description: original.description,
        internal_notes: original.internal_notes,
        allow_download: original.allow_download,
        require_checklist: original.require_checklist,
        current_version: 1,
      }).returning();

      // 2. Add Activity Log
      await db.insert(approval_activity_log).values({
        approval_id: newApproval.id,
        agency_id: original.agency_id,
        actor_id: original.submitted_by,
        actor_type: 'system',
        action: 'Automatically generated from recurring schedule',
      });

      // 3. Clone checklist items if any
      const oldChecklist = await db.select().from(approval_checklist_items).where(eq(approval_checklist_items.approval_id, original.id));
      if (oldChecklist.length > 0) {
        await db.insert(approval_checklist_items).values(
          oldChecklist.map(c => ({
            approval_id: newApproval.id,
            agency_id: original.agency_id,
            item_text: c.item_text,
            sort_order: c.sort_order,
          }))
        );
      }

      // Calculate next due date
      const intervalDays = recurring.recurrence_interval || 7;
      const nextDate = new Date();
      nextDate.setDate(nextDate.getDate() + intervalDays);

      // Update recurring schedule
      await db.update(recurring_approvals)
        .set({ 
          last_created_at: now,
          next_due_date: nextDate 
        })
        .where(eq(recurring_approvals.id, recurring.id));
      // Notification and Email to creator
      const [creator] = await db.select().from(users).where(eq(users.id, original.submitted_by));
      if (creator) {
        await db.insert(notifications).values({
          user_id: creator.id,
          message: `A new recurring draft approval "${newApproval.title}" has been generated.`,
          link: `/approvals/${newApproval.id}`
        });

        if (creator.email) {
          queueEmail({
            to: creator.email,
            subject: `Recurring Approval Generated: ${newApproval.title}`,
            html: `<p>Hi ${creator.name},</p><p>A new draft approval <strong>${newApproval.title}</strong> has been automatically generated from a recurring schedule.</p><p><a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/approvals/${newApproval.id}">Click here to view and edit the draft</a>.</p>`
          }).catch(console.error);
        }
      }
      createdCount++;
    }

    return NextResponse.json({ success: true, createdCount });
  } catch (error) {
    console.error("Failed to process recurring approvals", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

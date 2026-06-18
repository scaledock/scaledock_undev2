import { NextResponse } from "next/server";
import { db } from "@/server/db";
import { tasks } from "@/server/db/schema";
import { eq, and, isNotNull, lt } from "drizzle-orm";
import { env } from "@/lib/env";

export async function GET(req: Request) {
  try {
    const authHeader = req.headers.get("Authorization");
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // Find tasks that have a recurrence_rule but no parent_task_id
    // This is a naive implementation for the cron. Usually, you'd check if a task for the current period has already been created.
    const recurringTasks = await db.query.tasks.findMany({
      where: and(
        isNotNull(tasks.recurrence_rule),
        // eq(tasks.status, "Done") // Only generate if previous is done? Or generate based on time?
      )
    });

    let generatedCount = 0;
    const now = new Date();

    for (const task of recurringTasks) {
      if (task.recurrence_rule === "none" || !task.recurrence_rule) continue;

      if (task.recurrence_end_date && new Date(task.recurrence_end_date) < now) {
        continue;
      }

      // Check if a child task already exists for this period
      const children = await db.query.tasks.findMany({
        where: eq(tasks.parent_task_id, task.id)
      });
      
      // Basic check: if daily, has a child been created today?
      const latestChild = children.sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime())[0];
      
      let shouldCreate = false;
      if (!latestChild) {
        shouldCreate = true;
      } else {
        const latestDate = new Date(latestChild.created_at || 0);
        const diffMs = now.getTime() - latestDate.getTime();
        const diffDays = diffMs / (1000 * 60 * 60 * 24);

        if (task.recurrence_rule === "daily" && diffDays >= 1) shouldCreate = true;
        if (task.recurrence_rule === "weekly" && diffDays >= 7) shouldCreate = true;
        if (task.recurrence_rule === "monthly" && diffDays >= 28) shouldCreate = true;
      }

      if (shouldCreate) {
        let nextDueDate = new Date();
        if (task.due_date) {
          const oldDue = new Date(task.due_date);
          nextDueDate = new Date(oldDue);
          if (task.recurrence_rule === "daily") nextDueDate.setDate(oldDue.getDate() + 1);
          if (task.recurrence_rule === "weekly") nextDueDate.setDate(oldDue.getDate() + 7);
          if (task.recurrence_rule === "monthly") nextDueDate.setMonth(oldDue.getMonth() + 1);
        }

        await db.insert(tasks).values({
          project_id: task.project_id,
          title: task.title,
          description: task.description,
          priority: task.priority,
          status: "To Do",
          due_date: nextDueDate,
          sort_order: task.sort_order,
          parent_task_id: task.id,
          recurrence_rule: task.recurrence_rule,
        });
        generatedCount++;
      }
    }

    console.log(`[Cron: generate-recurring-tasks] Generated ${generatedCount} tasks.`);
    return NextResponse.json({ success: true, generatedCount });
  } catch (error) {
    console.error("[Cron: generate-recurring-tasks Error]", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

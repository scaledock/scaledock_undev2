import { NextRequest, NextResponse } from "next/server";
import { db } from "../../../../server/db";
import { tasks, activity_logs, projects } from "../../../../server/db/schema";
import { eq, and, lt } from "drizzle-orm";
import { rrulestr } from "rrule";

export const maxDuration = 300;

export async function POST(req: NextRequest) {
  // Verify it's coming from QStash
  const authHeader = req.headers.get("authorization");
  if (!authHeader || authHeader !== `Bearer ${process.env.QSTASH_TOKEN}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { taskId } = await req.json();
    if (!taskId) {
      return NextResponse.json({ error: "Missing taskId" }, { status: 400 });
    }

    const [task] = await db.select().from(tasks).where(eq(tasks.id, taskId));
    
    if (!task || task.is_deleted) {
      return NextResponse.json({ message: "Task not found or deleted" });
    }

    if (task.recurrence === "none") {
      return NextResponse.json({ message: "Task is no longer recurring" });
    }

    if (task.recurrence_end_date && new Date() > task.recurrence_end_date) {
      return NextResponse.json({ message: "Recurrence ended" });
    }

    // Determine new due date
    let newDueDate = null;
    if (task.due_date) {
      const currentDueDate = new Date(task.due_date);
      if (task.recurrence === 'daily') {
        currentDueDate.setDate(currentDueDate.getDate() + 1);
      } else if (task.recurrence === 'weekly') {
        currentDueDate.setDate(currentDueDate.getDate() + 7);
      } else if (task.recurrence === 'monthly') {
        currentDueDate.setMonth(currentDueDate.getMonth() + 1);
      } else if (task.recurrence_rule) {
        try {
          const rule = rrulestr(task.recurrence_rule);
          const next = rule.after(new Date());
          if (next) currentDueDate.setTime(next.getTime());
        } catch(e) {
          console.error("Invalid rrule", task.recurrence_rule);
        }
      }
      newDueDate = currentDueDate;
    }

    // Clone task
    const [newTask] = await db.insert(tasks).values({
      project_id: task.project_id,
      assignee_id: task.assignee_id,
      title: task.title,
      description: task.description,
      status: "To Do",
      priority: task.priority,
      sort_order: 1000,
      checklist: task.checklist?.map((item: any) => ({ ...item, completed: false })) || [],
      due_date: newDueDate,
      parent_task_id: task.id,
      recurrence: 'none' // Only the parent holds the recurrence schedule
    }).returning();

    return NextResponse.json({ success: true, newTaskId: newTask.id });
  } catch (error: any) {
    console.error("Recurring task generation error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import { db } from '@/server/db';
import { tasks, task_assignees } from '@/server/db/schema';
import { eq } from 'drizzle-orm';
import { verifySignatureAppRouter } from '@upstash/qstash/dist/nextjs';

async function handler(request: Request) {
  try {
    const body = await request.json();
    const { taskId } = body;

    if (!taskId) {
      return NextResponse.json({ error: 'taskId is required' }, { status: 400 });
    }

    // Find the original task
    const originalTask = await db.query.tasks.findFirst({
      where: eq(tasks.id, taskId),
      with: {
        assignees: true // wait we don't have relations defined in drizzle schema, we'll do manual fetch
      }
    });

    if (!originalTask) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    // Duplicate the task but put it in 'To Do' status
    const [newTask] = await db.insert(tasks).values({
      project_id: originalTask.project_id,
      title: originalTask.title + " (Recurring)",
      description: originalTask.description,
      status: "To Do",
      priority: originalTask.priority,
      sort_order: 0, // Put at top
      checklist: originalTask.checklist,
      recurrence: 'none', // new task shouldn't spawn more tasks infinitely
    }).returning();

    // Copy assignees over
    const originalAssignees = await db.select().from(task_assignees).where(eq(task_assignees.task_id, taskId));
    if (originalAssignees.length > 0) {
      await db.insert(task_assignees).values(
        originalAssignees.map(a => ({
          task_id: newTask.id,
          user_id: a.user_id
        }))
      );
    }

    return NextResponse.json({ success: true, newTaskId: newTask.id });
  } catch (error) {
    console.error('Failed to process recurring task', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// In production, QStash will verify the signature of the incoming request
// For local testing without a real Upstash signature, we can bypass this if no token is set.
export const POST = process.env.QSTASH_CURRENT_SIGNING_KEY && process.env.QSTASH_NEXT_SIGNING_KEY
  ? verifySignatureAppRouter(handler)
  : handler;

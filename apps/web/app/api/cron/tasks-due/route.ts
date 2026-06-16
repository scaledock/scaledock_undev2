import { NextResponse } from 'next/server';
import { db } from '@/server/db';
import { tasks, task_assignees, projects } from '@/server/db/schema';
import { eq, and, gt, lte } from 'drizzle-orm';
import { createNotification } from '@/server/services/notifications';
import { env } from '@/lib/env';

export async function POST(req: Request) {
  try {
    // Basic auth check for QStash or internal
    const authHeader = req.headers.get('authorization');
    if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}` && !req.headers.get('upstash-signature')) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const now = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(now.getDate() + 1);

    // Find all tasks due in the next 24 hours that are not Done
    const dueTasks = await db.select({
      id: tasks.id,
      title: tasks.title,
      project_id: tasks.project_id,
      agency_id: projects.agency_id,
      project_name: projects.name,
      status: tasks.status,
    })
    .from(tasks)
    .innerJoin(projects, eq(tasks.project_id, projects.id))
    .where(and(
      gt(tasks.due_date, now),
      lte(tasks.due_date, tomorrow),
      eq(tasks.status, 'To Do') // Or In Progress, anything not Done
    ));

    let count = 0;

    for (const task of dueTasks) {
      if (task.status === 'Done') continue; // double check if needed, already in query

      // Get assignees
      const assignees = await db.select({ user_id: task_assignees.user_id })
        .from(task_assignees)
        .where(eq(task_assignees.task_id, task.id));

      for (const a of assignees) {
        await createNotification({
          userId: a.user_id,
          agencyId: task.agency_id,
          type: "task_due",
          title: "Task due tomorrow",
          message: `Task "${task.title}" in ${task.project_name} is due in 24 hours.`,
          metadata: { url: `/projects/${task.project_id}` },
          emailParams: {
            subject: `Task due tomorrow — ${task.title}`,
            body: `"${task.title}" is due in 24 hours. Make sure it's marked complete before the deadline.`,
            actionUrl: `${env.NEXT_PUBLIC_APP_URL}/projects/${task.project_id}`
          }
        });
        count++;
      }
    }

    return NextResponse.json({ success: true, notificationsSent: count });
  } catch (error) {
    console.error('[CRON Tasks Due]', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}

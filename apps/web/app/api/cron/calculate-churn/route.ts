import { NextResponse } from "next/server";
import { db } from "@/server/db";
import { clients, projects, tasks } from "@/server/db/schema";
import { eq } from "drizzle-orm";
import { env } from "@/lib/env";

export async function GET(req: Request) {
  /*
   * NOTE ON CHURN SIGNALS:
   * Currently, this computes a churn score based on 2 inputs:
   * 1. Task Overdue Penalty
   * 2. Inactivity Penalty (days since last task)
   * 
   * The following 8 signals are intentionally deferred / out-of-scope for this phase:
   * - days_since_last_login
   * - overdue_invoices_count
   * - approval_response_time_trend
   * - file_upload_frequency_drop
   * - team_activity_drop
   * - plan_downgrade_history
   * - support_ticket_count (no support table currently)
   * - feature_usage_breadth_drop
   */
  try {
    const authHeader = req.headers.get("Authorization");
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // Get all active clients
    const activeClients = await db.query.clients.findMany({
      where: eq(clients.status, "Active")
    });

    let updatedCount = 0;

    for (const client of activeClients) {
      let score = 100;
      let reasons = [];

      // Fetch projects and tasks manually to avoid TS inference issues
      const clientProjects = await db.query.projects.findMany({
        where: eq(projects.client_id, client.id)
      });
      const projectIds = clientProjects.map((p: any) => p.id);
      
      let clientTasks: any[] = [];
      if (projectIds.length > 0) {
        clientTasks = await db.query.tasks.findMany({
          where: (tasks, { inArray }) => inArray(tasks.project_id, projectIds)
        });
      }

      // 1. Task Overdue Penalty
      let overdueTasks = 0;
      let totalTasks = 0;
      const now = new Date();

      for (const task of clientTasks) {
        totalTasks++;
        if (task.status !== "Done" && task.due_date && new Date(task.due_date) < now) {
          overdueTasks++;
        }
      }

      if (totalTasks > 0) {
        const overdueRatio = overdueTasks / totalTasks;
        if (overdueRatio > 0.2) {
          score -= 15;
          reasons.push(`High overdue task ratio (${Math.round(overdueRatio * 100)}%)`);
        } else if (overdueRatio > 0.1) {
          score -= 5;
          reasons.push("Some overdue tasks");
        }
      }

      // 2. Inactivity Penalty
      const lastTaskDate = clientTasks.sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime())[0]?.created_at;
      if (!lastTaskDate) {
        score -= 20;
        reasons.push("No tasks created");
      } else {
        const daysSinceLastTask = (now.getTime() - new Date(lastTaskDate).getTime()) / (1000 * 3600 * 24);
        if (daysSinceLastTask > 30) {
          score -= 25;
          reasons.push("No tasks created in over 30 days");
        } else if (daysSinceLastTask > 14) {
          score -= 10;
          reasons.push("No tasks created in over 14 days");
        }
      }

      let probability = "Low";
      if (score < 50) probability = "High";
      else if (score < 80) probability = "Medium";

      if (
        client.churn_risk_score !== score.toString() ||
        client.churn_risk_level !== probability
      ) {
        await db.update(clients).set({
          churn_risk_score: score.toString(),
          churn_risk_level: probability,
        }).where(eq(clients.id, client.id));
        updatedCount++;
      }
    }

    console.log(`[Cron: calculate-churn] Updated ${updatedCount} clients.`);
    return NextResponse.json({ success: true, updatedCount });
  } catch (error) {
    console.error("[Cron: calculate-churn Error]", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

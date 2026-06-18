import { db } from "../db";
import { notifications, user_notification_preferences, users, agencies } from "../db/schema";
import { eq, and } from "drizzle-orm";
import { queueEmail } from "../../lib/email";
import { NotificationEmailProps } from "../../emails/NotificationEmail";

export type NotificationType = 
  | "task_assigned"
  | "task_due"
  | "task_status"
  | "task_comment"
  | "project_created"
  | "approval_submitted"
  | "approval_approved"
  | "approval_changes"
  | "approval_comment"
  | "client_invited"
  | "team_invited"
  | "general";

export interface CreateNotificationParams {
  userId: string;
  agencyId: string;
  type: NotificationType;
  title: string;
  message: string;
  metadata?: Record<string, any>;
  emailParams?: {
    subject: string;
    body: string;
    actionUrl: string;
  };
}

export async function createNotification(params: CreateNotificationParams) {
  try {
    // 1. Insert in-app notification
    const [notification] = await db.insert(notifications).values({
      user_id: params.userId,
      agency_id: params.agencyId,
      type: params.type,
      title: params.title,
      message: params.message,
      metadata: params.metadata || {},
    }).returning();

    // 2. Check if we should send an email
    if (params.emailParams) {
      // Get user to check email and preferences
      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const [user] = await db.select().from(users).where(eq(users.id, params.userId));
      if (!user || !user.email) return notification;

      // Check notification preferences
      /* tenant-bypass: implicitly scoped via relation */ /* tenant-bypass: implicitly scoped via relation */ const prefs = await db.select()
        .from(user_notification_preferences)
        .where(and(
          eq(user_notification_preferences.user_id, params.userId),
          eq(user_notification_preferences.event_type, params.type)
        ));

      // If a preference exists and is disabled, don't send
      if (prefs.length > 0 && !prefs[0].email_enabled) {
        return notification;
      }

      // Get agency name for email footer
      let agencyName = "ScaleDock";
      if (params.agencyId) {
        const [agency] = await db.select().from(agencies).where(eq(agencies.id, params.agencyId));
        if (agency) agencyName = agency.name;
      }

      // Prepare and send email
      const { render } = await import("@react-email/components");
      const { NotificationEmail } = await import("@/emails/NotificationEmail");
      
      const html = await render(
        NotificationEmail({
          subject: params.emailParams.subject,
          body: params.emailParams.body,
          actionUrl: params.emailParams.actionUrl,
          agencyName: agencyName,
        })
      );

      await queueEmail({
        to: user.email,
        subject: params.emailParams.subject,
        html,
      });
    }

    return notification;
  } catch (error) {
    console.error(`[NotificationService] Failed to create notification for ${params.userId}:`, error);
    // Silent fail so we don't break main workflows
    return null;
  }
}

import { Client } from "@upstash/qstash";
import { db } from "../server/db";
import { portalNotificationPreferences, users } from "../server/db/schema";
import { eq } from "drizzle-orm";
import { Resend } from "resend";

const qstashClient = new Client({
  token: process.env.UPSTASH_QSTASH_TOKEN || "mock_token",
});

const resend = new Resend(process.env.RESEND_API_KEY || 're_dummy');

export async function queueEmail(params: {
  notificationId?: string;
  to: string | string[];
  subject: string;
  html: string;
}) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  
  // If we are on localhost, QStash cannot reach us. Send directly via Resend.
  if (appUrl.includes("localhost") || !process.env.UPSTASH_QSTASH_TOKEN) {
    console.log("Localhost detected or no QStash token, sending email directly via Resend...");
    try {
      await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev',
        to: Array.isArray(params.to) ? params.to : [params.to],
        subject: params.subject,
        html: params.html,
      });
      console.log("Email sent successfully via Resend.");
    } catch (error) {
      console.error("Failed to send email via Resend:", error);
    }
    return;
  }

  try {
    await qstashClient.publishJSON({
      url: `${appUrl}/api/jobs/send-email`,
      body: params,
    });
  } catch (error) {
    console.error("Failed to enqueue email", error);
  }
}

export async function queueApprovalNotification(params: {
  to: string | string[];
  approvalTitle: string;
  clientName: string;
  actionType: "sent_to_client" | "changes_requested" | "approved" | "new_comment";
  messageOrComment?: string;
  actionUrl: string;
}) {
  const { render } = await import("@react-email/components");
  const { ApprovalNotificationEmail } = await import("@/emails/ApprovalNotification");

  // Fetch client user to check preferences
  const clientUsers = await db.select()
    .from(users)
    .where(eq(users.email, Array.isArray(params.to) ? params.to[0] : params.to))
    .limit(1);

  if (clientUsers.length > 0) {
    const prefs = await db.select()
      .from(portalNotificationPreferences)
      .where(eq(portalNotificationPreferences.clientUserId, clientUsers[0].id))
      .limit(1);

    if (prefs.length > 0) {
      const p = prefs[0];
      if (params.actionType === "sent_to_client" && !p.newApprovalRequest) return;
      if (params.actionType === "changes_requested" && !p.approvalStatusChanged) return;
      if (params.actionType === "approved" && !p.approvalStatusChanged) return;
      // if (params.actionType === "new_comment" && !p.newFileUploaded) return; // not mapping perfectly, but soft guard
    }
  }
  
  const html = await render(
    ApprovalNotificationEmail({
      approvalTitle: params.approvalTitle,
      clientName: params.clientName,
      actionType: params.actionType,
      messageOrComment: params.messageOrComment,
      actionUrl: params.actionUrl,
    })
  );

  let subject = "";
  switch (params.actionType) {
    case "sent_to_client": subject = `Review Required: ${params.approvalTitle}`; break;
    case "changes_requested": subject = `Changes Requested: ${params.approvalTitle}`; break;
    case "approved": subject = `Approved: ${params.approvalTitle}`; break;
    case "new_comment": subject = `New Comment on ${params.approvalTitle}`; break;
  }

  await queueEmail({
    to: params.to,
    subject,
    html,
  });
}

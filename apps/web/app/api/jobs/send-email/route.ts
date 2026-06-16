import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { db } from "@/server/db";
import { approval_notifications, users, agencies } from "@/server/db/schema";
import { eq } from "drizzle-orm";
import { render } from "@react-email/components";
import { DripEmailTemplate } from "@/src/emails/drip-campaign";

const resend = new Resend(process.env.RESEND_API_KEY || 're_dummy');

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    let { notificationId, to, subject, html, type, userId, email, firstName } = body;

    // Handle drip campaign types
    if (type && ['welcome', 'day-3-tips', 'day-7-feature', 'trial-ending', 'trial-ended'].includes(type)) {
      to = email;

      if (type === 'trial-ending' || type === 'trial-ended') {
        if (userId) {
          const [user] = await db.select().from(users).where(eq(users.clerk_id, userId));
          if (user && user.agency_id) {
            const [agency] = await db.select().from(agencies).where(eq(agencies.id, user.agency_id));
            if (agency && agency.plan !== 'trial') {
              // Skip email if they're no longer on a trial plan
              return NextResponse.json({ success: true, skipped: true, reason: 'Agency is no longer on trial' });
            }
          }
        }
      }

      const emailHtml = await render(DripEmailTemplate({ firstName, type }));
      html = emailHtml;

      switch (type) {
        case 'welcome':
          subject = `Welcome to ScaleDock${firstName ? ` ${firstName}` : ''}! 🚀 Here's how to get started`;
          break;
        case 'day-3-tips':
          subject = `3 tips to master ScaleDock, ${firstName || 'there'}! 💡`;
          break;
        case 'day-7-feature':
          subject = `Have you tried our Client Portal yet? 🌟`;
          break;
        case 'trial-ending':
          subject = `Your ScaleDock trial ends tomorrow! ⏰`;
          break;
        case 'trial-ended':
          subject = `Your ScaleDock trial has ended 🔒`;
          break;
      }
    }

    if (!to || !subject || !html) {
      return NextResponse.json({ error: "Missing email params" }, { status: 400 });
    }

    const resendResponse = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev',
      to: Array.isArray(to) ? to : [to],
      subject,
      html,
    });

    if (resendResponse.error) {
      console.error("Resend error:", resendResponse.error);
      
      if (notificationId) {
        await db.update(approval_notifications)
          .set({ email_status: "failed" })
          .where(eq(approval_notifications.id, notificationId));
      }

      return NextResponse.json({ error: resendResponse.error }, { status: 500 });
    }

    if (notificationId) {
      await db.update(approval_notifications)
        .set({ email_status: "sent" })
        .where(eq(approval_notifications.id, notificationId));
    }

    return NextResponse.json({ success: true, data: resendResponse.data });

  } catch (error) {
    console.error("Failed to send email job", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

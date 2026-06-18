import { db } from "@/server/db";
import { audit_logs } from "@/server/db/schema";
import { env } from "./env";

export type AuditAction = 
  // auth
  | "auth.login"
  | "auth.logout"
  | "auth.password_reset"
  | "auth.2fa_enabled"
  | "auth.2fa_disabled"
  // user / team
  | "user.invited"
  | "user.role_changed"
  | "user.removed"
  | "user.created"
  | "user.updated"
  | "user.deleted"
  // client
  | "client.created"
  | "client.updated"
  | "client.deleted"
  | "client.restored"
  | "client.exported"
  // project
  | "project.created"
  | "project.updated"
  | "project.deleted"
  // task
  | "task.deleted"
  // approval
  | "approval.created"
  | "approval.submitted"
  | "approval.approved"
  | "approval.rejected"
  // file
  | "file.uploaded"
  | "file.shared"
  | "file.downloaded"
  | "file.deleted"
  // billing
  | "billing.subscribed"
  | "billing.cancelled"
  | "billing.coupon_redeemed"
  | "payment.captured"
  | "subscription.activated"
  | "subscription.cancelled"
  | "subscription.charged"
  // settings & agency
  | "settings.branding_updated"
  | "settings.integration_connected"
  | "settings.byok_key_set"
  | "agency.settings_updated"
  | "agency.plan_changed"
  | "ai.key_updated"
  | "ai.key_deleted"
  // data
  | "data.exported"
  | "data.bulk_deleted"
  // ai
  | "ai.insight_generated"
  | "ai.digest_sent"
  // invoice
  | "invoice.pdf_downloaded"
  | "invoice.emailed";

interface LogAuditParams {
  agencyId: string;
  userId: string;
  action: AuditAction;
  targetId?: string;
  targetName?: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  metadata?: Record<string, any>;
}

export async function logAudit(params: LogAuditParams) {
  try {
    await db.insert(audit_logs).values({
      agency_id: params.agencyId,
      user_id: params.userId,
      action: params.action,
      target_id: params.targetId,
      target_name: params.targetName,
      ip_address: params.ipAddress,
      user_agent: params.userAgent,
      metadata: params.metadata,
    });
  } catch (error) {
    // Audit failures must NEVER break user requests
    console.error("[AuditLog Error]", error);
  }
}

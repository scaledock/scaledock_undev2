import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/server/db";
import { audit_logs, users } from "@/server/db/schema";
import { eq, desc } from "drizzle-orm";
import { requireRole } from "@/lib/permissions";
import { logAudit } from "@/lib/audit";
import { mutationsRateLimit } from "@/lib/ratelimit"; // Reusing mutation limit or create custom

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session.userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // Rate Limit check
    try {
      const { success } = await mutationsRateLimit.limit(session.userId);
      if (!success) {
        return new NextResponse("Too Many Requests", { status: 429 });
      }
    } catch (e) {
      // In dev, ratelimit might fail if redis is missing
    }

    const dbUser = await db.query.users.findFirst({
      where: eq(users.clerk_id, session.userId),
    });

    if (!dbUser?.agency_id) {
      return new NextResponse("Agency not found", { status: 404 });
    }

    requireRole(dbUser.role, ["owner", "admin"]);

    const logs = await db.query.audit_logs.findMany({
      where: eq(audit_logs.agency_id, dbUser.agency_id),
      orderBy: [desc(audit_logs.created_at)],
      limit: 5000, // Export up to 5000 rows
    });

    const csvRows = ["id,timestamp,user_id,action,target_id,target_name,ip_address"];
    for (const log of logs) {
      csvRows.push(
        `${log.id},${log.created_at?.toISOString() || ""},${log.user_id},${log.action},${log.target_id || ""},"${log.target_name || ""}",${log.ip_address || ""}`
      );
    }

    const csvString = csvRows.join("\n");

    // Self-log
    await logAudit({
      agencyId: dbUser.agency_id,
      userId: dbUser.clerk_id,
      action: "data.exported",
      targetName: "Audit Logs",
      ipAddress: req.headers.get("x-forwarded-for"),
      userAgent: req.headers.get("user-agent"),
    });

    return new NextResponse(csvString, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="audit-logs-${new Date().toISOString().split("T")[0]}.csv"`,
      },
    });
  } catch (error) {
    console.error("[AuditLog Export Error]", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

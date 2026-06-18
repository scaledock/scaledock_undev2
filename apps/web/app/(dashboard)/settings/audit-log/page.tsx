import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { db } from "@/server/db";
import { audit_logs, users } from "@/server/db/schema";
import { eq, desc, and, gte, lte } from "drizzle-orm";
import { requireRole } from "@/lib/permissions";
import { format } from "date-fns";

export default async function AuditLogPage({
  searchParams,
}: {
  searchParams: { page?: string; action?: string; userId?: string };
}) {
  const session = await auth();
  if (!session.userId) redirect("/login");

  // Load user from DB to get agencyId
  const dbUser = await db.query.users.findFirst({
    where: eq(users.clerk_id, session.userId),
  });
  if (!dbUser?.agency_id) redirect("/login");

  // Require owner or admin
  requireRole(dbUser.role, ["owner", "admin"]);

  const page = parseInt(searchParams.page || "1");
  const limit = 50;
  const offset = (page - 1) * limit;

  let whereClause = eq(audit_logs.agency_id, dbUser.agency_id);
  
  if (searchParams.action) {
    whereClause = and(whereClause, eq(audit_logs.action, searchParams.action)) as any;
  }
  if (searchParams.userId) {
    whereClause = and(whereClause, eq(audit_logs.user_id, searchParams.userId)) as any;
  }

  const logs = await db.query.audit_logs.findMany({
    where: whereClause,
    orderBy: [desc(audit_logs.created_at)],
    limit,
    offset,
  });

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Audit Log</h1>
          <p className="text-muted-foreground text-sm">
            View the activity log for your agency.
          </p>
        </div>
        <form action="/api/audit-log/export" method="POST">
          <button type="submit" className="bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-medium">
            Export CSV
          </button>
        </form>
      </div>

      <div className="border rounded-md">
        <table className="w-full text-sm text-left">
          <thead className="bg-muted/50 text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Timestamp</th>
              <th className="px-4 py-3 font-medium">User ID</th>
              <th className="px-4 py-3 font-medium">Action</th>
              <th className="px-4 py-3 font-medium">Target</th>
              <th className="px-4 py-3 font-medium">IP Address</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                  No audit logs found.
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id}>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {log.created_at ? format(log.created_at, "PPp") : "-"}
                  </td>
                  <td className="px-4 py-3 truncate max-w-[150px]">{log.user_id}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold bg-secondary/50">
                      {log.action}
                    </span>
                  </td>
                  <td className="px-4 py-3">{log.target_name || log.target_id || "-"}</td>
                  <td className="px-4 py-3 text-muted-foreground">{log.ip_address || "-"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      
      <div className="flex items-center justify-end space-x-2">
        <a 
          href={`?page=${Math.max(1, page - 1)}`} 
          className="px-3 py-1 border rounded hover:bg-muted text-sm"
        >
          Previous
        </a>
        <a 
          href={`?page=${page + 1}`} 
          className="px-3 py-1 border rounded hover:bg-muted text-sm"
        >
          Next
        </a>
      </div>
    </div>
  );
}

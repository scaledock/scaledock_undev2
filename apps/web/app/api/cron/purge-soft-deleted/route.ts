import { NextResponse } from "next/server";
import { db } from "@/server/db";
import { 
  clients, 
  projects, 
  tasks, 
  approvals, 
  approval_files, 
  leads, 
  client_files, 
  client_folders, 
  invoices, 
  client_discussions, 
  ai_insights,
  agencies 
} from "@/server/db/schema";
import { lte, isNotNull } from "drizzle-orm";
import { env } from "@/lib/env";
import { logAudit } from "@/lib/audit";

// Tables to purge
const tablesToPurge = [
  { name: 'clients', table: clients },
  { name: 'projects', table: projects },
  { name: 'tasks', table: tasks },
  { name: 'approvals', table: approvals },
  { name: 'approval_files', table: approval_files },
  { name: 'leads', table: leads },
  { name: 'client_files', table: client_files },
  { name: 'client_folders', table: client_folders },
  { name: 'invoices', table: invoices },
  { name: 'client_discussions', table: client_discussions },
  { name: 'ai_insights', table: ai_insights },
];

export async function GET(req: Request) {
  try {
    // Verify CRON_SECRET
    const authHeader = req.headers.get("Authorization");
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    let totalDeleted = 0;

    for (const { name, table } of tablesToPurge) {
      const deletedRows = await db.delete(table as any)
        .where(lte((table as any).deleted_at, thirtyDaysAgo))
        .returning({ id: (table as any).id });
        
      totalDeleted += deletedRows.length;
    }

    // Optionally log to audit_logs for the system agency or just log to stdout
    console.log(`[Cron: purge-soft-deleted] Purged ${totalDeleted} rows older than 30 days.`);

    return NextResponse.json({ success: true, purgedRows: totalDeleted });
  } catch (error) {
    console.error("[Cron: purge-soft-deleted Error]", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { db } from "../../../../server/db";
import { clients } from "../../../../server/db/schema";
import { eq, or } from "drizzle-orm";

export async function GET(req: Request) {
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  // Get at risk clients
  const atRiskClients = await db.select().from(clients).where(
    or(
      eq(clients.churnRiskLevel, 'high'),
      eq(clients.churnRiskLevel, 'critical')
    )
  );

  return NextResponse.json({ success: true, atRiskClients: atRiskClients.length });
}

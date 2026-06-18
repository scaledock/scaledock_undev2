import { NextResponse } from "next/server";
import { db } from "../../../../server/db";
import { clients } from "../../../../server/db/schema";
import { calculateChurnRisk } from "../../../../lib/churn";
import { eq } from "drizzle-orm";

export async function GET(req: Request) {
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const allClients = await db.select({ id: clients.id }).from(clients).where(eq(clients.is_deleted, false));
  
  for (const client of allClients) {
    await calculateChurnRisk(client.id);
  }

  return NextResponse.json({ success: true, processed: allClients.length });
}

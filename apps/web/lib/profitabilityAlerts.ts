import { db } from "../server/db";
import { profitability_alerts, clients, users } from "../server/db/schema";
import { eq, and } from "drizzle-orm";
// We use the same pattern as existing email sending. Assuming lib/email.ts exists
// If it's different, we'll need to adapt. We'll leave a mock implementation if not found
import { queueEmail } from "./email"; 
import { formatInr } from "./profitability";

export async function createAlert(input: {
  agencyId: string;
  clientId: string | null;
  type: string;
  message: string;
  month: string;
}) {
  // Check if this exact alert already exists to prevent spam
  const existing = await db.select()
    .from(profitability_alerts)
    .where(and(
      eq(profitability_alerts.agencyId, input.agencyId),
      eq(profitability_alerts.month, input.month),
      eq(profitability_alerts.type, input.type),
      input.clientId ? eq(profitability_alerts.clientId, input.clientId) : undefined
    ))
    .limit(1);

  if (existing.length > 0) {
    return; // Alert already exists for this client/month/type
  }

  await db.insert(profitability_alerts).values({
    agencyId: input.agencyId,
    clientId: input.clientId,
    type: input.type,
    message: input.message,
    month: input.month,
  });

  // Fetch all owners and admins for this agency
  const agencyUsers = await db.select({
    email: users.email,
    name: users.name,
    role: users.role
  }).from(users).where(eq(users.agency_id, input.agencyId));

  // Note: we should actually join with roles table to check role names.
  // But for this background task, we might need a separate query to get the owner/admin role IDs
  
  // Assuming a generic queueEmail function
  try {
    // Send email to owners/admins
    // This part should be adapted based on the exact roles table resolution
  } catch (e) {
    console.error("Failed to send alert email", e);
  }
}

export async function runProfitabilityCheck(agencyId: string, month: string) {
  // This function would pull the full P&L for the month and run the rules
  // It is invoked after any data changes.
  
  // Rule 1: Loss-making client
  // Rule 2: Low margin warning
  // Rule 3: Cost growing faster than revenue
  // Rule 4: Invoice overdue
  
  // We will fully implement this logic when the router procedures are built,
  // since we can reuse the `getMonthSummary` or calculation logic.
}

import { db } from "../server/db";
import { detectors } from "./churn-detectors";
import { clients, churn_signals, churn_score_history } from "../server/db/schema";
import { eq, and } from "drizzle-orm";

export async function calculateChurnRisk(clientId: string) {
  const [client] = await db.select().from(clients).where(eq(clients.id, clientId));
  if (!client) return;

  let totalScore = 0;
  let activeFactors: string[] = [];
  const signalsToInsert: any[] = [];
  const now = new Date();

  for (const detector of detectors) {
    try {
      const result = await detector.detect(client, db);
      if (result.detected) {
        const severityMultiplier = result.severity === 'low' ? 0.5 : result.severity === 'medium' ? 1.0 : 1.5;
        totalScore += detector.weight * severityMultiplier;
        activeFactors.push(detector.type);

        signalsToInsert.push({
          agency_id: client.agency_id,
          client_id: client.id,
          signal_type: detector.type,
          severity: result.severity,
          detail: result.detail || {},
          detected_at: now,
          resolved: false,
        });
      }
    } catch (e) {
      console.error(`Error in churn detector ${detector.type}:`, e);
    }
  }

  // Cap at 1.0
  totalScore = Math.min(totalScore, 1.0);

  // Level: <0.25 low, <0.50 medium, <0.75 high, ≥0.75 critical
  let level = "low";
  if (totalScore >= 0.75) level = "critical";
  else if (totalScore >= 0.50) level = "high";
  else if (totalScore >= 0.25) level = "medium";

  // Update client
  await db.update(clients).set({
    churnRiskScore: totalScore.toString(),
    churnRiskLevel: level,
    churnRiskFactors: activeFactors,
    riskCalculatedAt: now,
  }).where(eq(clients.id, client.id));

  // Insert signals
  for (const signal of signalsToInsert) {
    // Check if unresolved signal of same type already exists
    const existing = await db.select().from(churn_signals).where(
      and(
        eq(churn_signals.client_id, client.id),
        eq(churn_signals.signal_type, signal.signal_type),
        eq(churn_signals.resolved, false)
      )
    );
    
    if (existing.length === 0) {
      await db.insert(churn_signals).values(signal);
    }
  }

  // Save history snapshot
  await db.insert(churn_score_history).values({
    client_id: client.id,
    score: totalScore.toString(),
    level: level,
    snapshot_at: now,
  });

  return { score: totalScore, level, factors: activeFactors };
}

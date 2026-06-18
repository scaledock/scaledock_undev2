import { NextRequest, NextResponse } from 'next/server';
import { verifySignatureAppRouter } from '@upstash/qstash/dist/nextjs';
import { db } from '@/server/db';
import { agencies } from '@/server/db/schema';
import { eq, isNotNull } from 'drizzle-orm';
import { razorpay } from '@/lib/razorpay';
import { BILLING_ENABLED } from '@/lib/planLimits';

async function handler(req: NextRequest) {
  if (!BILLING_ENABLED) {
    return NextResponse.json({ message: 'Billing not active' }, { status: 200 });
  }

  try {
    const activeAgencies = await db.select().from(agencies).where(isNotNull(agencies.subscription_id));

    for (const agency of activeAgencies) {
      if (!agency.subscription_id) continue;

      try {
        const sub = await razorpay.subscriptions.fetch(agency.subscription_id);
        
        // Sync status
        let dunningStatus = agency.dunning_status || 'none';
        let subStatus = sub.status;

        // E.g., if Razorpay says 'halted' or 'cancelled', we sync it.
        if (sub.status === 'halted' || sub.status === 'cancelled') {
           dunningStatus = 'halted';
           subStatus = 'cancelled';
        } else if (sub.status === 'active') {
           dunningStatus = 'none';
        }

        if (dunningStatus !== agency.dunning_status || subStatus !== agency.subscription_status) {
          await db.update(agencies)
            .set({
              subscription_status: subStatus,
              dunning_status: dunningStatus,
              dunning_updated_at: new Date(),
            })
            .where(eq(agencies.id, agency.id));
        }
      } catch (err) {
        console.error(`Failed to sync subscription for agency ${agency.id}:`, err);
      }
    }

    return NextResponse.json({ success: true, processed: activeAgencies.length });
  } catch (error: any) {
    console.error('Billing sync cron error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// Ensure it only runs via QStash
export const POST = verifySignatureAppRouter(handler, {
  currentSigningKey: process.env.QSTASH_CURRENT_SIGNING_KEY || 'dummy_current_key',
  nextSigningKey: process.env.QSTASH_NEXT_SIGNING_KEY || 'dummy_next_key',
});

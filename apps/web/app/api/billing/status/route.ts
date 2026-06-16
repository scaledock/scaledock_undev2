import { NextRequest, NextResponse } from 'next/server';
import { getAuth } from '@clerk/nextjs/server';
import { db } from '../../../../server/db';
import { agencies, users } from '../../../../server/db/schema';
import { eq } from 'drizzle-orm';
import { BILLING_ENABLED } from '../../../../lib/planLimits';

export async function GET(req: NextRequest) {
  if (!BILLING_ENABLED) {
    return NextResponse.json({
      status: 'active',
      plan: 'elite', // Treat as perpetual elite when billing is disabled
      message: 'Billing not yet active',
    });
  }

  try {
    const { userId } = getAuth(req);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [user] = await db.select().from(users).where(eq(users.clerk_id, userId));
    if (!user || !user.agency_id) {
      return NextResponse.json({ error: 'User or agency not found' }, { status: 404 });
    }

    const [agency] = await db.select().from(agencies).where(eq(agencies.id, user.agency_id));
    
    if (!agency) {
      return NextResponse.json({ error: 'Agency not found' }, { status: 404 });
    }

    return NextResponse.json({
      plan: agency.plan,
      status: agency.subscription_status || 'trial',
      trialEndsAt: agency.trial_ends_at,
    });
  } catch (error: any) {
    console.error('Billing status error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

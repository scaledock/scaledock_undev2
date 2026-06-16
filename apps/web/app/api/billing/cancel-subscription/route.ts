import { NextRequest, NextResponse } from 'next/server';
import { getAuth } from '@clerk/nextjs/server';
import { db } from '../../../../server/db';
import { agencies, users } from '../../../../server/db/schema';
import { eq } from 'drizzle-orm';
import { BILLING_ENABLED } from '../../../../lib/planLimits';
import { env } from '../../../../lib/env';
import Razorpay from 'razorpay';

export async function POST(req: NextRequest) {
  if (!BILLING_ENABLED) {
    return NextResponse.json({ message: 'Billing not yet active' }, { status: 400 });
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
    
    if (!agency || !agency.subscription_id) {
      return NextResponse.json({ error: 'No active subscription found' }, { status: 404 });
    }

    const razorpay = new Razorpay({
      key_id: env.RAZORPAY_KEY_ID || '',
      key_secret: env.RAZORPAY_KEY_SECRET || '',
    });

    await razorpay.subscriptions.cancel(agency.subscription_id);

    await db.update(agencies)
      .set({ subscription_status: 'cancelled' })
      .where(eq(agencies.id, agency.id));

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Cancel subscription error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

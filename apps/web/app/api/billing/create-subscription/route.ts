import { NextRequest, NextResponse } from 'next/server';
import { getAuth } from '@clerk/nextjs/server';
import { db } from '../../../../server/db';
import { agencies, users } from '../../../../server/db/schema';
import { eq } from 'drizzle-orm';
import { BILLING_ENABLED, PLANS, PlanType } from '../../../../lib/planLimits';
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

    const { planId } = await req.json();

    if (!planId || !PLANS[planId as PlanType]) {
      return NextResponse.json({ error: 'Invalid plan' }, { status: 400 });
    }

    const plan = PLANS[planId as PlanType];

    const [user] = await db.select().from(users).where(eq(users.clerk_id, userId));
    if (!user || !user.agency_id) {
      return NextResponse.json({ error: 'User or agency not found' }, { status: 404 });
    }

    const [agency] = await db.select().from(agencies).where(eq(agencies.id, user.agency_id));
    if (!agency) {
      return NextResponse.json({ error: 'Agency not found' }, { status: 404 });
    }

    const razorpay = new Razorpay({
      key_id: env.RAZORPAY_KEY_ID || '',
      key_secret: env.RAZORPAY_KEY_SECRET || '',
    });

    let customerId = agency.razorpay_customer_id;

    if (!customerId) {
      const customer = await razorpay.customers.create({
        name: agency.name,
        email: agency.billing_email || user.email,
      });
      customerId = customer.id;

      await db.update(agencies)
        .set({ razorpay_customer_id: customerId })
        .where(eq(agencies.id, agency.id));
    }

    // In a real scenario, you'd map your planId to a Razorpay plan ID in your env or database.
    // For this demonstration, we'll assume there is an environment variable mapping them, 
    // or we just return a success payload if we're stubbing the actual creation.
    // Since we don't have real plan IDs yet, we will mock the subscription creation unless real keys are present.

    // Note: To create a subscription in Razorpay, you need a Plan ID created in the Razorpay dashboard.
    // We will assume RAZORPAY_PLAN_ID_[PLAN_NAME] is available in env.
    const razorpayPlanId = process.env[`RAZORPAY_PLAN_ID_${planId.toUpperCase()}`];
    
    if (!razorpayPlanId) {
       return NextResponse.json({ error: `Razorpay plan ID for ${planId} not configured` }, { status: 500 });
    }

    const subscription: any = await razorpay.subscriptions.create({
      plan_id: razorpayPlanId,
      customer_id: customerId,
      total_count: 1200, // E.g., 100 years
    } as any);

    return NextResponse.json({
      subscriptionId: subscription.id,
      keyId: env.RAZORPAY_KEY_ID,
    });

  } catch (error: any) {
    console.error('Create subscription error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

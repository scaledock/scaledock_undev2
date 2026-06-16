import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { db } from '../../../../server/db';
import { agencies, invoices } from '../../../../server/db/schema';
import { eq } from 'drizzle-orm';
import { BILLING_ENABLED } from '../../../../lib/planLimits';
import { env } from '../../../../lib/env';

export async function POST(req: NextRequest) {
  if (!BILLING_ENABLED) {
    return NextResponse.json({ message: 'Billing not active' }, { status: 200 });
  }

  try {
    const rawBody = await req.text();
    const signature = req.headers.get('x-razorpay-signature');
    const secret = env.RAZORPAY_WEBHOOK_SECRET;

    if (!signature || !secret) {
      return NextResponse.json({ error: 'Missing signature or secret' }, { status: 400 });
    }

    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(rawBody)
      .digest('hex');

    if (expectedSignature !== signature) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    const event = JSON.parse(rawBody);

    // Handle events
    switch (event.event) {
      case 'subscription.charged':
      case 'subscription.authenticated':
        const subscription = event.payload.subscription.entity;
        const payment = event.payload.payment.entity;

        // Find agency by customer_id
        const [agency] = await db.select().from(agencies).where(eq(agencies.razorpay_customer_id, subscription.customer_id));
        if (agency) {
          // Update subscription status
          await db.update(agencies)
            .set({
              subscription_id: subscription.id,
              subscription_status: 'active',
            })
            .where(eq(agencies.id, agency.id));

          // Log invoice
          await db.insert(invoices).values({
            agency_id: agency.id,
            amount: payment.amount,
            currency: payment.currency,
            status: 'paid',
            razorpay_payment_id: payment.id,
            razorpay_invoice_id: payment.invoice_id,
          });
        }
        break;

      case 'subscription.cancelled':
      case 'subscription.halted':
        const cancelledSub = event.payload.subscription.entity;
        await db.update(agencies)
          .set({ subscription_status: 'cancelled' })
          .where(eq(agencies.subscription_id, cancelledSub.id));
        break;
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

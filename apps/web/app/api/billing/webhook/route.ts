import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { db } from '../../../../server/db';
import { agencies, invoices, webhook_events } from '../../../../server/db/schema';
import { eq } from 'drizzle-orm';
import { BILLING_ENABLED } from '../../../../lib/planLimits';
import { env } from '../../../../lib/env';

import { logAudit } from '../../../../lib/audit';

import { billingRateLimit } from '../../../../lib/ratelimit';

export async function POST(req: NextRequest) {
  if (!BILLING_ENABLED) {
    return NextResponse.json({ message: 'Billing not active' }, { status: 200 });
  }

  const ip = req.headers.get('x-forwarded-for') ?? '127.0.0.1';
  const { success } = await billingRateLimit.limit(ip);
  if (!success) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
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
    const eventId = req.headers.get('x-razorpay-event-id') || event.id || crypto.randomUUID();

    // Idempotency check
    const existingEvent = await db.select().from(webhook_events).where(eq(webhook_events.event_id, eventId)).limit(1);
    if (existingEvent.length > 0) {
      return NextResponse.json({ message: 'Event already processed' }, { status: 200 });
    }

    // Handle events
    switch (event.event) {
      case 'subscription.charged':
      case 'subscription.authenticated':
      case 'subscription.activated': {
        const subscription = event.payload.subscription.entity;
        const payment = event.payload?.payment?.entity;

        const [agency] = await db.select().from(agencies).where(eq(agencies.razorpay_customer_id, subscription.customer_id));
        if (agency) {
          await db.update(agencies)
            .set({
              subscription_id: subscription.id,
              subscription_status: 'active',
              billing_status: 'active',
              dunning_status: 'none',
            })
            .where(eq(agencies.id, agency.id));

          if (payment) {
            await db.insert(invoices).values({
              agency_id: agency.id,
              amount: payment.amount,
              currency: payment.currency,
              status: 'paid',
              razorpay_payment_id: payment.id,
              razorpay_invoice_id: payment.invoice_id,
              subscription_id: subscription.id,
              billing_reason: 'subscription_cycle',
            });
            await logAudit({
              agencyId: agency.id,
              userId: 'system',
              action: 'payment.captured',
              targetId: payment.id,
            });
          }

          await logAudit({
            agencyId: agency.id,
            userId: 'system',
            action: event.event === 'subscription.activated' ? 'subscription.activated' : 'subscription.charged',
            targetId: subscription.id,
          });
        }
        break;
      }

      case 'subscription.halted':
      case 'subscription.cancelled': {
        const cancelledSub = event.payload.subscription.entity;
        const [agency] = await db.select().from(agencies).where(eq(agencies.subscription_id, cancelledSub.id));
        if (agency) {
          await db.update(agencies).set({
            plan: 'trial',
            billing_status: 'cancelled',
            subscription_status: 'cancelled',
            cancelled_at: new Date(),
          }).where(eq(agencies.id, agency.id));
          
          await logAudit({
            agencyId: agency.id,
            userId: 'system',
            action: 'subscription.cancelled',
            targetId: agency.id,
            metadata: { reason: 'razorpay_event' }
          });
        }
        break;
      }
        
      case 'payment.failed': {
        // Dunning flow updates
        const failedPayment = event.payload.payment.entity;
        break;
      }
    }

    // Record the webhook event as processed
    await db.insert(webhook_events).values({
      event_id: eventId,
      event_type: event.event,
      status: 'processed'
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import { getAuth } from '@clerk/nextjs/server';
import crypto from 'crypto';
import { db } from '@/server/db';
import { agencies, users } from '@/server/db/schema';
import { eq } from 'drizzle-orm';

export async function POST(req: Request) {
  try {
    const { userId } = getAuth(req as any);
    if (!userId) return new NextResponse('Unauthorized', { status: 401 });

    const body = await req.json();
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, plan } = body;

    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      return NextResponse.json({ error: 'Razorpay secret missing' }, { status: 500 });
    }

    const generated_signature = crypto
      .createHmac('sha256', secret)
      .update(razorpay_order_id + "|" + razorpay_payment_id)
      .digest('hex');

    if (generated_signature !== razorpay_signature) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    // Payment is verified. Update the agency's plan.
    const [user] = await db.select({ agency_id: users.agency_id }).from(users).where(eq(users.clerk_id, userId));
    
    if (user && user.agency_id) {
      await db.update(agencies)
        .set({ plan })
        .where(eq(agencies.id, user.agency_id));
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error verifying payment:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

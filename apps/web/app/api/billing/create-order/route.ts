import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { razorpay, razorpayKeyId } from '@/lib/razorpay';
import { db } from '@/server/db';
import { agencies } from '@/server/db/schema';
import { eq } from 'drizzle-orm';

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return new NextResponse('Unauthorized', { status: 401 });

    const body = await req.json();
    const { plan, amount } = body;

    if (!razorpayKeyId) {
      return NextResponse.json(
        { error: 'Billing not configured. Razorpay keys missing.' },
        { status: 500 }
      );
    }

    const options = {
      amount: amount * 100, // Amount in paise
      currency: "INR",
      receipt: `rcptid_${Math.random().toString(36).substring(7)}`,
      notes: {
        plan,
        userId,
      }
    };

    const order = await razorpay.orders.create(options);
    
    return NextResponse.json({ orderId: order.id, amount: options.amount, currency: options.currency });
  } catch (error: unknown) {
    console.error('Error creating Razorpay order:', error);
    const msg = error instanceof Error ? error.message : 'Internal Server Error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

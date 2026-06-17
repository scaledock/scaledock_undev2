import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '../../../../server/db';
import { agencies, coupons, coupon_passwords, users } from '../../../../server/db/schema';
import { eq, and } from 'drizzle-orm';
import { BILLING_ENABLED } from '../../../../lib/planLimits';

export async function POST(req: NextRequest) {
  if (!BILLING_ENABLED) {
    return NextResponse.json({ message: 'Billing not active' }, { status: 400 });
  }

  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { code, password } = await req.json();

    if (!code) {
      return NextResponse.json({ error: 'Coupon code required' }, { status: 400 });
    }

    const [user] = await db.select().from(users).where(eq(users.clerk_id, userId));
    if (!user || !user.agency_id) {
      return NextResponse.json({ error: 'User or agency not found' }, { status: 404 });
    }

    const [agency] = await db.select().from(agencies).where(eq(agencies.id, user.agency_id));
    if (!agency) {
      return NextResponse.json({ error: 'Agency not found' }, { status: 404 });
    }

    // 1. Validate Coupon
    const [coupon] = await db.select().from(coupons).where(eq(coupons.code, code));
    if (!coupon) {
      return NextResponse.json({ error: 'Invalid coupon code' }, { status: 404 });
    }

    if (coupon.used_count >= coupon.max_uses) {
      return NextResponse.json({ error: 'Coupon has reached its maximum usage limit' }, { status: 400 });
    }

    // 2. Validate Password (if provided / required)
    if (password) {
      const [cp] = await db.select().from(coupon_passwords)
        .where(and(eq(coupon_passwords.coupon_id, coupon.id), eq(coupon_passwords.password, password)));
      
      if (!cp) {
         return NextResponse.json({ error: 'Invalid coupon password' }, { status: 400 });
      }
      if (cp.is_used) {
         return NextResponse.json({ error: 'This coupon password has already been used' }, { status: 400 });
      }

      // Mark password as used
      await db.update(coupon_passwords)
        .set({ is_used: true, used_by_agency_id: agency.id, used_at: new Date() })
        .where(eq(coupon_passwords.id, cp.id));
    }

    // 3. Apply Coupon to Agency
    await db.update(agencies)
      .set({
        plan: coupon.plan,
        subscription_status: 'active', // Since it's a 100% off coupon, it's immediately active
        dunning_status: 'none'
      })
      .where(eq(agencies.id, agency.id));

    // Increment usage
    await db.update(coupons)
      .set({ used_count: coupon.used_count + 1 })
      .where(eq(coupons.id, coupon.id));

    return NextResponse.json({ success: true, plan: coupon.plan });
  } catch (error: any) {
    console.error('Redeem coupon error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

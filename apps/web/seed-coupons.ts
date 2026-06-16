import { db } from "./server/db";
import { coupons, coupon_passwords } from "./server/db/schema";
import "dotenv/config";

async function main() {
  console.log("Seeding coupons...");
  
  // 1. EXTROMARKETING - 1 Use Pro
  const [extro] = await db.insert(coupons).values({
    code: "EXTROMARKETING",
    plan: "pro",
    duration_months: 3,
    max_uses: 1,
  }).returning();

  await db.insert(coupon_passwords).values({
    coupon_id: extro.id,
    password: "EXTRO2026",
  });
  console.log("Inserted EXTROMARKETING with password EXTRO2026");

  // 2. GROWTH5 - 5 Uses Growth
  const [growth] = await db.insert(coupons).values({
    code: "GROWTH5",
    plan: "growth",
    duration_months: 3,
    max_uses: 5,
  }).returning();

  const growthPasswords = [
    "GROW_X7F9",
    "GROW_P2K4",
    "GROW_M9L1",
    "GROW_R4V8",
    "GROW_T6B3"
  ];

  for (const pw of growthPasswords) {
    await db.insert(coupon_passwords).values({
      coupon_id: growth.id,
      password: pw,
    });
  }
  
  console.log("Inserted GROWTH5 with 5 unique passwords");
  console.log("Passwords:", growthPasswords);
  
  console.log("Done!");
  process.exit(0);
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});

import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/server/db";
import { users, ai_provider_config } from "@/server/db/schema";
import { eq } from "drizzle-orm";
import { requireRole } from "@/lib/permissions";
import { logAudit } from "@/lib/audit";
import { decrypt } from "@/lib/encryption";
import { aiRateLimit } from "@/lib/ratelimit";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session.userId) return new NextResponse("Unauthorized", { status: 401 });

    const dbUser = await db.query.users.findFirst({
      where: eq(users.clerk_id, session.userId),
    });

    if (!dbUser?.agency_id) return new NextResponse("Agency not found", { status: 404 });
    requireRole(dbUser.role, ["owner", "admin"]);

    // Rate Limit check
    try {
      const { success } = await aiRateLimit.limit(dbUser.agency_id);
      if (!success) {
        return new NextResponse("Too Many Requests", { status: 429 });
      }
    } catch (e) {}

    const body = await req.json();
    const { provider, encryptedKey } = body;

    if (!provider || !encryptedKey) {
      return new NextResponse("Missing parameters", { status: 400 });
    }

    const decryptedKey = decrypt(encryptedKey);
    let modelsAvailable: string[] = [];

    // Test the key
    if (provider === "groq") {
      const res = await fetch("https://api.groq.com/openai/v1/models", {
        headers: {
          "Authorization": `Bearer ${decryptedKey}`
        }
      });
      if (!res.ok) {
        return NextResponse.json({ success: false, error: "Invalid API Key" });
      }
      const data = await res.json();
      modelsAvailable = data.data.map((m: any) => m.id);
    } else {
      return new NextResponse("Unsupported provider", { status: 400 });
    }

    // Audit log
    await logAudit({
      agencyId: dbUser.agency_id,
      userId: dbUser.clerk_id,
      action: "settings.byok_key_set",
      targetName: provider,
      ipAddress: req.headers.get("x-forwarded-for"),
      userAgent: req.headers.get("user-agent"),
    });

    return NextResponse.json({ success: true, modelsAvailable });
  } catch (error) {
    console.error("[BYOK Test Error]", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const isDashboardRoute = createRouteMatcher([
  "/",
  "/clients(.*)",
  "/tasks(.*)",
  "/approvals(.*)",
  "/leads(.*)",
  "/ai-insights(.*)",
  "/billing(.*)",
  "/settings(.*)",
  "/portal(.*)",
  "/projects(.*)",
  "/onboarding(.*)"
]);

const APP_HOSTS = ["app.scaledock.in"];
const MARKETING_HOSTS = ["scaledock.in", "www.scaledock.in"];

export default clerkMiddleware(async (auth, req: NextRequest) => {
  const url = req.nextUrl;
  const hostname = req.headers.get("host") ?? "";
  const baseHostname = hostname.split(":")[0];

  const isAppHost = APP_HOSTS.includes(baseHostname);
  const isMarketingHost = MARKETING_HOSTS.includes(baseHostname);
  const isPreviewHost = baseHostname.endsWith(".vercel.app");
  const isLocalHost = baseHostname === "localhost" || baseHostname === "127.0.0.1";

  if (!isAppHost && !isMarketingHost && !isPreviewHost && !isLocalHost) {
    return new NextResponse("Invalid Host", { status: 403 });
  }

  const isAppDomain = isAppHost || isPreviewHost || isLocalHost;

  // If on app domain and not authenticated, redirect to sign-in
  if (isAppDomain && isDashboardRoute(req)) {
    const { userId } = await auth();
    if (!userId) {
      const signInUrl = new URL("/sign-in", req.url);
      signInUrl.searchParams.set("redirect_url", req.url);
      return NextResponse.redirect(signInUrl);
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
};

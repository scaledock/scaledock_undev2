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

export default clerkMiddleware(async (auth, req: NextRequest) => {
  const url = req.nextUrl;
  const hostname = req.headers.get("host") ?? "";

  const isAppDomain =
    hostname === "app.scaledock.in" ||
    hostname.startsWith("app.scaledock.in");

  const isMarketingDomain =
    hostname === "scaledock.in" ||
    hostname === "www.scaledock.in" ||
    hostname.includes("localhost"); // Allow testing locally

  // If on app domain and not authenticated, redirect to sign-in
  if (isAppDomain && isDashboardRoute(req)) {
    const { userId } = await auth();
    if (!userId) {
      const signInUrl = new URL("/sign-in", req.url);
      signInUrl.searchParams.set("redirect_url", req.url);
      return NextResponse.redirect(signInUrl);
    }
  }

  // Add protection for localhost testing on dashboard paths if needed
  // Note: we'll let existing app logic handle its own layout redirects if we don't have the domain
  
  return NextResponse.next();
});

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
};

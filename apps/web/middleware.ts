import { clerkMiddleware, createRouteMatcher, clerkClient } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { sanitizeError } from "./lib/sanitize-error";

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

  // If on app domain and not authenticated, redirect to login
  if (isAppDomain && isDashboardRoute(req)) {
    const authObj = await auth();
    if (!authObj.userId) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("redirect_url", req.url);
      return NextResponse.redirect(loginUrl);
    }
    
    // Email verification gate
    if (
      authObj.sessionClaims?.email_verified === false && 
      req.nextUrl.pathname !== '/verify-email'
    ) {
      return NextResponse.redirect(new URL("/verify-email", req.url));
    }
  }

  // CSRF Protection for non-GET requests
  if (req.method !== 'GET' && req.method !== 'OPTIONS' && req.method !== 'HEAD') {
    const origin = req.headers.get('origin');
    const referer = req.headers.get('referer');
    const isWebhook = req.nextUrl.pathname.startsWith('/api/webhooks/');

    if (!isWebhook) {
      const allowedOrigins = [
        'https://scaledock.in',
        'https://www.scaledock.in',
        'https://app.scaledock.in',
        'http://localhost:3000',
      ];
      
      let isValidOrigin = false;

      if (origin) {
        if (allowedOrigins.includes(origin)) {
          isValidOrigin = true;
        } else {
          try {
            const originUrl = new URL(origin);
            if (APP_HOSTS.includes(originUrl.hostname) || MARKETING_HOSTS.includes(originUrl.hostname) || originUrl.hostname.endsWith('.vercel.app')) {
              isValidOrigin = true;
            }
          } catch (e) {}
        }
      } else if (referer) {
        // Fallback to referer if origin is missing
        try {
          const refererUrl = new URL(referer);
          if (APP_HOSTS.includes(refererUrl.hostname) || MARKETING_HOSTS.includes(refererUrl.hostname) || refererUrl.hostname.endsWith('.vercel.app') || refererUrl.hostname === 'localhost') {
            isValidOrigin = true;
          }
        } catch (e) {}
      }

      if (!isValidOrigin) {
        const errorData = sanitizeError(new Error('CSRF token mismatch or invalid origin.'));
        return new NextResponse(
          JSON.stringify({ message: errorData.message, code: 'FORBIDDEN' }), 
          { status: 403, headers: { 'Content-Type': 'application/json' } }
        );
      }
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

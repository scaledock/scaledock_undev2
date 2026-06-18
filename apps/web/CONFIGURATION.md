# Configuration & Deployment Guide

This document outlines the setup, deployment, and infrastructure configurations required to run ScaleDock in production.

## 1. Cloudflare Configuration

ScaleDock requires a specific Cloudflare configuration to handle DNS, security, and rate limiting at the edge.

### DNS Records
| Type | Name | Content | Proxy Status |
| --- | --- | --- | --- |
| CNAME | `scaledock.in` | `cname.vercel-dns.com` | Proxied |
| CNAME | `www.scaledock.in` | `cname.vercel-dns.com` | Proxied |
| CNAME | `app.scaledock.in` | `cname.vercel-dns.com` | Proxied |

### WAF Rules & Security
1. **Managed Rulesets**: Enable the Cloudflare Managed Ruleset (OWASP core rules) in the WAF settings.
2. **Rate Limiting**: Create a specific Rate Limiting rule for Billing:
   - **URI Path** starts with `/api/billing/`
   - **Action**: Block
   - **Rate**: 10 requests per 1 minute
3. **Bot Fight Mode**: Enable "Bot Fight Mode" in Security -> Bots to deter basic automated scraping and brute force tools.

---

## 2. Environment Variables

All environment variables must be defined in your `.env.local` for local development, and added to the Vercel project settings for Preview and Production environments.

### Core Variables
- `NEXT_PUBLIC_APP_URL`: The canonical URL for the environment (e.g., `https://app.scaledock.in`).

### Database & Supabase
- `DATABASE_URL`: Connection string. Obtain from Supabase Dashboard -> Database -> Settings.
- `NEXT_PUBLIC_SUPABASE_URL`: Public project URL. Obtain from Supabase -> Project Settings -> API.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Public anon key. Obtain from Supabase -> Project Settings -> API.
- `SUPABASE_SERVICE_ROLE_KEY`: Private service key. Obtain from Supabase -> Project Settings -> API.

### Authentication (Clerk)
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`: Obtain from Clerk Dashboard -> API Keys.
- `CLERK_SECRET_KEY`: Obtain from Clerk Dashboard -> API Keys.

### Billing (Razorpay)
- `BILLING_ENABLED`: `true`
- `RAZORPAY_MODE`: `test` or `live`
- `RAZORPAY_TEST_KEY_ID` / `RAZORPAY_TEST_KEY_SECRET`: Test keys. Obtain from Razorpay Dashboard -> API Keys.
- `RAZORPAY_LIVE_KEY_ID` / `RAZORPAY_LIVE_KEY_SECRET`: Live keys. Obtain from Razorpay Dashboard -> API Keys.
- `RAZORPAY_WEBHOOK_SECRET`: Webhook secret. Configured when adding the webhook endpoint in Razorpay.

### Cache & Rate Limiting (Upstash)
- `UPSTASH_REDIS_REST_URL`: Redis URL. Obtain from Upstash Console -> Redis -> Details.
- `UPSTASH_REDIS_REST_TOKEN`: Redis Token. Obtain from Upstash Console -> Redis -> Details.
- `QSTASH_CURRENT_SIGNING_KEY` / `QSTASH_NEXT_SIGNING_KEY`: QStash verification keys. Obtain from Upstash Console -> QStash.

### AI & Observability
- `AI_ENABLED`: `true`
- `GROQ_API_KEY`: Groq API key. Obtain from Groq Console.
- `ENCRYPTION_KEY`: A 64-character hex string. Generate via `openssl rand -hex 32`.
- `NEXT_PUBLIC_SENTRY_DSN_CLIENT` / `SENTRY_DSN_SERVER`: Sentry DSN URLs. Obtain from Sentry Project Settings -> Client Keys (DSN).

---

## 3. Vercel Deployment Steps

1. **Connect Repository**: In Vercel, create a new project and import the ScaleDock repository.
2. **Root Directory**: Set the Root Directory to `apps/web` if working within a monorepo structure.
3. **Build Command**: Vercel will auto-detect Next.js. Ensure the build command is `pnpm build`.
4. **Environment Variables**: Add all the variables from your `.env.local` into the Vercel Environment Variables section. Be sure to map Production values to the Production environment, and Test values to Preview/Development.
5. **Domain Setup**: Go to Project Settings -> Domains and add `scaledock.in`, `www.scaledock.in`, and `app.scaledock.in`. Ensure they map to the correct Cloudflare DNS records.

---

## 4. Post-Deploy Verification

After deployment, verify that the security headers are correctly applied by running the following command:

```bash
curl -I https://app.scaledock.in
```

You should see the following headers in the output:
- `content-security-policy`
- `strict-transport-security` (production only)
- `x-frame-options: DENY`
- `x-content-type-options: nosniff`
- `referrer-policy: strict-origin-when-cross-origin`
- `permissions-policy`

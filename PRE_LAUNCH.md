# ScaleDock Pre-Launch Checklist

This document details the final steps to complete before deploying ScaleDock to production.

## 1. Security & Keys
- [ ] Replace all mock keys in `apps/web/.env.production` with real production credentials.
- [ ] Ensure Clerk production keys are set and Clerk instance is deployed.
- [ ] Ensure Razorpay production keys are active.
- [ ] Ensure Upstash Redis is active for rate limiting.

## 2. Infrastructure
- [ ] Setup Supabase production instance, run migrations via `npm run db:push`.
- [ ] Enable Point-in-Time Recovery (PITR) on Supabase.
- [ ] Set up QStash for cron jobs with the production URL.

## 3. Operations
- [ ] Test real payment flow with a live credit card (then refund).
- [ ] Verify rate limiting on tRPC routes by flooding a test endpoint.
- [ ] Add the frontend URL to the CORS allowlist in `next.config.mjs` if not fully locked down.

## 4. Maintenance
- [ ] Keep `SECURITY.md` updated with any incidents.
- [ ] Test the restoration flow described in `ops/restore.md` on a staging environment.

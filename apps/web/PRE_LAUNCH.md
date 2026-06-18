# ScaleDock Pre-Launch Checklist

## Security & Privacy
- [ ] Ensure `ENCRYPTION_KEY` is a 64-char hex string in production and securely stored.
- [ ] Verify `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` are correct for production.
- [ ] Confirm Webhook Secrets for Razorpay are correctly configured in Vercel.
- [ ] Verify Sentry DSNs (client and server) are active.
- [ ] Test the `/verify-email` gate for newly registered users.

## Database & Operations
- [ ] Confirm Railway/Supabase PostgreSQL backups are running daily.
- [ ] Run `pnpm drizzle-kit push` or migrations to ensure schema is synced.
- [ ] Review `ops/restore.md` and verify you have access to the latest database dump.

## Features & CRONs
- [ ] Set up QStash schedules for CRON jobs:
  - `*/5 * * * *` - `/api/cron/process-tasks` (Every 5 minutes)
  - `0 */6 * * *` - `/api/cron/detect-churn-signals` (Every 6 hours)
  - `0 9 * * 1` - `/api/cron/churn-digest` (Weekly Monday 9am)
- [ ] Confirm Razorpay webhooks (`subscription.charged`, `payment.failed`, etc.) are pointing to the correct production URL.

## Hygiene
- [ ] Remove `ScaleDock_Features_Report.md`, `audit.js` and other unused artifacts from root directory (Done).
- [ ] Update `next.config.mjs` domains and redirects for `app.scaledock.in` and `scaledock.in`.

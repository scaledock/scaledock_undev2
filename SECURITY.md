# Security Policies and Procedures

## SQL Injection Audit

We utilize Drizzle ORM which natively uses parameterized queries to prevent SQL injection by default.
All inputs from user queries (trpc and standard API routes) are securely parameterized. We do not use raw strings inside `sql\`...\`` templating without explicit variables or `sql.placeholder()`. 

- We audited `apps/web/server/db` and all `routers/`.
- No raw `sql` strings are used with untrusted variables.
- Strict Drizzle query builder methods (e.g. `eq()`, `like()`) are utilized.

## Backup and Disaster Recovery (DR)

### Backup Policies
- **Database (PostgreSQL)**: Supabase PITR (Point-in-Time Recovery) is enabled for production, allowing restoration to any second in the past 7 days.
- **Files (Supabase Storage)**: Automated daily S3-compatible snapshot backups.
- **Configuration (Redis/Upstash)**: Upstash daily backups enabled.

### Disaster Recovery
- RPO (Recovery Point Objective): 1 Hour
- RTO (Recovery Time Objective): 4 Hours
- Failover strategy: Ensure Supabase automated scaling is active. In event of complete regional outage, data can be restored from physical backups to a new Supabase region.

For step-by-step restoration, refer to `ops/restore.md`.

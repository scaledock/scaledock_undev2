# Security Policy

## Audit Findings
- **SQL Injection**: Verified no unsafe `db.execute` calls exist in production code. Drizzle ORM is used with prepared statements.
- **CSRF**: Enforced via custom headers (`x-trpc-source`) in middleware and tRPC context.
- **XSS**: Handled by React's auto-escaping and strict Content Security Policy (CSP).
- **Rate Limiting**: Enforced via Upstash Redis sliding windows per user/IP.

## Vulnerability Reporting
Please report any vulnerabilities securely. Do not file public issues for security flaws.

## Compliance
- All sensitive keys are encrypted at rest using AES-256-GCM.
- Audit logs capture all critical actions and are retained per agency requirements.
- Soft-deleted data is hard-purged after 30 days via CRON.

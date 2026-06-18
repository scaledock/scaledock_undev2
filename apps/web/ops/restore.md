# Disaster Recovery and Restore Operations

## Railway Backups
- Railway automatically backups up the PostgreSQL database daily.
- Retention is 7 days.

## Restore Procedure
1. Navigate to your project on the Railway Dashboard.
2. Select the PostgreSQL service.
3. Go to the "Backups" tab.
4. Locate the desired backup point and click "Restore".
5. Note: Restoring will overwrite current data. For granular restores, export the backup and manually run `INSERT` statements using `psql`.

## Encrypted Data
- Restored data remains encrypted using `AES-256-GCM`.
- Ensure `ENCRYPTION_KEY` is never lost. If `ENCRYPTION_KEY` is lost, all encrypted BYOK keys and sensitive configurations are permanently unrecoverable.

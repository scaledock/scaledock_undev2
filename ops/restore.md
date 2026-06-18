# Disaster Recovery - Restoration Guide

## Database Restoration

1. **Log in to Supabase Dashboard**.
2. Navigate to **Database** -> **Backups**.
3. Select **Point in Time Recovery (PITR)**.
4. Choose the exact date and time immediately before the catastrophic event.
5. Click **Restore**. The database will become unavailable for approximately 5-15 minutes depending on size.

## Storage Restoration

If an entire bucket is lost:
1. Access the AWS S3 Backup destination bucket using AWS CLI or Cyberduck.
2. Run a sync operation to the new Supabase bucket:
   ```bash
   aws s3 sync s3://backup-bucket/latest/ s3://new-supabase-bucket/ --endpoint-url https://<SUPABASE_URL>/storage/v1/s3
   ```

## Emergency Break-Glass Credentials

In the event of lost primary owner access, the encrypted break-glass `SUPABASE_SERVICE_ROLE_KEY` can be used directly from local CLI to run migrations or manual patches. Do not store this key in plaintext anywhere except the secure vault.

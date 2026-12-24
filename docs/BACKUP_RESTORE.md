# Database Backup & Restoration Guide

## Automated Daily Backups (PostgreSQL)
Schedule a daily cron job or managed provider snapshot using `pg_dump` in custom compressed format:

```bash
#!/usr/bin/env bash
set -euo pipefail
STAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/var/backups/crpf"
mkdir -p "$BACKUP_DIR"

pg_dump --format=custom --no-owner --no-acl "$DATABASE_URL" > "$BACKUP_DIR/crpf_${STAMP}.dump"

# Retain last 30 days of local backups
find "$BACKUP_DIR" -name "crpf_*.dump" -mtime +30 -delete
```

Encrypt and sync `$BACKUP_DIR` off-site (e.g., private S3 bucket with server-side encryption).

## Restoring From Backup
1. Stop or drain the backend service to prevent concurrent writes.
2. Create a clean target database if restoring into a new instance:
   ```bash
   createdb crpf_restored
   ```
3. Restore the dump:
   ```bash
   pg_restore --clean --if-exists --no-owner --no-acl -d "$DATABASE_URL" /var/backups/crpf/crpf_YYYYMMDD_HHMMSS.dump
   ```
4. Verify row counts and run `npx prisma migrate status` before restarting the backend.

## Media & Private Pitch Deck Backups
- If `STORAGE_PROVIDER=local`, back up `backend/uploads/` (`public/` and `private/`) alongside each database dump.
- If `STORAGE_PROVIDER=s3` or `cloudinary`, enable bucket versioning and cross-region replication on your object storage bucket.

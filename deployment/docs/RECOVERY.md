
# GameVault Backup and Recovery Runbook

Jira: GVFT-68

## Purpose

Protect GameVault database data and establish a repeatable
recovery verification procedure.

## Prerequisites

- Project lead authorization.
- Verified GVFT-71 environment isolation.
- Approved database connection configuration.
- Compatible PostgreSQL client tools.
- Restricted backup storage outside the Git repository.
- Approved credential management.

## Backup Strategy

Proposed operational policy:

- Daily database backup.
- Additional backup before migrations or deployment.
- Seven daily backups.
- Four weekly backups.
- Encrypted off-host backup storage.

Retention and recovery objectives require project lead approval.

## Backup Procedure

1. Confirm the authorized source database.
2. Confirm PostgreSQL client compatibility.
3. Configure DB_HOST, DB_PORT, DB_USERNAME and DB_DATABASE.
4. Configure approved PostgreSQL credentials.
5. Set BACKUP_DIR to restricted storage outside the repository.
6. Set GVFT_BACKUP_APPROVED=YES only after authorization.
7. Execute deployment/scripts/backup-db.sh.
8. Record the archive location, timestamp and size.
9. Generate and retain an archive checksum.
10. Transfer the archive to approved encrypted storage.

The script checks archive readability using pg_restore --list.

Archive readability alone does not prove recoverability.

## Restore Procedure

1. Obtain recovery authorization.
2. Verify GVFT-71 isolation.
3. Verify the backup checksum and source.
4. Create an empty dedicated recovery test database.
5. Confirm the target host, port and database identity.
6. Use a restricted recovery database account.
7. Configure RESTORE_HOST, RESTORE_PORT,
   RESTORE_USERNAME and RESTORE_DATABASE.
8. Set BACKUP_FILE to the approved archive.
9. Set CONFIRM_RESTORE_DATABASE to the exact target name.
10. Set GVFT_RESTORE_APPROVED=YES after authorization.
11. Execute deployment/scripts/restore-db.sh.
12. Verify restored data and application compatibility.

The restore script accepts dedicated recovery test database
names beginning with gamevault_recovery_test_.

It refuses non-empty target databases and does not perform
database deletion or destructive replacement.

## Recovery Validation

Verify:

- Migration history.
- User and role records.
- Game and category relationships.
- Orders and payments.
- Library ownership records.
- Reviews.
- Support tickets and messages.
- Primary and foreign key integrity.
- Application connectivity.
- Authorized user workflows.

## Additional Recovery Requirements

Database archives do not automatically preserve every
deployment dependency.

Separately protect:

- Approved environment configuration.
- Database roles and grants.
- Uploaded assets, if stored outside PostgreSQL.
- Deployment configuration.
- Certificate and secret recovery procedures.

Never commit backup archives or credentials to Git.

## Production Recovery

Production recovery requires a separate approved procedure,
including maintenance mode, recovery target verification,
data integrity checks and controlled traffic cutover.

The supplied restore script is for isolated recovery testing,
not direct production replacement.

## Recovery Objectives

Proposed targets:

- RPO: 24 hours.
- RTO: 2 hours.

These are planning targets, not measured guarantees.

## Evidence

Record:

- Backup and restore timestamps.
- PostgreSQL client versions.
- Archive checksum.
- Authorized environment identity.
- Restore result.
- Data integrity verification results.
- Recovery duration.
- Reviewer and approval status.

## Current Status

Scripts and procedures prepared.

Live database backup, restore and recovery verification
remain pending until prerequisite release.


#!/usr/bin/env bash

set -euo pipefail
umask 077

if [[ "${GVFT_RESTORE_APPROVED:-}" != "YES" ]]; then
    echo "Restore execution requires explicit authorization."
    exit 1
fi

: "${RESTORE_HOST:?RESTORE_HOST is required}"
: "${RESTORE_PORT:?RESTORE_PORT is required}"
: "${RESTORE_USERNAME:?RESTORE_USERNAME is required}"
: "${RESTORE_DATABASE:?RESTORE_DATABASE is required}"
: "${BACKUP_FILE:?BACKUP_FILE is required}"

PG_RESTORE="${PG_RESTORE:-pg_restore}"
PSQL="${PSQL:-psql}"

command -v "$PG_RESTORE" >/dev/null
command -v "$PSQL" >/dev/null

if [[ ! "$RESTORE_DATABASE" =~ ^gamevault_recovery_test_[a-zA-Z0-9_]+$ ]]; then
    echo "Restore target must be a dedicated recovery test database."
    exit 1
fi

if [[ "${CONFIRM_RESTORE_DATABASE:-}" != "$RESTORE_DATABASE" ]]; then
    echo "Restore database confirmation does not match."
    exit 1
fi

if [[ ! -f "$BACKUP_FILE" || ! -r "$BACKUP_FILE" ]]; then
    echo "Backup file is missing or unreadable."
    exit 1
fi

"$PG_RESTORE" --list "$BACKUP_FILE" >/dev/null

export PGCONNECT_TIMEOUT="${PGCONNECT_TIMEOUT:-10}"

OBJECT_COUNT="$("$PSQL" \
    -X \
    --no-password \
    --host="$RESTORE_HOST" \
    --port="$RESTORE_PORT" \
    --username="$RESTORE_USERNAME" \
    --dbname="$RESTORE_DATABASE" \
    --set=ON_ERROR_STOP=1 \
    --tuples-only \
    --no-align \
    --command="SELECT count(*) FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE n.nspname NOT IN ('pg_catalog', 'information_schema') AND n.nspname NOT LIKE 'pg_toast%' AND n.nspname NOT LIKE 'pg_temp_%';")"

if [[ "$OBJECT_COUNT" != "0" ]]; then
    echo "Restore target is not empty. Aborting."
    exit 1
fi

"$PG_RESTORE" \
    --host="$RESTORE_HOST" \
    --port="$RESTORE_PORT" \
    --username="$RESTORE_USERNAME" \
    --dbname="$RESTORE_DATABASE" \
    --no-password \
    --no-owner \
    --no-privileges \
    --exit-on-error \
    --single-transaction \
    "$BACKUP_FILE"

echo "Restore completed in the recovery test database."
echo "Application and data integrity verification remain required."

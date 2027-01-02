
#!/usr/bin/env bash

set -euo pipefail
umask 077

if [[ "${GVFT_BACKUP_APPROVED:-}" != "YES" ]]; then
    echo "Backup execution requires explicit authorization."
    exit 1
fi

: "${DB_HOST:?DB_HOST is required}"
: "${DB_PORT:?DB_PORT is required}"
: "${DB_USERNAME:?DB_USERNAME is required}"
: "${DB_DATABASE:?DB_DATABASE is required}"
: "${BACKUP_DIR:?BACKUP_DIR is required}"

PG_DUMP="${PG_DUMP:-pg_dump}"
PG_RESTORE="${PG_RESTORE:-pg_restore}"

command -v "$PG_DUMP" >/dev/null
command -v "$PG_RESTORE" >/dev/null

if [[ ! "$DB_DATABASE" =~ ^[a-zA-Z0-9_]+$ ]]; then
    echo "Unsupported database name."
    exit 1
fi

if [[ "$BACKUP_DIR" != /* ]]; then
    echo "BACKUP_DIR must be an absolute path."
    exit 1
fi

if [[ ! -d "$BACKUP_DIR" || ! -w "$BACKUP_DIR" ]]; then
    echo "Backup directory must exist and be writable."
    exit 1
fi

TIMESTAMP="$(date -u +%Y%m%dT%H%M%SZ)"
WORK_DIR="$(mktemp -d "$BACKUP_DIR/${DB_DATABASE}_${TIMESTAMP}_XXXXXX")"

trap 'rm -f "$WORK_DIR/backup.partial"' EXIT

export PGCONNECT_TIMEOUT="${PGCONNECT_TIMEOUT:-10}"

"$PG_DUMP" \
    --host="$DB_HOST" \
    --port="$DB_PORT" \
    --username="$DB_USERNAME" \
    --dbname="$DB_DATABASE" \
    --no-password \
    --format=custom \
    --file="$WORK_DIR/backup.partial"

"$PG_RESTORE" --list "$WORK_DIR/backup.partial" >/dev/null

mv "$WORK_DIR/backup.partial" "$WORK_DIR/backup.dump"

echo "Backup created:"
echo "$WORK_DIR/backup.dump"
echo "Archive listing verification passed."
echo "Full recovery verification remains required."

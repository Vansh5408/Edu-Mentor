#!/bin/bash
# mongodb-restore.sh
BACKUP_DIR="/data/backups/mongodb"
TIMESTAMP=$1
DB_NAME="edumentor"
URI="mongodb://mongo:27017"

if [ -z "$TIMESTAMP" ]; then
  echo "Usage: ./mongodb-restore.sh YYYY-MM-DD"
  exit 1
fi

if [ ! -f "$BACKUP_DIR/$TIMESTAMP.tar.gz" ]; then
  echo "Backup file not found!"
  exit 1
fi

tar -xzvf "$BACKUP_DIR/$TIMESTAMP.tar.gz" -C "$BACKUP_DIR"

mongorestore --uri="$URI" --db="$DB_NAME" --drop "$BACKUP_DIR/$TIMESTAMP/$DB_NAME"

rm -rf "$BACKUP_DIR/$TIMESTAMP"

echo "Restore completed from $TIMESTAMP"

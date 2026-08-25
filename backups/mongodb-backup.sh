#!/bin/bash
# mongodb-backup.sh
BACKUP_DIR="/data/backups/mongodb"
TIMESTAMP=$(date +"%F")
DB_NAME="edumentor"
URI="mongodb://mongo:27017"

mkdir -p $BACKUP_DIR
mongodump --uri="$URI" --db="$DB_NAME" --out="$BACKUP_DIR/$TIMESTAMP"

# Compress
tar -czvf "$BACKUP_DIR/$TIMESTAMP.tar.gz" "$BACKUP_DIR/$TIMESTAMP"
rm -rf "$BACKUP_DIR/$TIMESTAMP"

# Delete backups older than 7 days
find $BACKUP_DIR -type f -name "*.tar.gz" -mtime +7 -exec rm {} \;

echo "Backup completed for $TIMESTAMP"

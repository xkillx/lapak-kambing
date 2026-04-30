#!/bin/bash

# Lapak Kambing - Migration Runner
# This script runs all database migrations in order

set -e

DB_CONTAINER="lapak-kambing-db"
DB_USER="lapak_user"
DB_NAME="lapak_kambing"
MIGRATIONS_DIR="backend/migrations"

echo "🔄 Starting migrations..."

# Check if Docker container is running
if ! docker ps | grep -q $DB_CONTAINER; then
    echo "❌ Database container is not running!"
    echo "Please run: docker-compose up -d"
    exit 1
fi

echo "✅ Database container is running"

# Run all migration files in order
for migration in $MIGRATIONS_DIR/*.sql; do
    if [ -f "$migration" ]; then
        filename=$(basename "$migration")
        echo "📜 Running migration: $filename"

        docker exec -i $DB_CONTAINER psql -U $DB_USER -d $DB_NAME < "$migration"

        if [ $? -eq 0 ]; then
            echo "✅ Migration $filename completed"
        else
            echo "❌ Migration $filename failed"
            exit 1
        fi
    fi
done

echo "🎉 All migrations completed successfully!"

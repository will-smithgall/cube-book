#!/bin/sh
set -e

echo "Running database migrations..."
# Prisma 7 CLI needs its full dependency closure, kept under ./prisma-cli.
cd /app/prisma-cli
node node_modules/prisma/build/index.js migrate deploy
cd /app

echo "Starting Next.js server..."
exec "$@"

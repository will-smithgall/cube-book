#!/bin/sh
# Pull the latest code and (re)build/restart the container on the Pi.
# Usage: ./deploy.sh
set -e

git pull
docker compose up -d --build
docker image prune -f

echo ""
echo "Deployed. Recent logs:"
docker compose logs --tail 30

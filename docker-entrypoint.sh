#!/bin/sh
set -e
echo "[start] applying database migrations"
npx prisma migrate deploy
if [ "$SEED_ON_START" = "true" ]; then
  echo "[start] seeding fictional demo data"
  node dist/seed.js
fi
echo "[start] starting server"
exec node dist/server.js

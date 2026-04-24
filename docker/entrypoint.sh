#!/bin/sh
set -eu

: "${DATABASE_URL:?DATABASE_URL is required}"

echo "→ Applying Prisma migrations (models)"
(cd /app/prisma/models && bunx prisma migrate deploy)

echo "→ Applying Prisma migrations (post)"
(cd /app/prisma/post && bunx prisma migrate deploy)

echo "→ Starting app"
exec "$@"

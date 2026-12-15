# syntax=docker/dockerfile:1

# Full glibc base so the native better-sqlite3 module compiles/loads correctly.
FROM node:22-bookworm-slim AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# ---- deps: install all dependencies (compiles better-sqlite3) ----
FROM base AS deps
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 make g++ \
    && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
RUN npm ci

# ---- build: generate the prisma client and build the standalone app ----
FROM base AS build
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npx prisma generate
ENV NODE_ENV=production
ENV DATABASE_URL="file:/data/app.db"
RUN npm run build

# ---- runner: minimal runtime image ----
FROM base AS runner
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 make g++ \
    && rm -rf /var/lib/apt/lists/*

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
ENV DATABASE_URL="file:/data/app.db"

RUN addgroup --system --gid 1001 nodejs \
    && adduser --system --uid 1001 nextjs \
    && mkdir -p /data && chown nextjs:nodejs /data

# Next.js standalone server (includes its own traced node_modules) + assets.
COPY --from=build --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=build --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=build --chown=nextjs:nodejs /app/public ./public

# Prisma schema, migrations and config so migrate deploy can run at startup.
COPY --from=build --chown=nextjs:nodejs /app/prisma ./prisma
COPY --from=build --chown=nextjs:nodejs /app/prisma.config.ts ./prisma.config.ts

# Prisma 7 CLI loads a large transitive dependency closure at runtime
# (effect, @prisma/config, dotenv, etc.), so keep a full node_modules
# isolated under prisma-cli for the migration step only.
COPY --from=build --chown=nextjs:nodejs /app/node_modules ./prisma-cli/node_modules
COPY --from=build --chown=nextjs:nodejs /app/prisma ./prisma-cli/prisma
COPY --from=build --chown=nextjs:nodejs /app/prisma.config.ts ./prisma-cli/prisma.config.ts

COPY --chown=nextjs:nodejs docker-entrypoint.sh ./docker-entrypoint.sh
RUN chmod +x ./docker-entrypoint.sh

USER nextjs
EXPOSE 3000
VOLUME ["/data"]

ENTRYPOINT ["./docker-entrypoint.sh"]
CMD ["node", "server.js"]

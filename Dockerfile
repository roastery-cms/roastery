# syntax=docker/dockerfile:1.7

FROM oven/bun:1.3 AS deps
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

FROM oven/bun:1.3 AS runtime
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY package.json bun.lock tsconfig.json ./
COPY src ./src

COPY adapters/models/prisma ./prisma/models
COPY adapters/post/prisma ./prisma/post
COPY docker/prisma.config.ts ./prisma/models/prisma.config.ts
COPY docker/prisma.config.ts ./prisma/post/prisma.config.ts

COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh

EXPOSE 8080
ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
CMD ["bun", "run", "src/index.ts"]

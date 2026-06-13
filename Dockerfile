# ─── Stage 1: Build ───────────────────────────────────────────────────────────
FROM node:22-slim AS builder

WORKDIR /app

# Skip Puppeteer's bundled Chromium — the runner stage uses system Chromium
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true

# Enable pnpm via corepack (pinned by packageManager field in package.json)
RUN corepack enable pnpm

# Copy manifests first — separate layer, only invalidated when deps change
# pnpm-workspace.yaml must be here so allowBuilds is visible during pnpm install
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# Fetch all deps into pnpm's content-addressable store.
# BuildKit cache mount persists the store between builds — avoids re-downloading unchanged packages.
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm fetch --frozen-lockfile

# Install from the local store — no network, fully reproducible
RUN pnpm install --frozen-lockfile --offline

COPY . .
RUN pnpm run build

# ─── Stage 2: Runner ──────────────────────────────────────────────────────────
FROM node:22-slim AS runner

# Install Chromium and fonts for Puppeteer PDF rendering
RUN apt-get update && apt-get install -y \
    chromium \
    fonts-liberation \
    fonts-noto \
    fonts-noto-color-emoji \
    ca-certificates \
    --no-install-recommends \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

ENV NODE_ENV=production
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium
# Ensures the app binds to all interfaces inside the container
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

# Standalone output includes only the files needed to run the app
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

# Run as non-root; --create-home gives Chromium a writable $HOME for its crash database
RUN groupadd --system --gid 1001 nodejs \
    && useradd --system --uid 1001 --gid nodejs --create-home nextjs \
    && chown -R nextjs:nodejs /app

USER nextjs

EXPOSE 3000

CMD ["node", "server.js"]

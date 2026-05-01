# ── Base image ──────────────────────────────────────────
FROM node:20-alpine AS base
WORKDIR /app

# ── Dependencies ─────────────────────────────────────────
FROM base AS deps
COPY package*.json ./
RUN npm ci --omit=dev --prefer-offline

# ── Production image ──────────────────────────────────────
FROM base AS production
ENV NODE_ENV=production

# Copy production node_modules
COPY --from=deps /app/node_modules ./node_modules

# Copy application source
COPY server.js   ./server.js
COPY public/     ./public/

# Non-root user for security
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
USER appuser

EXPOSE 3500
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:3500/health || exit 1

CMD ["node", "server.js"]

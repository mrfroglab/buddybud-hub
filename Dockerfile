FROM node:22-slim

ENV NODE_ENV=production \
    PORT=3000 \
    DB_PATH=/app/data/hub.db \
    PNPM_HOME=/pnpm \
    PATH="/pnpm:$PATH"

WORKDIR /app

RUN npm install -g pnpm@12.15.0 --no-audit --no-fund

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --prod --frozen-lockfile

COPY server.js games.json ./
COPY public ./public

RUN mkdir -p /app/data && chown -R node:node /app

USER node
EXPOSE 3000

HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/api/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "server.js"]

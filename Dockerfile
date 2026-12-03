FROM node:22-alpine

WORKDIR /app

# Install dependencies (including @tailwindcss/cli for CSS build), then prune dev deps
COPY package*.json ./
RUN npm ci

# Copy application source
COPY app.js server.js ./
COPY config ./config
COPY controllers ./controllers
COPY middleware ./middleware
COPY routes ./routes
COPY scripts ./scripts
COPY services ./services
COPY views ./views
COPY public ./public

RUN npm run build:css && npm prune --omit=dev

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/health || exit 1

CMD ["node", "server.js"]

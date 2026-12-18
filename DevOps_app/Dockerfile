# Stage 1 - building
FROM node:24.18.0-alpine AS frontend-builder

WORKDIR /app

COPY package*.json ./

RUN npm ci --no-audit --no-fund

COPY . .

RUN npm run build && npm prune --omit=dev

# Stage 2 - final stage
FROM node:24.18.0-alpine

WORKDIR /app

COPY --from=frontend-builder --chown=node:node /app/package*.json ./
COPY --from=frontend-builder --chown=node:node /app/node_modules ./node_modules
COPY --from=frontend-builder --chown=node:node /app/dist ./dist
COPY --chown=node:node .env.docker .env.local

ENV NODE_ENV=production
ENV PORT=5173

USER node

EXPOSE 5173

CMD ["node", "dist/DevOps_app/server/server.mjs"]

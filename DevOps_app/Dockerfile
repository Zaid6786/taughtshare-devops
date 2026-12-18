# Stage 1 - building
FROM node:24-alpine AS frontend-builder

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build && npm prune --omit=dev

# Stage 2 - final stage
FROM node:24-slim

WORKDIR /app

COPY --from=frontend-builder /app/package*.json ./
COPY --from=frontend-builder /app/node_modules ./node_modules
COPY --from=frontend-builder /app/dist ./dist
COPY .env.docker .env.local

ENV NODE_ENV=production
ENV PORT=5173

EXPOSE 5173

CMD ["node", "dist/DevOps_app/server/server.mjs"]

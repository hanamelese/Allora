# ---- deps ----
FROM node:20-alpine AS deps
WORKDIR /app
RUN apk add --no-cache openssl
COPY package.json package-lock.json ./
COPY client/package.json client/
COPY server/package.json server/
RUN npm ci

# ---- build ----
FROM deps AS build
WORKDIR /app
COPY . .
RUN npm run prisma:generate --workspace server \
 && npm run build --workspace server \
 && npm run build --workspace client

# ---- runtime ----
FROM node:20-alpine AS runtime
WORKDIR /app
RUN apk add --no-cache openssl
ENV NODE_ENV=production
COPY package.json package-lock.json ./
COPY client/package.json client/
COPY server/package.json server/
RUN npm ci --omit=dev --workspace server --include-workspace-root=false \
 && npm cache clean --force
COPY --from=build /app/server/prisma server/prisma
RUN cd server && npx prisma generate
COPY --from=build /app/server/dist server/dist
COPY --from=build /app/client/dist client/dist
COPY server/config server/config
COPY server/knowledge server/knowledge
COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh && mkdir -p /data/uploads && chown -R node:node /data /app
USER node
WORKDIR /app/server
EXPOSE 3000
ENTRYPOINT ["docker-entrypoint.sh"]

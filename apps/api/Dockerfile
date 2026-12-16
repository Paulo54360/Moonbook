# syntax=docker/dockerfile:1.10
# API et serveur Yjs : même image de base, deux cibles. Node exécute le TypeScript directement (suppression des types).

FROM node:26-alpine AS deps
WORKDIR /repo
RUN npm install -g pnpm@12.29.0 --no-fund --no-audit
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json .npmrc* ./
COPY packages/shared/package.json packages/shared/
COPY apps/api/package.json apps/api/
RUN --mount=type=cache,id=pnpm,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile --prod --filter @moonbook/api...

FROM node:26-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /repo
RUN apk add --no-cache tini
COPY --from=deps /repo /repo
COPY packages/shared packages/shared
COPY apps/api/src apps/api/src
COPY apps/api/migrations apps/api/migrations
WORKDIR /repo/apps/api
USER node
ENTRYPOINT ["/sbin/tini", "--"]

FROM runtime AS api
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1:8080/health || exit 1
CMD ["node", "src/api/main.ts"]

FROM runtime AS collab
ENV PORT=8081
EXPOSE 8081
CMD ["node", "src/collab/main.ts"]

FROM runtime AS migrate
CMD ["node", "src/db/migrate.ts"]

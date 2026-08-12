# Build context is the repo root (see docker-compose.yml: context: ., dockerfile: backend/Dockerfile)
# so pnpm can resolve the workspace lockfile.
FROM node:20-slim AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable

FROM base AS build
WORKDIR /repo
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY backend/package.json backend/package.json
RUN pnpm install --frozen-lockfile --filter backend...
COPY backend backend
RUN pnpm --filter backend build

FROM base AS runtime
WORKDIR /repo
ENV NODE_ENV=production
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY backend/package.json backend/package.json
RUN pnpm install --frozen-lockfile --filter backend --prod
COPY --from=build /repo/backend/dist backend/dist

WORKDIR /repo/backend
EXPOSE 8000
CMD ["node", "dist/main.js"]

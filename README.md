# Seekers Hope

AI-powered job search & interview co-pilot. Design docs live in [docs/](docs/):

- [docs/hld-lld.md](docs/hld-lld.md) — product HLD/LLD (system design, schema, API surface)
- [docs/scaffold-plan.md](docs/scaffold-plan.md) — monorepo scaffold plan for this v1.0 skeleton

## Stack

- **Backend**: Python 3.12 + FastAPI, managed with [uv](https://docs.astral.sh/uv/), SQLAlchemy 2.0 (async) + Alembic, PostgreSQL (pgvector), Redis
- **Frontend**: React + Vite + TypeScript + MUI
- **Mobile**: Expo (React Native) + TypeScript
- **Monorepo tooling**: pnpm workspaces (`frontend`, `mobile`, `packages/*`)

This is a **scaffold-only** milestone: tooling, project structure, and a runnable skeleton (health check, Swagger docs, empty-but-wired API routers) — no business logic/DB models yet. See [docs/scaffold-plan.md](docs/scaffold-plan.md) for what's deliberately deferred.

## Prerequisites

- Node.js 20+ and `pnpm` (already pinned via `packageManager` in `package.json` — run via `corepack enable`)
- Python 3.12
- [uv](https://docs.astral.sh/uv/getting-started/installation/): `curl -LsSf https://astral.sh/uv/install.sh | sh`
- Docker + Docker Compose (for Postgres/Redis locally)

## Getting started

```bash
cp .env.example .env

# JS workspaces (frontend, mobile, packages/shared)
pnpm install

# Backend deps (creates backend/.venv from backend/pyproject.toml)
cd backend && uv sync && cd ..

# Postgres (pgvector) + Redis
docker compose up -d db redis
```

Run everything in dev:

```bash
pnpm dev              # backend (uvicorn --reload) + frontend (vite) together
pnpm dev:mobile        # Expo dev server, separately (own terminal/device)
```

- Backend: http://localhost:8000 — Swagger UI at `/docs`, ReDoc at `/redoc`
- Frontend: http://localhost:5173
- Mobile: Expo dev tools will print a QR code / simulator options

## Other useful commands

```bash
pnpm test:backend       # pytest
pnpm lint               # lint all workspaces (ruff + eslint)
pnpm typecheck          # mypy + tsc across workspaces
pnpm generate-client    # regenerate the typed API client from the running backend's OpenAPI spec
```

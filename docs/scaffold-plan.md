# Seekers Hope — Monorepo Scaffold Plan

> **Update (2026-08-12)**: the backend was switched from FastAPI (Python) to **NestJS + TypeScript** (TypeORM, Postgres/pgvector, Redis), keeping frontend (React) and mobile (Expo/React Native) as originally scaffolded. The FastAPI-specific details below are kept for history; see [README.md](../README.md) for the current stack and setup steps.

## Context

`seekers-hope` is a greenfield project for an AI job-search/interview co-pilot, per the HLD/LLD the user provided (job aggregation, AI matching, company enrichment, notifications, application tracking). The directory currently has only empty stub folders (`backend/app/{api,api_v1,endpoints,db,core}`, empty `frontend/`, empty `mobile/`) and a root `package.json` with an npm/yarn-style `"workspaces"` field — no actual code exists yet.

The user wants to **start the plan for this application**, built as a **pnpm-managed monorepo** with:
- **Backend**: Python **FastAPI** (explicitly replacing the NestJS choice implied by "full stack template" reference) with auto-generated **Swagger/OpenAPI docs**
- **Frontend**: **React** (web)
- **Mobile**: **React Native**
- Structure inspired by common full-stack monorepo templates (e.g. `fastapi/full-stack-fastapi-template`), adapted to include a mobile app and pnpm workspace tooling

Per user's answers to clarifying questions, this pass delivers **scaffolding + tooling only** — a fully wired, runnable skeleton (health checks, Swagger UI, empty-but-structured API surface matching the LLD's resource groups, DB/cache containers, typed client generation, lint/CI) with **no business logic/models/migrations yet**. That is Phase 1+ of the delivery plan and will follow as a separate piece of work.

Tooling decisions (from user):
- Python env/deps: **uv** (not installed locally yet — plan includes install step)
- Mobile: **Expo** (managed workflow)
- Frontend UI kit: **MUI**
- Package manager: **pnpm** (already corepack-pinned to `pnpm@8.0.0` in root `package.json`; pnpm 8 fully supports `pnpm-workspace.yaml` + `workspace:*` protocol, so no version bump needed)

## Target Structure

```
seekers-hope/
├── pnpm-workspace.yaml              # replaces package.json "workspaces" field (pnpm ignores that key)
├── package.json                     # root orchestration scripts (dev, lint, build, generate-client)
├── .env.example                     # shared local dev env template (DB/Redis URLs, ports)
├── .gitignore
├── docker-compose.yml                # postgres (pgvector image), redis, backend
├── README.md                        # how to run everything locally
├── .github/workflows/ci.yml         # lint+typecheck+build for backend/frontend/mobile
│
├── backend/                         # FastAPI, uv-managed
│   ├── pyproject.toml
│   ├── .python-version              # 3.12
│   ├── Dockerfile
│   ├── alembic.ini
│   ├── alembic/
│   │   ├── env.py                   # wired to app.db.base.Base.metadata, no versions yet
│   │   └── versions/.gitkeep
│   ├── app/
│   │   ├── main.py                  # FastAPI() app, CORS, router mount, Swagger config
│   │   ├── core/
│   │   │   ├── config.py            # pydantic-settings Settings (env-driven)
│   │   │   └── security.py          # password hashing + JWT helpers (stub, no routes yet)
│   │   ├── api/
│   │   │   ├── deps.py              # get_db dependency stub
│   │   │   └── api_v1/
│   │   │       ├── api.py           # aggregates routers, mounted at /api/v1
│   │   │       └── endpoints/
│   │   │           ├── auth.py            # empty router, tag "auth"
│   │   │           ├── profile.py         # empty router, tag "profile"
│   │   │           ├── jobs.py            # empty router, tag "jobs"
│   │   │           ├── matches.py         # empty router, tag "matches"
│   │   │           ├── applications.py    # empty router, tag "applications"
│   │   │           └── notification_preferences.py
│   │   ├── db/
│   │   │   ├── base.py              # SQLAlchemy 2.0 declarative Base + naming convention
│   │   │   └── session.py           # async engine + async_sessionmaker
│   │   ├── models/.gitkeep          # populated in Phase 1 (users, jobs, companies, ...)
│   │   ├── schemas/.gitkeep
│   │   └── services/.gitkeep        # job fetcher adapters, matching engine, etc. (later)
│   └── tests/
│       ├── conftest.py              # TestClient/httpx AsyncClient fixture
│       └── test_health.py           # GET /health -> 200
│
├── frontend/                        # React + Vite + TS + MUI
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── .env.example                 # VITE_API_BASE_URL
│   ├── index.html
│   └── src/
│       ├── main.tsx
│       ├── App.tsx                  # MUI ThemeProvider + placeholder route
│       ├── theme/index.ts
│       └── api/                     # generated OpenAPI client lands here (gitignored)
│
├── mobile/                          # Expo + React Native + TS
│   ├── package.json
│   ├── app.json
│   ├── tsconfig.json
│   ├── App.tsx                      # placeholder screen
│   └── src/api/                     # generated OpenAPI client lands here (gitignored)
│
└── packages/
    └── shared/                      # pnpm workspace pkg: shared TS types/constants for web+mobile
        ├── package.json
        └── src/index.ts
```

## Key Design Points

1. **pnpm workspace fix**: Add `pnpm-workspace.yaml` listing `frontend`, `mobile`, `packages/*` (backend is intentionally excluded — it's a Python project, not an npm package). Root `package.json`'s `"workspaces"` array is a no-op under pnpm and will be removed to avoid confusion.

2. **Backend uses async SQLAlchemy 2.0 + Alembic**, matching the LLD's Postgres-centric schema (with `pgvector` for embedding columns later). `docker-compose.yml` uses the `pgvector/pgvector:pg16` image (not plain `postgres`) so the extension is available once models land.

3. **Swagger/OpenAPI**: FastAPI's built-in `/docs` (Swagger UI) and `/redoc` are enabled by default via `main.py`'s `FastAPI(title=..., version=..., openapi_url="/api/v1/openapi.json")`. No extra package needed — this satisfies "swagger api docs" directly.

4. **Typed client generation**: root script `generate-client` uses `@hey-api/openapi-ts` to pull `backend`'s `/api/v1/openapi.json` (backend must be running) and emit a typed TS client into `packages/shared/src/generated` (or per-app `src/api/`), consumed by both `frontend` and `mobile` — this is the mechanism that lets React and React Native share one contract with the FastAPI backend, mirroring what `full-stack-fastapi-template` does for its React frontend.

5. **API surface stubbed per LLD**: one `APIRouter` file per resource group from §5.4 of the LLD (`auth`, `profile`, `jobs`, `matches`, `applications`, `notification-preferences`), each currently empty (or a single placeholder route) but wired into `api_v1/api.py` and tagged — so Swagger UI already shows the full planned surface, and Phase 1+ work is "fill in this router" rather than "figure out where this goes."

6. **uv install**: `uv` isn't installed locally — plan includes a one-time setup step (`curl -LsSf https://astral.sh/uv/install.sh | sh`) documented in `README.md`, then `cd backend && uv sync` to create `.venv` + `uv.lock` from `pyproject.toml`.

7. **Root orchestration scripts** (`package.json`): since backend isn't a pnpm package, its scripts shell out directly (`cd backend && uv run ...`) while frontend/mobile use `pnpm --filter`. Example: `dev` runs backend + frontend concurrently via `concurrently`.

## Verification

- `pnpm install` succeeds at root (workspace resolves `frontend`, `mobile`, `packages/shared`).
- `docker compose up -d db redis` starts Postgres (pgvector image) + Redis healthy.
- `cd backend && uv sync && uv run uvicorn app.main:app --reload` starts; `GET http://localhost:8000/health` returns `200`; `http://localhost:8000/docs` renders Swagger UI showing all 6 tagged, empty router groups.
- `cd backend && uv run pytest` passes the one health-check test.
- `pnpm --filter frontend dev` starts Vite; browser shows the placeholder MUI page.
- `pnpm --filter mobile start` starts Expo dev server; Expo Go / simulator loads the placeholder screen.
- `pnpm generate-client` (with backend running) successfully writes a typed client with zero errors.
- `pnpm -w lint` (or per-workspace lint scripts) passes with no code yet beyond the scaffold.

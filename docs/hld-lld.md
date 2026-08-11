# AI-Powered Job Search & Interview Platform

## High-Level Design (HLD) + Low-Level Design (LLD)

---

## 1. Document Overview

| Field | Detail |
|---|---|
| Product Name | AI Job Search & Interview Co-Pilot (working title) |
| Version | v1.0 — MVP Design |
| Author | Product/Engineering Draft |
| Scope | Job aggregation, AI matching, company enrichment, notifications, application tracking |
| Out of Scope (v1) | Coach marketplace, AI mock interview simulator, payments |

---

## 2. Problem Statement

Job seekers face four core problems:

1. Relevant job postings are scattered and discovered too late.
2. Manually screening every job description wastes time and offers no company/culture context.
3. Interview prep is generic and not tied to the specific company/role.
4. There is no single place to track the application funnel end-to-end.

**Solution:** A platform that automatically discovers new job postings, scores them against the user's profile using AI, enriches each opportunity with company/culture data, notifies the user promptly, and tracks the full application lifecycle.

---

## 3. Goals & Non-Goals (MVP)

**Goals**

- Poll external job sources on a schedule and ingest new postings into a central pool.
- Score and rank jobs per user using AI/embeddings.
- Enrich company data (size, funding, culture signals) and cache it.
- Notify users of high-match jobs without spamming.
- Let users track applications (status, notes) in one dashboard.

**Non-Goals (deferred to v2+)**

- Coach/interviewer booking marketplace and payments.
- AI-simulated mock interview sessions.
- Resume/cover-letter generation.
- Scraping LinkedIn/Naukri directly (ToS risk).

---

## 4. High-Level Design (HLD)

### 4.1 System Context Diagram

```mermaid
flowchart LR
    U[User / Candidate] -->|manages profile, views matches| WEB[Web/Mobile Client]
    WEB --> API[API Gateway]

    API --> AUTH[Auth Service]
    API --> PROFILE[User Profile Service]
    API --> JOBPOOL[Job Pool Query Service]
    API --> APP[Application Tracker Service]
    API --> NOTIFPREF[Notification Preference Service]

    SCHED[Scheduler / Cron] --> FETCH[Job Fetcher Service]
    FETCH --> SRC1[Greenhouse API]
    FETCH --> SRC2[Adzuna / Jooble API]
    FETCH --> SRC3[Other Job Sources]
    FETCH --> DEDUP[Dedup Layer]
    DEDUP --> JOBDB[(Job Pool DB)]

    JOBDB --> MATCH[Matching Engine]
    PROFILE --> MATCH
    MATCH --> MATCHDB[(Match Results DB)]

    JOBDB --> ENRICH[Company Enrichment Service]
    ENRICH --> COMPANYDB[(Company Cache DB)]

    MATCHDB --> NOTIF[Notification Service]
    NOTIFPREF --> NOTIF
    NOTIF --> EMAIL[Email/Push Provider]
    NOTIF --> WEB

    APP --> APPDB[(Application DB)]
```

### 4.2 Core Components

| Component | Responsibility |
|---|---|
| API Gateway | Single entry point, auth validation, request routing |
| Auth Service | Signup/login, JWT issuance, session management |
| User Profile Service | Stores skills, target roles, locations, salary range, preferences |
| Job Fetcher Service | Pulls postings from external sources on schedule |
| Dedup Layer | Fingerprints jobs to avoid duplicate ingestion |
| Job Pool DB | Central, shared store of normalized job postings |
| Matching Engine | Computes embedding similarity + LLM reasoning per user-job pair |
| Company Enrichment Service | Gathers/caches company culture & background data |
| Notification Service | Batches and dispatches alerts per user preference |
| Application Tracker Service | CRUD for user's application funnel state |

### 4.3 High-Level Data Flow

1. Scheduler triggers Job Fetcher every 10 minutes.
2. Fetcher pulls from each configured source, normalizes to internal schema.
3. Dedup layer filters out already-seen postings (hash of company+title+location+source_id).
4. New jobs land in Job Pool DB.
5. Matching Engine scores new jobs against all active user profiles (embedding similarity first, LLM reasoning only for top candidates).
6. Company Enrichment Service enriches any first-seen company (cached, refreshed weekly).
7. Notification Service batches matches above each user's threshold into a single digest and dispatches.
8. User views job + company insights in-app, marks status → Application Tracker updates.

### 4.4 Technology Stack (MVP)

| Layer | Choice | Rationale |
|---|---|---|
| API Framework | Node.js (NestJS) or Python (FastAPI) | Async-friendly, good for I/O-bound polling/scheduling |
| Database | PostgreSQL | Strong relational fit for users/jobs/applications |
| Cache | Redis | Job dedup lookups, rate-limit counters, enrichment cache |
| Queue/Scheduler | BullMQ (Node) or Celery (Python), backed by Redis | Cron polling + async notification dispatch |
| Embeddings | OpenAI/Anthropic embeddings API (v1), self-hosted later | Fast to integrate, swap later for cost control |
| LLM reasoning | Claude/OpenAI API, called only on shortlisted matches | Controls cost — embeddings do the heavy filtering |
| Notifications | Resend/SendGrid (email) for MVP; push later | Simplest reliable channel to start |
| Hosting | Railway/Render (MVP) → AWS/GCP (scale) | Low ops overhead early |
| Containerization | Docker | Consistent deploys across environments |

> **Implementation note (v1.0 scaffold):** the platform is implemented with the Python/FastAPI branch of this table, plus Celery/Redis for scheduling. See [scaffold-plan.md](./scaffold-plan.md).

### 4.5 Non-Functional Requirements

| Requirement | Target (MVP) |
|---|---|
| Polling interval | Every 10 minutes per source |
| Notification latency | Within 1 cycle (≤10 min) of job ingestion |
| Match computation | Embeddings precomputed per profile; incremental scoring on new jobs only |
| Availability | Best-effort for MVP; no strict SLA yet |
| Data retention | Job pool retained 90 days; applications retained indefinitely |
| Rate-limit compliance | Respect each external API's documented limits; stagger requests |

---

## 5. Low-Level Design (LLD)

### 5.1 Database Schema

**users**

| Column | Type | Notes |
|---|---|---|
| id | UUID (PK) | |
| email | varchar, unique | |
| password_hash | varchar | |
| created_at | timestamp | |
| updated_at | timestamp | |

**user_profiles**

| Column | Type | Notes |
|---|---|---|
| id | UUID (PK) | |
| user_id | UUID (FK → users) | |
| target_roles | text[] | e.g. ["Backend Engineer", "SDE II"] |
| skills | text[] | |
| experience_years | int | |
| preferred_locations | text[] | |
| salary_min | int | nullable |
| salary_max | int | nullable |
| resume_embedding | vector | pgvector extension |
| match_threshold | int | default 70 (0–100 scale) |
| notification_frequency | enum | instant / hourly_digest / daily_digest |

**jobs**

| Column | Type | Notes |
|---|---|---|
| id | UUID (PK) | |
| source | varchar | e.g. "greenhouse", "adzuna" |
| source_job_id | varchar | ID from source system |
| fingerprint_hash | varchar, unique | hash(company+title+location+source_id) |
| title | varchar | |
| company_id | UUID (FK → companies) | |
| location | varchar | |
| description | text | |
| salary_range | varchar | nullable |
| job_embedding | vector | pgvector |
| source_url | varchar | |
| posted_at | timestamp | |
| fetched_at | timestamp | |

**companies**

| Column | Type | Notes |
|---|---|---|
| id | UUID (PK) | |
| name | varchar | |
| domain | varchar | |
| size | varchar | nullable |
| funding_stage | varchar | nullable |
| culture_summary | text | AI-generated, cached |
| review_rating | float | nullable, from external source where allowed |
| last_enriched_at | timestamp | refresh weekly |

**matches**

| Column | Type | Notes |
|---|---|---|
| id | UUID (PK) | |
| user_id | UUID (FK → users) | |
| job_id | UUID (FK → jobs) | |
| score | int | 0–100 |
| reasoning | text | LLM-generated explanation |
| created_at | timestamp | |
| notified | boolean | default false |

**applications**

| Column | Type | Notes |
|---|---|---|
| id | UUID (PK) | |
| user_id | UUID (FK → users) | |
| job_id | UUID (FK → jobs) | nullable — supports manually added jobs too |
| status | enum | saved / applied / interviewing / offer / rejected |
| notes | text | |
| applied_at | timestamp | nullable |
| updated_at | timestamp | |

**notifications**

| Column | Type | Notes |
|---|---|---|
| id | UUID (PK) | |
| user_id | UUID (FK → users) | |
| job_ids | UUID[] | batched jobs in this notification |
| channel | enum | email / push / in_app |
| sent_at | timestamp | |

### 5.2 Normalized Job Object (internal schema, post-fetch)

```json
{
  "source": "greenhouse",
  "source_job_id": "1234567",
  "title": "Backend Engineer",
  "company_name": "Acme Corp",
  "location": "Remote / Bengaluru",
  "description": "Full JD text...",
  "salary_range": null,
  "source_url": "https://boards.greenhouse.io/acme/jobs/1234567",
  "posted_at": "2026-08-10T09:00:00Z"
}
```

Every source fetcher must map its raw response into this shape before it touches the dedup layer.

### 5.3 Key Service Logic

**5.3.1 Job Fetcher Service**

- Runs on cron (every 10 min) via scheduler.
- Iterates configured sources; each source has its own adapter (`GreenhouseAdapter`, `AdzunaAdapter`, etc.) implementing a common `fetch(): NormalizedJob[]` interface.
- Adapter pattern allows adding new sources without touching core pipeline.
- Applies per-source rate limiting (token bucket in Redis) to stay within API quotas.

**5.3.2 Dedup Layer**

- Compute `fingerprint_hash = sha256(company_name + title + location + source_job_id)`.
- Check Redis set / DB unique constraint before insert.
- On collision, skip; on new hash, insert into `jobs` table.

**5.3.3 Matching Engine**

- Step 1: Generate/update `job_embedding` on insert (batch embedding call).
- Step 2: For each active user profile, compute cosine similarity against `resume_embedding`.
- Step 3: Take top-N similarity matches (e.g., similarity > 0.75) as shortlist.
- Step 4: For shortlisted pairs only, call LLM once to generate a human-readable match reasoning + refined 0–100 score.
- Step 5: Insert into `matches` table.
- This two-stage design (embeddings first, LLM second) keeps LLM cost proportional to genuinely relevant matches, not every job × every user.

**5.3.4 Company Enrichment Service**

- Triggered when a job references a `company_id` not seen before, or `last_enriched_at` > 7 days old.
- Pulls from allowed public sources (company website, public review aggregator APIs where ToS permits, public news search).
- LLM summarizes into `culture_summary` (size, funding stage, environment signals, notable news).
- Cached in `companies` table; not re-fetched per job.

**5.3.5 Notification Service**

- Runs after each matching cycle.
- Groups un-notified matches (`notified = false`) per user.
- Respects `notification_frequency`: instant → send immediately; hourly/daily digest → queue and batch-send on schedule.
- Sends single message: "3 new matches found" with job summaries, not one message per job.
- Marks matches as `notified = true` after send.

**5.3.6 Application Tracker Service**

- Simple CRUD over `applications` table.
- Status transitions: `saved → applied → interviewing → offer/rejected`.
- Optional: auto-suggest status update reminders (e.g., "applied 7 days ago, no update — follow up?") — v1.1 stretch.

### 5.4 API Endpoints (MVP)

**Auth**

```
POST /auth/signup
POST /auth/login
POST /auth/refresh
```

**Profile**

```
GET  /profile
PUT  /profile
```

**Jobs**

```
GET  /jobs                 (paginated pool, filterable)
GET  /jobs/:id
```

**Matches**

```
GET  /matches               (current user's ranked matches)
GET  /matches/:id
```

**Applications**

```
GET    /applications
POST   /applications
PATCH  /applications/:id
DELETE /applications/:id
```

**Notification Preferences**

```
GET /notification-preferences
PUT /notification-preferences
```

### 5.5 Sequence Diagram — New Job → Notification

```mermaid
sequenceDiagram
    participant Cron as Scheduler
    participant Fetcher as Job Fetcher
    participant Dedup as Dedup Layer
    participant Pool as Job Pool DB
    participant Match as Matching Engine
    participant Enrich as Enrichment Service
    participant Notif as Notification Service
    participant User as User

    Cron->>Fetcher: trigger (every 10 min)
    Fetcher->>Dedup: normalized job batch
    Dedup->>Pool: insert new jobs only
    Pool->>Match: new job event
    Match->>Match: embedding similarity vs active profiles
    Match->>Match: LLM reasoning on shortlist
    Match->>Pool: write matches
    Pool->>Enrich: new company detected
    Enrich->>Pool: cache company data
    Match->>Notif: matches above threshold
    Notif->>Notif: batch per user, per frequency pref
    Notif->>User: digest notification (email/in-app)
```

### 5.6 Error Handling & Resilience

- **Source API failure**: retry with exponential backoff (max 3 attempts); log and skip cycle for that source if still failing, alert on repeated failure.
- **LLM API failure**: fall back to embedding-only score (no reasoning text) rather than blocking the pipeline.
- **Duplicate ingestion race**: enforce `fingerprint_hash` as a DB-level unique constraint, not just app-level check.
- **Notification over-send**: idempotency check via `notified` flag before dispatch.

---

## 6. MVP Delivery Plan (Reference)

| Phase | Focus | Duration |
|---|---|---|
| 1 | Auth, profile, base schema | Week 1–2 |
| 2 | Job aggregation (2 sources) + dedup | Week 2–3 |
| 3 | Matching engine (embeddings + LLM) | Week 3–4 |
| 4 | Company enrichment | Week 4–5 |
| 5 | Notifications | Week 5–6 |
| 6 | Application tracker | Week 6–7 |
| 7 | Polish, deploy, basic analytics | Week 7–8 |

---

## 7. Open Decisions to Revisit

- Which job sources to prioritize first (recommend: Greenhouse public boards + one aggregator like Adzuna).
- Push notifications vs. email-only for MVP (recommend: email-only first).
- Self-hosted embeddings vs. API-based (recommend: API-based for MVP, revisit at scale for cost).
- Legal review before adding any scraped (non-API) source.

---

*End of document.*

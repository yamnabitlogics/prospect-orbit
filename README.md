# Prospect Orbit — AI Sales Assistant

Enterprise AI Sales Assistant aligned to the provided SRS (Weeks 1–6).

## Stack

- **Backend:** Node.js, TypeScript, Fastify, Playwright, Prisma, OpenAI-compatible LLM
- **Frontend:** Angular 19+ (Signals/RxJS), dashboard modules per SRS
- **Database:** SQLite (dev) / PostgreSQL (prod)
- **Ops:** Docker Compose, health checks, deployment guide, API docs, tests

## Quick Start

**1. API** (terminal 1):

```bash
cd backend
cp .env.example .env
npm install
npm run db:push
npm run db:seed
npm run dev
```

**2. Angular dashboard** (terminal 2) — typed client, auth, toasts, and SRS modules (tasks, leads, companies, exports, settings, logs, health):

```bash
cd angular-ui
npm install
npm start
```

- API: `http://localhost:4000`
- UI: `http://localhost:4200`
- Login: `admin@sales.local` / `admin12345`

From the repo root you can also run `npm run dev:web` (after `npm install` at root).

## SRS Milestones (Completed Baseline)

| Week | Delivered |
|------|-----------|
| 1 Foundation | Monorepo, auth, DB schema, API skeleton |
| 2 Browser orchestration | Persistent profile, login detect, reuse, recovery, session APIs |
| 3 Extraction + AI | Search/authorized extraction, company profile, scoring, summaries, duplicates |
| 4 Dashboard + exports | Angular modules, CSV/JSON/Excel/CRM export, reports |
| 5 Testing + optimization | Vitest suite, scheduler, queue abstraction, notifications, RBAC |
| 6 Production deployment | Docker, health checks, deployment guide, acceptance checklist |

## Key Functional Coverage

- FR-01..FR-30 implemented at baseline level (see `docs/API.md`)
- AI agents: planner, research, company analysis, scoring, summary, report, memory, workflow coordinator
- Error handling: browser crash, timeout, missing session, AI failures, DB errors, screenshot on failure

## Docs

- API: `docs/API.md`
- Deployment: `docs/DEPLOYMENT.md`

## Legacy Apps

- `app/` and `frontend/` contain earlier Next.js demos and are not part of the SRS runtime path.

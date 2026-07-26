# Deployment Guide

## Prerequisites

- Node.js 22+
- npm 10+
- Docker Desktop (optional)
- Playwright Chromium runtime on automation host

## Environment Variables

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | SQLite (`file:./dev.db`) or PostgreSQL URL |
| `JWT_SECRET` | Auth token secret |
| `ENCRYPTION_KEY` | 32-byte key material for API key encryption |
| `OPENAI_API_KEY` | Optional LLM provider key |
| `OPENAI_BASE_URL` | OpenAI-compatible endpoint (OpenRouter supported) |
| `CORS_ORIGIN` | Angular app origin |
| `BROWSER_HEADLESS` | `true` for server deployments |
| `REDIS_URL` | Optional queue backend |

## Local Production-like Run

```bash
cd backend
npm ci
npm run db:push
npm run db:seed
npm run build
npm start
```

```bash
cd angular-ui
npm ci
npm run build
```

Serve `angular-ui/dist/angular-ui/browser` via nginx or `npx serve`.

## Docker

```bash
docker compose up --build
```

Services:
- API: `http://localhost:4000`
- UI: `http://localhost:4200`

## PostgreSQL (Recommended Production)

1. Update `backend/prisma/schema.prisma` provider to `postgresql`
2. Set `DATABASE_URL=postgresql://...`
3. Run `npm run db:migrate --workspace=backend`

## Playwright on Linux Server

```bash
cd backend
npx playwright install chromium
npx playwright install-deps chromium
```

## Operational Checklist

- Rotate `JWT_SECRET` and `ENCRYPTION_KEY`
- Restrict CORS to trusted domains
- Enable HTTPS termination at reverse proxy
- Monitor `/health` and audit logs
- Configure automated DB backups
- Keep browser profiles on persistent volume (`backend/data/browser-profiles`)

## Acceptance Validation

- `npm run build --workspace=backend` succeeds
- `npm test --workspace=backend` succeeds
- Browser session starts and persists profile directory
- Task queue executes search/company/export/report tasks
- Exports are generated in `backend/data/exports`
- Failures create screenshots in `backend/data/screenshots`

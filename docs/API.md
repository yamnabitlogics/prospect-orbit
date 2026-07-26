# API Documentation

Base URL: `http://localhost:4000`

## Auth

- `POST /auth/register` `{ email, password, name }`
- `POST /auth/login` `{ email, password }`

Use `Authorization: Bearer <token>` for protected routes.

## Core SRS Endpoints

- `POST /tasks`
- `GET /tasks`
- `GET /tasks/:id`
- `POST /tasks/:id/pause`
- `POST /tasks/:id/resume`
- `POST /tasks/:id/retry`
- `POST /tasks/:id/approve`
- `POST /tasks/:id/cancel`
- `POST /browser/start`
- `GET /browser/sessions`
- `POST /browser/stop`
- `GET /leads`
- `POST /leads`
- `GET /companies`
- `POST /reports`
- `POST /export`
- `GET /health`

## Operations

- `GET /logs`
- `GET /metrics`
- `GET /notifications`
- `POST /notifications/:id/read`
- `GET /settings`
- `POST /settings/api-key`
- `GET /settings/prompts/:name`
- `POST /settings/prompts/:name`

## Example: Create Search Task

```bash
curl -X POST http://localhost:4000/tasks \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"type":"SEARCH","title":"Prospect search","payload":{"query":"VP Sales fintech"}}'
```

## Example: Export Leads

```bash
curl -X POST http://localhost:4000/export \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"format":"CSV"}'
```

# SISMS — Deployment & operations

## Prerequisites

- Node.js 22+
- PostgreSQL 16+
- Environment variables (see `backend/.env.example` if present, or root `README.md`)

## Database

```bash
cd backend
npm run prisma:deploy
npm run prisma:seed   # development / first boot only
```

## Backend API + Socket.IO

The HTTP server and Socket.IO share one process (`backend/src/index.ts`).

```bash
npm run build -w backend
npm run start -w backend
```

- Health: `GET /health` → `{ "status": "ok" }`
- REST: `/api/*`
- WebSocket: Socket.IO on the same port (path `/socket.io`)
- SLA escalation: `node-cron` runs every minute in the API process

### SLA escalation worker (recommended in production)

```bash
# API replicas — disable in-process cron
SLA_CRON_IN_API=false

# One or more worker processes
npm run worker:sla -w backend
```

Policy hours and escalation limits are stored in PostgreSQL table `sla_policy` (editable at `/admin/sla`).

## Frontend

```bash
npm run build -w frontend
```

Serve `frontend/dist` behind nginx or a CDN. Configure the reverse proxy to forward:

- `/api` → backend
- `/uploads` → backend
- `/socket.io` → backend (WebSocket upgrade)

Set `VITE_SOCKET_URL` at build time if the socket endpoint differs from the page origin.

## Docker Compose (database only)

```bash
docker compose up -d postgres
```

Default URL: `postgresql://sisms:sisms@localhost:5432/sisms`

## CI

GitHub Actions workflow: [`.github/workflows/ci.yml`](../.github/workflows/ci.yml)

- **build-and-test:** migrate, seed, lint, unit/integration tests, build
- **e2e:** Playwright critical flow (report → assign → status + admin SLA settings save)

Local E2E (API + UI must be reachable):

```bash
npm run test:e2e:install
npm run dev:backend   # terminal 1
npm run dev:frontend  # terminal 2
npm run test:e2e
```

## Secrets & security checklist

- Rotate `JWT_SECRET` per environment; never commit secrets
- Restrict `CORS_ORIGINS` to known frontend URLs
- Rate limits on `/api/auth/*` (already applied in routes)
- Validate upload MIME/size (attachment service)
- Back up PostgreSQL and `uploads/` volume
- Use HTTPS in production (required for secure cookies if adopted later)

## Observability (recommended)

- Log aggregation for API stdout (request errors, SLA processor)
- Uptime check on `/health`
- Alert on DB connection failures and SLA breach spikes

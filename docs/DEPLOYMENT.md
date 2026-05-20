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

For production at scale, consider a **dedicated worker** that only runs `SlaEscalationProcessor` (extract from `index.ts`) so API replicas do not duplicate cron work.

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

- Installs dependencies
- Runs Prisma migrate deploy against a service Postgres
- `npm run lint`, `npm run test`, `npm run build`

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

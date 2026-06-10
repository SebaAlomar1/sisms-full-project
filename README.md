# بلاغ (Balagh) — Public Incident & Emergency Reporting Platform

Monorepo for citizen-led public incident reporting, employee triage and routing, concerned-agency response, admin analytics, knowledge base, SLA escalation, and role-based access control.

## Prerequisites

- Node.js 20+
- npm 10+
- Docker (optional, for local PostgreSQL)

## Quick start

```bash
# 1. Install dependencies (root workspaces)
npm install

# 2. Start PostgreSQL
docker compose up -d

# 3. Configure backend
cp .env.example backend/.env
# Edit backend/.env if needed (DATABASE_URL, JWT_SECRET)

# 4. Database migrate + seed
npm run prisma:migrate -w backend
npm run prisma:seed -w backend

# If demo logins fail (401), restore accounts without wiping data:
npm run seed:demo-users -w backend

# Optional: add the 10 Arabic KB articles (skips duplicates)
npm run seed:kb -w backend

# 5. Run API and UI (separate terminals)
npm run dev:backend
npm run dev:frontend
```

- **Frontend:** http://localhost:5173 (Vite proxies `/api`, `/uploads`, `/socket.io` to the API)
- **API:** http://localhost:4000 (`GET /health`)

### Seed accounts

| Role       | Email                 | Password      |
|------------|-----------------------|---------------|
| Admin      | `admin@sisms.local`   | `Password123!` |
| Technician | `tech@sisms.local`    | `Password123!` |
| Employee   | `employee@sisms.local`| `Password123!` |

## Workspace scripts

| Command | Description |
|---------|-------------|
| `npm run dev:backend` | API with hot reload (`tsx watch`) |
| `npm run dev:frontend` | Vite dev server |
| `npm run build` | Build backend + frontend |
| `npm run lint` | ESLint both packages |
| `npm run test` | Vitest (backend + frontend) |

Backend-only: `npm run prisma:generate -w backend`, `npm run prisma:migrate -w backend`, `npm run prisma:seed -w backend`, `npm run seed:demo-users -w backend`, `npm run seed:kb -w backend`, `npm run worker:sla -w backend`.

E2E (requires API + DB running): `npm run test:e2e:install` then `npm run test:e2e`.

## Environment variables

Copy [`.env.example`](.env.example) to `backend/.env`.

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `JWT_SECRET` | Yes | Signing secret (min 10 chars) |
| `JWT_EXPIRES_IN` | No | Default `7d` |
| `PORT` | No | API port, default `4000` |
| `NODE_ENV` | No | `development` \| `production` \| `test` |
| `CORS_ORIGINS` | No | Comma-separated allowed origins |
| `AI_PROVIDER` | No | `stub`, `enhanced` (local rules), or `gemini` (Google AI Studio) |
| `GOOGLE_AI_API_KEY` | When `gemini` | API key from [Google AI Studio](https://aistudio.google.com/apikey) — set only in `backend/.env` |
| `GEMINI_MODEL` | No | Default `gemini-2.0-flash` |
| `SLA_CRON_IN_API` | No | `true` (default) runs escalation in API; `false` when using `worker:sla` |

Frontend optional: copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_URL` only if not using the Vite dev proxy.

## Project layout

```
backend/     Express 5 + Prisma + Socket.IO + SLA cron job
frontend/    React 19 + Vite + Redux + TanStack Query + i18n (EN/AR)
docs/        Status.md — feature and API overview
```

## Role areas (UI)

| Role | Base path | Highlights |
|------|-----------|------------|
| Visitor | `/`, `/kb` | KB search, login/register |
| Employee | `/employee` | Report incidents, my tickets, scoped dashboard |
| Technician | `/tech` | Assigned incidents, KB drafts |
| Admin | `/admin` | All incidents, assign technicians, analytics, **SLA settings** (`/admin/sla`), KB approval, technician management |

Detailed progress and API list: [`docs/Status.md`](docs/Status.md).

## Production notes

- Set strong `JWT_SECRET` and restrict `CORS_ORIGINS`.
- Run `npm run prisma:deploy -w backend` for migrations.
- Serve `frontend/dist` behind a reverse proxy; point API requests to the backend.
- Uploaded files are stored under `backend/uploads` (served at `/uploads`).

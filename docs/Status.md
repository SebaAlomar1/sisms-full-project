# SISMS — Project Status & Technical Overview

**Product:** SISMS (Smart Incident & Service Management System)  
**Repository layout:** npm workspaces — `backend/`, `frontend/`  
**Database:** PostgreSQL via Prisma ORM  
**Last reviewed:** 2026-05-14 (from current codebase)

---

## 1. Current project progress

### 1.1 Implemented

| Area | Status |
|------|--------|
| **Monorepo** | Root `package.json` workspaces; scripts `dev:backend`, `dev:frontend`, `build`, `lint`, `test`. |
| **Authentication** | JWT-based login; employee self-registration; bcrypt password hashing; rate-limited auth routes. |
| **RBAC** | Three roles in DB and app: `EMPLOYEE`, `TECHNICIAN`, `ADMIN`. Route-level `requireRoles` + service-level incident access checks. |
| **Incidents** | Create (employee), list/detail (role-scoped), status updates (technician/admin with transition rules), admin assign technician, comments, file attachments (multer), audit timeline. |
| **AI-assisted triage** | `AI_PROVIDER`: `stub` \| `enhanced` (local rules) \| `gemini` (Google AI Studio). Category/priority from title+description; persists `AiAnalysis`; falls back to rules if Gemini fails. |
| **SLA** | `SlaManagement` per incident; `SlaEscalationProcessor` run every minute via `node-cron`; env-driven max levels and cooldown; notifications on escalation. |
| **Knowledge base** | Published search (optional auth for public `/kb`); draft create (technician UI); admin draft list + publish UI. |
| **Users API** | `GET /api/users/me`; admin list/create technicians. |
| **Notifications** | Unread list + mark read for authenticated user. |
| **Dashboards & analytics** | Admin: org-wide KPIs, status distribution, 14-day creation trend, technician performance table + charts. Employee/technician: scoped summary + same chart components (no org-wide technician bar). |
| **Real-time** | Socket.IO server + JWT auth; client `SocketProvider`, incident room join, live invalidation for comments/status/assignments and `notification:new`. |
| **Frontend shell** | React 19 + Vite 6 + TypeScript; React Router 7; Redux (auth + UI); TanStack Query; Axios API client; Tailwind CSS v4; i18n (English/Arabic) with RTL; theme toggle; Cairo + Noto Sans Arabic fonts. |
| **Guest UX** | `GuestRoute` redirects logged-in users away from `/login` and `/register` to role home. |
| **Static uploads** | Express serves `/uploads` from disk. |
| **Seeding** | `prisma/seed.ts` creates admin, technician, employee, categories, published + draft KB, sample incident, etc. |
| **Admin technician UI** | `/admin/technicians` list + `/admin/technicians/new` create form (`GET/POST /api/users/technicians`). |
| **Admin KB approval UI** | `/admin/kb/approval` lists drafts (`GET /api/knowledge-base/drafts`) and publishes (`PATCH .../publish`). |
| **Technician KB draft UI** | `/tech/kb/draft` form (`GET /api/knowledge-base/categories`, `POST /api/knowledge-base/articles`). |
| **Admin incident assignment UI** | Technician picker on admin incident detail (`PATCH /api/incidents/:id/assign`). |
| **Root README** | [`README.md`](../README.md) — setup, env vars, seed accounts, scripts. |
| **Chart code-splitting** | `DashboardCharts` lazy-loaded via `React.lazy` + `Suspense` in analytics barrel. |
| **Design system** | Central tokens (`theme/tokens.css`), semantic classes, light/dark toggle — see `frontend/docs/DESIGN_SYSTEM.md`. |
| **CI** | GitHub Actions: lint, test, build, Prisma migrate (`.github/workflows/ci.yml`). |
| **Deployment docs** | `docs/DEPLOYMENT.md` — DB, API, Socket.IO proxy, frontend static hosting. |

### 1.2 Partially implemented / API-only

| Item | Notes |
|------|--------|
| ~~**SLA settings UI**~~ | Done: `/admin/sla`, `GET/PATCH /api/system/sla-policy`, DB `sla_policy` singleton. |
| ~~**Incident file attachments (UI)**~~ | Done: list/upload/view on incident detail (`GET/POST /api/incidents/:id/attachments`, static `/uploads`). |
| ~~**Socket.IO (frontend)**~~ | Done: `SocketProvider`, `useIncidentRealtime`, `useNotificationRealtime` in role layouts. |
| **Full employee user admin** | Only **technician** provisioning in admin UI (by design). |

### 1.3 Optional follow-ups

- **Full employee user admin** — only technician provisioning in admin UI (by design).
- **Recalculate SLA due dates** when admin changes policy hours (today: new incidents only).

---

## 2. System architecture overview

### 2.1 Backend structure (`backend/src`)

| Layer | Responsibility |
|-------|------------------|
| **`index.ts`** | HTTP server, Socket.IO, `node-cron` → SLA processor, listens on `PORT`. |
| **`app.ts`** | Express app: CORS, JSON body, `/health`, static `/uploads`, mounts API routers, global error middleware. |
| **`bootstrap/container.ts`** | Dependency injection: wires repositories → services → processors. |
| **`routes/`** | HTTP adapters: `auth`, `users`, `incidents`, `knowledge-base`, `system`, `dashboard`. |
| **`services/`** | Business logic: auth, users, incidents, comments, attachments, KB, SLA, AI analysis, audit, notifications, dashboard, realtime emitters. |
| **`repositories/`** | Prisma data access (users, incidents, comments, attachments, KB, SLA, AI, audit, notifications, analytics). |
| **`middleware/`** | `auth`, `optionalAuth`, `rbac`, validation (Zod), errors. |
| **`jobs/`** | `SlaEscalationProcessor` (scheduled). |
| **`socket/`** | Socket.IO registration. |
| **`config/`** | Typed `env` (Zod): DB URL, JWT, CORS, AI provider, SLA escalation limits. |

**Pattern:** Classic layered **Express + Prisma** with explicit **RBAC** at route and domain boundaries.

### 2.2 Frontend structure (`frontend/src`)

| Area | Contents |
|------|----------|
| **`routes/`** | `AppRouter`, `ProtectedRoute`, `GuestRoute`. |
| **`pages/`** | Public home, login, register; employee/tech/admin shells; incidents list/detail; report incident; knowledge search. |
| **`layouts/`** | `EmployeeLayout`, `TechnicianLayout`, `AdminLayout` (side nav + header). |
| **`components/`** | Layout (public), i18n, theme, **analytics** (`DashboardCharts`, chart theme helpers). |
| **`api/`** | Axios instance + React Query hooks (`useSystem`, incident hooks, etc.). |
| **`store/`** | Redux slices: `auth`, `ui`. |
| **`locales/`** | `en.json`, `ar.json`. |
| **`types/`** | Shared TS types (e.g. dashboard payloads). |

### 2.3 Database structure (Prisma / PostgreSQL)

**Enums**

- `Role`: `EMPLOYEE`, `TECHNICIAN`, `ADMIN`
- `IncidentPriority`: `LOW`, `MEDIUM`, `HIGH`
- `IncidentStatus`: `NEW`, `IN_PROGRESS`, `NEEDS_INFO`, `RESOLVED`, `CLOSED`
- `NotificationType`: `STATUS_CHANGED`, `NEW_COMMENT`, `ESCALATION`, `ASSIGNED`

**Core models (simplified)**

- **`User`** — identity, `role`, `department`; relations to created/assigned incidents, comments, KB articles, audit logs, notifications.
- **`Category`** — taxonomy for incidents and KB.
- **`Incident`** — ticket core; links creator, optional technician, category; SLA & AI analysis (1:1).
- **`Comment`**, **`Attachment`** — incident collaboration and files.
- **`KnowledgeBase`** — articles; `isPublished` flag; author & category.
- **`SlaManagement`** — per-incident due date, escalation level, `isEscalated`.
- **`AiAnalysis`** — predicted category, confidence, optional duplicate/suggested KB links.
- **`AuditLog`** — incident-level change history.
- **`Notification`** — user inbox rows with optional incident link.

Migrations live under `backend/prisma/migrations/`.

---

## 3. Actors (roles) in the system

The product distinguishes **visitors** (no account) plus three authenticated roles.

### 3.1 Visitor (unauthenticated)

- **Responsibilities:** Browse marketing home (`/`), sign in or register, use **published** KB search (`/kb`).
- **Permissions:** No JWT; `GET /api/knowledge-base/search` via optional auth; no incidents or dashboards.

### 3.2 Employee (`EMPLOYEE`)

- **Responsibilities:** Report incidents; view **own** incidents; comment and attach files on accessible incidents; search KB (authenticated and public flows).
- **Permissions (high level):**
  - Create incidents (`POST /api/incidents`).
  - List/detail **only** incidents where `creatorId` matches user (enforced in repository + `assertIncidentAccess`).
  - **Cannot** change incident status via API.
  - Scoped dashboard: `GET /api/dashboard/summary` (creator-scoped metrics).

### 3.3 Technician (`TECHNICIAN`)

- **Responsibilities:** Work **assigned** incidents; update status per allowed transitions; collaborate (comments/attachments); may create KB **drafts** via API.
- **Permissions:**
  - List incidents where `technicianId` matches user.
  - Status update only if assigned (`updateStatus` enforces assignment for technicians; admins unrestricted by assignment).
  - Scoped dashboard: `GET /api/dashboard/summary` (assignment-scoped metrics).
  - `POST /api/knowledge-base/articles` (with admin) for drafts.

### 3.4 Administrator (`ADMIN`)

- **Responsibilities:** Organization-wide incident visibility; assign technicians; change status on any incident; publish KB articles; create technicians; view org-wide analytics and notifications.
- **Permissions:**
  - Full incident list; bypass incident access checks for read/update where routes allow.
  - `PATCH /api/incidents/:id/assign`.
  - `GET /api/system/dashboard` (org-wide analytics).
  - Technician provisioning: `GET/POST /api/users/technicians`.
  - KB publish: `PATCH /api/knowledge-base/articles/:id/publish`.

---

## 4. Features by module

| Module | What it does | Primary actors |
|--------|----------------|----------------|
| **Auth** | Register employee, login, JWT session | Visitor → Employee |
| **Incidents** | Lifecycle, assignment, timeline, uploads | Employee, Technician, Admin |
| **AI analysis** | Suggest category/priority; store analysis row | System (on create); visible in incident detail |
| **SLA & escalation** | Track due dates; periodic escalation job; notifications | System; Admin (oversight via metrics) |
| **Comments & attachments** | Threaded activity and files on incidents | Employee (own), Technician (assigned), Admin |
| **Knowledge base** | Search published; draft & publish pipeline | Visitor, Employee, Technician, Admin |
| **Notifications** | In-app unread feed and mark read | All authenticated roles |
| **Dashboards / charts** | KPIs + Recharts visualizations | Admin (org), Employee & Technician (scoped) |
| **Users (API)** | Profile; technician admin CRUD | Admin; self (`/me`) all roles |
| **Real-time** | Socket updates for incident subscribers | Technician, Admin (typical); employees if connected |

---

## 5. API overview (`/api/*`)

Base URL is environment-dependent (e.g. Vite dev proxy to backend `PORT`, default **4000**).

### 5.1 Auth — `/api/auth`

| Method | Path | Purpose |
|--------|------|---------|
| `POST` | `/register` | Register **employee** (public, rate-limited). |
| `POST` | `/login` | Login; returns JWT + user payload. |

### 5.2 Users — `/api/users`

| Method | Path | Auth / Role | Purpose |
|--------|------|-------------|---------|
| `GET` | `/me` | Authenticated | Current user profile. |
| `GET` | `/technicians` | Admin | List technicians. |
| `POST` | `/technicians` | Admin | Create technician account. |

### 5.3 Incidents — `/api/incidents`

| Method | Path | Role(s) | Purpose |
|--------|------|---------|---------|
| `POST` | `/` | Employee | Create incident (AI classification + SLA row). |
| `GET` | `/` | Employee, Technician, Admin | List incidents (scoped by role). |
| `GET` | `/:id` | Employee, Technician, Admin | Detail + merged comment/audit timeline. |
| `PATCH` | `/:id/status` | Technician, Admin | Valid status transition + side effects. |
| `PATCH` | `/:id/assign` | Admin | Assign/reassign technician. |
| `GET` | `/:id/comments` | Employee, Technician, Admin | List comments (access-checked). |
| `POST` | `/:id/comments` | Employee, Technician, Admin | Add comment. |
| `POST` | `/:id/attachments` | Employee, Technician, Admin | Upload attachment (multipart). |

### 5.4 Knowledge base — `/api/knowledge-base`

| Method | Path | Role / auth | Purpose |
|--------|------|-------------|---------|
| `GET` | `/search?q=` | Optional auth | Search **published** articles only. |
| `POST` | `/articles` | Technician, Admin | Create article (draft path in service). |
| `PATCH` | `/articles/:id/publish` | Admin | Publish article. |

### 5.5 Dashboard — `/api/dashboard`

| Method | Path | Role | Purpose |
|--------|------|------|---------|
| `GET` | `/summary` | Employee, Technician | Scoped KPIs + `byStatus` + `trend14`. |

### 5.6 System — `/api/system`

| Method | Path | Role | Purpose |
|--------|------|------|---------|
| `GET` | `/dashboard` | Admin | Org-wide KPIs, technician performance, chart series. |
| `GET` | `/notifications` | Authenticated | Unread notifications for user. |
| `PATCH` | `/notifications/:id/read` | Authenticated | Mark notification read. |
| `GET` | `/sla-policy` | Admin | Read org SLA hours + escalation policy (`sla_policy` row). |
| `PATCH` | `/sla-policy` | Admin | Update SLA policy (cached ~30s on server). |

### 5.7 Other HTTP surfaces

- `GET /health` — liveness.
- `GET /uploads/*` — static files from local storage.

---

## 6. UI overview

### 6.1 Main pages (React Router)

| Path | Layout | Description |
|------|--------|-------------|
| `/` | Public | Marketing / entry. |
| `/login`, `/register` | Public + **GuestRoute** | Auth forms; guests only. |
| `/kb` | Public | KB search with visitor chrome. |
| `/employee` | Employee | Dashboard + KPIs + charts (scoped). |
| `/employee/report` | Employee | Report new incident. |
| `/employee/incidents`, `/employee/incidents/:id` | Employee | List and detail (own). |
| `/employee/knowledge` | Employee | KB search (authenticated). |
| `/tech` | Technician | Dashboard + KPIs + charts (scoped). |
| `/tech/incidents`, `/tech/incidents/:id` | Technician | Assigned incidents. |
| `/admin` | Admin | Analytics, KPIs, charts, notifications. |
| `/admin/sla` | Admin | SLA policy settings (hours by priority, escalation ladder). |
| `/admin/incidents`, `/admin/incidents/:id` | Admin | All incidents; detail shows **SLA panel** + assignment. |
| `/admin/technicians`, `/admin/technicians/new` | Admin | Technician list + create. |
| `/admin/kb/approval` | Admin | Publish KB drafts. |
| `/tech/kb/draft` | Technician | Submit KB draft. |

Unknown paths redirect to `/`.

### 6.2 Notable components

- **`PublicLayout`**, **`EmployeeLayout`**, **`TechnicianLayout`**, **`AdminLayout`** — navigation chrome.
- **`ProtectedRoute`** — requires JWT; optional role list; wrong role → redirect to role home.
- **`GuestRoute`** — blocks authenticated users from login/register.
- **`DashboardCharts` (Recharts)** — donut (status), line (14-day trend), optional technician bar chart; dark/light aware.
- **`LanguageSwitcher`**, **`ThemeToggle`** — locale + `html` `dir`/`lang`; dark class on `html`.

---

## 7. Tech stack

| Layer | Technologies |
|-------|----------------|
| **Backend runtime** | Node.js, TypeScript (ESM `"type": "module"`). |
| **HTTP** | Express 5, `cors`, `express-rate-limit`, `multer`. |
| **Validation** | Zod (bodies/queries). |
| **ORM / DB** | Prisma 6 → PostgreSQL. |
| **Auth** | `jsonwebtoken`, `bcryptjs`. |
| **Real-time** | `socket.io` (server + client dependency on frontend). |
| **Jobs** | `node-cron` (SLA processor). |
| **Testing** | Vitest (+ supertest on backend as configured). |

| Layer | Technologies |
|-------|----------------|
| **Frontend** | React 19, Vite 6, TypeScript. |
| **Routing** | React Router 7. |
| **State** | Redux Toolkit (persisted auth in `localStorage`), TanStack Query. |
| **HTTP** | Axios. |
| **UI** | Tailwind CSS v4, Lucide icons, Recharts. |
| **i18n** | i18next + react-i18next (EN/AR, RTL). |

---

## 8. Next steps (recommended)

1. ~~**Admin SLA settings**~~ — Done: `/admin/sla`, `sla_policy` table, API + worker uses DB policy.
2. ~~**Per-incident SLA panel**~~ — Done: `IncidentSlaPanel` on incident detail.
3. ~~**SLA worker**~~ — Done: `npm run worker:sla -w backend`, `SLA_CRON_IN_API=false` in production.
4. ~~**E2E**~~ — Done: `e2e/critical-flow.spec.ts`, CI `e2e` job.
5. **QA** — Broader role-matrix integration tests beyond current smoke tests.
6. **Optional** — Recalculate existing incident due dates when SLA policy changes.

---

*End of document.*

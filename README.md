# TaskFlow

A minimal but complete task management system with authentication, projects, and a kanban board.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + TypeScript + Vite |
| Backend | Node.js + Express |
| Database | PostgreSQL 16 |
| Auth | JWT (24h expiry) + bcrypt (cost 12) |
| State | Zustand + TanStack Query v5 |
| Deploy | Docker + Docker Compose |

---

## 1. Architecture Decisions

### Backend
- **Express for routing** — minimal, well-understood, no magic
- **`pg` (node-postgres) directly instead of an ORM** — full SQL control, migrations stay explicit
- **Custom migration runner** — reads `.up.sql` files from `/migrations`, tracks state in `_migrations` table. Simple and dependency-light
- **Structured JSON logging** — every request logs method, path, status, and duration
- **Graceful shutdown** — listens for `SIGTERM`/`SIGINT` and drains connections before exiting
- **Multi-stage Dockerfile** — builder stage installs deps, runtime stage is minimal

### Frontend
- **Option B layout** — Icon rail (48px) + contextual panel (192px) + main content. Chosen over a classic sidebar because it gives maximum width to the kanban board, which is the most-used view
- **TanStack Query for server state** — automatic caching, background refetch, loading/error states with zero boilerplate
- **Zustand for auth state** — minimal, persists to `localStorage`, survives page refresh
- **CSS Modules** — scoped styles, no runtime overhead, no class conflicts
- **Optimistic UI** — clicking a status pill on a task card immediately advances its status (`todo → in_progress → done`) and syncs to the API; reverts on error

### Intentional trade-offs
- No pagination on list endpoints — out of scope for demo, noted in "What I'd do next"
- No WebSocket real-time updates — backend doesn't support it yet
- Delete project not exposed in UI — API supports it, just not wired to a button to avoid accidental deletion during review

---

## 2. Running Locally

**Prerequisites:** Docker Desktop installed and running — nothing else required.

```bash
# 1. Clone
git clone https://github.com/Muskan3909/taskflow-Muskan3909
cd taskflow-Muskan3909

# 2. Create .env
cp .env.example .env          # Mac/Linux
copy .env.example .env        # Windows

# 3. (Optional) Change JWT_SECRET in .env to a long random string

# 4. Start everything
docker compose up --build

# App → http://localhost:3000
# API → http://localhost:8080/health
```

> First boot takes ~2 minutes (pulls images, builds containers, runs migrations, seeds data). Subsequent starts are under 10 seconds.

---

## 3. Running Migrations

Migrations run **automatically on container start**. To run manually:

```bash
cd backend
npm install
node src/db/migrate.js
node src/db/seed.js
```

Migration files are in `/backend/migrations/` — both `.up.sql` and `.down.sql` exist for every migration.

---

## 4. Test Credentials

The seed script creates the following users (all with the same password):

```
Email:    test@example.com
Password: password123
```

Additional seed users:
```
john@example.com   / password123
alice@example.com  / password123
```

The login page **pre-fills** `test@example.com` — just click **Sign in**.

---

## 5. API Reference

### Auth

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register with name, email, password |
| POST | `/auth/login` | Login → returns JWT token |

All other endpoints require: `Authorization: Bearer <token>`

**Register / Login response:**
```json
{
  "token": "<jwt>",
  "user": { "id": "uuid", "name": "Jane Doe", "email": "jane@example.com" }
}
```

---

### Projects

| Method | Endpoint | Description |
|---|---|---|
| GET | `/projects` | List projects (owned or member) |
| POST | `/projects` | Create project |
| GET | `/projects/:id` | Get project + tasks |
| PATCH | `/projects/:id` | Update name/description (owner only) |
| DELETE | `/projects/:id` | Delete project + all tasks (owner only) |
| GET | `/projects/:id/stats` | Task counts by status |

---

### Tasks

| Method | Endpoint | Description |
|---|---|---|
| GET | `/projects/:id/tasks` | List tasks — supports `?status=` and `?assignee=` |
| POST | `/projects/:id/tasks` | Create task |
| PATCH | `/tasks/:id` | Update any task fields |
| DELETE | `/tasks/:id` | Delete task (owner or creator) |

---

### Users

| Method | Endpoint | Description |
|---|---|---|
| GET | `/users` | List all users (used for assignee dropdowns) |

---

### Error format

```json
{ "error": "validation failed", "fields": { "email": "is required" } }
```

| Code | Meaning |
|---|---|
| 400 | Validation error — includes `fields` object |
| 401 | Unauthenticated — missing or invalid token |
| 403 | Forbidden — valid token but wrong ownership |
| 404 | Not found |

> 401 and 403 are **never conflated**: a missing token returns 401; a valid token on the wrong resource returns 403.

---

## 6. Folder Structure

```
taskflow/
├── docker-compose.yml
├── .env.example
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   ├── migrations/
│   │   ├── 001_init.up.sql
│   │   └── 001_init.down.sql
│   └── src/
│       ├── index.js              # Entry point, graceful shutdown
│       ├── db/
│       │   ├── pool.js           # pg connection pool
│       │   ├── migrate.js        # Migration runner
│       │   └── seed.js           # Seed data
│       ├── middleware/
│       │   ├── auth.js           # JWT verification
│       │   └── logger.js         # Structured JSON logging
│       └── routes/
│           ├── auth.js           # /auth/register, /auth/login
│           ├── projects.js       # /projects CRUD
│           ├── tasks.js          # /projects/:id/tasks
│           ├── taskActions.js    # /tasks/:id PATCH, DELETE
│           └── users.js          # /users
└── frontend/
    ├── Dockerfile
    ├── nginx.conf
    └── src/
        ├── main.tsx
        ├── App.tsx               # Routing + protected routes
        ├── index.css             # Dark navy CSS variables
        ├── api/client.ts         # Axios instance + all API calls
        ├── store/auth.ts         # Zustand auth store (persisted)
        ├── types/index.ts        # TypeScript interfaces
        ├── components/
        │   ├── layout/AppLayout.tsx    # Icon rail + context panel
        │   └── ui/Modal.tsx            # Reusable modal
        └── pages/
            ├── LoginPage.tsx
            ├── RegisterPage.tsx
            ├── ProjectsPage.tsx
            ├── BoardPage.tsx     # Kanban board with optimistic updates
            └── MyTasksPage.tsx
```
## Screenshots

| Login | Register |
|---|---|
| ![Login](screenshots/login.png) | ![Register](screenshots/newuser.png) |

| New User Board | Kanban Board |
|---|---|
| ![New User Board](screenshots/nuserboard.png) | ![Board](screenshots/board.png) |

| New Task | Project View |
|---|---|
| ![New Task](screenshots/newtask.png) | ![Project](screenshots/project.png) |

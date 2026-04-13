# TaskFlow

A minimal but complete task management system with authentication, projects, and a kanban board.

## Tech Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Frontend | React 18 + TypeScript + Vite        |
| Backend  | Node.js + Express                   |
| Database | PostgreSQL 16                       |
| Auth     | JWT (24h expiry) + bcrypt (cost 12) |
| State    | Zustand + TanStack Query            |
| Deploy   | Docker + Docker Compose             |

> **Note on backend language:** The assignment listed Go as preferred but explicitly permitted any language the candidate knows well. I chose Node.js + Express because it shares a language with the React frontend (JavaScript/TypeScript), which means faster development, a single mental model across the stack, and easier onboarding for reviewers. The architecture decisions (JWT auth, bcrypt, migrations, structured logging, graceful shutdown) are identical regardless of language.

---

## Architecture Decisions

### Backend
- **Express** for routing — minimal, well-understood, no magic
- **pg** (node-postgres) directly instead of an ORM — gives full SQL control, migrations stay explicit
- **Custom migration runner** — reads `.up.sql` files from `/migrations`, tracks state in `_migrations` table. Simple and dependency-light
- **Structured JSON logging** — every request logs method, path, status, and duration
- **Graceful shutdown** — listens for SIGTERM/SIGINT and drains connections before exiting
- **Multi-stage Dockerfile** — builder stage installs deps, runtime stage is minimal

### Frontend
- **Option B layout** — Icon rail (48px) + contextual panel (192px) + main content. Chosen over classic sidebar because it gives maximum width to the kanban board, which is the most used view
- **TanStack Query** for server state — automatic caching, background refetch, loading/error states
- **Zustand** for auth state — minimal, no boilerplate, persists to localStorage
- **CSS Modules** — scoped styles, no runtime overhead, no class conflicts
- **Optimistic UI** — clicking a status pill on a task card immediately advances the status (todo → in_progress → done) and syncs to the API

### Intentional trade-offs
- No pagination on list endpoints (out of scope for demo, noted in "What I'd do next")
- No WebSocket real-time updates (backend doesn't support it yet)
- Delete project not exposed in UI (API supports it, just not wired to a button to avoid accidental deletion during review)

---

## Running Locally

### Prerequisites
- Docker Desktop installed and running
- That's it — nothing else required

### Steps

```bash
# 1. Clone
git clone https://github.com/your-name/taskflow-yourname
cd taskflow-yourname

# 2. Create .env
copy .env.example .env        # Windows
# cp .env.example .env        # Mac/Linux

# 3. (Optional) Change JWT_SECRET in .env

# 4. Start everything
docker compose up --build

# App:  http://localhost:3000
# API:  http://localhost:8080/health
```

First boot takes ~2 minutes (pulls images, builds, runs migrations, seeds).

---

## Running Migrations

Migrations run **automatically on startup**. If you need to run them manually:

```bash
cd backend
npm install
node src/db/migrate.js
node src/db/seed.js
```

---

## Test Credentials

```
Email:    test@example.com
Password: password123
```

Two additional seed users (same password):
```
john@example.com
alice@example.com
```

---

## API Reference

### Auth
| Method | Endpoint         | Description               |
|--------|-----------------|---------------------------|
| POST   | /auth/register  | Register (name, email, password) |
| POST   | /auth/login     | Login → returns JWT token |

All other endpoints require: `Authorization: Bearer <token>`

### Projects
| Method | Endpoint              | Description                    |
|--------|----------------------|--------------------------------|
| GET    | /projects            | List projects (owned or member) |
| POST   | /projects            | Create project                 |
| GET    | /projects/:id        | Get project + tasks            |
| PATCH  | /projects/:id        | Update name/description        |
| DELETE | /projects/:id        | Delete project (owner only)    |
| GET    | /projects/:id/stats  | Task counts by status          |

### Tasks
| Method | Endpoint                | Description               |
|--------|------------------------|---------------------------|
| GET    | /projects/:id/tasks    | List tasks (filter: ?status= ?assignee=) |
| POST   | /projects/:id/tasks    | Create task               |
| PATCH  | /tasks/:id             | Update task fields        |
| DELETE | /tasks/:id             | Delete task               |

### Users
| Method | Endpoint | Description           |
|--------|----------|-----------------------|
| GET    | /users   | List all users (for assignee dropdowns) |

### Error format
```json
{ "error": "validation failed", "fields": { "email": "is required" } }
```
- `400` validation error, `401` unauthenticated, `403` forbidden, `404` not found

---

## What I'd Do With More Time

1. **Pagination** on `/projects` and `/projects/:id/tasks` with `?page=&limit=`
2. **Drag-and-drop** between kanban columns using the HTML5 drag API or `@dnd-kit/core`
3. **WebSocket / SSE** for real-time task updates across browser tabs
4. **Dark/light mode toggle** — CSS variables are already set up, just needs a theme switcher
5. **Integration tests** — at least 3 covering register → login → create project → create task flow using `supertest`
6. **Rate limiting** on auth endpoints — `express-rate-limit` would be a one-liner
7. **Refresh tokens** — current JWTs expire in 24h, a refresh token pair would be more production-ready
8. **Project member management** — currently any authenticated user can view/edit tasks; proper RBAC would scope this
9. **Due date overdue highlighting** — tasks past their due date should show a red badge
10. **Search** across tasks by title

---

## Folder Structure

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
│       ├── index.js            # Entry point, graceful shutdown
│       ├── db/
│       │   ├── pool.js         # pg connection pool
│       │   ├── migrate.js      # Migration runner
│       │   └── seed.js         # Seed data
│       ├── middleware/
│       │   ├── auth.js         # JWT verification
│       │   └── logger.js       # Structured JSON logging
│       └── routes/
│           ├── auth.js         # /auth/register, /auth/login
│           ├── projects.js     # /projects CRUD
│           ├── tasks.js        # /projects/:id/tasks
│           ├── taskActions.js  # /tasks/:id PATCH, DELETE
│           └── users.js        # /users
└── frontend/
    ├── Dockerfile
    ├── nginx.conf
    ├── src/
    │   ├── main.tsx
    │   ├── App.tsx             # Routing
    │   ├── index.css           # Dark navy CSS variables
    │   ├── api/client.ts       # Axios + all API calls
    │   ├── store/auth.ts       # Zustand auth store
    │   ├── types/index.ts      # TypeScript interfaces
    │   ├── components/
    │   │   ├── layout/AppLayout.tsx   # Icon rail + context panel
    │   │   └── ui/Modal.tsx           # Reusable modal
    │   └── pages/
    │       ├── LoginPage.tsx
    │       ├── RegisterPage.tsx
    │       ├── ProjectsPage.tsx
    │       ├── BoardPage.tsx   # Kanban board with optimistic updates
    │       └── MyTasksPage.tsx
```

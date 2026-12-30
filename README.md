# ThreadTrack — Issue Threads (NestJS v12 + Next.js + PostgreSQL + Drizzle)

A Threads-style collaborative workspace where teams start conversation threads, mention trackable issues inline (e.g. `#CORE-1`), inspect/update issues, and discuss replies per thread.

## Project Structure

- `backend/` — NestJS v12 REST API (ESM, `@nestjs/drizzle`, PostgreSQL, `@google/genai`, Zod `StandardSchemaValidationPipe`, Vitest, Oxlint)
- `frontend/` — Next.js 16 App Router UI (TypeScript, Tailwind CSS, Threads-style feed, `#ISSUE` & `@ai` autocomplete, per-thread comments)
- `docker-compose.yml` — PostgreSQL 17 Docker service

### Backend Directory & Module Graph

```text
backend/
├── drizzle.config.ts              # Drizzle Kit PostgreSQL config
├── scripts/
│   └── seed.mjs                   # Idempotent DB seed script (users, projects, posts, issues, comments)
├── src/
│   ├── main.ts                    # Bootstrap, CORS, global StandardSchemaValidationPipe
│   ├── app.module.ts              # Root module (Config, Drizzle, Observe, feature modules)
│   ├── app.controller.ts          # GET /, GET /health
│   ├── app.service.ts
│   ├── db/
│   │   ├── schema.ts              # Drizzle schema (users, projects, issues, posts, comments)
│   │   └── pg-errors.ts           # PostgreSQL constraint -> HTTP 400/409 mapper
│   ├── ai/                        # Gemini 3.5 Flash-Lite companion (GET /ai/status, POST /ai/respond)
│   │   ├── ai.module.ts
│   │   ├── ai.controller.ts
│   │   ├── ai.service.ts
│   │   └── ai.controller.spec.ts
│   ├── posts/                     # Threads CRUD (/posts)
│   │   ├── posts.module.ts
│   │   ├── posts.controller.ts
│   │   ├── posts.service.ts
│   │   └── posts.controller.spec.ts
│   ├── comments/                  # Per-thread & issue comments CRUD (/comments)
│   │   ├── comments.module.ts
│   │   ├── comments.controller.ts
│   │   ├── comments.service.ts
│   │   └── comments.controller.spec.ts
│   ├── issues/                    # Trackable issues CRUD (/issues)
│   │   ├── issues.module.ts
│   │   ├── issues.controller.ts
│   │   ├── issues.service.ts
│   │   └── issues.controller.spec.ts
│   ├── projects/                  # Projects CRUD (/projects)
│   │   ├── projects.module.ts
│   │   ├── projects.controller.ts
│   │   ├── projects.service.ts
│   │   └── projects.controller.spec.ts
│   └── users/                     # Users CRUD (/users)
│       ├── users.module.ts
│       ├── users.controller.ts
│       ├── users.service.ts
│       └── users.controller.spec.ts
└── test/
    └── app.e2e-spec.ts            # End-to-end Vitest suite
```

```mermaid
flowchart TD
    Main["main.ts (CORS + StandardSchemaValidationPipe)"] --> AppModule["AppModule"]
    AppModule --> Config["ConfigModule (.env)"]
    AppModule --> Drizzle["DrizzleModule (PostgreSQL)"]
    AppModule --> Observe["ObserveModule"]

    AppModule --> Ai["AiModule (/ai)"]
    AppModule --> Posts["PostsModule (/posts)"]
    AppModule --> Comments["CommentsModule (/comments)"]
    AppModule --> Issues["IssuesModule (/issues)"]
    AppModule --> Projects["ProjectsModule (/projects)"]
    AppModule --> Users["UsersModule (/users)"]

    Ai --> Gemini["@google/genai (gemini-3.5-flash-lite)"]
    Ai --> Drizzle
    Posts --> Drizzle
    Comments --> Drizzle
    Issues --> Drizzle
    Projects --> Drizzle
    Users --> Drizzle
```

## Features

- **Threads-Style Feed**: Centered conversation stream with vertical thread connector lines, project filters (`CORE`, `WEB`), issue-mention filters, and active user switcher.
- **Inline `#ISSUE` Mentions**: Type `#` (or click **# Mention issue**) in any thread or comment composer for keyboard-navigable issue autocomplete. Mentioned issues render as clickable status pills and compact attachment cards with a quick-view status modal.
- **Mentionable Gemini AI Companion (`@ai` / `@gemini`)**: Powered by `gemini-3.5-flash-lite` via `@google/genai` Interactions API; reads thread history + workspace issues and persists replies as `Gemini AI` comments.
- **Per-Thread Comment Section**: Expandable comment section under every thread with inline create, edit, and delete persisted to PostgreSQL.
- **Full Backend CRUD**: `GET`, `POST`, `PATCH`, and `DELETE` endpoints for all 5 tables with Zod validation and PostgreSQL constraint error handling.

## Database Schema (`backend/src/db/schema.ts`)

- `users` — team members (`id`, `email`, `name`, `avatar_url`)
- `projects` — project prefixes like `CORE` / `WEB` (`id`, `key`, `name`, `description`)
- `issues` — trackable issues scoped per project (`project_id` + `number`, `status`, `priority`, `assignee_id`, `reporter_id`)
- `posts` — conversation threads (`title`, `slug`, `content`, `status`, `author_id`, `project_id`, `published_at`)
- `comments` — replies linked to a thread (`post_id`) and/or an issue (`issue_id`)

## API Endpoints (`http://localhost:3001`)

| Resource | Endpoints | Notes |
|---|---|---|
| Health | `GET /health` | Service status |
| AI Companion | `GET /ai/status`, `POST /ai/respond` | Uses `gemini-3.5-flash-lite` (`GEMINI_API_KEY` in `backend/.env`); persists replies to `comments` |
| Posts (Threads) | `GET /posts`, `GET /posts/:id`, `POST /posts`, `PATCH /posts/:id`, `DELETE /posts/:id` | Supports `?status=draft\|published\|archived`; auto-generates unique `slug` |
| Comments | `GET /comments`, `GET /comments/:id`, `POST /comments`, `PATCH /comments/:id`, `DELETE /comments/:id` | Supports `?postId=` and `?issueId=` filters |
| Issues | `GET /issues`, `GET /issues/:id`, `POST /issues`, `PATCH /issues/:id`, `DELETE /issues/:id` | Supports `?projectId=`; auto-increments `number` per project |
| Projects | `GET /projects`, `GET /projects/:id`, `POST /projects`, `PATCH /projects/:id`, `DELETE /projects/:id` | Unique uppercase `key` |
| Users | `GET /users`, `GET /users/:id`, `POST /users`, `PATCH /users/:id`, `DELETE /users/:id` | Unique lowercase `email` |

## Quick Start

### 1. Start PostgreSQL
```bash
docker compose up -d
```

### 2. Push schema, seed sample data, and run the backend
```bash
cd backend
cp .env.example .env   # if not already created
npm run db:push        # push Drizzle schema to PostgreSQL
npm run db:seed        # seed sample users, projects, posts, issues, comments
npm run start:dev      # runs on http://localhost:3001
```

### 3. Run the frontend
```bash
cd frontend
cp .env.example .env.local
npm run dev            # runs on http://localhost:3000
```

## Useful Commands

- **Backend tests:** `cd backend && npm test`
- **Backend lint & build:** `cd backend && npm run lint && npm run build`
- **Frontend lint & build:** `cd frontend && npm run lint && npm run build`
- **Drizzle migrations:** `cd backend && npm run db:generate && npm run db:migrate`
- **Drizzle Studio:** `cd backend && npm run db:studio`
- **Update Graphify graph:** `graphify update .`

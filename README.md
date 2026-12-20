# ThreadTrack — Issue Threads (NestJS v12 + Next.js + PostgreSQL + Drizzle)

A Threads-style collaborative workspace where teams start conversation threads, mention trackable issues inline (e.g. `#CORE-1`), inspect/update issues, and discuss replies per thread.

## Project Structure

- `backend/` — NestJS v12 REST API (ESM, `@nestjs/drizzle`, PostgreSQL, Zod `StandardSchemaValidationPipe`, Vitest, Oxlint)
- `frontend/` — Next.js 16 App Router UI (TypeScript, Tailwind CSS, Threads-style feed, `#ISSUE` autocomplete & embeds, per-thread comments)
- `docker-compose.yml` — PostgreSQL 17 Docker service

## Features

- **Threads-Style Feed**: Centered conversation stream with vertical thread connector lines, project filters (`CORE`, `WEB`), issue-mention filters, and active user switcher.
- **Inline `#ISSUE` Mentions**: Type `#` (or click **# Mention issue**) in any thread or comment composer for keyboard-navigable issue autocomplete. Mentioned issues render as clickable status pills and compact attachment cards with a quick-view status modal.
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

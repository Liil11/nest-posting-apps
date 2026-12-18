# Issue Tracker (NestJS v12 + Next.js + PostgreSQL + Drizzle)

Real-time collaborative issue tracker & Kanban board built with NestJS v12 on the backend and Next.js App Router on the frontend.

## Project Structure

- `backend/` — NestJS v12 API (ESM, `@nestjs/drizzle`, PostgreSQL, Zod, Vitest, Oxlint)
- `frontend/` — Next.js App Router (TypeScript, Tailwind CSS)
- `docker-compose.yml` — PostgreSQL 17 Docker service

## Quick Start

### 1. Start PostgreSQL
```bash
docker compose up -d
```

### 2. Configure & run the backend
```bash
cd backend
cp .env.example .env   # if not already created
npm run db:push        # push Drizzle schema to PostgreSQL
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
- **Backend lint:** `cd backend && npm run lint`
- **Drizzle migrations:** `cd backend && npm run db:generate && npm run db:migrate`
- **Drizzle Studio:** `cd backend && npm run db:studio`
- **Update Graphify graph:** `graphify update .`

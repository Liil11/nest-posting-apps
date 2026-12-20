# Graph Report - belajar-nest  (2026-12-20)

## Corpus Check
- 81 files · ~35,326 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 15 file(s) not represented in the graph (top: (none) 12, .example 1, .ico 1)

## Summary
- 703 nodes · 1111 edges · 47 communities (35 shown, 12 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 39 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4691a991`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- schema.ts
- frontend/package.json
- Structure: where code goes, how to organize modules, what to avoid
- @nestjs/authentication recipes
- Structure: where code goes, how to organize modules, what to avoid
- compilerOptions
- dependencies
- postgres
- compilerOptions
- scripts
- Drizzle
- devDependencies
- Testing a NestJS app
- @nestjs/common
- backend/README.md
- posts.controller.ts
- backend/package.json
- NestJS
- Issue Tracker (NestJS v12 + Next.js + PostgreSQL + Drizzle)
- .oxlintrc.json
- tsconfig.build.json
- nest-cli.json
- vitest
- frontend/README.md
- seed.mjs
- frontend/AGENTS.md
- ThreadFeedApp.tsx
- app.module.ts
- issues.controller.ts
- CommentsService
- ProjectsService
- drizzle-kit
- app.e2e-spec.ts
- d.types.ts
- AiService
- @nestjs/common
- Adding a feature to a NestJS app
- Production setup for a NestJS app
- Production recipes
- Testing recipes
- AppModule
- Database
- @nestjs/schematics@^12.0.0
- oxlint-tsgolint@^7.0.2001
- source-map-support@^0.5.21
- @vitest/coverage-v8@^4.1.2

## God Nodes (most connected - your core abstractions)
1. `@nestjs/common` - 26 edges
2. `compilerOptions` - 20 edges
3. `ThreadFeedApp()` - 20 edges
4. `scripts` - 19 edges
5. `handlePgError()` - 16 edges
6. `compilerOptions` - 16 edges
7. `Database` - 14 edges
8. `EnrichedIssue` - 14 edges
9. `UsersService` - 13 edges
10. `CommentsService` - 12 edges

## Surprising Connections (you probably didn't know these)
- `The shape of a feature` --references--> `AppModule`  [INFERRED]
  backend/.claude/skills/nestjs-feature/SKILL.md → backend/src/app.module.ts
- `Rules that save debugging time` --references--> `AppModule`  [INFERRED]
  backend/.claude/skills/nestjs-testing/SKILL.md → backend/src/app.module.ts
- `Schema and relations` --references--> `Database`  [INFERRED]
  backend/.claude/skills/nestjs-data/references/data.md → backend/src/db/schema.ts
- `What to avoid` --references--> `UsersService`  [INFERRED]
  backend/.claude/skills/nestjs-feature/references/structure.md → backend/src/users/users.service.ts
- `Modules and features` --references--> `AppModule`  [INFERRED]
  backend/.claude/skills/nestjs-feature/references/structure.md → backend/src/app.module.ts

## Import Cycles
- None detected.

## Communities (47 total, 12 thin omitted)

### Community 0 - "schema.ts"
Cohesion: 0.12
Nodes (22): @nestjs/drizzle@^0.0.2, CreateCommentInput, getPgErrorCode(), handlePgError(), comments, issuePriorityEnum, issues, issueStatusEnum (+14 more)

### Community 1 - "frontend/package.json"
Cohesion: 0.06
Nodes (36): eslintConfig, nextConfig, dependencies, next@16.5.3, react@19.3.1, react-dom@19.3.1, devDependencies, eslint@^10 (+28 more)

### Community 2 - "Structure: where code goes, how to organize modules, what to avoid"
Cohesion: 0.22
Nodes (9): Code style, Configuration, Errors and logs, Growing, Performance, Structure: where code goes, how to organize modules, what to avoid, Testing and change, What to avoid (+1 more)

### Community 3 - "@nestjs/authentication recipes"
Cohesion: 0.07
Nodes (25): A secret the task fixes, API keys, Bearer tokens you issue (secret of 32+ bytes), How it fits together, Mistakes, @nestjs/authentication recipes, Password sign-in, Production (+17 more)

### Community 4 - "Structure: where code goes, how to organize modules, what to avoid"
Cohesion: 0.07
Nodes (23): Bootstrap options that change HTTP behaviour, Ending streams on revocation, Errors, HTTP details, Ids that aren't numbers, Lists, Reading the request, Request IDs (+15 more)

### Community 5 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowSyntheticDefaultImports, declaration, emitDecoratorMetadata, esModuleInterop, experimentalDecorators, incremental, isolatedModules (+12 more)

### Community 6 - "dependencies"
Cohesion: 0.11
Nodes (19): dependencies, drizzle-orm@^0.45.4, @google/genai@^3.12.0, @nestjs/common@^12.0.1, @nestjs/config@^12.1.1, @nestjs/core@^12.0.1, @nestjs/observe@^0.3.0, @nestjs/platform-express@^12.0.1 (+11 more)

### Community 7 - "postgres"
Cohesion: 0.11
Nodes (18): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, interval, retries, test, timeout, container_name (+10 more)

### Community 8 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 9 - "scripts"
Cohesion: 0.11
Nodes (19): scripts, build, db:generate, db:migrate, db:push, db:seed, db:studio, deploy (+11 more)

### Community 10 - "Drizzle"
Cohesion: 0.13
Nodes (13): A repository: owner-scoped queries, cursor paging, 409s, Data recipes, Drizzle, Registration, with migrations at startup, Rules for both, Schema and relations, Testing, Transactions (+5 more)

### Community 11 - "devDependencies"
Cohesion: 0.12
Nodes (17): devDependencies, @nestjs/cli@^12.0.0, @nestjs/mau@^0.2.6, prettier@^3.4.2, @types/express@^5.0.0, @types/node@^24.0.0, @types/pg@^8.23.1, @types/supertest@^7.0.0 (+9 more)

### Community 12 - "Testing a NestJS app"
Cohesion: 0.29
Nodes (5): Pick the level, Rules that save debugging time, Runner, Testing a NestJS app, When tests fail to start

### Community 13 - "@nestjs/common"
Cohesion: 0.10
Nodes (7): createUserSchema, updateUserSchema, UsersController, uuid, CreateUserInput, UpdateUserInput, UsersService

### Community 14 - "backend/README.md"
Cohesion: 0.18
Nodes (10): Compile and run the project, Deployment, Description, License, Observability, Project setup, Resources, Run tests (+2 more)

### Community 15 - "posts.controller.ts"
Cohesion: 0.08
Nodes (11): @nestjs/testing@^12.0.1, createPostSchema, PostsController, postStatus, updatePostSchema, uuid, PostsModule, PostsService (+3 more)

### Community 16 - "backend/package.json"
Cohesion: 0.17
Nodes (11): author, description, oxlint@^1.58.0, typescript@^6.0.2, typescript, license, name, private (+3 more)

### Community 17 - "NestJS"
Cohesion: 0.25
Nodes (6): Where each topic is documented, Layout and module system, Mistakes that pass tests, NestJS, Other skills in this package, Start a project

### Community 18 - "Issue Tracker (NestJS v12 + Next.js + PostgreSQL + Drizzle)"
Cohesion: 0.18
Nodes (10): 1. Start PostgreSQL, 2. Push schema, seed sample data, and run the backend, 3. Run the frontend, API Endpoints (`http://localhost:3001`), Database Schema (`backend/src/db/schema.ts`), Features, Project Structure, Quick Start (+2 more)

### Community 19 - ".oxlintrc.json"
Cohesion: 0.29
Nodes (6): env, node, rules, typescript/no-explicit-any, typescript/no-floating-promises, $schema

### Community 20 - "tsconfig.build.json"
Cohesion: 0.29
Nodes (6): compilerOptions, rootDir, exclude, extends, include, ./tsconfig.json

### Community 21 - "nest-cli.json"
Cohesion: 0.33
Nodes (5): collection, compilerOptions, deleteOutDir, $schema, sourceRoot

### Community 23 - "frontend/README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 24 - "seed.mjs"
Cohesion: 0.33
Nodes (4): pg@^8.23.1, sampleProjects, sampleUsers, pg

### Community 26 - "ThreadFeedApp.tsx"
Cohesion: 0.08
Nodes (64): Home(), Avatar(), AvatarProps, toneFor(), TONES, IssueEmbedCard(), IssueEmbedCardProps, IssueModal() (+56 more)

### Community 27 - "app.module.ts"
Cohesion: 0.09
Nodes (11): NestJS, Production data: NestJS Observe, AiModule, AppController, ObserveInstrument, ObserveModule, AppService, CommentsModule (+3 more)

### Community 28 - "issues.controller.ts"
Cohesion: 0.09
Nodes (7): createIssueSchema, issuePriority, IssuesController, issueStatus, updateIssueSchema, uuid, IssuesService

### Community 29 - "CommentsService"
Cohesion: 0.11
Nodes (5): CommentsController, createCommentSchema, updateCommentSchema, uuid, CommentsService

### Community 30 - "ProjectsService"
Cohesion: 0.09
Nodes (7): createProjectSchema, projectKey, ProjectsController, updateProjectSchema, uuid, ProjectsModule, ProjectsService

### Community 36 - "@nestjs/common"
Cohesion: 0.31
Nodes (6): respondSchema, AI_COMPANION_EMAIL, AI_COMPANION_HANDLES, AI_COMPANION_MODEL, AI_COMPANION_NAME, @nestjs/common

### Community 37 - "Adding a feature to a NestJS app"
Cohesion: 0.22
Nodes (9): Adding a feature to a NestJS app, Before you finish, Cross-cutting HTTP concerns, Routes and responses that surprise, Server-Sent Events, Status codes and errors, The shape of a feature, Validate every request body (+1 more)

### Community 38 - "Production setup for a NestJS app"
Cohesion: 0.22
Nodes (7): After a risky change: write down what production must keep doing, Configuration and secrets, Health and readiness, Logs, OpenAPI, Production setup for a NestJS app, Shutdown and deployment

### Community 39 - "Production recipes"
Cohesion: 0.25
Nodes (8): Health and readiness, main.ts, Observe, OpenAPI, Persisted background work, Production recipes, Root module, Shutdown

### Community 40 - "Testing recipes"
Cohesion: 0.29
Nodes (7): A unit test with the container, Databases, End to end, Policies and services with the real authorization, Replacing a global guard, Server-Sent Events, Testing recipes

### Community 41 - "AppModule"
Cohesion: 0.33
Nodes (5): Modules and features, Rate limiting, per user, Observability: NestJS Observe, Rate limiting, AppModule

## Knowledge Gaps
- **1 isolated node(s):** `./tsconfig.json`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 328 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `AppModule` connect `AppModule` to `app.e2e-spec.ts`, `app.module.ts`, `Testing a NestJS app`, `Adding a feature to a NestJS app`?**
  _High betweenness centrality (0.113) - this node is a cross-community bridge._
- **What connects `./tsconfig.json` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `schema.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11576354679802955 - nodes in this community are weakly interconnected._
- **Why does `@nestjs/common` connect `@nestjs/common` to `schema.ts`, `app.e2e-spec.ts`, `dependencies`, `@nestjs/common`, `posts.controller.ts`, `backend/package.json`, `app.module.ts`, `issues.controller.ts`, `CommentsService`, `ProjectsService`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._
- **Should `frontend/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06039488966318235 - nodes in this community are weakly interconnected._
- **Why does `The shape of a feature` connect `Adding a feature to a NestJS app` to `AppModule`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Should `@nestjs/authentication recipes` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._
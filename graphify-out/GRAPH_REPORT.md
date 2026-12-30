# Graph Report - belajar-nest  (2026-12-30)

## Corpus Check
- 80 files · ~35,316 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 15 file(s) not represented in the graph (top: (none) 12, .example 1, .ico 1)

## Summary
- 707 nodes · 1110 edges · 49 communities (32 shown, 17 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 39 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7c7f6f64`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- AiService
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
- Testing recipes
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
- @nestjs/mau@^0.2.6
- ProjectsService
- drizzle-kit
- app.e2e-spec.ts
- CommentsController
- @types/express@^5.0.0
- typescript@^6.0.2
- ai.service.ts
- Database
- source-map-support@^0.5.21
- @nestjs/common
- issues.service.ts
- posts.service.ts

## God Nodes (most connected - your core abstractions)
1. `@nestjs/common` - 26 edges
2. `ThreadFeedApp()` - 20 edges
3. `compilerOptions` - 20 edges
4. `scripts` - 19 edges
5. `handlePgError()` - 16 edges
6. `compilerOptions` - 16 edges
7. `Database` - 14 edges
8. `EnrichedIssue` - 14 edges
9. `UsersService` - 13 edges
10. `PostsService` - 12 edges

## Surprising Connections (you probably didn't know these)
- `What to avoid` --references--> `UsersService`  [INFERRED]
  backend/.claude/skills/nestjs-feature/references/structure.md → backend/src/users/users.service.ts
- `Schema and relations` --references--> `Database`  [INFERRED]
  backend/.claude/skills/nestjs-data/references/data.md → backend/src/db/schema.ts
- `Rules that save debugging time` --references--> `AppModule`  [INFERRED]
  backend/.claude/skills/nestjs-testing/SKILL.md → backend/src/app.module.ts
- `Modules and features` --references--> `AppModule`  [INFERRED]
  backend/.claude/skills/nestjs-feature/references/structure.md → backend/src/app.module.ts
- `The shape of a feature` --references--> `AppModule`  [INFERRED]
  backend/.claude/skills/nestjs-feature/SKILL.md → backend/src/app.module.ts

## Import Cycles
- None detected.

## Communities (49 total, 17 thin omitted)

### Community 0 - "AiService"
Cohesion: 0.14
Nodes (5): AiController, respondSchema, AiModule, AI_COMPANION_MODEL, AiService

### Community 1 - "frontend/package.json"
Cohesion: 0.06
Nodes (35): eslintConfig, nextConfig, dependencies, next@16.5.3, react-dom@19.3.1, devDependencies, eslint@^10, eslint-config-next@16.5.3 (+27 more)

### Community 2 - "Structure: where code goes, how to organize modules, what to avoid"
Cohesion: 0.05
Nodes (38): Code style, Configuration, Errors and logs, Growing, Modules and features, Performance, Structure: where code goes, how to organize modules, what to avoid, Testing and change (+30 more)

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
Nodes (18): dependencies, @google/genai@^3.12.0, @nestjs/common@^12.0.1, @nestjs/config@^12.1.1, @nestjs/core@^12.0.1, @nestjs/observe@^0.3.0, @nestjs/platform-express@^12.0.1, reflect-metadata@^0.2.2 (+10 more)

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
Nodes (17): devDependencies, @nestjs/cli@^12.0.0, @nestjs/schematics@^12.0.0, prettier@^3.4.2, @types/node@^24.0.0, @types/pg@^8.23.1, @types/supertest@^7.0.0, vite@^8.0.0 (+9 more)

### Community 12 - "Testing recipes"
Cohesion: 0.14
Nodes (12): A unit test with the container, Databases, End to end, Policies and services with the real authorization, Replacing a global guard, Server-Sent Events, Testing recipes, Pick the level (+4 more)

### Community 13 - "@nestjs/common"
Cohesion: 0.11
Nodes (7): createUserSchema, updateUserSchema, UsersController, uuid, CreateUserInput, UpdateUserInput, UsersService

### Community 14 - "backend/README.md"
Cohesion: 0.18
Nodes (10): Compile and run the project, Deployment, Description, License, Observability, Project setup, Resources, Run tests (+2 more)

### Community 15 - "posts.controller.ts"
Cohesion: 0.09
Nodes (9): createPostSchema, PostsController, postStatus, updatePostSchema, uuid, PostsModule, PostsService, PostStatus (+1 more)

### Community 16 - "backend/package.json"
Cohesion: 0.17
Nodes (11): author, description, oxlint@^1.58.0, oxlint-tsgolint@^7.0.2001, license, name, private, type (+3 more)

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
Nodes (65): react@19.3.1, Home(), Avatar(), AvatarProps, toneFor(), TONES, IssueEmbedCard(), IssueEmbedCardProps (+57 more)

### Community 27 - "app.module.ts"
Cohesion: 0.10
Nodes (9): NestJS, Production data: NestJS Observe, AppController, ObserveInstrument, ObserveModule, AppService, CommentsModule, IssuesModule (+1 more)

### Community 28 - "issues.controller.ts"
Cohesion: 0.09
Nodes (9): @nestjs/testing@^12.0.1, createIssueSchema, issuePriority, IssuesController, issueStatus, updateIssueSchema, uuid, IssuesService (+1 more)

### Community 30 - "ProjectsService"
Cohesion: 0.10
Nodes (7): createProjectSchema, projectKey, ProjectsController, updateProjectSchema, uuid, ProjectsModule, ProjectsService

### Community 43 - "ai.service.ts"
Cohesion: 0.16
Nodes (14): drizzle-orm@^0.45.4, AI_COMPANION_EMAIL, AI_COMPANION_HANDLES, AI_COMPANION_NAME, comments, issuePriorityEnum, issueStatusEnum, postStatusEnum (+6 more)

### Community 46 - "@nestjs/common"
Cohesion: 0.31
Nodes (6): createCommentSchema, updateCommentSchema, uuid, CommentsService, CreateCommentInput, @nestjs/common

### Community 47 - "issues.service.ts"
Cohesion: 0.25
Nodes (7): @nestjs/drizzle@^0.0.2, issues, CreateIssueInput, IssuePriority, IssueStatus, UpdateIssueInput, @nestjs/drizzle

### Community 48 - "posts.service.ts"
Cohesion: 0.32
Nodes (5): getPgErrorCode(), handlePgError(), posts, CreatePostInput, UpdatePostInput

## Knowledge Gaps
- **1 isolated node(s):** `./tsconfig.json`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 332 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `AppModule` connect `Structure: where code goes, how to organize modules, what to avoid` to `app.e2e-spec.ts`, `app.module.ts`, `Testing recipes`?**
  _High betweenness centrality (0.112) - this node is a cross-community bridge._
- **What connects `./tsconfig.json` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `AiService` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Why does `@nestjs/common` connect `@nestjs/common` to `AiService`, `app.e2e-spec.ts`, `dependencies`, `ai.service.ts`, `@nestjs/common`, `issues.service.ts`, `backend/package.json`, `posts.service.ts`, `posts.controller.ts`, `app.module.ts`, `issues.controller.ts`, `ProjectsService`?**
  _High betweenness centrality (0.090) - this node is a cross-community bridge._
- **Should `frontend/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06219512195121951 - nodes in this community are weakly interconnected._
- **Should `Structure: where code goes, how to organize modules, what to avoid` be split into smaller, more focused modules?**
  _Cohesion score 0.05121951219512195 - nodes in this community are weakly interconnected._
- **Should `@nestjs/authentication recipes` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._
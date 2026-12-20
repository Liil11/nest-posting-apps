# Graph Report - belajar-nest  (2026-12-20)

## Corpus Check
- 77 files · ~32,786 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 15 file(s) not represented in the graph (top: (none) 12, .example 1, .ico 1)

## Summary
- 664 nodes · 1016 edges · 43 communities (28 shown, 15 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 36 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4588bf96`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- app.module.ts
- frontend/package.json
- AppModule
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
- comments.service.ts
- issues.controller.ts
- prettier@^3.4.2
- ProjectsService
- @nestjs/mau@^0.2.6
- @nestjs/schematics@^12.0.0
- d.types.ts
- @types/express@^5.0.0
- @types/supertest@^7.0.0
- typescript@^6.0.2
- @vitest/coverage-v8@^4.1.2

## God Nodes (most connected - your core abstractions)
1. `@nestjs/common` - 23 edges
2. `compilerOptions` - 20 edges
3. `scripts` - 19 edges
4. `ThreadFeedApp()` - 17 edges
5. `handlePgError()` - 16 edges
6. `compilerOptions` - 16 edges
7. `EnrichedIssue` - 14 edges
8. `CommentsService` - 12 edges
9. `Database` - 12 edges
10. `IssuesService` - 12 edges

## Surprising Connections (you probably didn't know these)
- `Rules that save debugging time` --references--> `AppModule`  [INFERRED]
  backend/.claude/skills/nestjs-testing/SKILL.md → backend/src/app.module.ts
- `Schema and relations` --references--> `Database`  [INFERRED]
  backend/.claude/skills/nestjs-data/references/data.md → backend/src/db/schema.ts
- `Modules and features` --references--> `AppModule`  [INFERRED]
  backend/.claude/skills/nestjs-feature/references/structure.md → backend/src/app.module.ts
- `The shape of a feature` --references--> `AppModule`  [INFERRED]
  backend/.claude/skills/nestjs-feature/SKILL.md → backend/src/app.module.ts
- `Rate limiting, per user` --references--> `AppModule`  [INFERRED]
  backend/.claude/skills/nestjs-production/references/production.md → backend/src/app.module.ts

## Import Cycles
- None detected.

## Communities (43 total, 15 thin omitted)

### Community 0 - "app.module.ts"
Cohesion: 0.06
Nodes (33): NestJS, Production data: NestJS Observe, drizzle-orm@^0.45.4, @nestjs/drizzle@^0.0.2, AppController, ObserveInstrument, ObserveModule, AppService (+25 more)

### Community 1 - "frontend/package.json"
Cohesion: 0.06
Nodes (36): eslintConfig, nextConfig, dependencies, next@16.5.3, react@19.3.1, react-dom@19.3.1, devDependencies, eslint@^10 (+28 more)

### Community 2 - "AppModule"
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
Cohesion: 0.12
Nodes (16): dependencies, @nestjs/common@^12.0.1, @nestjs/config@^12.1.1, @nestjs/core@^12.0.1, @nestjs/observe@^0.3.0, @nestjs/platform-express@^12.0.1, reflect-metadata@^0.2.2, rxjs@^7.8.1 (+8 more)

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
Cohesion: 0.08
Nodes (14): A repository: owner-scoped queries, cursor paging, 409s, Data recipes, Drizzle, Registration, with migrations at startup, Rules for both, Schema and relations, Testing, Transactions (+6 more)

### Community 11 - "devDependencies"
Cohesion: 0.12
Nodes (15): devDependencies, drizzle-kit@^0.31.11, @nestjs/cli@^12.0.0, oxlint-tsgolint@^7.0.2001, source-map-support@^0.5.21, supertest@^7.0.0, @types/node@^24.0.0, vite@^8.0.0 (+7 more)

### Community 12 - "Testing recipes"
Cohesion: 0.14
Nodes (12): A unit test with the container, Databases, End to end, Policies and services with the real authorization, Replacing a global guard, Server-Sent Events, Testing recipes, Pick the level (+4 more)

### Community 13 - "@nestjs/common"
Cohesion: 0.10
Nodes (8): createUserSchema, updateUserSchema, UsersController, uuid, UsersModule, CreateUserInput, UpdateUserInput, UsersService

### Community 14 - "backend/README.md"
Cohesion: 0.18
Nodes (10): Compile and run the project, Deployment, Description, License, Observability, Project setup, Resources, Run tests (+2 more)

### Community 15 - "posts.controller.ts"
Cohesion: 0.10
Nodes (8): createPostSchema, PostsController, postStatus, updatePostSchema, uuid, PostsService, PostStatus, slugify()

### Community 16 - "backend/package.json"
Cohesion: 0.17
Nodes (11): author, description, oxlint@^1.58.0, @types/pg@^8.23.1, license, name, private, type (+3 more)

### Community 17 - "NestJS"
Cohesion: 0.25
Nodes (6): Where each topic is documented, Layout and module system, Mistakes that pass tests, NestJS, Other skills in this package, Start a project

### Community 18 - "Issue Tracker (NestJS v12 + Next.js + PostgreSQL + Drizzle)"
Cohesion: 0.25
Nodes (7): 1. Start PostgreSQL, 2. Configure & run the backend, 3. Run the frontend, Issue Tracker (NestJS v12 + Next.js + PostgreSQL + Drizzle), Project Structure, Quick Start, Useful Commands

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
Cohesion: 0.10
Nodes (53): Home(), Avatar(), AvatarProps, toneFor(), TONES, IssueEmbedCard(), IssueEmbedCardProps, IssueModal() (+45 more)

### Community 27 - "comments.service.ts"
Cohesion: 0.10
Nodes (7): CommentsController, createCommentSchema, updateCommentSchema, uuid, CommentsModule, CommentsService, CreateCommentInput

### Community 28 - "issues.controller.ts"
Cohesion: 0.10
Nodes (7): createIssueSchema, issuePriority, IssuesController, issueStatus, updateIssueSchema, uuid, IssuesService

### Community 30 - "ProjectsService"
Cohesion: 0.10
Nodes (8): @nestjs/testing@^12.0.1, createProjectSchema, projectKey, ProjectsController, updateProjectSchema, uuid, ProjectsService, @nestjs/testing

## Knowledge Gaps
- **1 isolated node(s):** `./tsconfig.json`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 315 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `AppModule` connect `AppModule` to `app.module.ts`, `Testing recipes`?**
  _High betweenness centrality (0.131) - this node is a cross-community bridge._
- **What connects `./tsconfig.json` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `app.module.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05711263881544157 - nodes in this community are weakly interconnected._
- **Why does `@nestjs/common` connect `app.module.ts` to `dependencies`, `@nestjs/common`, `posts.controller.ts`, `backend/package.json`, `comments.service.ts`, `issues.controller.ts`, `ProjectsService`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._
- **Should `frontend/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06039488966318235 - nodes in this community are weakly interconnected._
- **Should `AppModule` be split into smaller, more focused modules?**
  _Cohesion score 0.05121951219512195 - nodes in this community are weakly interconnected._
- **Should `@nestjs/authentication recipes` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._
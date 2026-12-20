# Graph Report - belajar-nest  (2026-12-20)

## Corpus Check
- 66 files · ~24,057 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 15 file(s) not represented in the graph (top: (none) 12, .example 1, .ico 1)

## Summary
- 518 nodes · 694 edges · 37 communities (27 shown, 10 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `28fd89c3`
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
- IssuesService
- app.e2e-spec.ts
- oxlint@^1.58.0
- prettier@^3.4.2
- ProjectsService
- drizzle-kit
- source-map-support@^0.5.21
- d.types.ts
- @types/pg@^8.23.1

## God Nodes (most connected - your core abstractions)
1. `@nestjs/common` - 22 edges
2. `compilerOptions` - 20 edges
3. `scripts` - 19 edges
4. `compilerOptions` - 16 edges
5. `Database` - 12 edges
6. `@nestjs/authentication recipes` - 12 edges
7. `HTTP details` - 12 edges
8. `AppModule` - 10 edges
9. `Structure: where code goes, how to organize modules, what to avoid` - 10 edges
10. `@nestjs/authorization recipes` - 10 edges

## Surprising Connections (you probably didn't know these)
- `Schema and relations` --references--> `Database`  [INFERRED]
  backend/.claude/skills/nestjs-data/references/data.md → backend/src/db/schema.ts
- `Rules that save debugging time` --references--> `AppModule`  [INFERRED]
  backend/.claude/skills/nestjs-testing/SKILL.md → backend/src/app.module.ts
- `Modules and features` --references--> `AppModule`  [INFERRED]
  backend/.claude/skills/nestjs-feature/references/structure.md → backend/src/app.module.ts
- `The shape of a feature` --references--> `AppModule`  [INFERRED]
  backend/.claude/skills/nestjs-feature/SKILL.md → backend/src/app.module.ts
- `Rate limiting, per user` --references--> `AppModule`  [INFERRED]
  backend/.claude/skills/nestjs-production/references/production.md → backend/src/app.module.ts

## Import Cycles
- None detected.

## Communities (37 total, 10 thin omitted)

### Community 0 - "app.module.ts"
Cohesion: 0.07
Nodes (21): NestJS, Production data: NestJS Observe, drizzle-orm@^0.45.4, AppController, ObserveInstrument, ObserveModule, AppService, CommentsController (+13 more)

### Community 1 - "frontend/package.json"
Cohesion: 0.06
Nodes (37): eslintConfig, nextConfig, dependencies, next@16.5.3, react@19.3.1, react-dom@19.3.1, devDependencies, eslint@^10 (+29 more)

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
Cohesion: 0.11
Nodes (18): dependencies, @nestjs/common@^12.0.1, @nestjs/config@^12.1.1, @nestjs/core@^12.0.1, @nestjs/drizzle@^0.0.2, @nestjs/observe@^0.3.0, @nestjs/platform-express@^12.0.1, reflect-metadata@^0.2.2 (+10 more)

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
Nodes (17): devDependencies, @nestjs/cli@^12.0.0, @nestjs/mau@^0.2.6, @nestjs/schematics@^12.0.0, oxlint-tsgolint@^7.0.2001, @types/express@^5.0.0, @types/node@^24.0.0, vite@^8.0.0 (+9 more)

### Community 12 - "Testing recipes"
Cohesion: 0.14
Nodes (12): A unit test with the container, Databases, End to end, Policies and services with the real authorization, Replacing a global guard, Server-Sent Events, Testing recipes, Pick the level (+4 more)

### Community 13 - "@nestjs/common"
Cohesion: 0.18
Nodes (5): UsersController, uuid, UsersModule, UsersService, @nestjs/common

### Community 14 - "backend/README.md"
Cohesion: 0.18
Nodes (10): Compile and run the project, Deployment, Description, License, Observability, Project setup, Resources, Run tests (+2 more)

### Community 15 - "posts.controller.ts"
Cohesion: 0.16
Nodes (6): PostsController, statusSchema, uuid, PostsModule, PostsService, PostStatus

### Community 16 - "backend/package.json"
Cohesion: 0.17
Nodes (11): author, description, @types/supertest@^7.0.0, typescript@^6.0.2, license, name, private, type (+3 more)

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

### Community 26 - "IssuesService"
Cohesion: 0.17
Nodes (4): IssuesController, uuid, IssuesModule, IssuesService

### Community 27 - "app.e2e-spec.ts"
Cohesion: 0.40
Nodes (4): @nestjs/testing@^12.0.1, supertest@^7.0.0, @nestjs/testing, supertest

### Community 30 - "ProjectsService"
Cohesion: 0.10
Nodes (5): Database, ProjectsController, uuid, ProjectsModule, ProjectsService

## Knowledge Gaps
- **1 isolated node(s):** `./tsconfig.json`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 267 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `AppModule` connect `AppModule` to `app.module.ts`, `app.e2e-spec.ts`, `Testing recipes`?**
  _High betweenness centrality (0.166) - this node is a cross-community bridge._
- **What connects `./tsconfig.json` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `app.module.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06693877551020408 - nodes in this community are weakly interconnected._
- **Why does `@nestjs/common` connect `@nestjs/common` to `app.module.ts`, `dependencies`, `posts.controller.ts`, `backend/package.json`, `IssuesService`, `app.e2e-spec.ts`, `ProjectsService`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **Should `frontend/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05656565656565657 - nodes in this community are weakly interconnected._
- **Why does `Adding a feature to a NestJS app` connect `AppModule` to `Structure: where code goes, how to organize modules, what to avoid`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Should `AppModule` be split into smaller, more focused modules?**
  _Cohesion score 0.05121951219512195 - nodes in this community are weakly interconnected._
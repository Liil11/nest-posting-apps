import { Client } from 'pg';

// Automatically load backend/.env when run directly via `node scripts/seed.mjs`
try {
  process.loadEnvFile(new URL('../.env', import.meta.url));
} catch {
  // Ignore if .env does not exist; fall back to environment or default URL
}

const DATABASE_URL =
  process.env.DATABASE_URL ??
  'postgresql://postgres:postgres@localhost:5432/issue_tracker';

const sampleUsers = [
  {
    email: 'alice@example.com',
    name: 'Alice Johnson',
    avatarUrl: 'https://api.dicebear.com/9.x/initials/svg?seed=AJ',
  },
  {
    email: 'bob@example.com',
    name: 'Bob Pratama',
    avatarUrl: 'https://api.dicebear.com/9.x/initials/svg?seed=BP',
  },
  {
    email: 'clara@example.com',
    name: 'Clara Santoso',
    avatarUrl: 'https://api.dicebear.com/9.x/initials/svg?seed=CS',
  },
];

const sampleProjects = [
  {
    key: 'CORE',
    name: 'Core Platform',
    description: 'NestJS v12 API, PostgreSQL schema, and real-time gateways.',
  },
  {
    key: 'WEB',
    name: 'Web Application',
    description: 'Next.js App Router frontend, Kanban board, and post feed.',
  },
];

async function seed() {
  const client = new Client({ connectionString: DATABASE_URL });
  await client.connect();

  try {
    await client.query('BEGIN');

    // 1. Seed users (idempotent by email)
    const usersByEmail = new Map();
    for (const user of sampleUsers) {
      const result = await client.query(
        `
        INSERT INTO users (email, name, avatar_url)
        VALUES ($1, $2, $3)
        ON CONFLICT (email) DO UPDATE
          SET name = EXCLUDED.name,
              avatar_url = EXCLUDED.avatar_url,
              updated_at = NOW()
        RETURNING id, email, name
        `,
        [user.email, user.name, user.avatarUrl],
      );
      usersByEmail.set(user.email, result.rows[0]);
    }

    // 2. Seed projects (idempotent by key)
    const projectsByKey = new Map();
    for (const project of sampleProjects) {
      const result = await client.query(
        `
        INSERT INTO projects (key, name, description)
        VALUES ($1, $2, $3)
        ON CONFLICT (key) DO UPDATE
          SET name = EXCLUDED.name,
              description = EXCLUDED.description,
              updated_at = NOW()
        RETURNING id, key, name
        `,
        [project.key, project.name, project.description],
      );
      projectsByKey.set(project.key, result.rows[0]);
    }

    const alice = usersByEmail.get('alice@example.com');
    const bob = usersByEmail.get('bob@example.com');
    const clara = usersByEmail.get('clara@example.com');
    const coreProject = projectsByKey.get('CORE');
    const webProject = projectsByKey.get('WEB');

    // 3. Seed posts (idempotent by slug)
    const samplePosts = [
      {
        title: 'Welcome to Issue Tracker & Team Updates',
        slug: 'welcome-to-issue-tracker',
        excerpt: 'Kickoff notes for our NestJS v12 + Next.js collaborative workspace.',
        content:
          'We have set up the initial NestJS v12 backend with Drizzle ORM and PostgreSQL, alongside a Next.js App Router frontend. Use posts to share release notes, architecture decisions, and sprint summaries.',
        status: 'published',
        authorId: alice.id,
        projectId: coreProject.id,
        publishedAt: new Date(),
      },
      {
        title: 'Database Architecture with Drizzle ORM',
        slug: 'database-architecture-drizzle-orm',
        excerpt: 'Why we chose @nestjs/drizzle with PostgreSQL for type-safe queries.',
        content:
          'Our schema models users, projects, issues, comments, and posts in PostgreSQL using Drizzle enums and foreign-key cascades. Migrations are managed through drizzle-kit.',
        status: 'published',
        authorId: bob.id,
        projectId: coreProject.id,
        publishedAt: new Date(),
      },
      {
        title: 'Designing the Real-Time Kanban Board UI',
        slug: 'designing-realtime-kanban-ui',
        excerpt: 'Planned drag-and-drop interactions and optimistic updates in Next.js.',
        content:
          'Draft specification for column ordering via integer positions, instant optimistic state updates, and WebSocket event syncing across active collaborators.',
        status: 'draft',
        authorId: clara.id,
        projectId: webProject.id,
        publishedAt: null,
      },
      {
        title: 'Q1 Engineering Changelog',
        slug: 'q1-engineering-changelog',
        excerpt: 'Standalone team update covering tooling and developer experience.',
        content:
          'Highlights include Vitest for unit/e2e testing, Oxlint for fast type-aware linting, and Graphify for codebase navigation.',
        status: 'published',
        authorId: alice.id,
        projectId: null,
        publishedAt: new Date(),
      },
    ];

    const seededPosts = [];
    for (const post of samplePosts) {
      const result = await client.query(
        `
        INSERT INTO posts (title, slug, content, excerpt, status, author_id, project_id, published_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        ON CONFLICT (slug) DO UPDATE
          SET title = EXCLUDED.title,
              content = EXCLUDED.content,
              excerpt = EXCLUDED.excerpt,
              status = EXCLUDED.status,
              project_id = EXCLUDED.project_id,
              published_at = EXCLUDED.published_at,
              updated_at = NOW()
        RETURNING id, slug
        `,
        [
          post.title,
          post.slug,
          post.content,
          post.excerpt,
          post.status,
          post.authorId,
          post.projectId,
          post.publishedAt,
        ],
      );
      seededPosts.push(result.rows[0]);
    }

    // 4. Seed sample issues (idempotent by project_id + number)
    const sampleIssues = [
      {
        projectId: coreProject.id,
        number: 1,
        title: 'Implement Posts CRUD module with Zod validation',
        description: 'Expose GET/POST/PATCH/DELETE endpoints under /posts.',
        status: 'in_progress',
        priority: 'high',
        position: 0,
        assigneeId: bob.id,
        reporterId: alice.id,
      },
      {
        projectId: coreProject.id,
        number: 2,
        title: 'Add authentication & session guards',
        description: 'Set up @nestjs/authentication for protected mutations.',
        status: 'todo',
        priority: 'urgent',
        position: 0,
        assigneeId: alice.id,
        reporterId: alice.id,
      },
      {
        projectId: webProject.id,
        number: 1,
        title: 'Build posts feed page in Next.js',
        description: 'Fetch published posts from NestJS API with Server Components.',
        status: 'backlog',
        priority: 'medium',
        position: 0,
        assigneeId: clara.id,
        reporterId: bob.id,
      },
    ];

    const seededIssues = [];
    for (const issue of sampleIssues) {
      const result = await client.query(
        `
        INSERT INTO issues (
          project_id, number, title, description, status, priority, position, assignee_id, reporter_id
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        ON CONFLICT (project_id, number) DO UPDATE
          SET title = EXCLUDED.title,
              description = EXCLUDED.description,
              status = EXCLUDED.status,
              priority = EXCLUDED.priority,
              position = EXCLUDED.position,
              assignee_id = EXCLUDED.assignee_id,
              updated_at = NOW()
        RETURNING id, title
        `,
        [
          issue.projectId,
          issue.number,
          issue.title,
          issue.description,
          issue.status,
          issue.priority,
          issue.position,
          issue.assigneeId,
          issue.reporterId,
        ],
      );
      seededIssues.push(result.rows[0]);
    }

    // 5. Seed initial comment linked to the first thread & issue if none exists
    const firstIssue = seededIssues[0];
    const firstPost = seededPosts[0];
    if (firstIssue && firstPost) {
      const existingComments = await client.query(
        'SELECT COUNT(*)::int AS count FROM comments WHERE post_id = $1 OR issue_id = $2',
        [firstPost.id, firstIssue.id],
      );
      if (existingComments.rows[0].count === 0) {
        await client.query(
          `
          INSERT INTO comments (post_id, issue_id, author_id, body)
          VALUES ($1, $2, $3, $4)
          `,
          [
            firstPost.id,
            firstIssue.id,
            clara.id,
            'Schema and seed script are ready — moving on to #CORE-1 CRUD endpoints next.',
          ],
        );
      }
    }

    await client.query('COMMIT');

    const counts = await client.query(`
      SELECT
        (SELECT COUNT(*)::int FROM users) AS users,
        (SELECT COUNT(*)::int FROM projects) AS projects,
        (SELECT COUNT(*)::int FROM posts) AS posts,
        (SELECT COUNT(*)::int FROM issues) AS issues,
        (SELECT COUNT(*)::int FROM comments) AS comments
    `);

    console.log('Database seeded successfully:', counts.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    if (error && error.code === '42P01') {
      console.error(
        'Tables do not exist yet. Run `npm run db:push` inside backend/ first.',
      );
    }
    throw error;
  } finally {
    await client.end();
  }
}

seed().catch((error) => {
  console.error('Seed failed:', error.message ?? error);
  process.exitCode = 1;
});

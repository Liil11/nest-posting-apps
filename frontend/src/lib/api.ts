import {
  AI_COMPANION_EMAIL,
  AI_COMPANION_MODEL,
  extractIssueCodes,
} from '@/lib/mentions';
import type {
  AiRespondResult,
  AiStatus,
  CommentRecord,
  EnrichedIssue,
  Issue,
  IssuePriority,
  IssueStatus,
  PostRecord,
  PostStatus,
  Project,
  ThreadComment,
  ThreadItem,
  TrackerDataset,
  User,
} from '@/types/tracker';

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

const FALLBACK_USER: User = {
  id: '00000000-0000-4000-8000-000000000000',
  email: 'team@example.com',
  name: 'Team Member',
  avatarUrl: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const DEFAULT_AI_STATUS: AiStatus = {
  configured: false,
  model: AI_COMPANION_MODEL,
  handles: ['@ai', '@gemini'],
  companion: {
    name: 'Gemini AI',
    email: AI_COMPANION_EMAIL,
  },
};

function buildDataset(
  users: User[],
  projects: Project[],
  issues: Issue[],
  posts: PostRecord[],
  comments: CommentRecord[],
  aiStatus: AiStatus,
  source: 'api' | 'fallback',
  error?: string,
): TrackerDataset {
  const userMap = new Map(users.map((u) => [u.id, u]));
  const projectMap = new Map(projects.map((p) => [p.id, p]));

  const enrichedIssues: EnrichedIssue[] = issues.map((issue) => {
    const project = projectMap.get(issue.projectId) ?? null;
    const prefix = project?.key ?? 'ISS';
    return {
      ...issue,
      code: `${prefix}-${issue.number}`,
      project,
      assignee: issue.assigneeId ? (userMap.get(issue.assigneeId) ?? null) : null,
      reporter: issue.reporterId ? (userMap.get(issue.reporterId) ?? null) : null,
    };
  });

  const issueById = new Map(enrichedIssues.map((i) => [i.id, i]));
  const issuesByProject = new Map<string, EnrichedIssue[]>();
  for (const issue of enrichedIssues) {
    const list = issuesByProject.get(issue.projectId) ?? [];
    list.push(issue);
    issuesByProject.set(issue.projectId, list);
  }

  const commentsByPost = new Map<string, ThreadComment[]>();
  const orphanCommentsByProject = new Map<string, ThreadComment[]>();

  for (const comment of comments) {
    const issue = comment.issueId ? issueById.get(comment.issueId) : undefined;
    const author = userMap.get(comment.authorId) ?? users[0] ?? FALLBACK_USER;
    const mentioned = new Set(extractIssueCodes(comment.body));
    if (issue) mentioned.add(issue.code);

    const threadComment: ThreadComment = {
      id: comment.id,
      body:
        issue && !comment.body.includes(`#${issue.code}`)
          ? `${comment.body} #${issue.code}`
          : comment.body,
      author,
      createdAt: comment.createdAt,
      mentionedIssueCodes: Array.from(mentioned),
      sourceIssueCode: issue?.code,
    };

    if (comment.postId) {
      const list = commentsByPost.get(comment.postId) ?? [];
      list.push(threadComment);
      commentsByPost.set(comment.postId, list);
    } else if (issue) {
      const list = orphanCommentsByProject.get(issue.projectId) ?? [];
      list.push(threadComment);
      orphanCommentsByProject.set(issue.projectId, list);
    }
  }

  const usedProjectComments = new Set<string>();

  const threads: ThreadItem[] = posts.map((post, index) => {
    const author = userMap.get(post.authorId) ?? users[0] ?? FALLBACK_USER;
    const project = post.projectId
      ? (projectMap.get(post.projectId) ?? null)
      : null;
    const mentioned = new Set(extractIssueCodes(post.content));

    if (mentioned.size === 0 && post.projectId) {
      const projectIssues = issuesByProject.get(post.projectId) ?? [];
      for (const issue of projectIssues.slice(0, 2)) {
        mentioned.add(issue.code);
      }
    }

    const directComments = commentsByPost.get(post.id) ?? [];
    let legacyComments: ThreadComment[] = [];
    if (post.projectId && !usedProjectComments.has(post.projectId)) {
      legacyComments = orphanCommentsByProject.get(post.projectId) ?? [];
      usedProjectComments.add(post.projectId);
    }

    const threadComments = [...directComments, ...legacyComments];
    for (const c of threadComments) {
      for (const code of c.mentionedIssueCodes) {
        mentioned.add(code);
      }
    }

    return {
      id: post.id,
      title: post.title,
      content: post.content,
      status: post.status,
      author,
      project,
      createdAt: post.publishedAt ?? post.createdAt,
      mentionedIssueCodes: Array.from(mentioned),
      comments: threadComments,
      likes: Math.max(1, 5 - index),
      liked: false,
    };
  });

  return {
    users,
    projects,
    issues: enrichedIssues,
    threads,
    aiStatus,
    source,
    apiUrl: API_BASE_URL,
    error,
  };
}

function getFallbackDataset(error: string): TrackerDataset {
  const now = Date.now();
  const minsAgo = (m: number) => new Date(now - m * 60_000).toISOString();

  const users: User[] = [
    {
      id: 'u-alice',
      email: 'alice@example.com',
      name: 'Alice Johnson',
      avatarUrl: null,
      createdAt: minsAgo(600),
      updatedAt: minsAgo(600),
    },
    {
      id: 'u-bob',
      email: 'bob@example.com',
      name: 'Bob Pratama',
      avatarUrl: null,
      createdAt: minsAgo(580),
      updatedAt: minsAgo(580),
    },
    {
      id: 'u-clara',
      email: 'clara@example.com',
      name: 'Clara Santoso',
      avatarUrl: null,
      createdAt: minsAgo(560),
      updatedAt: minsAgo(560),
    },
  ];

  const projects: Project[] = [
    {
      id: 'p-core',
      key: 'CORE',
      name: 'Core Platform',
      description: 'NestJS v12 API, PostgreSQL schema, and real-time gateways.',
      createdAt: minsAgo(500),
      updatedAt: minsAgo(500),
    },
    {
      id: 'p-web',
      key: 'WEB',
      name: 'Web Application',
      description: 'Next.js App Router frontend and thread workspace.',
      createdAt: minsAgo(480),
      updatedAt: minsAgo(480),
    },
  ];

  const issues: Issue[] = [
    {
      id: 'i-1',
      projectId: 'p-core',
      number: 1,
      title: 'Implement Posts CRUD module with Zod validation',
      description: 'Expose GET/POST/PATCH/DELETE endpoints under /posts.',
      status: 'in_progress',
      priority: 'high',
      position: 0,
      assigneeId: 'u-bob',
      reporterId: 'u-alice',
      createdAt: minsAgo(300),
      updatedAt: minsAgo(120),
    },
    {
      id: 'i-2',
      projectId: 'p-core',
      number: 2,
      title: 'Add authentication & session guards',
      description: 'Set up @nestjs/authentication for protected mutations.',
      status: 'todo',
      priority: 'urgent',
      position: 1,
      assigneeId: 'u-alice',
      reporterId: 'u-alice',
      createdAt: minsAgo(260),
      updatedAt: minsAgo(100),
    },
    {
      id: 'i-3',
      projectId: 'p-web',
      number: 1,
      title: 'Build threads feed & issue mentions in Next.js',
      description:
        'Allow teams to discuss updates and mention #KEY-NUM issues inline.',
      status: 'in_review',
      priority: 'medium',
      position: 0,
      assigneeId: 'u-clara',
      reporterId: 'u-bob',
      createdAt: minsAgo(200),
      updatedAt: minsAgo(45),
    },
  ];

  const posts: PostRecord[] = [
    {
      id: 'post-1',
      title: 'Welcome to ThreadTrack & Sprint Kickoff',
      slug: 'welcome-to-issue-tracker',
      excerpt: 'Kickoff notes for our NestJS v12 + Next.js workspace.',
      content:
        'Backend CRUD routes are live on NestJS v12 + Drizzle. Next up we are finishing #CORE-1 and planning auth guards in #CORE-2. Drop your notes or mention any blocking issue in the replies below!',
      status: 'published',
      authorId: 'u-alice',
      projectId: 'p-core',
      publishedAt: minsAgo(90),
      createdAt: minsAgo(90),
      updatedAt: minsAgo(90),
    },
    {
      id: 'post-2',
      title: 'Threads-style UI & Inline Issue Mentions',
      slug: 'threads-ui-inline-mentions',
      excerpt: 'Discussing conversation threads linked with trackable issues.',
      content:
        'Shipping the first pass of #WEB-1 today — try typing # in the composer or any reply box to mention an issue directly inside a thread.',
      status: 'published',
      authorId: 'u-clara',
      projectId: 'p-web',
      publishedAt: minsAgo(35),
      createdAt: minsAgo(35),
      updatedAt: minsAgo(35),
    },
  ];

  const comments: CommentRecord[] = [
    {
      id: 'c-1',
      postId: 'post-1',
      issueId: 'i-1',
      authorId: 'u-clara',
      body: 'Schema and seed script are ready — #CORE-1 CRUD endpoints are wired up.',
      createdAt: minsAgo(55),
      updatedAt: minsAgo(55),
    },
  ];

  return buildDataset(
    users,
    projects,
    issues,
    posts,
    comments,
    DEFAULT_AI_STATUS,
    'fallback',
    error,
  );
}

async function requestJson<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...init.headers,
    },
    cache: 'no-store',
  });

  if (!res.ok) {
    let detail = `${init.method ?? 'GET'} ${path} failed (${res.status})`;
    try {
      const payload = (await res.json()) as { message?: string | string[] };
      if (Array.isArray(payload.message)) {
        detail = payload.message.join(', ');
      } else if (typeof payload.message === 'string') {
        detail = payload.message;
      }
    } catch {
      // ignore non-JSON error body
    }
    throw new Error(detail);
  }

  return (await res.json()) as T;
}

export async function loadTrackerDataset(): Promise<TrackerDataset> {
  try {
    const [users, projects, issues, posts, comments, aiStatus] =
      await Promise.all([
        requestJson<User[]>('/users'),
        requestJson<Project[]>('/projects'),
        requestJson<Issue[]>('/issues'),
        requestJson<PostRecord[]>('/posts'),
        requestJson<CommentRecord[]>('/comments'),
        requestJson<AiStatus>('/ai/status').catch(() => DEFAULT_AI_STATUS),
      ]);
    return buildDataset(
      users,
      projects,
      issues,
      posts,
      comments,
      aiStatus,
      'api',
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to reach NestJS backend';
    return getFallbackDataset(message);
  }
}

export function requestAiReplyApi(
  postId: string,
  prompt?: string,
): Promise<AiRespondResult> {
  return requestJson<AiRespondResult>('/ai/respond', {
    method: 'POST',
    body: JSON.stringify({ postId, ...(prompt ? { prompt } : {}) }),
  });
}

export function createPostApi(payload: {
  title: string;
  content: string;
  authorId: string;
  projectId?: string | null;
  status?: PostStatus;
}): Promise<PostRecord> {
  return requestJson<PostRecord>('/posts', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updatePostApi(
  id: string,
  payload: { title?: string; content?: string; status?: PostStatus },
): Promise<PostRecord> {
  return requestJson<PostRecord>(`/posts/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deletePostApi(id: string): Promise<PostRecord> {
  return requestJson<PostRecord>(`/posts/${id}`, {
    method: 'DELETE',
  });
}

export function createCommentApi(payload: {
  body: string;
  authorId: string;
  postId?: string | null;
  issueId?: string | null;
}): Promise<CommentRecord> {
  return requestJson<CommentRecord>('/comments', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateCommentApi(
  id: string,
  body: string,
): Promise<CommentRecord> {
  return requestJson<CommentRecord>(`/comments/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ body }),
  });
}

export function deleteCommentApi(id: string): Promise<CommentRecord> {
  return requestJson<CommentRecord>(`/comments/${id}`, {
    method: 'DELETE',
  });
}

export function createIssueApi(payload: {
  projectId: string;
  title: string;
  description?: string | null;
  status?: IssueStatus;
  priority?: IssuePriority;
  reporterId?: string | null;
}): Promise<Issue> {
  return requestJson<Issue>('/issues', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateIssueApi(
  id: string,
  payload: { status?: IssueStatus; priority?: IssuePriority; title?: string },
): Promise<Issue> {
  return requestJson<Issue>(`/issues/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

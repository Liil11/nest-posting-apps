export type IssueStatus =
  | 'backlog'
  | 'todo'
  | 'in_progress'
  | 'in_review'
  | 'done';

export type IssuePriority = 'low' | 'medium' | 'high' | 'urgent';

export type PostStatus = 'draft' | 'published' | 'archived';

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  key: string;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Issue {
  id: string;
  projectId: string;
  number: number;
  title: string;
  description: string | null;
  status: IssueStatus;
  priority: IssuePriority;
  position: number;
  assigneeId: string | null;
  reporterId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface EnrichedIssue extends Issue {
  code: string; // e.g. "CORE-1"
  project: Project | null;
  assignee: User | null;
  reporter: User | null;
}

export interface CommentRecord {
  id: string;
  issueId: string | null;
  postId: string | null;
  authorId: string;
  body: string;
  createdAt: string;
  updatedAt: string;
}

export interface PostRecord {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string | null;
  status: PostStatus;
  authorId: string;
  projectId: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ThreadComment {
  id: string;
  body: string;
  author: User;
  createdAt: string;
  mentionedIssueCodes: string[];
  sourceIssueCode?: string;
}

export interface ThreadItem {
  id: string;
  title: string;
  content: string;
  status: PostStatus;
  author: User;
  project: Project | null;
  createdAt: string;
  mentionedIssueCodes: string[];
  comments: ThreadComment[];
  likes: number;
  liked?: boolean;
}

export interface AiStatus {
  configured: boolean;
  model: string;
  handles: string[];
  companion: {
    name: string;
    email: string;
  };
}

export interface AiRespondResult {
  comment: CommentRecord;
  author: User;
  model: string;
}

export interface TrackerDataset {
  users: User[];
  projects: Project[];
  issues: EnrichedIssue[];
  threads: ThreadItem[];
  aiStatus: AiStatus;
  source: 'api' | 'fallback';
  apiUrl: string;
  error?: string;
}

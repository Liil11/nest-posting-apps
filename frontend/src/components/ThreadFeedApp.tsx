'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Avatar } from '@/components/Avatar';
import { IssueModal } from '@/components/IssueModal';
import { MentionTextarea } from '@/components/MentionTextarea';
import { ThreadCard } from '@/components/ThreadCard';
import {
  createCommentApi,
  createIssueApi,
  createPostApi,
  deleteCommentApi,
  deletePostApi,
  loadTrackerDataset,
  requestAiReplyApi,
  updateCommentApi,
  updateIssueApi,
  updatePostApi,
} from '@/lib/api';
import {
  AI_COMPANION_EMAIL,
  AI_COMPANION_MODEL,
  extractIssueCodes,
  hasAiMention,
  isAiAuthor,
  STATUS_META,
} from '@/lib/mentions';
import type {
  EnrichedIssue,
  IssuePriority,
  IssueStatus,
  ThreadItem,
  TrackerDataset,
  User,
} from '@/types/tracker';

const GUEST_USER: User = {
  id: 'guest-user',
  email: 'you@example.com',
  name: 'You',
  avatarUrl: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const PREVIEW_AI_USER: User = {
  id: 'preview-gemini-ai',
  email: AI_COMPANION_EMAIL,
  name: 'Gemini AI',
  avatarUrl: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

export function ThreadFeedApp() {
  const [dataset, setDataset] = useState<TrackerDataset | null>(null);
  const [threads, setThreads] = useState<ThreadItem[]>([]);
  const [issuesList, setIssuesList] = useState<EnrichedIssue[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState<string | null>(null);
  const [thinkingThreads, setThinkingThreads] = useState<Set<string>>(
    () => new Set(),
  );

  // Filters & navigation
  const [activeProjectId, setActiveProjectId] = useState<string>('all');
  const [activeIssueCode, setActiveIssueCode] = useState<string | null>(null);
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string>('');

  // New Thread Composer state
  const [composerExpanded, setComposerExpanded] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newProjectId, setNewProjectId] = useState<string>('');
  const [creatingThread, setCreatingThread] = useState(false);
  const composerRef = useRef<HTMLDivElement>(null);

  // Quick Issue Creator state (sidebar)
  const [issueFormOpen, setIssueFormOpen] = useState(false);
  const [newIssueTitle, setNewIssueTitle] = useState('');
  const [newIssueProjectId, setNewIssueProjectId] = useState('');
  const [newIssuePriority, setNewIssuePriority] =
    useState<IssuePriority>('medium');
  const [creatingIssue, setCreatingIssue] = useState(false);

  const applyDataset = (data: TrackerDataset) => {
    setDataset(data);
    setThreads(data.threads);
    setIssuesList(data.issues);
    const firstHuman = data.users.find((u) => !isAiAuthor(u)) ?? data.users[0];
    setCurrentUserId((prev) => prev || firstHuman?.id || GUEST_USER.id);
    setNewIssueProjectId((prev) => prev || data.projects[0]?.id || '');
  };

  const refreshData = async () => {
    setLoading(true);
    setActionError(null);
    const data = await loadTrackerDataset();
    applyDataset(data);
    setLoading(false);
  };

  useEffect(() => {
    let active = true;
    loadTrackerDataset().then((data) => {
      if (!active) return;
      applyDataset(data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const isLiveApi = dataset?.source === 'api';
  const aiStatus = dataset?.aiStatus;
  const humanUsers = useMemo(
    () => (dataset?.users ?? []).filter((u) => !isAiAuthor(u)),
    [dataset?.users],
  );
  const projects = useMemo(() => dataset?.projects ?? [], [dataset?.projects]);

  const currentUser = useMemo(
    () =>
      humanUsers.find((u) => u.id === currentUserId) ??
      humanUsers[0] ??
      GUEST_USER,
    [humanUsers, currentUserId],
  );

  const issueMap = useMemo(
    () => new Map(issuesList.map((issue) => [issue.code, issue])),
    [issuesList],
  );

  const selectedIssue = useMemo(
    () => issuesList.find((i) => i.id === selectedIssueId) ?? null,
    [issuesList, selectedIssueId],
  );

  const issueMentionCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const thread of threads) {
      const codesInThread = new Set<string>(thread.mentionedIssueCodes);
      for (const comment of thread.comments) {
        for (const code of comment.mentionedIssueCodes) {
          codesInThread.add(code);
        }
      }
      for (const code of codesInThread) {
        counts.set(code, (counts.get(code) ?? 0) + 1);
      }
    }
    return counts;
  }, [threads]);

  const filteredThreads = useMemo(() => {
    return threads.filter((thread) => {
      if (activeProjectId !== 'all' && thread.project?.id !== activeProjectId) {
        return false;
      }
      if (activeIssueCode) {
        const mentionedInPost =
          thread.mentionedIssueCodes.includes(activeIssueCode);
        const mentionedInReply = thread.comments.some((c) =>
          c.mentionedIssueCodes.includes(activeIssueCode),
        );
        return mentionedInPost || mentionedInReply;
      }
      return true;
    });
  }, [threads, activeProjectId, activeIssueCode]);

  const setThreadThinking = (threadId: string, thinking: boolean) => {
    setThinkingThreads((prev) => {
      const next = new Set(prev);
      if (thinking) next.add(threadId);
      else next.delete(threadId);
      return next;
    });
  };

  const triggerAiReply = async (threadId: string, prompt?: string) => {
    setThreadThinking(threadId, true);
    setActionError(null);
    try {
      if (isLiveApi && !threadId.startsWith('local-')) {
        const { comment, author } = await requestAiReplyApi(threadId, prompt);
        const mentionedCodes = extractIssueCodes(comment.body);
        setThreads((prev) =>
          prev.map((t) =>
            t.id === threadId
              ? {
                  ...t,
                  mentionedIssueCodes: Array.from(
                    new Set([...t.mentionedIssueCodes, ...mentionedCodes]),
                  ),
                  comments: [
                    ...t.comments,
                    {
                      id: comment.id,
                      body: comment.body,
                      author,
                      createdAt: comment.createdAt,
                      mentionedIssueCodes: mentionedCodes,
                    },
                  ],
                }
              : t,
          ),
        );
      } else {
        // Offline preview response when backend isn't reachable
        const codes = extractIssueCodes(prompt ?? '');
        const issueHint =
          codes.length > 0
            ? `Regarding ${codes.map((c) => `#${c}`).join(', ')}, `
            : '';
        const previewBody = `${issueHint}start the NestJS backend with GEMINI_API_KEY in backend/.env to get live responses from ${AI_COMPANION_MODEL}.`;
        setThreads((prev) =>
          prev.map((t) =>
            t.id === threadId
              ? {
                  ...t,
                  comments: [
                    ...t.comments,
                    {
                      id: `comment-ai-${crypto.randomUUID()}`,
                      body: previewBody,
                      author: PREVIEW_AI_USER,
                      createdAt: new Date().toISOString(),
                      mentionedIssueCodes: codes,
                    },
                  ],
                }
              : t,
          ),
        );
      }
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Gemini AI failed to respond',
      );
    } finally {
      setThreadThinking(threadId, false);
    }
  };

  const handleCreateThread = async () => {
    const trimmedContent = newContent.trim();
    if (!trimmedContent || creatingThread) return;

    const title =
      newTitle.trim() ||
      trimmedContent.split('\n')[0]?.slice(0, 72) ||
      'New thread';
    const project = projects.find((p) => p.id === newProjectId) ?? null;
    const mentionedCodes = extractIssueCodes(trimmedContent);
    const shouldAskAi = hasAiMention(trimmedContent);

    setCreatingThread(true);
    setActionError(null);
    try {
      let id = `local-${crypto.randomUUID()}`;
      let createdAt = new Date().toISOString();

      if (isLiveApi) {
        const saved = await createPostApi({
          title,
          content: trimmedContent,
          authorId: currentUser.id,
          projectId: project?.id ?? null,
          status: 'published',
        });
        id = saved.id;
        createdAt = saved.publishedAt ?? saved.createdAt;
      }

      const created: ThreadItem = {
        id,
        title,
        content: trimmedContent,
        status: 'published',
        author: currentUser,
        project,
        createdAt,
        mentionedIssueCodes: mentionedCodes,
        comments: [],
        likes: 0,
        liked: false,
      };

      setThreads((prev) => [created, ...prev]);
      setNewTitle('');
      setNewContent('');
      setNewProjectId('');
      setComposerExpanded(false);

      if (shouldAskAi) {
        void triggerAiReply(id, trimmedContent);
      }
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to create thread',
      );
    } finally {
      setCreatingThread(false);
    }
  };

  const handleUpdateThread = async (
    threadId: string,
    payload: { title: string; content: string },
  ) => {
    setActionError(null);
    try {
      if (isLiveApi && !threadId.startsWith('local-')) {
        await updatePostApi(threadId, payload);
      }
      const nextMentions = extractIssueCodes(payload.content);
      setThreads((prev) =>
        prev.map((t) =>
          t.id === threadId
            ? {
                ...t,
                title: payload.title,
                content: payload.content,
                mentionedIssueCodes: Array.from(
                  new Set([
                    ...nextMentions,
                    ...t.comments.flatMap((c) => c.mentionedIssueCodes),
                  ]),
                ),
              }
            : t,
        ),
      );
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to update thread',
      );
    }
  };

  const handleDeleteThread = async (threadId: string) => {
    setActionError(null);
    try {
      if (isLiveApi && !threadId.startsWith('local-')) {
        await deletePostApi(threadId);
      }
      setThreads((prev) => prev.filter((t) => t.id !== threadId));
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to delete thread',
      );
    }
  };

  const handleToggleLike = (threadId: string) => {
    setThreads((prev) =>
      prev.map((thread) =>
        thread.id === threadId
          ? {
              ...thread,
              liked: !thread.liked,
              likes: thread.liked
                ? Math.max(0, thread.likes - 1)
                : thread.likes + 1,
            }
          : thread,
      ),
    );
  };

  const handleAddComment = async (threadId: string, body: string) => {
    setActionError(null);
    const mentionedInComment = extractIssueCodes(body);
    const firstMentionedIssue = mentionedInComment
      .map((code) => issueMap.get(code))
      .find(Boolean);
    const shouldAskAi = hasAiMention(body);

    try {
      let id = `comment-${crypto.randomUUID()}`;
      let createdAt = new Date().toISOString();

      if (isLiveApi && !threadId.startsWith('local-')) {
        const saved = await createCommentApi({
          body,
          authorId: currentUser.id,
          postId: threadId,
          issueId: firstMentionedIssue?.id ?? null,
        });
        id = saved.id;
        createdAt = saved.createdAt;
      }

      setThreads((prev) =>
        prev.map((thread) => {
          if (thread.id !== threadId) return thread;
          const mergedCodes = Array.from(
            new Set([...thread.mentionedIssueCodes, ...mentionedInComment]),
          );
          return {
            ...thread,
            mentionedIssueCodes: mergedCodes,
            comments: [
              ...thread.comments,
              {
                id,
                body,
                author: currentUser,
                createdAt,
                mentionedIssueCodes: mentionedInComment,
                sourceIssueCode: firstMentionedIssue?.code,
              },
            ],
          };
        }),
      );

      if (shouldAskAi) {
        void triggerAiReply(threadId, body);
      }
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to post comment',
      );
    }
  };

  const handleUpdateComment = async (
    threadId: string,
    commentId: string,
    body: string,
  ) => {
    setActionError(null);
    try {
      if (isLiveApi && !commentId.startsWith('comment-')) {
        await updateCommentApi(commentId, body);
      }
      const nextMentions = extractIssueCodes(body);
      setThreads((prev) =>
        prev.map((t) =>
          t.id === threadId
            ? {
                ...t,
                comments: t.comments.map((c) =>
                  c.id === commentId
                    ? { ...c, body, mentionedIssueCodes: nextMentions }
                    : c,
                ),
              }
            : t,
        ),
      );
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to update comment',
      );
    }
  };

  const handleDeleteComment = async (threadId: string, commentId: string) => {
    setActionError(null);
    try {
      if (isLiveApi && !commentId.startsWith('comment-')) {
        await deleteCommentApi(commentId);
      }
      setThreads((prev) =>
        prev.map((t) =>
          t.id === threadId
            ? { ...t, comments: t.comments.filter((c) => c.id !== commentId) }
            : t,
        ),
      );
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to delete comment',
      );
    }
  };

  const handleCreateIssue = async () => {
    const trimmed = newIssueTitle.trim();
    const project =
      projects.find((p) => p.id === newIssueProjectId) ?? projects[0];
    if (!trimmed || !project || creatingIssue) return;

    setCreatingIssue(true);
    setActionError(null);
    try {
      let enriched: EnrichedIssue;
      if (isLiveApi) {
        const saved = await createIssueApi({
          projectId: project.id,
          title: trimmed,
          priority: newIssuePriority,
          status: 'todo',
          reporterId: currentUser.id,
        });
        enriched = {
          ...saved,
          code: `${project.key}-${saved.number}`,
          project,
          assignee: null,
          reporter: currentUser,
        };
      } else {
        const maxNum = issuesList
          .filter((i) => i.projectId === project.id)
          .reduce((acc, i) => Math.max(acc, i.number), 0);
        const number = maxNum + 1;
        const now = new Date().toISOString();
        enriched = {
          id: `local-issue-${crypto.randomUUID()}`,
          projectId: project.id,
          number,
          code: `${project.key}-${number}`,
          title: trimmed,
          description: null,
          status: 'todo',
          priority: newIssuePriority,
          position: 0,
          assigneeId: null,
          reporterId: currentUser.id,
          createdAt: now,
          updatedAt: now,
          project,
          assignee: null,
          reporter: currentUser,
        };
      }

      setIssuesList((prev) => [enriched, ...prev]);
      setNewIssueTitle('');
      setIssueFormOpen(false);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to create issue',
      );
    } finally {
      setCreatingIssue(false);
    }
  };

  const handleUpdateIssueStatus = async (
    issueId: string,
    status: IssueStatus,
  ) => {
    setActionError(null);
    try {
      if (isLiveApi && !issueId.startsWith('local-issue-')) {
        await updateIssueApi(issueId, { status });
      }
      setIssuesList((prev) =>
        prev.map((i) =>
          i.id === issueId
            ? { ...i, status, updatedAt: new Date().toISOString() }
            : i,
        ),
      );
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to update issue status',
      );
    }
  };

  const focusComposerWithToken = (token?: string) => {
    setComposerExpanded(true);
    if (token) {
      setNewContent((prev) => {
        if (prev.includes(token)) return prev;
        return prev ? `${prev} ${token} ` : `${token} `;
      });
    }
    composerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-950 dark:bg-[#0a0a0a] dark:text-neutral-50">
      {/* Slim Threads-Style Left Navigation Rail (Desktop) */}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-18 flex-col items-center justify-between border-r border-neutral-200/80 bg-white/80 py-5 backdrop-blur-md md:flex dark:border-neutral-900 dark:bg-[#0a0a0a]/90">
        <button
          type="button"
          onClick={() => {
            setActiveProjectId('all');
            setActiveIssueCode(null);
          }}
          aria-label="ThreadTrack Home"
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-neutral-950 text-white transition hover:scale-105 dark:bg-white dark:text-neutral-950 cursor-pointer"
        >
          <span className="font-mono text-lg font-bold tracking-tighter">@</span>
        </button>

        <nav className="flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setActiveProjectId('all');
              setActiveIssueCode(null);
            }}
            title="All threads"
            className={`flex h-11 w-11 items-center justify-center rounded-xl transition cursor-pointer ${
              activeProjectId === 'all' && !activeIssueCode
                ? 'bg-neutral-100 text-neutral-950 dark:bg-neutral-900 dark:text-white'
                : 'text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-900 dark:hover:text-neutral-100'
            }`}
          >
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => focusComposerWithToken()}
            title="New thread"
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-neutral-100 text-neutral-900 transition hover:bg-neutral-200 dark:bg-neutral-900 dark:text-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => focusComposerWithToken('@ai')}
            title="Ask @ai (Gemini 3.5 Flash-Lite)"
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600 transition hover:bg-violet-100 dark:bg-violet-950/60 dark:text-violet-300 dark:hover:bg-violet-900/60 cursor-pointer"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2L14.6 9.4L22 12L14.6 14.6L12 22L9.4 14.6L2 12L9.4 9.4L12 2Z" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => void refreshData()}
            title="Refresh from NestJS API"
            className="flex h-11 w-11 items-center justify-center rounded-xl text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-900 dark:hover:text-neutral-100 cursor-pointer"
          >
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className={loading ? 'animate-spin' : ''}
            >
              <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
              <path d="M21 3v5h-5" />
            </svg>
          </button>
        </nav>

        <Avatar name={currentUser.name} size="sm" />
      </aside>

      {/* Main Centered Feed + Optional Right Issues Panel */}
      <div className="mx-auto flex max-w-6xl justify-center gap-8 px-4 pb-20 pt-5 md:pl-22">
        {/* Center Threads Column */}
        <main className="w-full max-w-[640px]">
          {/* Sticky Top Bar */}
          <header className="sticky top-0 z-10 -mx-2 mb-3 flex flex-wrap items-center justify-between gap-2 bg-neutral-50/90 px-2 py-2.5 backdrop-blur-md dark:bg-[#0a0a0a]/90">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-base font-semibold tracking-tight">
                Threads
              </h1>
              {dataset && (
                <span
                  title={
                    isLiveApi
                      ? `Connected to ${dataset.apiUrl}`
                      : `Preview mode (${dataset.error})`
                  }
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                    isLiveApi
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isLiveApi ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                  />
                  {isLiveApi ? 'Live API' : 'Offline Preview'}
                </span>
              )}

              {aiStatus && (
                <span
                  title={
                    aiStatus.configured
                      ? `Mention @ai or @gemini (${aiStatus.model})`
                      : 'Add GEMINI_API_KEY in backend/.env to enable @ai'
                  }
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                    aiStatus.configured
                      ? 'bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300'
                      : 'bg-neutral-200/70 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400'
                  }`}
                >
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2L14.6 9.4L22 12L14.6 14.6L12 22L9.4 14.6L2 12L9.4 9.4L12 2Z" />
                  </svg>
                  <span>
                    @ai{' '}
                    {aiStatus.configured ? '3.5 Flash-Lite' : '(no API key)'}
                  </span>
                </span>
              )}
            </div>

            {/* Active User Switcher */}
            {humanUsers.length > 0 && (
              <label className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                <span className="hidden sm:inline">Acting as</span>
                <select
                  value={currentUser.id}
                  onChange={(e) => setCurrentUserId(e.target.value)}
                  className="rounded-full border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-800 focus:border-neutral-400 focus:outline-none dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-200"
                >
                  {humanUsers.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </header>

          {/* Project & Mention Filter Bar */}
          <div className="mb-3 flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveProjectId('all')}
              className={`rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                activeProjectId === 'all'
                  ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
                  : 'border border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-400'
              }`}
            >
              All threads
            </button>
            {projects.map((project) => (
              <button
                key={project.id}
                type="button"
                onClick={() => setActiveProjectId(project.id)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                  activeProjectId === project.id
                    ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
                    : 'border border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-400'
                }`}
              >
                <span className="font-mono">{project.key}</span> · {project.name}
              </button>
            ))}

            {activeIssueCode && (
              <button
                type="button"
                onClick={() => setActiveIssueCode(null)}
                className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-3 py-1 font-mono text-xs font-semibold text-sky-800 transition hover:bg-sky-200 dark:bg-sky-950 dark:text-sky-200 cursor-pointer"
              >
                <span>#{activeIssueCode}</span>
                <span aria-hidden="true">×</span>
              </button>
            )}
          </div>

          {/* Action Error Banner */}
          {actionError && (
            <div className="mb-3 flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200">
              <span>{actionError}</span>
              <button
                type="button"
                onClick={() => setActionError(null)}
                className="font-semibold hover:underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Offline Notice Banner */}
          {dataset?.source === 'fallback' && (
            <div className="mb-3 flex items-center justify-between gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/70 px-4 py-2.5 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
              <span>
                Showing preview data because NestJS API at{' '}
                <code className="font-mono font-semibold">{dataset.apiUrl}</code>{' '}
                is unreachable.
              </span>
              <button
                type="button"
                onClick={() => void refreshData()}
                className="shrink-0 rounded-full border border-amber-300 px-2.5 py-0.5 font-medium hover:bg-amber-100 dark:border-amber-800 dark:hover:bg-amber-900/50 cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}

          {/* Main Threads Card Container */}
          <div className="overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-xs dark:border-neutral-800/90 dark:bg-[#121212]">
            {/* Inline New Thread Composer */}
            <div
              ref={composerRef}
              className="border-b border-neutral-200 px-5 py-4 dark:border-neutral-800/90"
            >
              <div className="flex gap-3.5">
                <Avatar name={currentUser.name} />
                <div className="min-w-0 flex-1">
                  {!composerExpanded ? (
                    <button
                      type="button"
                      onClick={() => setComposerExpanded(true)}
                      className="flex w-full items-center justify-between py-1.5 text-left text-sm text-neutral-400 transition hover:text-neutral-600 dark:hover:text-neutral-300 cursor-text"
                    >
                      <span>
                        What&apos;s new? Type # for issues or @ai for Gemini...
                      </span>
                      <span className="rounded-full border border-neutral-200 px-3 py-1 text-xs font-medium text-neutral-700 dark:border-neutral-800 dark:text-neutral-300">
                        Post
                      </span>
                    </button>
                  ) : (
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                          {currentUser.name}
                        </span>
                        <select
                          value={newProjectId}
                          onChange={(e) => setNewProjectId(e.target.value)}
                          className="rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 text-xs text-neutral-700 focus:outline-none dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300"
                        >
                          <option value="">No project tag</option>
                          {projects.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.key} — {p.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <input
                        type="text"
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        placeholder="Thread title (optional)"
                        className="w-full bg-transparent text-sm font-semibold text-neutral-950 placeholder:font-normal placeholder:text-neutral-400 focus:outline-none dark:text-neutral-50"
                      />

                      <MentionTextarea
                        value={newContent}
                        onChange={setNewContent}
                        issues={issuesList}
                        rows={3}
                        placeholder="Share an update — type # for issues (#CORE-1) or @ai to summon Gemini 3.5 Flash-Lite..."
                        onSubmitShortcut={() => void handleCreateThread()}
                      />

                      <div className="flex items-center justify-between pt-1">
                        <button
                          type="button"
                          onClick={() => setComposerExpanded(false)}
                          className="text-xs text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleCreateThread()}
                          disabled={!newContent.trim() || creatingThread}
                          className="rounded-full bg-neutral-950 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-35 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200 cursor-pointer disabled:cursor-not-allowed"
                        >
                          {creatingThread ? 'Posting...' : 'Post thread'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Thread Stream */}
            {loading && !dataset ? (
              <div className="space-y-4 p-5">
                {[1, 2].map((skeleton) => (
                  <div key={skeleton} className="flex animate-pulse gap-3.5">
                    <div className="h-9 w-9 rounded-full bg-neutral-200 dark:bg-neutral-800" />
                    <div className="flex-1 space-y-2.5">
                      <div className="h-3.5 w-36 rounded bg-neutral-200 dark:bg-neutral-800" />
                      <div className="h-4 w-full rounded bg-neutral-100 dark:bg-neutral-900" />
                      <div className="h-4 w-3/4 rounded bg-neutral-100 dark:bg-neutral-900" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredThreads.length === 0 ? (
              <div className="px-6 py-14 text-center">
                <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                  No threads match this filter yet.
                </p>
                <p className="mt-1 text-xs text-neutral-500">
                  Start a new conversation, mention{' '}
                  <code className="font-mono">#CORE-1</code>, or ask{' '}
                  <code className="font-mono">@ai</code>.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveProjectId('all');
                    setActiveIssueCode(null);
                  }}
                  className="mt-4 rounded-full border border-neutral-200 px-3.5 py-1.5 text-xs font-medium hover:bg-neutral-100 dark:border-neutral-800 dark:hover:bg-neutral-900 cursor-pointer"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="divide-y divide-neutral-200 dark:divide-neutral-800/90">
                {filteredThreads.map((thread) => (
                  <ThreadCard
                    key={thread.id}
                    thread={thread}
                    currentUser={currentUser}
                    issues={issuesList}
                    issueMap={issueMap}
                    aiThinking={thinkingThreads.has(thread.id)}
                    onToggleLike={handleToggleLike}
                    onAskAi={(id) =>
                      triggerAiReply(
                        id,
                        '@ai Summarize this thread and suggest the next step for any mentioned issues.',
                      )
                    }
                    onUpdateThread={handleUpdateThread}
                    onDeleteThread={handleDeleteThread}
                    onAddComment={handleAddComment}
                    onUpdateComment={handleUpdateComment}
                    onDeleteComment={handleDeleteComment}
                    onSelectIssue={(issue) => setSelectedIssueId(issue.id)}
                  />
                ))}
              </div>
            )}
          </div>
        </main>

        {/* Right Side Panel: Trackable Issues Directory (Desktop XL) */}
        <aside className="hidden w-72 shrink-0 pt-12 xl:block">
          <div className="sticky top-16 space-y-4">
            {/* AI Companion Card */}
            <div className="rounded-2xl border border-violet-200/80 bg-gradient-to-br from-violet-50/80 via-white to-sky-50/60 p-4 dark:border-violet-900/60 dark:from-violet-950/35 dark:via-[#121212] dark:to-sky-950/20">
              <div className="flex items-center gap-2.5">
                <Avatar name="Gemini AI" size="sm" isAi />
                <div>
                  <div className="text-xs font-semibold text-neutral-950 dark:text-neutral-50">
                    Gemini AI Companion
                  </div>
                  <div className="font-mono text-[10px] text-violet-600 dark:text-violet-300">
                    {aiStatus?.model ?? AI_COMPANION_MODEL}
                  </div>
                </div>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-neutral-600 dark:text-neutral-300">
                Mention <code className="font-mono font-semibold">@ai</code> or{' '}
                <code className="font-mono font-semibold">@gemini</code> in any
                thread or reply to get issue-aware help.
              </p>
              <button
                type="button"
                onClick={() => focusComposerWithToken('@ai')}
                className="mt-3 w-full rounded-full bg-violet-600 py-1.5 text-xs font-medium text-white transition hover:bg-violet-700 cursor-pointer"
              >
                Start thread with @ai
              </button>
            </div>

            {/* Mentionable Issues Card */}
            <div className="rounded-2xl border border-neutral-200 bg-white p-4 dark:border-neutral-800/90 dark:bg-[#121212]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                    Mentionable Issues
                  </h2>
                  <span className="font-mono text-[11px] text-neutral-400">
                    {issuesList.length}
                  </span>
                </div>
                {projects.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setIssueFormOpen((v) => !v)}
                    className="rounded-full border border-neutral-200 px-2 py-0.5 text-[11px] font-medium text-neutral-700 hover:bg-neutral-100 dark:border-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-900 cursor-pointer"
                  >
                    {issueFormOpen ? 'Close' : '+ New'}
                  </button>
                )}
              </div>

              {issueFormOpen && projects.length > 0 && (
                <div className="mt-3 space-y-2 rounded-xl border border-neutral-200 bg-neutral-50/70 p-2.5 dark:border-neutral-800 dark:bg-neutral-900/50">
                  <input
                    type="text"
                    value={newIssueTitle}
                    onChange={(e) => setNewIssueTitle(e.target.value)}
                    placeholder="Issue title..."
                    className="w-full rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs focus:border-neutral-400 focus:outline-none dark:border-neutral-800 dark:bg-neutral-950"
                  />
                  <div className="flex gap-1.5">
                    <select
                      value={newIssueProjectId}
                      onChange={(e) => setNewIssueProjectId(e.target.value)}
                      className="flex-1 rounded-lg border border-neutral-200 bg-white px-2 py-1 text-[11px] dark:border-neutral-800 dark:bg-neutral-950"
                    >
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.key}
                        </option>
                      ))}
                    </select>
                    <select
                      value={newIssuePriority}
                      onChange={(e) =>
                        setNewIssuePriority(e.target.value as IssuePriority)
                      }
                      className="flex-1 rounded-lg border border-neutral-200 bg-white px-2 py-1 text-[11px] dark:border-neutral-800 dark:bg-neutral-950"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCreateIssue()}
                    disabled={!newIssueTitle.trim() || creatingIssue}
                    className="w-full rounded-lg bg-neutral-950 py-1.5 text-xs font-medium text-white disabled:opacity-40 dark:bg-white dark:text-neutral-950 cursor-pointer"
                  >
                    {creatingIssue ? 'Creating...' : 'Create issue'}
                  </button>
                </div>
              )}

              <p className="mt-1.5 text-xs text-neutral-400">
                Click to inspect, update status, or mention in a thread.
              </p>

              <div className="mt-3 space-y-2">
                {issuesList.map((issue) => {
                  const status = STATUS_META[issue.status];
                  const count = issueMentionCounts.get(issue.code) ?? 0;
                  const isFiltered = activeIssueCode === issue.code;
                  return (
                    <div
                      key={issue.id}
                      className={`rounded-xl border p-2.5 transition ${
                        isFiltered
                          ? 'border-sky-400 bg-sky-50/50 dark:border-sky-700 dark:bg-sky-950/30'
                          : 'border-neutral-200/80 hover:border-neutral-300 dark:border-neutral-800 dark:hover:border-neutral-700'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedIssueId(issue.id)}
                        className="w-full text-left cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-neutral-700 dark:text-neutral-200">
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${status.dotClass}`}
                            />
                            #{issue.code}
                          </span>
                          <span className="text-[10px] text-neutral-400">
                            {count} {count === 1 ? 'thread' : 'threads'}
                          </span>
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs text-neutral-600 dark:text-neutral-300">
                          {issue.title}
                        </p>
                      </button>

                      <div className="mt-2 flex items-center gap-2 border-t border-neutral-100 pt-2 text-[11px] dark:border-neutral-800/80">
                        <button
                          type="button"
                          onClick={() =>
                            focusComposerWithToken(`#${issue.code}`)
                          }
                          className="font-medium text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white cursor-pointer"
                        >
                          + Mention
                        </button>
                        <span className="text-neutral-300 dark:text-neutral-700">
                          ·
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveIssueCode((prev) =>
                              prev === issue.code ? null : issue.code,
                            )
                          }
                          className="text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-200 cursor-pointer"
                        >
                          {isFiltered ? 'Clear filter' : 'Filter feed'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Mobile Bottom Nav Bar */}
      <nav className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-around border-t border-neutral-200 bg-white/95 py-2.5 backdrop-blur-md md:hidden dark:border-neutral-900 dark:bg-[#0a0a0a]/95">
        <button
          type="button"
          onClick={() => {
            setActiveProjectId('all');
            setActiveIssueCode(null);
          }}
          className="text-xs font-medium text-neutral-700 dark:text-neutral-200 cursor-pointer"
        >
          Feed
        </button>
        <button
          type="button"
          onClick={() => focusComposerWithToken()}
          className="rounded-full bg-neutral-950 px-4 py-1.5 text-xs font-semibold text-white dark:bg-white dark:text-neutral-950 cursor-pointer"
        >
          + New Thread
        </button>
        <button
          type="button"
          onClick={() => focusComposerWithToken('@ai')}
          className="text-xs font-semibold text-violet-600 dark:text-violet-400 cursor-pointer"
        >
          @ai
        </button>
      </nav>

      {/* Issue Quick-View Modal */}
      <IssueModal
        issue={selectedIssue}
        mentionCount={
          selectedIssue ? (issueMentionCounts.get(selectedIssue.code) ?? 0) : 0
        }
        onClose={() => setSelectedIssueId(null)}
        onFilterByIssue={(code) => setActiveIssueCode(code)}
        onUpdateStatus={handleUpdateIssueStatus}
      />
    </div>
  );
}

'use client';

import { useState } from 'react';
import { Avatar } from '@/components/Avatar';
import { IssueEmbedCard } from '@/components/IssueEmbedCard';
import { MentionText } from '@/components/MentionText';
import { MentionTextarea } from '@/components/MentionTextarea';
import { formatRelativeTime, getHandle, isAiAuthor } from '@/lib/mentions';
import type { EnrichedIssue, ThreadItem, User } from '@/types/tracker';

interface ThreadCardProps {
  thread: ThreadItem;
  currentUser: User;
  issues: EnrichedIssue[];
  issueMap: Map<string, EnrichedIssue>;
  aiThinking: boolean;
  onToggleLike: (threadId: string) => void;
  onAskAi: (threadId: string) => Promise<void>;
  onUpdateThread: (
    threadId: string,
    payload: { title: string; content: string },
  ) => Promise<void>;
  onDeleteThread: (threadId: string) => Promise<void>;
  onAddComment: (threadId: string, body: string) => Promise<void>;
  onUpdateComment: (
    threadId: string,
    commentId: string,
    body: string,
  ) => Promise<void>;
  onDeleteComment: (threadId: string, commentId: string) => Promise<void>;
  onSelectIssue: (issue: EnrichedIssue) => void;
}

export function ThreadCard({
  thread,
  currentUser,
  issues,
  issueMap,
  aiThinking,
  onToggleLike,
  onAskAi,
  onUpdateThread,
  onDeleteThread,
  onAddComment,
  onUpdateComment,
  onDeleteComment,
  onSelectIssue,
}: ThreadCardProps) {
  const [commentsOpen, setCommentsOpen] = useState(
    thread.comments.length > 0 || aiThinking,
  );
  const [replyText, setReplyText] = useState('');
  const [submittingReply, setSubmittingReply] = useState(false);

  // Thread editing
  const [editingThread, setEditingThread] = useState(false);
  const [editTitle, setEditTitle] = useState(thread.title);
  const [editContent, setEditContent] = useState(thread.content);
  const [savingThread, setSavingThread] = useState(false);

  // Comment editing
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editCommentBody, setEditCommentBody] = useState('');

  const showCommentsSection = commentsOpen || aiThinking;

  const embeddedIssues = thread.mentionedIssueCodes
    .map((code) => issueMap.get(code))
    .filter((issue): issue is EnrichedIssue => Boolean(issue));

  const submitReply = async () => {
    const trimmed = replyText.trim();
    if (!trimmed || submittingReply) return;
    setSubmittingReply(true);
    try {
      await onAddComment(thread.id, trimmed);
      setReplyText('');
      setCommentsOpen(true);
    } finally {
      setSubmittingReply(false);
    }
  };

  const saveThreadEdit = async () => {
    const trimmedContent = editContent.trim();
    const trimmedTitle = editTitle.trim();
    if (!trimmedContent || !trimmedTitle || savingThread) return;
    setSavingThread(true);
    try {
      await onUpdateThread(thread.id, {
        title: trimmedTitle,
        content: trimmedContent,
      });
      setEditingThread(false);
    } finally {
      setSavingThread(false);
    }
  };

  const saveCommentEdit = async (commentId: string) => {
    const trimmed = editCommentBody.trim();
    if (!trimmed) return;
    await onUpdateComment(thread.id, commentId, trimmed);
    setEditingCommentId(null);
    setEditCommentBody('');
  };

  const authorIsAi = isAiAuthor(thread.author);

  return (
    <article className="px-5 py-5 transition hover:bg-neutral-50/40 dark:hover:bg-neutral-900/20">
      {/* Parent Thread Row */}
      <div className="flex gap-3.5">
        {/* Left Avatar + Vertical Thread Line */}
        <div className="flex flex-col items-center">
          <Avatar name={thread.author.name} isAi={authorIsAi} />
          {showCommentsSection && (
            <div className="mt-2 w-0.5 flex-1 rounded-full bg-neutral-200 dark:bg-neutral-800" />
          )}
        </div>

        {/* Right Content Column */}
        <div className="min-w-0 flex-1 pb-1">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm">
              <span className="font-semibold text-neutral-950 dark:text-neutral-50">
                {thread.author.name}
              </span>
              <span className="text-xs text-neutral-400 dark:text-neutral-500">
                @{getHandle(thread.author)}
              </span>
              <span className="text-xs text-neutral-400">·</span>
              <time
                dateTime={thread.createdAt}
                className="text-xs text-neutral-400 dark:text-neutral-500"
              >
                {formatRelativeTime(thread.createdAt)}
              </time>
            </div>

            <div className="flex items-center gap-2">
              {thread.project && (
                <span className="rounded-full border border-neutral-200 px-2 py-0.5 font-mono text-[11px] font-medium text-neutral-600 dark:border-neutral-800 dark:text-neutral-400">
                  {thread.project.key}
                </span>
              )}
              {thread.status === 'draft' && (
                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                  Draft
                </span>
              )}
              <button
                type="button"
                onClick={() => {
                  setEditTitle(thread.title);
                  setEditContent(thread.content);
                  setEditingThread((prev) => !prev);
                }}
                className="text-[11px] text-neutral-400 transition hover:text-neutral-900 dark:hover:text-neutral-100 cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => void onDeleteThread(thread.id)}
                className="text-[11px] text-neutral-400 transition hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>

          {/* Title & Body (or Edit Form) */}
          {editingThread ? (
            <div className="mt-2 space-y-2 rounded-xl border border-neutral-200 bg-white p-3 dark:border-neutral-800 dark:bg-neutral-950">
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                placeholder="Thread title"
                className="w-full bg-transparent text-sm font-semibold text-neutral-950 focus:outline-none dark:text-neutral-50"
              />
              <MentionTextarea
                value={editContent}
                onChange={setEditContent}
                issues={issues}
                rows={3}
                compact
                onSubmitShortcut={() => void saveThreadEdit()}
              />
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setEditingThread(false)}
                  className="rounded-full px-3 py-1 text-xs text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => void saveThreadEdit()}
                  disabled={
                    savingThread || !editTitle.trim() || !editContent.trim()
                  }
                  className="rounded-full bg-neutral-950 px-3.5 py-1 text-xs font-medium text-white disabled:opacity-40 dark:bg-white dark:text-neutral-950 cursor-pointer"
                >
                  {savingThread ? 'Saving...' : 'Save'}
                </button>
              </div>
            </div>
          ) : (
            <>
              {thread.title && (
                <h3 className="mt-1.5 text-[15px] font-semibold tracking-tight text-neutral-950 dark:text-neutral-50">
                  {thread.title}
                </h3>
              )}
              <p className="mt-1 whitespace-pre-wrap text-[14.5px] leading-relaxed text-neutral-800 dark:text-neutral-200">
                <MentionText
                  text={thread.content}
                  issueMap={issueMap}
                  onSelectIssue={onSelectIssue}
                />
              </p>
            </>
          )}

          {/* Mentioned Issue Cards */}
          {embeddedIssues.length > 0 && (
            <div className="mt-3 space-y-2">
              {embeddedIssues.map((issue) => (
                <IssueEmbedCard
                  key={issue.id}
                  issue={issue}
                  onSelect={onSelectIssue}
                />
              ))}
            </div>
          )}

          {/* Threads Action Bar */}
          <div className="mt-3.5 flex flex-wrap items-center gap-4 text-xs text-neutral-500 dark:text-neutral-400">
            <button
              type="button"
              onClick={() => onToggleLike(thread.id)}
              className={`inline-flex items-center gap-1.5 rounded-full py-1 transition cursor-pointer ${
                thread.liked
                  ? 'text-rose-500 font-medium'
                  : 'hover:text-neutral-900 dark:hover:text-neutral-100'
              }`}
              aria-label="Like thread"
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill={thread.liked ? 'currentColor' : 'none'}
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
              <span>{thread.likes}</span>
            </button>

            <button
              type="button"
              onClick={() => setCommentsOpen((open) => !open)}
              className="inline-flex items-center gap-1.5 rounded-full py-1 transition hover:text-neutral-900 dark:hover:text-neutral-100 cursor-pointer"
              aria-expanded={showCommentsSection}
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
              </svg>
              <span>
                {thread.comments.length}{' '}
                {thread.comments.length === 1 ? 'reply' : 'replies'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setCommentsOpen(true);
                if (!replyText.endsWith('#')) {
                  setReplyText((prev) => (prev ? `${prev} #` : '#'));
                }
              }}
              className="inline-flex items-center gap-1 rounded-full py-1 transition hover:text-neutral-900 dark:hover:text-neutral-100 cursor-pointer"
            >
              <span className="font-mono font-semibold">#</span>
              <span>Mention issue</span>
            </button>

            <button
              type="button"
              disabled={aiThinking}
              onClick={() => {
                setCommentsOpen(true);
                void onAskAi(thread.id);
              }}
              className="inline-flex items-center gap-1 rounded-full py-1 text-violet-600 transition hover:text-violet-800 disabled:opacity-50 dark:text-violet-400 dark:hover:text-violet-200 cursor-pointer disabled:cursor-wait"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2L14.6 9.4L22 12L14.6 14.6L12 22L9.4 14.6L2 12L9.4 9.4L12 2Z" />
              </svg>
              <span>{aiThinking ? 'Gemini thinking...' : 'Ask @ai'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Per-Thread Comment Section */}
      {showCommentsSection && (
        <div className="mt-2 space-y-3">
          {thread.comments.map((comment, idx) => {
            const isEditing = editingCommentId === comment.id;
            const commentIsAi = isAiAuthor(comment.author);
            return (
              <div key={comment.id} className="flex gap-3.5">
                <div className="flex w-9 flex-col items-center">
                  <Avatar
                    name={comment.author.name}
                    size="sm"
                    isAi={commentIsAi}
                  />
                  <div
                    className={`mt-1.5 w-0.5 flex-1 rounded-full bg-neutral-200 dark:bg-neutral-800 ${
                      idx === thread.comments.length - 1 && !aiThinking
                        ? 'opacity-60'
                        : ''
                    }`}
                  />
                </div>

                <div
                  className={`min-w-0 flex-1 rounded-xl border px-3.5 py-2.5 ${
                    commentIsAi
                      ? 'border-violet-200/80 bg-violet-50/40 dark:border-violet-900/60 dark:bg-violet-950/25'
                      : 'border-neutral-100 bg-neutral-50/60 dark:border-neutral-800/80 dark:bg-neutral-900/40'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-neutral-900 dark:text-neutral-100">
                        {comment.author.name}
                      </span>
                      {commentIsAi && (
                        <span className="rounded-full bg-violet-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-violet-700 dark:bg-violet-900/60 dark:text-violet-300">
                          3.5 Flash-Lite
                        </span>
                      )}
                      <span className="text-neutral-400">·</span>
                      <span className="text-neutral-400">
                        {formatRelativeTime(comment.createdAt)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {comment.sourceIssueCode && (
                        <span className="font-mono text-[10px] text-neutral-400">
                          via #{comment.sourceIssueCode}
                        </span>
                      )}
                      {!commentIsAi && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCommentId(comment.id);
                            setEditCommentBody(comment.body);
                          }}
                          className="text-[11px] text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 cursor-pointer"
                        >
                          Edit
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          void onDeleteComment(thread.id, comment.id)
                        }
                        className="text-[11px] text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  {isEditing ? (
                    <div className="mt-2 space-y-2">
                      <MentionTextarea
                        value={editCommentBody}
                        onChange={setEditCommentBody}
                        issues={issues}
                        rows={2}
                        compact
                        onSubmitShortcut={() =>
                          void saveCommentEdit(comment.id)
                        }
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingCommentId(null)}
                          className="text-xs text-neutral-400 hover:text-neutral-700 cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => void saveCommentEdit(comment.id)}
                          className="rounded-full bg-neutral-950 px-3 py-0.5 text-xs font-medium text-white dark:bg-white dark:text-neutral-950 cursor-pointer"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-1 whitespace-pre-wrap text-[13.5px] leading-relaxed text-neutral-700 dark:text-neutral-300">
                      <MentionText
                        text={comment.body}
                        issueMap={issueMap}
                        onSelectIssue={onSelectIssue}
                      />
                    </p>
                  )}
                </div>
              </div>
            );
          })}

          {/* Gemini Thinking Row */}
          {aiThinking && (
            <div className="flex gap-3.5">
              <div className="flex w-9 flex-col items-center">
                <Avatar name="Gemini AI" size="sm" isAi />
                <div className="mt-1.5 w-0.5 flex-1 rounded-full bg-violet-200 dark:bg-violet-900" />
              </div>
              <div className="flex flex-1 items-center gap-2 rounded-xl border border-violet-200/80 bg-violet-50/40 px-3.5 py-2.5 text-xs text-violet-700 dark:border-violet-900/60 dark:bg-violet-950/25 dark:text-violet-300">
                <span className="h-2 w-2 animate-pulse rounded-full bg-violet-500" />
                <span>Gemini 3.5 Flash-Lite is drafting a reply...</span>
              </div>
            </div>
          )}

          {/* Inline Reply Composer */}
          <div className="flex gap-3.5 pt-1">
            <div className="flex w-9 flex-col items-center pt-1">
              <Avatar name={currentUser.name} size="sm" />
            </div>

            <div className="min-w-0 flex-1 rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 focus-within:border-neutral-400 dark:border-neutral-800 dark:bg-neutral-950 dark:focus-within:border-neutral-600">
              <MentionTextarea
                value={replyText}
                onChange={setReplyText}
                issues={issues}
                rows={2}
                compact
                placeholder={`Reply to ${thread.author.name.split(' ')[0]}... Type # for issues or @ai for Gemini`}
                onSubmitShortcut={() => void submitReply()}
              />
              <div className="mt-2 flex items-center justify-between border-t border-neutral-100 pt-2 dark:border-neutral-900">
                <span className="text-[11px] text-neutral-400">
                  Ctrl/⌘ + Enter to reply
                </span>
                <button
                  type="button"
                  onClick={() => void submitReply()}
                  disabled={!replyText.trim() || submittingReply}
                  className="rounded-full bg-neutral-950 px-3.5 py-1 text-xs font-medium text-white transition hover:bg-neutral-800 disabled:opacity-35 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200 cursor-pointer disabled:cursor-not-allowed"
                >
                  {submittingReply ? 'Posting...' : 'Reply'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}

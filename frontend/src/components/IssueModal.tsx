'use client';

import { useEffect } from 'react';
import { Avatar } from '@/components/Avatar';
import {
  formatRelativeTime,
  PRIORITY_META,
  STATUS_META,
} from '@/lib/mentions';
import type { EnrichedIssue, IssueStatus } from '@/types/tracker';

const STATUS_OPTIONS: IssueStatus[] = [
  'backlog',
  'todo',
  'in_progress',
  'in_review',
  'done',
];

interface IssueModalProps {
  issue: EnrichedIssue | null;
  mentionCount: number;
  onClose: () => void;
  onFilterByIssue: (code: string) => void;
  onUpdateStatus: (issueId: string, status: IssueStatus) => Promise<void>;
}

export function IssueModal({
  issue,
  mentionCount,
  onClose,
  onFilterByIssue,
  onUpdateStatus,
}: IssueModalProps) {
  useEffect(() => {
    if (!issue) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [issue, onClose]);

  if (!issue) return null;

  const status = STATUS_META[issue.status];
  const priority = PRIORITY_META[issue.priority];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Issue ${issue.code}`}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-neutral-200 bg-white p-6 shadow-2xl dark:border-neutral-800 dark:bg-neutral-950"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-semibold rounded-md bg-neutral-100 px-2 py-1 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">
              #{issue.code}
            </span>

            <select
              aria-label="Issue status"
              value={issue.status}
              onChange={(e) =>
                void onUpdateStatus(issue.id, e.target.value as IssueStatus)
              }
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium focus:outline-none cursor-pointer ${status.badgeClass}`}
            >
              {STATUS_OPTIONS.map((opt) => (
                <option
                  key={opt}
                  value={opt}
                  className="bg-white text-neutral-900 dark:bg-neutral-900 dark:text-neutral-100"
                >
                  {STATUS_META[opt].label}
                </option>
              ))}
            </select>

            <span className={`text-xs ${priority.className}`}>
              {priority.label} priority
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close issue dialog"
            className="rounded-lg p-1 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-neutral-100 cursor-pointer"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <h2 className="mt-4 text-lg font-semibold tracking-tight text-neutral-950 dark:text-neutral-50">
          {issue.title}
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
          {issue.description || 'No description provided for this issue.'}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 text-xs dark:border-neutral-800 dark:bg-neutral-900/50">
          <div>
            <div className="text-neutral-500 dark:text-neutral-400">Project</div>
            <div className="mt-1 font-medium text-neutral-900 dark:text-neutral-100">
              {issue.project ? `${issue.project.name} (${issue.project.key})` : '—'}
            </div>
          </div>
          <div>
            <div className="text-neutral-500 dark:text-neutral-400">Updated</div>
            <div className="mt-1 font-medium text-neutral-900 dark:text-neutral-100">
              {formatRelativeTime(issue.updatedAt)} ago
            </div>
          </div>
          <div>
            <div className="text-neutral-500 dark:text-neutral-400">Assignee</div>
            <div className="mt-1.5 flex items-center gap-2">
              {issue.assignee ? (
                <>
                  <Avatar name={issue.assignee.name} size="sm" />
                  <span className="font-medium text-neutral-900 dark:text-neutral-100">
                    {issue.assignee.name}
                  </span>
                </>
              ) : (
                <span className="text-neutral-500">Unassigned</span>
              )}
            </div>
          </div>
          <div>
            <div className="text-neutral-500 dark:text-neutral-400">Reporter</div>
            <div className="mt-1.5 flex items-center gap-2">
              {issue.reporter ? (
                <>
                  <Avatar name={issue.reporter.name} size="sm" />
                  <span className="font-medium text-neutral-900 dark:text-neutral-100">
                    {issue.reporter.name}
                  </span>
                </>
              ) : (
                <span className="text-neutral-500">—</span>
              )}
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <span className="text-xs text-neutral-500 dark:text-neutral-400">
            Mentioned in {mentionCount} {mentionCount === 1 ? 'thread' : 'threads'}
          </span>
          <button
            type="button"
            onClick={() => {
              onFilterByIssue(issue.code);
              onClose();
            }}
            className="rounded-full bg-neutral-950 px-4 py-2 text-xs font-medium text-white transition hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200 cursor-pointer"
          >
            View threads mentioning #{issue.code}
          </button>
        </div>
      </div>
    </div>
  );
}

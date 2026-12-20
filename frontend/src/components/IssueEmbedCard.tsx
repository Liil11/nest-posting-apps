'use client';

import { PRIORITY_META, STATUS_META } from '@/lib/mentions';
import type { EnrichedIssue } from '@/types/tracker';

interface IssueEmbedCardProps {
  issue: EnrichedIssue;
  onSelect: (issue: EnrichedIssue) => void;
}

export function IssueEmbedCard({ issue, onSelect }: IssueEmbedCardProps) {
  const status = STATUS_META[issue.status];
  const priority = PRIORITY_META[issue.priority];

  return (
    <button
      type="button"
      onClick={() => onSelect(issue)}
      className="group w-full text-left rounded-xl border border-neutral-200 bg-neutral-50/70 px-3.5 py-2.5 transition hover:border-neutral-300 hover:bg-neutral-100/80 dark:border-neutral-800 dark:bg-neutral-900/60 dark:hover:border-neutral-700 dark:hover:bg-neutral-900 cursor-pointer"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${status.dotClass}`}
            title={status.label}
          />
          <span className="font-mono text-xs font-semibold text-neutral-500 dark:text-neutral-400 shrink-0">
            {issue.code}
          </span>
          <span className="truncate text-[13px] font-medium text-neutral-900 dark:text-neutral-100 group-hover:underline">
            {issue.title}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${status.badgeClass}`}
          >
            {status.label}
          </span>
          <span className={`text-[11px] hidden sm:inline ${priority.className}`}>
            {priority.label}
          </span>
        </div>
      </div>
    </button>
  );
}

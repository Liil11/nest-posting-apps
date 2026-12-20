'use client';

import { parseMentionSegments, STATUS_META } from '@/lib/mentions';
import type { EnrichedIssue } from '@/types/tracker';

interface MentionTextProps {
  text: string;
  issueMap: Map<string, EnrichedIssue>;
  onSelectIssue: (issue: EnrichedIssue) => void;
}

export function MentionText({
  text,
  issueMap,
  onSelectIssue,
}: MentionTextProps) {
  const segments = parseMentionSegments(text);

  return (
    <>
      {segments.map((segment, idx) => {
        if (segment.type === 'text') {
          return <span key={idx}>{segment.value}</span>;
        }

        const issue = issueMap.get(segment.code);
        if (!issue) {
          return (
            <span
              key={idx}
              className="font-mono text-[13px] font-medium text-neutral-600 dark:text-neutral-300"
            >
              {segment.raw}
            </span>
          );
        }

        const status = STATUS_META[issue.status];
        return (
          <button
            key={idx}
            type="button"
            onClick={() => onSelectIssue(issue)}
            title={`${issue.code}: ${issue.title} (${status.label})`}
            className="inline-flex items-center gap-1 rounded-md border border-neutral-200 bg-neutral-100/90 px-1.5 py-0.5 mx-0.5 align-baseline font-mono text-[12px] font-medium text-neutral-900 transition hover:border-neutral-400 hover:bg-neutral-200/70 dark:border-neutral-700 dark:bg-neutral-800/90 dark:text-neutral-100 dark:hover:border-neutral-500 cursor-pointer"
          >
            <span className={`h-1.5 w-1.5 rounded-full ${status.dotClass}`} />
            <span>#{issue.code}</span>
          </button>
        );
      })}
    </>
  );
}

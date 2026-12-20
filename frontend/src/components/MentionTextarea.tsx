'use client';

import { useRef, useState } from 'react';
import { extractIssueCodes, STATUS_META } from '@/lib/mentions';
import type { EnrichedIssue } from '@/types/tracker';

interface MentionTextareaProps {
  value: string;
  onChange: (value: string) => void;
  issues: EnrichedIssue[];
  placeholder?: string;
  rows?: number;
  compact?: boolean;
  onSubmitShortcut?: () => void;
}

export function MentionTextarea({
  value,
  onChange,
  issues,
  placeholder = "Start a thread... Type # to mention an issue",
  rows = 3,
  compact = false,
  onSubmitShortcut,
}: MentionTextareaProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [mentionRange, setMentionRange] = useState<{
    start: number;
    end: number;
    query: string;
  } | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const showSuggestions = mentionRange !== null || pickerOpen;
  const query = (mentionRange?.query ?? '').toLowerCase();

  const filteredIssues = issues.filter(
    (issue) =>
      issue.code.toLowerCase().includes(query) ||
      issue.title.toLowerCase().includes(query),
  );

  const detectMentionTrigger = (text: string, cursor: number) => {
    const beforeCursor = text.slice(0, cursor);
    const match = beforeCursor.match(/(?:^|\s)#([A-Za-z0-9-]*)$/);
    if (match) {
      const hashIndex = cursor - match[1].length - 1;
      setMentionRange({
        start: hashIndex,
        end: cursor,
        query: match[1],
      });
      setPickerOpen(false);
      setActiveIndex(0);
    } else {
      setMentionRange(null);
    }
  };

  const insertIssue = (issue: EnrichedIssue) => {
    const token = `#${issue.code} `;
    let nextValue: string;
    let nextCursor: number;

    if (mentionRange) {
      nextValue =
        value.slice(0, mentionRange.start) +
        token +
        value.slice(mentionRange.end);
      nextCursor = mentionRange.start + token.length;
    } else {
      const el = textareaRef.current;
      const cursor = el?.selectionStart ?? value.length;
      const needsSpace = cursor > 0 && !/\s/.test(value[cursor - 1] ?? '');
      const prefix = needsSpace ? ' ' : '';
      nextValue = value.slice(0, cursor) + prefix + token + value.slice(cursor);
      nextCursor = cursor + prefix.length + token.length;
    }

    onChange(nextValue);
    setMentionRange(null);
    setPickerOpen(false);

    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (el) {
        el.focus();
        el.setSelectionRange(nextCursor, nextCursor);
      }
    });
  };

  const mentionedCodes = extractIssueCodes(value);

  return (
    <div className="relative">
      <textarea
        ref={textareaRef}
        value={value}
        rows={rows}
        placeholder={placeholder}
        onChange={(e) => {
          const next = e.target.value;
          onChange(next);
          detectMentionTrigger(next, e.target.selectionStart ?? next.length);
        }}
        onKeyDown={(e) => {
          if (showSuggestions && filteredIssues.length > 0) {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setActiveIndex((i) => (i + 1) % filteredIssues.length);
              return;
            }
            if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActiveIndex(
                (i) => (i - 1 + filteredIssues.length) % filteredIssues.length,
              );
              return;
            }
            if (e.key === 'Enter' || e.key === 'Tab') {
              e.preventDefault();
              const chosen = filteredIssues[activeIndex] ?? filteredIssues[0];
              if (chosen) insertIssue(chosen);
              return;
            }
            if (e.key === 'Escape') {
              e.preventDefault();
              setMentionRange(null);
              setPickerOpen(false);
              return;
            }
          }

          if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && onSubmitShortcut) {
            e.preventDefault();
            onSubmitShortcut();
          }
        }}
        className={`w-full resize-none bg-transparent text-neutral-900 placeholder:text-neutral-400 focus:outline-none dark:text-neutral-100 dark:placeholder:text-neutral-500 ${
          compact ? 'text-[13px] leading-relaxed' : 'text-[15px] leading-relaxed'
        }`}
      />

      {/* Mention picker bar & live detected chips */}
      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => {
            setPickerOpen((open) => !open);
            setMentionRange(null);
            setActiveIndex(0);
          }}
          className="inline-flex items-center gap-1 rounded-full border border-neutral-200 px-2.5 py-1 text-[11px] font-medium text-neutral-600 transition hover:border-neutral-300 hover:bg-neutral-100 hover:text-neutral-900 dark:border-neutral-800 dark:text-neutral-400 dark:hover:border-neutral-700 dark:hover:bg-neutral-900 dark:hover:text-neutral-100 cursor-pointer"
        >
          <span className="font-mono font-bold">#</span>
          <span>Mention issue</span>
        </button>

        {mentionedCodes.map((code) => (
          <span
            key={code}
            className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2 py-0.5 font-mono text-[11px] font-medium text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300"
          >
            #{code}
          </span>
        ))}
      </div>

      {/* Autocomplete / Issue Picker Popover */}
      {showSuggestions && (
        <div className="absolute left-0 right-0 z-30 mt-2 max-h-56 overflow-y-auto rounded-xl border border-neutral-200 bg-white p-1.5 shadow-xl dark:border-neutral-800 dark:bg-neutral-950">
          <div className="px-2 py-1 text-[11px] font-medium text-neutral-400">
            Mention an issue {mentionRange ? `matching "#${mentionRange.query}"` : ''}
          </div>
          {filteredIssues.length === 0 ? (
            <div className="px-2.5 py-2 text-xs text-neutral-500">
              No matching issues found.
            </div>
          ) : (
            filteredIssues.map((issue, idx) => {
              const status = STATUS_META[issue.status];
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={issue.id}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    insertIssue(issue);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition cursor-pointer ${
                    isSelected
                      ? 'bg-neutral-100 dark:bg-neutral-800'
                      : 'hover:bg-neutral-50 dark:hover:bg-neutral-900'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${status.dotClass}`}
                    />
                    <span className="font-mono font-semibold text-neutral-500 dark:text-neutral-400 shrink-0">
                      #{issue.code}
                    </span>
                    <span className="truncate text-neutral-900 dark:text-neutral-100">
                      {issue.title}
                    </span>
                  </div>
                  <span className="shrink-0 text-[11px] text-neutral-400">
                    {status.label}
                  </span>
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

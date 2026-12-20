'use client';

import { useRef, useState } from 'react';
import {
  AI_COMPANION_MODEL,
  extractIssueCodes,
  hasAiMention,
  STATUS_META,
} from '@/lib/mentions';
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

type MentionTrigger = {
  kind: 'issue' | 'ai';
  start: number;
  end: number;
  query: string;
};

const AI_OPTIONS = [
  {
    handle: '@ai',
    label: 'Gemini AI',
    description: `Ask companion (${AI_COMPANION_MODEL})`,
  },
  {
    handle: '@gemini',
    label: 'Gemini AI',
    description: `Alias for @ai (${AI_COMPANION_MODEL})`,
  },
];

export function MentionTextarea({
  value,
  onChange,
  issues,
  placeholder = 'Start a thread... Type # for issues or @ai for Gemini',
  rows = 3,
  compact = false,
  onSubmitShortcut,
}: MentionTextareaProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [mentionTrigger, setMentionTrigger] = useState<MentionTrigger | null>(
    null,
  );
  const [pickerOpen, setPickerOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const showIssueMenu = mentionTrigger?.kind === 'issue' || pickerOpen;
  const showAiMenu = mentionTrigger?.kind === 'ai';
  const query = (mentionTrigger?.query ?? '').toLowerCase();

  const filteredIssues = issues.filter(
    (issue) =>
      issue.code.toLowerCase().includes(query) ||
      issue.title.toLowerCase().includes(query),
  );

  const filteredAi = AI_OPTIONS.filter(
    (opt) =>
      opt.handle.slice(1).includes(query) ||
      opt.label.toLowerCase().includes(query),
  );

  const detectMentionTrigger = (text: string, cursor: number) => {
    const beforeCursor = text.slice(0, cursor);
    const issueMatch = beforeCursor.match(/(?:^|\s)#([A-Za-z0-9-]*)$/);
    if (issueMatch) {
      const hashIndex = cursor - issueMatch[1].length - 1;
      setMentionTrigger({
        kind: 'issue',
        start: hashIndex,
        end: cursor,
        query: issueMatch[1],
      });
      setPickerOpen(false);
      setActiveIndex(0);
      return;
    }

    const aiMatch = beforeCursor.match(/(?:^|\s)@([A-Za-z0-9-]*)$/);
    if (aiMatch) {
      const atIndex = cursor - aiMatch[1].length - 1;
      setMentionTrigger({
        kind: 'ai',
        start: atIndex,
        end: cursor,
        query: aiMatch[1],
      });
      setPickerOpen(false);
      setActiveIndex(0);
      return;
    }

    setMentionTrigger(null);
  };

  const insertToken = (token: string) => {
    const withSpace = `${token} `;
    let nextValue: string;
    let nextCursor: number;

    if (mentionTrigger) {
      nextValue =
        value.slice(0, mentionTrigger.start) +
        withSpace +
        value.slice(mentionTrigger.end);
      nextCursor = mentionTrigger.start + withSpace.length;
    } else {
      const el = textareaRef.current;
      const cursor = el?.selectionStart ?? value.length;
      const needsSpace = cursor > 0 && !/\s/.test(value[cursor - 1] ?? '');
      const prefix = needsSpace ? ' ' : '';
      nextValue =
        value.slice(0, cursor) + prefix + withSpace + value.slice(cursor);
      nextCursor = cursor + prefix.length + withSpace.length;
    }

    onChange(nextValue);
    setMentionTrigger(null);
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
  const aiTagged = hasAiMention(value);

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
          const activeListLength = showAiMenu
            ? filteredAi.length
            : showIssueMenu
              ? filteredIssues.length
              : 0;

          if (activeListLength > 0) {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setActiveIndex((i) => (i + 1) % activeListLength);
              return;
            }
            if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActiveIndex(
                (i) => (i - 1 + activeListLength) % activeListLength,
              );
              return;
            }
            if (e.key === 'Enter' || e.key === 'Tab') {
              e.preventDefault();
              if (showAiMenu) {
                const chosen = filteredAi[activeIndex] ?? filteredAi[0];
                if (chosen) insertToken(chosen.handle);
              } else if (showIssueMenu) {
                const chosen = filteredIssues[activeIndex] ?? filteredIssues[0];
                if (chosen) insertToken(`#${chosen.code}`);
              }
              return;
            }
            if (e.key === 'Escape') {
              e.preventDefault();
              setMentionTrigger(null);
              setPickerOpen(false);
              return;
            }
          }

          if (
            (e.metaKey || e.ctrlKey) &&
            e.key === 'Enter' &&
            onSubmitShortcut
          ) {
            e.preventDefault();
            onSubmitShortcut();
          }
        }}
        className={`w-full resize-none bg-transparent text-neutral-900 placeholder:text-neutral-400 focus:outline-none dark:text-neutral-100 dark:placeholder:text-neutral-500 ${
          compact
            ? 'text-[13px] leading-relaxed'
            : 'text-[15px] leading-relaxed'
        }`}
      />

      {/* Quick Mention Buttons & Detected Chips */}
      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => {
            setPickerOpen((open) => !open);
            setMentionTrigger(null);
            setActiveIndex(0);
          }}
          className="inline-flex items-center gap-1 rounded-full border border-neutral-200 px-2.5 py-1 text-[11px] font-medium text-neutral-600 transition hover:border-neutral-300 hover:bg-neutral-100 hover:text-neutral-900 dark:border-neutral-800 dark:text-neutral-400 dark:hover:border-neutral-700 dark:hover:bg-neutral-900 dark:hover:text-neutral-100 cursor-pointer"
        >
          <span className="font-mono font-bold">#</span>
          <span>Mention issue</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (!aiTagged) insertToken('@ai');
          }}
          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition cursor-pointer ${
            aiTagged
              ? 'border-violet-300 bg-violet-50 text-violet-700 dark:border-violet-800 dark:bg-violet-950/60 dark:text-violet-300'
              : 'border-neutral-200 text-neutral-600 hover:border-violet-300 hover:bg-violet-50/70 hover:text-violet-700 dark:border-neutral-800 dark:text-neutral-400 dark:hover:border-violet-800 dark:hover:bg-violet-950/40 dark:hover:text-violet-300'
          }`}
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2L14.6 9.4L22 12L14.6 14.6L12 22L9.4 14.6L2 12L9.4 9.4L12 2Z" />
          </svg>
          <span>{aiTagged ? '@ai will reply' : 'Mention @ai'}</span>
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

      {/* @ai Companion Autocomplete Popover */}
      {showAiMenu && (
        <div className="absolute left-0 right-0 z-30 mt-2 overflow-hidden rounded-xl border border-violet-200 bg-white p-1.5 shadow-xl dark:border-violet-900/70 dark:bg-neutral-950">
          <div className="px-2 py-1 text-[11px] font-medium text-violet-500">
            AI Companion
          </div>
          {filteredAi.length === 0 ? (
            <div className="px-2.5 py-2 text-xs text-neutral-500">
              Type @ai or @gemini to summon Gemini 3.5 Flash-Lite.
            </div>
          ) : (
            filteredAi.map((opt, idx) => (
              <button
                key={opt.handle}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  insertToken(opt.handle);
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition cursor-pointer ${
                  idx === activeIndex
                    ? 'bg-violet-50 dark:bg-violet-950/60'
                    : 'hover:bg-neutral-50 dark:hover:bg-neutral-900'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-sky-500 text-white">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2L14.6 9.4L22 12L14.6 14.6L12 22L9.4 14.6L2 12L9.4 9.4L12 2Z" />
                    </svg>
                  </span>
                  <span className="font-mono font-semibold text-violet-700 dark:text-violet-300">
                    {opt.handle}
                  </span>
                  <span className="text-neutral-700 dark:text-neutral-300">
                    {opt.label}
                  </span>
                </div>
                <span className="text-[11px] text-neutral-400">
                  {opt.description}
                </span>
              </button>
            ))
          )}
        </div>
      )}

      {/* #Issue Autocomplete Popover */}
      {showIssueMenu && (
        <div className="absolute left-0 right-0 z-30 mt-2 max-h-56 overflow-y-auto rounded-xl border border-neutral-200 bg-white p-1.5 shadow-xl dark:border-neutral-800 dark:bg-neutral-950">
          <div className="px-2 py-1 text-[11px] font-medium text-neutral-400">
            Mention an issue{' '}
            {mentionTrigger ? `matching "#${mentionTrigger.query}"` : ''}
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
                    insertToken(`#${issue.code}`);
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

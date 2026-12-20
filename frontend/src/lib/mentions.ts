import type { IssuePriority, IssueStatus } from '@/types/tracker';

export const AI_COMPANION_EMAIL = 'gemini@ai.local';
export const AI_COMPANION_MODEL = 'gemini-3.5-flash-lite';

const ISSUE_MENTION_REGEX = /#([A-Z][A-Z0-9]*-\d+)/g;
const AI_MENTION_DETECT_REGEX = /(?:^|\s)@(?:ai|gemini)\b/i;
const COMBINED_MENTION_REGEX = /#([A-Z][A-Z0-9]*-\d+)|@(ai|gemini)\b/gi;

export type TextSegment =
  | { type: 'text'; value: string }
  | { type: 'mention'; code: string; raw: string }
  | { type: 'ai'; raw: string };

/** Extract unique issue codes like "CORE-1" from text containing "#CORE-1". */
export function extractIssueCodes(text: string): string[] {
  const seen = new Set<string>();
  for (const match of text.matchAll(ISSUE_MENTION_REGEX)) {
    if (match[1]) seen.add(match[1]);
  }
  return Array.from(seen);
}

/** Check if text mentions the AI companion via @ai or @gemini. */
export function hasAiMention(text: string): boolean {
  return AI_MENTION_DETECT_REGEX.test(text);
}

/** Check whether a user record belongs to the Gemini AI companion. */
export function isAiAuthor(user: { email: string }): boolean {
  return user.email === AI_COMPANION_EMAIL;
}

/** Split text into plain strings, #ISSUE-123 chips, and @ai/@gemini chips. */
export function parseMentionSegments(text: string): TextSegment[] {
  const segments: TextSegment[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(COMBINED_MENTION_REGEX)) {
    const index = match.index ?? 0;
    if (index > lastIndex) {
      segments.push({ type: 'text', value: text.slice(lastIndex, index) });
    }
    if (match[1]) {
      segments.push({
        type: 'mention',
        code: match[1].toUpperCase(),
        raw: match[0],
      });
    } else if (match[2]) {
      segments.push({
        type: 'ai',
        raw: match[0],
      });
    }
    lastIndex = index + match[0].length;
  }

  if (lastIndex < text.length) {
    segments.push({ type: 'text', value: text.slice(lastIndex) });
  }

  return segments;
}

export function formatRelativeTime(isoDate: string): string {
  const date = new Date(isoDate);
  const diffMs = Date.now() - date.getTime();
  const minutes = Math.max(0, Math.floor(diffMs / 60_000));
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function getHandle(user: { name: string; email: string }): string {
  const prefix = user.email.split('@')[0];
  if (prefix) return prefix;
  return user.name.toLowerCase().replace(/\s+/g, '.');
}

export function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export const STATUS_META: Record<
  IssueStatus,
  { label: string; dotClass: string; badgeClass: string }
> = {
  backlog: {
    label: 'Backlog',
    dotClass: 'bg-neutral-400',
    badgeClass:
      'bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300',
  },
  todo: {
    label: 'To Do',
    dotClass: 'bg-sky-500',
    badgeClass: 'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300',
  },
  in_progress: {
    label: 'In Progress',
    dotClass: 'bg-amber-500',
    badgeClass:
      'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
  },
  in_review: {
    label: 'In Review',
    dotClass: 'bg-violet-500',
    badgeClass:
      'bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300',
  },
  done: {
    label: 'Done',
    dotClass: 'bg-emerald-500',
    badgeClass:
      'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  },
};

export const PRIORITY_META: Record<
  IssuePriority,
  { label: string; className: string }
> = {
  low: { label: 'Low', className: 'text-neutral-500 dark:text-neutral-400' },
  medium: { label: 'Medium', className: 'text-sky-600 dark:text-sky-400' },
  high: { label: 'High', className: 'text-amber-600 dark:text-amber-400' },
  urgent: {
    label: 'Urgent',
    className: 'text-rose-600 dark:text-rose-400 font-semibold',
  },
};

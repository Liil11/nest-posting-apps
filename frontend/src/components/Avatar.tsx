'use client';

import { getInitials } from '@/lib/mentions';

interface AvatarProps {
  name: string;
  size?: 'sm' | 'md';
  isAi?: boolean;
}

const TONES = [
  'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900',
  'bg-zinc-800 text-white dark:bg-zinc-200 dark:text-zinc-900',
  'bg-stone-800 text-white dark:bg-stone-200 dark:text-stone-900',
  'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900',
];

function toneFor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) % TONES.length;
  }
  return TONES[Math.abs(hash) % TONES.length];
}

export function Avatar({ name, size = 'md', isAi = false }: AvatarProps) {
  const dims = size === 'sm' ? 'h-7 w-7 text-[11px]' : 'h-9 w-9 text-xs';

  if (isAi) {
    return (
      <div
        aria-hidden="true"
        className={`${dims} shrink-0 rounded-full bg-gradient-to-br from-indigo-500 via-violet-500 to-sky-500 text-white flex items-center justify-center shadow-xs ring-1 ring-violet-400/40 select-none`}
      >
        <svg
          width={size === 'sm' ? 14 : 17}
          height={size === 'sm' ? 14 : 17}
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M12 2L14.6 9.4L22 12L14.6 14.6L12 22L9.4 14.6L2 12L9.4 9.4L12 2Z" />
        </svg>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`${dims} ${toneFor(name)} shrink-0 rounded-full flex items-center justify-center font-semibold tracking-tight select-none ring-1 ring-black/10 dark:ring-white/15`}
    >
      {getInitials(name)}
    </div>
  );
}

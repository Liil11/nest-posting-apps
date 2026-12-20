'use client';

import { getInitials } from '@/lib/mentions';

interface AvatarProps {
  name: string;
  size?: 'sm' | 'md';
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

export function Avatar({ name, size = 'md' }: AvatarProps) {
  const dims = size === 'sm' ? 'h-7 w-7 text-[11px]' : 'h-9 w-9 text-xs';
  return (
    <div
      aria-hidden="true"
      className={`${dims} ${toneFor(name)} shrink-0 rounded-full flex items-center justify-center font-semibold tracking-tight select-none ring-1 ring-black/10 dark:ring-white/15`}
    >
      {getInitials(name)}
    </div>
  );
}

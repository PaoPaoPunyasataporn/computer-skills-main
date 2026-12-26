'use client';

import { useState } from 'react';
import { speak } from '@/lib/speak';
import { useLanguage } from '@/lib/i18n';

// Deliberately a <span role="button">, not a <button>: these are often placed
// inside a choice button, and nested <button> elements are invalid HTML and stop
// receiving clicks when the parent is disabled.
export default function Speaker({ say, size = 'md' }: { say: string; size?: 'sm' | 'md' }) {
  const { t } = useLanguage();
  const [playing, setPlaying] = useState(false);

  function play(e: React.SyntheticEvent) {
    e.stopPropagation();
    e.preventDefault();
    speak(say);
    setPlaying(true);
    setTimeout(() => setPlaying(false), 1100);
  }

  const iconSize = size === 'sm' ? 13 : 15;

  return (
    <span
      role="button"
      tabIndex={0}
      title={t.speaker.title}
      aria-label={`${t.speaker.ariaPrefix} ${say}`}
      className={`cs-spk${size === 'sm' ? ' sm' : ''}${playing ? ' playing' : ''}`}
      onClick={play}
      onMouseDown={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') play(e);
      }}
    >
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
        <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
      </svg>
    </span>
  );
}

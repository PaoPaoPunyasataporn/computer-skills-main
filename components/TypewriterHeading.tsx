'use client';

import { Fragment, useLayoutEffect, useMemo, useState } from 'react';
import { usePathname } from 'next/navigation';
import { arrivedByNavigation } from './NavMotion';

type Word = { w: string; sp: string };

// Splits into words with punctuation glued to the word before it. Whitespace is kept apart because
// an inline-block drops its own trailing space. Intl.Segmenter knows Thai word boundaries (no spaces).
function splitWords(text: string): Word[] {
  const parts =
    typeof Intl !== 'undefined' && 'Segmenter' in Intl
      ? Array.from(new Intl.Segmenter(undefined, { granularity: 'word' }).segment(text), (s) => s.segment)
      : text.split(/(\s+)/);
  const out: Word[] = [];
  for (const part of parts) {
    if (!part) continue;
    const last = out[out.length - 1];
    if (/^\s+$/.test(part)) {
      if (last) last.sp += part;
      else out.push({ w: '', sp: part });
    } else if (last && !last.sp && !/[\p{L}\p{N}]/u.test(part)) {
      last.w += part; // punctuation rides with its word
    } else {
      out.push({ w: part, sp: '' });
    }
  }
  return out;
}

const SEEN_PREFIX = 'cs_tw:';

// The reveal is a first-visit delight: only when arriving via in-app navigation, once per page per
// session, never on a cold load, never when the language is switched, never with reduced motion.
// Claims the visit (marks it seen) when it returns true.
function claimReveal(key: string): boolean {
  if (!arrivedByNavigation()) return false;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    if (sessionStorage.getItem(key)) return false;
    sessionStorage.setItem(key, '1');
    return true;
  } catch {
    return false;
  }
}

/** Page heading whose words drift up into place on first visit. (Name kept for existing imports.) */
export default function TypewriterHeading({
  text,
  as = 'h1',
  className = 'display-h1',
  style,
}: {
  text: string;
  as?: 'h1' | 'h2';
  className?: string;
  style?: React.CSSProperties;
}) {
  const pathname = usePathname() ?? '/';
  const key = SEEN_PREFIX + pathname;
  // Starts as plain text so the first client render matches the server HTML.
  const [revealed, setRevealed] = useState<string | null>(null);
  const words = useMemo(() => (revealed === text ? splitWords(text) : null), [revealed, text]);

  // Decide before the browser paints, so a navigated-to heading never flashes in full first.
  useLayoutEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (claimReveal(key)) setRevealed(text);
    // Only the page visit matters; a later language switch just shows the new text.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const Tag = as;

  if (!words) {
    return <Tag className={className} style={style}>{text}</Tag>;
  }

  const stepMs = Math.max(28, Math.min(70, Math.round(560 / words.length)));

  return (
    <Tag className={className} style={style} aria-label={text}>
      <span aria-hidden="true">
        {words.map(({ w, sp }, i) => (
          <Fragment key={i}>
            <span className="wr-word" style={{ animationDelay: `${80 + i * stepMs}ms` }}>{w}</span>
            {sp}
          </Fragment>
        ))}
      </span>
    </Tag>
  );
}

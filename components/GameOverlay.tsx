'use client';

import { useEffect, useRef, useState } from 'react';
import type { Game } from '@/lib/content';
import { useLanguage } from '@/lib/i18n';
import LanguageToggle from '@/components/LanguageToggle';
import Speaker from '@/components/Speaker';
import { playApplause } from '@/lib/sfx';

export type BossScore = { correct: number; total: number; percent: number };

// Exact pre-recorded Thai strings indexed in public/audio/manifest.json
// (verified by scripts/gen-audio-app.mjs).
const WARN_TITLE_TH = 'ออกจากแบบทดสอบ?';
const WARN_BODY_TH = 'ถ้าออกตอนนี้ ความคืบหน้าทั้งหมดจะหายไป และต้องเริ่มทำแบบทดสอบใหม่ตั้งแต่ข้อแรก การออกกลางคันไม่นับว่าผ่าน และจะไม่ได้รับใบประกาศนียบัตร';
const CONTINUE_SPEAK_TH = 'ทำต่อ ทำแบบทดสอบต่อจากข้อเดิม';
const ABANDON_SPEAK_TH = 'ออกและเริ่มใหม่ ความคืบหน้าจะหายไปทั้งหมด';

export default function GameOverlay({
  game,
  isTest = false,
  onFinish,
  onAbandon,
}: {
  game: Game;
  isTest?: boolean;
  onClose?: () => void;
  onFinish: (score?: BossScore | null, stars?: number | null) => void;
  onAbandon?: () => void;
}) {
  const { lang, t } = useLanguage();
  const [score] = useState<BossScore | null>(null);
  const [confirming, setConfirming] = useState(false);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const lessonStars = useRef<number | null>(null);

  useEffect(() => {
    function onMsg(e: MessageEvent) {
      const d = e.data;
      if (d && typeof d === 'object' && d.type === 'cs-lesson-result' && e.source === frameRef.current?.contentWindow) {
        const n = Number(d.stars);
        if (Number.isFinite(n)) lessonStars.current = Math.max(0, Math.min(3, Math.round(n)));
        return;
      }
      if (
        d && typeof d === 'object' && d.type === 'cs-boss-complete' &&
        e.origin === window.location.origin &&
        e.source === frameRef.current?.contentWindow
      ) {
        const correct = Number(d.correct);
        const total = Number(d.total);
        const percent = Number(d.percent);
        if (Number.isFinite(correct) && Number.isFinite(total) && Number.isFinite(percent)) {
          playApplause();
          onFinish({ correct, total, percent });
        }
      }
    }
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, [onFinish]);

  useEffect(() => {
    try {
      frameRef.current?.contentWindow?.postMessage({ type: 'cs-lang-change', lang }, '*');
    } catch {
      /* ignore cross-frame timing before load */
    }
  }, [lang]);

  const cleared = isTest && score !== null;

  function onExitClick() {
    if (cleared) return onFinish(score);
    if (isTest) return setConfirming(true);
    onFinish(null, lessonStars.current);
  }

  const warnSpeak = lang === 'en'
    ? `${t.overlay.warnTitle} ${t.overlay.warnLeadStrong} ${t.overlay.warnBody1} ${t.overlay.warnBody2}`
    : `${WARN_TITLE_TH} ${WARN_BODY_TH}`;

  const continueSpeak = lang === 'en'
    ? 'Continue assessment from your current question.'
    : CONTINUE_SPEAK_TH;

  const abandonSpeak = lang === 'en'
    ? 'Leave and restart. All progress will be cleared.'
    : ABANDON_SPEAK_TH;

  return (
    <div className="overlay-shell">
      <iframe
        ref={frameRef}
        src={game.file}
        title={lang === 'en' ? game.en : game.th}
        onLoad={() => {
          try {
            frameRef.current?.contentWindow?.postMessage({ type: 'cs-lang-change', lang }, '*');
          } catch {
            /* ignore */
          }
        }}
        style={{ width: '100%', height: '100%', border: 0, background: 'var(--bg)' }}
        allow="autoplay; fullscreen"
      />

      <div className="overlay-controls">
        <LanguageToggle />
        <button
          type="button"
          className={cleared ? 'btn-primary' : 'btn-secondary'}
          onClick={onExitClick}
          title={cleared ? t.overlay.exitTitleCert : t.overlay.exitTitleGame}
          aria-label={cleared ? t.overlay.collectCert : t.overlay.exit}
        >
          {cleared ? t.overlay.collectCert : (
            <>
              <span aria-hidden="true">✕</span>
              <span className="overlay-exit-label" aria-hidden="true">{t.overlay.exit}</span>
            </>
          )}
        </button>
      </div>

      {confirming && (
        <div role="dialog" aria-modal="true" className="modal-backdrop" style={{ zIndex: 220 }}>
          <div className="modal-panel">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 12 }}>
              <h3 className="section-h2">{t.overlay.warnTitle}</h3>
              <Speaker say={warnSpeak} size="sm" />
            </div>

            <p className="muted" style={{ fontSize: 15, lineHeight: 1.65, marginBottom: 24 }}>
              <strong style={{ color: 'var(--danger)' }}>{t.overlay.warnLeadStrong}</strong>{' '}
              {t.overlay.warnBody1} {t.overlay.warnBody2}
            </p>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn-primary"
                onClick={() => setConfirming(false)}
              >
                {t.overlay.continueBtn}
                <Speaker say={continueSpeak} size="sm" />
              </button>
              <button
                type="button"
                className="btn-danger"
                onClick={() => {
                  setConfirming(false);
                  (onAbandon ?? (() => onFinish(null)))();
                }}
              >
                {t.overlay.abandonBtn}
                <Speaker say={abandonSpeak} size="sm" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

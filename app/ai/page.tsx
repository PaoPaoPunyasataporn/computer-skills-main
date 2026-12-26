'use client';

import Link from 'next/link';
import { Suspense, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import TopBar from '@/components/TopBar';
import TypewriterHeading from '@/components/TypewriterHeading';
import { AREAS, type Game, type Module } from '@/lib/content';
import { saveProgress } from '@/lib/progress';
import { computeStats, recordDaily } from '@/lib/gamify';
import { useLanguage } from '@/lib/i18n';
import GameOverlay from '@/components/GameOverlay';

const AI_AREA = AREAS.find((a) => a.num === 6);
const MODULES: Module[] = AI_AREA?.modules ?? [];

export default function AiHome() {
  return (
    <Suspense fallback={null}>
      <AiHomeInner />
    </Suspense>
  );
}

function AiHomeInner() {
  const { lang, t } = useLanguage();
  const router = useRouter();
  const searchParams = useSearchParams();
  const moduleKey = searchParams.get('m');
  const openModule = MODULES.find((m) => m.key === moduleKey) ?? null;
  const headingRef = useRef<HTMLHeadingElement>(null);

  const [xp, setXp] = useState(0);
  const [quickGame, setQuickGame] = useState<{ area: number; game: Game } | null>(null);

  function loadStats() {
    setXp(computeStats().xp);
  }

  function openModuleView(m: Module) {
    router.push(`/ai?m=${encodeURIComponent(m.key)}`, { scroll: false });
  }

  function closeModuleView() {
    // Hard navigation sidesteps the Next.js 16.2+ static query-string cache issue (vercel/next.js#92187).
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- deliberate hard navigation (see above)
    window.location.href = '/ai';
  }

  useEffect(() => {
    headingRef.current?.focus();
  }, [moduleKey]);

  function finishQuickGame(_score?: unknown, stars?: number | null) {
    if (quickGame && stars != null && stars > 0) {
      saveProgress(quickGame.area, quickGame.game.code, stars, 0, 0);
      recordDaily();
      loadStats();
    }
    setQuickGame(null);
  }

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { loadStats(); }, []);

  const level = Math.floor(xp / 300) + 1;
  const nextLevelXp = level * 300;
  const xpPct = Math.min(100, Math.round((xp / nextLevelXp) * 100));

  return (
    <div className="page-shell">
      <TopBar />

      <main className="container">
        <section className="hero-split">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <span className="eyebrow">{t.ai.eyebrow}</span>
            </div>
            <TypewriterHeading text={t.ai.heading} />
            <p className="lead">{t.ai.lead}</p>
          </div>

          <aside className="progress-panel" aria-label={t.home.progressLabel}>
            <div className="eyebrow" style={{ marginBottom: 4 }}>{t.home.progressLabel}</div>
            <div className="progress-stats-row">
              <div className="progress-level-val">{t.home.level} {level}</div>
              <div className="progress-xp">{xp} / {nextLevelXp} XP</div>
            </div>
            <div className="progress-track" role="progressbar" aria-valuenow={xpPct} aria-valuemin={0} aria-valuemax={100}>
              <div className="progress-fill" style={{ width: `${xpPct}%` }} />
            </div>
            <p className="muted" style={{ fontSize: 13, marginTop: 12 }}>
              {t.home.sessionNote}
            </p>
          </aside>
        </section>

        {AI_AREA && !openModule && (
          <section key="modules" className="section-block ed-section-enter">
            <div className="section-header-row">
              <div>
                <h2 className="section-h2" ref={headingRef} tabIndex={-1} style={{ outline: 'none' }}>
                  {t.ai.modulesTitle}
                </h2>
                <p className="muted" style={{ fontSize: 15, marginTop: 4 }}>{t.ai.modulesDesc}</p>
              </div>
            </div>

            <div className="ledger">
              {MODULES.map((m, i) => (
                <button
                  key={m.key}
                  type="button"
                  className="ledger-row"
                  onClick={() => openModuleView(m)}
                >
                  <span className="ledger-lbl">{t.ai.modulePrefix(i + 1)}</span>
                  <div className="ledger-main">
                    <h3 className="item-h3">{lang === 'en' ? m.titleEn : m.title}</h3>
                    <p className="ledger-desc">{lang === 'en' ? m.subEn : m.sub}</p>
                  </div>
                  <div className="ledger-meta">
                    <span className="tag">{t.home.lessonsCount(m.games.length)}</span>
                    <span className="ledger-cta">
                      {t.ai.openModule} <span aria-hidden="true">→</span>
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {AI_AREA && openModule && (
          <section key={openModule.key} className="section-block ed-section-enter">
            <div style={{ marginBottom: 24 }}>
              <button
                type="button"
                onClick={closeModuleView}
                className="btn-secondary"
                style={{ marginBottom: 20 }}
              >
                {t.ai.backToModules}
              </button>
              <h2 className="section-h2" ref={headingRef} tabIndex={-1} style={{ outline: 'none' }}>
                {lang === 'en' ? openModule.titleEn : openModule.title}
              </h2>
              <p className="muted" style={{ fontSize: 15, marginTop: 4, maxWidth: '65ch' }}>
                {lang === 'en' ? openModule.subEn : openModule.sub}
              </p>
            </div>

            <div className="ledger">
              {openModule.games.map((g, i) => (
                <button
                  key={g.code}
                  type="button"
                  className="ledger-row"
                  onClick={() => setQuickGame({ area: AI_AREA.num, game: g })}
                >
                  <span className="ledger-lbl">{t.ai.lessonPrefix(i + 1)}</span>
                  <div className="ledger-main">
                    <h3 className="item-h3">{lang === 'en' ? g.en : g.th}</h3>
                    <p className="ledger-desc">{lang === 'en' ? g.descEn : g.desc}</p>
                  </div>
                  <div className="ledger-meta">
                    <span className="ledger-cta">
                      {t.ai.startLesson} <span aria-hidden="true">→</span>
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        <footer className="site-footer">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--ink)' }}>
              {t.home.footerCredit}
            </div>
            <p className="subtle" style={{ fontSize: 12.5, lineHeight: 1.65, maxWidth: '60ch' }}>
              {t.ai.disclaimer}
            </p>
          </div>

          <div className="footer-links">
            <Link href="/" className="footer-link">{t.ai.backToDigital}</Link>
            <Link href="/guide" className="footer-link">{t.home.teacherAdminLink}</Link>
          </div>
        </footer>
      </main>

      {quickGame && <GameOverlay game={quickGame.game} onFinish={finishQuickGame} onAbandon={() => setQuickGame(null)} />}
    </div>
  );
}

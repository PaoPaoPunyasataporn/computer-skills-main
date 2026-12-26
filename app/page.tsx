'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import TopBar from '@/components/TopBar';
import AreaCard from '@/components/AreaCard';
import TypewriterHeading from '@/components/TypewriterHeading';
import { AREAS, FINAL_BOSS, type Game } from '@/lib/content';
import { saveProgress } from '@/lib/progress';
import { computeStats, recordDaily } from '@/lib/gamify';
import { useLanguage } from '@/lib/i18n';
import GameOverlay, { type BossScore } from '@/components/GameOverlay';
import CertificateModal from '@/components/CertificateModal';
import ClearComputer from '@/components/ClearComputer';

const MAIN_AREAS = AREAS.filter((a) => a.num <= 5);

export default function Home() {
  const { t } = useLanguage();
  const [xp, setXp] = useState(0);
  const [bossOpen, setBossOpen] = useState(false);
  const [certOpen, setCertOpen] = useState(false);
  const [bossScore, setBossScore] = useState<BossScore | null>(null);
  const [quickGame, setQuickGame] = useState<{ area: number; game: Game } | null>(null);

  function loadStats() {
    setXp(computeStats().xp);
  }

  function finishQuickGame(_score?: unknown, stars?: number | null) {
    if (quickGame && stars != null && stars > 0) {
      saveProgress(quickGame.area, quickGame.game.code, stars, 0, 0);
      recordDaily();
      loadStats();
    }
    setQuickGame(null);
  }

  function finishBoss(score?: BossScore | null) {
    saveProgress(5, FINAL_BOSS.code, 3, 0, 0);
    recordDaily();
    loadStats();
    setBossScore(score ?? null);
    setBossOpen(false);
    setCertOpen(true);
  }

  function abandonBoss() {
    setBossOpen(false);
  }

  // sessionStorage is client-only, so stats must load after mount.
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
              <span className="eyebrow">{t.home.eyebrow}</span>
            </div>
            <TypewriterHeading text={t.home.heading} />
            <p className="lead">{t.home.lead}</p>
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

        <section className="section-block">
          <div className="section-header-row">
            <div>
              <div className="eyebrow">{t.home.curriculumEyebrow}</div>
              <h2 className="section-h2">{t.home.curriculumTitle}</h2>
              <p className="muted" style={{ fontSize: 15, marginTop: 4 }}>{t.home.curriculumDesc}</p>
            </div>
          </div>

          <div className="ledger">
            {MAIN_AREAS.map((a) => (
              <AreaCard
                key={a.num}
                area={a}
                onDirectOpen={(area, game) => setQuickGame({ area, game })}
              />
            ))}
          </div>
        </section>

        <section className="section-block">
          <div className="bento-split">
            <div className="surface-card" style={{ backgroundColor: 'var(--pop-mint)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 20 }}>
              <div>
                <div className="eyebrow">{t.home.capstoneEyebrow}</div>
                <h2 className="section-h2" style={{ marginBottom: 8 }}>{t.home.capstoneTitle}</h2>
                <p className="muted" style={{ fontSize: 15 }}>{t.home.capstoneDesc}</p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => setBossOpen(true)}
                  className="btn-primary"
                >
                  {t.home.capstoneCta} <span aria-hidden="true">→</span>
                </button>
              </div>
            </div>

            <div className="surface-tonal" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 20 }}>
              <div>
                <div className="eyebrow">{t.home.competeEyebrow}</div>
                <h2 className="section-h2" style={{ marginBottom: 8 }}>{t.home.competeTitle}</h2>
                <p className="muted" style={{ fontSize: 15 }}>{t.home.competeDesc}</p>
              </div>
              <div>
                <Link href="/compete" className="btn-secondary">
                  {t.home.competeCta} <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        <footer className="site-footer">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--ink)' }}>
              {t.home.footerCredit}
            </div>
            <p className="subtle" style={{ fontSize: 12.5, lineHeight: 1.65, maxWidth: '60ch' }}>
              {t.home.footerDisclaimer}
            </p>
          </div>

          <div className="footer-links">
            <Link href="/guide" className="footer-link">{t.home.teacherAdminLink}</Link>
            <Link href="/audio-check" className="footer-link">{t.home.audioCheckLink}</Link>
            <ClearComputer />
          </div>
        </footer>
      </main>

      {bossOpen && <GameOverlay game={FINAL_BOSS} isTest onFinish={finishBoss} onAbandon={abandonBoss} />}
      {certOpen && <CertificateModal score={bossScore} onClose={() => setCertOpen(false)} />}
      {quickGame && <GameOverlay game={quickGame.game} onFinish={finishQuickGame} onAbandon={() => setQuickGame(null)} />}
    </div>
  );
}

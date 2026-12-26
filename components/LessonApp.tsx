'use client';

import { useState } from 'react';
import Link from 'next/link';
import TopBar from '@/components/TopBar';
import TypewriterHeading from '@/components/TypewriterHeading';
import type { Area, Game } from '@/lib/content';
import { saveProgress } from '@/lib/progress';
import { recordDaily } from '@/lib/gamify';
import { useLanguage } from '@/lib/i18n';
import GameOverlay from '@/components/GameOverlay';

export default function LessonApp({ area }: { area: Area }) {
  const { lang, t } = useLanguage();
  const [game, setGame] = useState<Game | null>(null);

  const games = area.games ?? area.modules?.flatMap((m) => m.games) ?? [];
  const eyebrow = area.modules
    ? t.area.eyebrowSpecial(games.length)
    : t.area.eyebrowStandard(area.num, games.length);

  function finishGame(g: Game, stars?: number | null) {
    if (stars != null && stars > 0) {
      saveProgress(area.num, g.code, stars, 0, 0);
      recordDaily();
    }
    setGame(null);
  }

  return (
    <div className="page-shell">
      <TopBar />

      <main className="container">
        <div style={{ marginBottom: 24 }}>
          <Link className="btn-secondary" href="/">
            {t.area.backHome}
          </Link>
        </div>

        <section style={{ paddingBottom: 32, borderBottom: '1px solid var(--border)' }}>
          <div><span className="eyebrow">{eyebrow}</span></div>
          <TypewriterHeading text={lang === 'en' ? area.titleEn : area.title} style={{ marginBottom: 12 }} />
          <p className="lead">{lang === 'en' ? area.subEn : area.sub}</p>
        </section>

        <section className="section-block" style={{ paddingTop: 32 }}>
          <div className="section-header-row">
            <h2 className="section-h2">{t.area.lessonsHeading}</h2>
          </div>

          <div className="ledger">
            {games.map((g, idx) => (
              <button
                key={g.code}
                type="button"
                className="ledger-row"
                onClick={() => setGame(g)}
              >
                <span className="ledger-lbl">{t.ai.lessonPrefix(idx + 1)}</span>
                <div className="ledger-main">
                  <h3 className="item-h3">{lang === 'en' ? g.en : g.th}</h3>
                  <p className="ledger-desc">{lang === 'en' ? g.descEn : g.desc}</p>
                </div>
                <div className="ledger-meta">
                  <span className="ledger-cta">
                    {t.area.startLesson} <span aria-hidden="true">→</span>
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>
      </main>

      {game && <GameOverlay game={game} onFinish={(_score, stars) => finishGame(game, stars)} />}
    </div>
  );
}

'use client';

import Link from 'next/link';
import type { AREAS, Game } from '@/lib/content';
import { useLanguage } from '@/lib/i18n';

export default function AreaCard({
  area,
  onDirectOpen,
}: {
  area: (typeof AREAS)[number];
  onDirectOpen: (area: number, game: Game) => void;
}) {
  const { lang, t } = useLanguage();

  const label =
    area.num === 0
      ? t.home.areaStart
      : area.num === 6
        ? t.home.areaSpecial
        : `${t.home.areaPrefix} ${area.num}`;

  const directGame = area.num !== 0 && area.games?.length === 1 ? area.games[0] : null;
  const lessonCount = area.games?.length ?? area.modules?.reduce((n, m) => n + m.games.length, 0) ?? 0;
  const title = lang === 'en' ? area.titleEn : area.title;
  const desc = lang === 'en' ? area.subEn : area.sub;

  const inner = (
    <>
      <span className="ledger-lbl">{label}</span>
      <div className="ledger-main">
        <h3 className="item-h3">{title}</h3>
        <p className="ledger-desc">{desc}</p>
      </div>
      <div className="ledger-meta">
        {lessonCount > 0 && <span className="tag">{t.home.lessonsCount(lessonCount)}</span>}
        <span className="ledger-cta">
          {directGame ? t.home.playNow : t.home.openArea} <span aria-hidden="true">→</span>
        </span>
      </div>
    </>
  );

  if (directGame) {
    return (
      <button
        type="button"
        className="ledger-row"
        onClick={() => onDirectOpen(area.num, directGame)}
      >
        {inner}
      </button>
    );
  }

  return (
    <Link className="ledger-row" href={`/area/${area.num}`}>
      {inner}
    </Link>
  );
}

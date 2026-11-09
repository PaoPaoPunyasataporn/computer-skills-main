import Link from 'next/link';
import type { Metadata } from 'next';
import { AREAS, FINAL_BOSS, type Game } from '@/lib/content';
import { LESSON_NOTES } from '@/lib/teacher-guide';

export const metadata: Metadata = { title: 'คู่มือครู · Computer Skills' };

type Section = { title: string; games: Game[] };

function sections(): Section[] {
  const out: Section[] = [];
  for (const a of AREAS) {
    const games = a.games ?? a.modules?.flatMap((m) => m.games) ?? [];
    out.push({ title: `${a.mascot} ${a.title}`, games });
  }
  out.push({ title: '🏆 ด่านสุดท้าย', games: [FINAL_BOSS] });
  return out;
}

const box: React.CSSProperties = { background: '#fff', border: '1.5px solid var(--line, #EFE7D6)', borderRadius: 16, padding: '14px 16px', marginBottom: 12 };
const lbl: React.CSSProperties = { fontWeight: 700, marginTop: 8 };

export default function GuidePage() {
  return (
    <main style={{ maxWidth: 820, margin: '0 auto', padding: '24px 16px 60px', fontFamily: 'Sarabun, sans-serif', lineHeight: 1.6 }}>
      <Link href="/admin" className="btn-ghost3d" style={{ display: 'inline-block', marginBottom: 12 }}>← กลับหน้าสำหรับครู</Link>
      <h1 style={{ fontFamily: 'Mitr, sans-serif', fontSize: 28 }}>📘 คู่มือครู</h1>
      <p>แต่ละบทเรียนมีเป้าหมายการเรียนรู้ และหนึ่งเรื่องให้ชวนคุยกับนักเรียน</p>

      {sections().map((s) => (
        <section key={s.title} style={{ marginTop: 24 }}>
          <h2 style={{ fontFamily: 'Mitr, sans-serif', fontSize: 20 }}>{s.title}</h2>
          {s.games.map((g) => {
            const n = LESSON_NOTES[g.code];
            return (
              <article key={g.code} style={box}>
                <div style={{ fontFamily: 'Mitr, sans-serif', fontSize: 17 }}>{g.icon} {g.th}</div>
                {n ? (
                  <>
                    <div style={lbl}>เป้าหมาย</div><div>{n.goal}</div>
                    <div style={lbl}>ชวนคุย</div><div>{n.talk}</div>
                  </>
                ) : <div style={{ opacity: 0.7 }}>{g.desc}</div>}
              </article>
            );
          })}
        </section>
      ))}
    </main>
  );
}

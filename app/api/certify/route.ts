import { NextRequest, NextResponse } from 'next/server';
import { addCertification } from '@/lib/cert-db';
import { rateLimit, clientKey } from '@/lib/ratelimit';
import { isGradeLevel } from '@/lib/grade-levels';
import { ALL_GAME_CODES, FINAL_BOSS } from '@/lib/content';

// The final test itself is reported through correct/total, not as a lesson.
const LESSON_CODES = new Set(ALL_GAME_CODES.filter((c) => c !== FINAL_BOSS.code));

// Whole number within [lo, hi], or null for anything missing/invalid.
function intIn(v: unknown, lo: number, hi: number): number | null {
  if (v === null || v === undefined || v === '') return null;
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : null;
}

// Per-lesson stars from the browser session. Only known lesson codes with 1-3 stars
// are kept, so a tampered request can't write arbitrary keys into the row.
function cleanLessons(v: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (!v || typeof v !== 'object' || Array.isArray(v)) return out;
  for (const [code, stars] of Object.entries(v as Record<string, unknown>)) {
    const n = intIn(stars, 0, 3);
    if (LESSON_CODES.has(code) && n) out[code] = n;
  }
  return out;
}

export const dynamic = 'force-dynamic';

// A child cleared the final boss fight and typed their name. Record it with their
// game results (final-test score and the lesson stars from this session) so the
// operator can see who passed and how they did. No
// auth: this is the one public write, and it only ever appends a row. When
// DATABASE_URL is unset the insert no-ops and we still return ok, so the
// certificate shows either way.
//
// Deliberately NOT BotID-protected: tested and found that BotID's client-side
// wrapper can leave this fetch permanently pending (no response, no error) in
// some automated/edge-case browser contexts. This is the reward moment for a
// child who just finished the whole course -- an indefinite hang here is a far
// worse failure than the (already-present) IP rate limit below being the only
// spam guard.
export async function POST(req: NextRequest) {
  if (!rateLimit(`certify:${clientKey(req)}`, 30, 60_000))
    return NextResponse.json({ ok: false, error: 'ลองบ่อยเกินไป รอสักครู่' }, { status: 429 });

  let raw: unknown;
  try { raw = await req.json(); } catch { return NextResponse.json({ ok: false, error: 'bad request' }, { status: 400 }); }
  const b = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const name = String(b.name ?? '').trim().replace(/\s+/g, ' ').slice(0, 60);
  const gradeLevelRaw = String(b.gradeLevel ?? '').trim();
  const gradeLevel = isGradeLevel(gradeLevelRaw) ? gradeLevelRaw : null;

  // Results are optional: anything missing/invalid is stored as null (or no lessons).
  const score = intIn(b.score, 0, 100);
  const total = intIn(b.total, 0, 500);
  const correct = total === null ? null : intIn(b.correct, 0, total);
  const lessons = cleanLessons(b.lessons);

  if (!name) return NextResponse.json({ ok: false, error: 'กรอกชื่อ' }, { status: 400 });
  if (!gradeLevel) return NextResponse.json({ ok: false, error: 'เลือกระดับชั้น' }, { status: 400 });

  try {
    const id = await addCertification(name, gradeLevel, { score, correct, total, lessons });
    return NextResponse.json({ ok: true, id, saved: id !== null });
  } catch (e) {
    console.error('certify POST failed:', e);
    return NextResponse.json({ ok: false, error: 'server error' }, { status: 500 });
  }
}

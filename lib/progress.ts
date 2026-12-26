// Progress lives only for the current session (sessionStorage): it is there while the
// browser tab stays open and disappears when it is closed, so the next child on the same
// laptop starts fresh. There are no accounts. Nothing leaves the browser until they clear
// the final boss fight and type their name: then the name, test score and these lesson
// stars are saved once as a certification (see /api/certify).

export type ProgressEntry = { stars: number; correct: number; total: number };

const PROGRESS_KEY = 'cs_progress';

export function getProgressMap(): Record<string, ProgressEntry> {
  if (typeof window === 'undefined') return {};
  try { return JSON.parse(sessionStorage.getItem(PROGRESS_KEY) || '{}'); } catch { return {}; }
}

export function saveProgress(_areaNum: number, code: string, stars: number, correct: number, total: number) {
  if (typeof window === 'undefined') return;
  try {
    const map = getProgressMap();
    const prev = map[code]?.stars || 0;
    map[code] = { stars: Math.max(prev, stars), correct, total };
    sessionStorage.setItem(PROGRESS_KEY, JSON.stringify(map));
  } catch {}
}

// Stars earned across a set of games (sum), for showing progress on the menu.
export function areaStars(codes: string[]): number {
  const map = getProgressMap();
  return codes.reduce((s, c) => s + (map[c]?.stars || 0), 0);
}

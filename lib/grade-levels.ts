// The Thai school grade-level scale used on the certification form: primary
// ป.1–ป.6 (Prathom, grades 1-6) then lower-secondary ม.1–ม.3 (Matthayom, grades
// 1-3). Shared between the client (CertificateModal grade picker) and the server
// (app/api/certify validates against this exact list) so they can never drift.
export const GRADE_LEVELS = ['ป.1', 'ป.2', 'ป.3', 'ป.4', 'ป.5', 'ป.6', 'ม.1', 'ม.2', 'ม.3'] as const;
export type GradeLevel = (typeof GRADE_LEVELS)[number];

export function isGradeLevel(v: unknown): v is GradeLevel {
  return typeof v === 'string' && (GRADE_LEVELS as readonly string[]).includes(v);
}

const GRADE_EN_MAP: Record<string, string> = {
  'ป.1': 'Grade 1 (P.1)',
  'ป.2': 'Grade 2 (P.2)',
  'ป.3': 'Grade 3 (P.3)',
  'ป.4': 'Grade 4 (P.4)',
  'ป.5': 'Grade 5 (P.5)',
  'ป.6': 'Grade 6 (P.6)',
  'ม.1': 'Grade 7 (M.1)',
  'ม.2': 'Grade 8 (M.2)',
  'ม.3': 'Grade 9 (M.3)',
};

export function formatGradeLevel(g: string | null | undefined, lang: 'th' | 'en'): string {
  if (!g) return '—';
  if (lang === 'en') return GRADE_EN_MAP[g] ?? g;
  return g;
}

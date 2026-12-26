// Data access via the Neon owner-role client (lib/db.ts, DATABASE_URL).
// When DATABASE_URL is unset every function no-ops so the app still runs — in
// that case certifications simply are not persisted server-side.
//
// This app keeps exactly one kind of record: a certification (a child's name,
// grade, final-test score, and the lesson results from the session in which they
// cleared the final boss fight). No student/teacher accounts.
import { getSql } from './db';

export type LessonStars = Record<string, number>;

export type CertResults = {
  score: number | null;   // final test percent 0-100
  correct: number | null; // final test answers right
  total: number | null;   // final test questions asked
  lessons: LessonStars;   // game code -> stars (1-3), lessons with no stars left out
};

export type Certification = {
  id: number;
  name: string;
  grade_level: string | null;
  score: number | null;
  created_at: string;
};

// Record that someone passed the certification. Only the original columns are used
// (name, grade_level, score, created_at), so this works against the existing database as-is.
// Returns the new row's id, or null when the database is not configured.
export async function addCertification(name: string, gradeLevel: string | null, r: CertResults): Promise<number | null> {
  const sql = getSql();
  if (!sql) return null;
  const rows = (await sql`
    insert into certifications (name, grade_level, score)
    values (${name}, ${gradeLevel}, ${r.score})
    returning id`) as { id: number }[];
  return rows[0]?.id ?? null;
}

// Everyone who has passed, newest first — for the teacher dashboard.
export async function listCertifications(): Promise<Certification[]> {
  const sql = getSql();
  if (!sql) return [];
  return (await sql`
    select id, name, grade_level, score, created_at
    from certifications
    order by created_at desc, id desc`) as Certification[];
}

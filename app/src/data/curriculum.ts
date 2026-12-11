// The curriculum the app shows. index.html on the tracker site is the single
// place lessons are edited. The app downloads that page and reads it with
// parse.ts; scripts/extract-curriculum.mjs runs the same parser to make the copy
// bundled in the app (curriculum.json), so it works offline from the first launch.
import bundledJson from './curriculum.json';
import type { Curriculum, Subject, Topic } from './types';

export type * from './types';
export { parseCurriculum } from './parse';

/** The live tracker page. The app reads the lessons straight from it. */
export const REMOTE_URL = 'https://awasi99.github.io/awasi-tracker-page/';

export const bundled = bundledJson as Curriculum;

/** Checks a downloaded file before the app trusts it. Returns null when it doesn't fit. */
export function validateCurriculum(raw: unknown): Curriculum | null {
  const c = raw as Curriculum;
  if (!c || c.format !== 1 || !Array.isArray(c.subjects) || c.subjects.length === 0) return null;
  const ids = new Set<string>();
  for (const s of c.subjects) {
    if (typeof s.key !== 'string' || typeof s.nameAr !== 'string' || !Array.isArray(s.groups)) return null;
    for (const g of s.groups) {
      if (!Array.isArray(g.topics)) return null;
      for (const t of g.topics) {
        if (typeof t.id !== 'string' || !t.id || typeof t.title !== 'string' || ids.has(t.id)) return null;
        ids.add(t.id);
      }
    }
  }
  if (!Array.isArray(c.timeline)) c.timeline = [];
  return c;
}

export function allTopics(c: Curriculum): Topic[] {
  return c.subjects.flatMap(s => s.groups.flatMap(g => g.topics));
}

export function subjectTopics(s: Subject): Topic[] {
  return s.groups.flatMap(g => g.topics);
}

export function findSubject(c: Curriculum, key: string): Subject | undefined {
  return c.subjects.find(s => s.key === key);
}

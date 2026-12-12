// A student's own ticks. Same format and storage key as the tracker website
// (awasi99-my-progress-v2), so progress moves between the two without changes.
// Kept free of React and storage so it can be unit tested.
import type { Curriculum, Subject } from '../data/curriculum';
import { allTopics, subjectTopics } from '../data/curriculum';

export const STORAGE_KEY = 'awasi99-my-progress-v2';

export type InfCheck = { after: string[]; before: string[] };

export type Progress = {
  v: 2;
  name: string;
  done: Record<string, 1>;
  // When each lesson was last ticked or unticked (ms). Not used by the website;
  // kept so the app can later merge with a copy synced to Quiz Web accounts
  // (newest change wins, unticks included).
  stamps?: Record<string, number>;
  infCheck?: InfCheck;
  migratedFrom?: string;
};

export const empty = (): Progress => ({ v: 2, name: '', done: {}, stamps: {} });

// ---- v1 (position-based keys 's<card>t<row>') -> v2, ported from index.html ----
// V1_IDS[card][row] = the lesson that position showed on the 9 Dec 2026 page.
export const V1_IDS: string[][] = [["PATH-T1","PATH-T2","PATH-T3","PATH-T4","PATH-T5","PATH-T6","PATH-T7","PATH-T8","PATH-T9","PATH-T10","PATH-T11","PATH-T12","PATH-T13","PATH-G1","PATH-G2","PATH-G3","PATH-G4","PATH-G5","PATH-G6","PATH-G7","PATH-G8","PATH-G9","PATH-G10","PATH-G11","PATH-G12","PATH-G13","PATH-G14","PATH-G15","PATH-G16","PATH-G17","PATH-C1","PATH-C2","PATH-C3","PATH-C4","PATH-C5","PATH-C6","PATH-C7","PATH-C8","PATH-C9","PATH-RENAL1","PATH-RENAL2","PATH-RENAL3","PATH-RENAL4","PATH-RENAL5","PATH-RENAL6","PATH-RENAL7","PATH-REPRO1","PATH-REPRO2","PATH-REPRO3","PATH-REPRO4","PATH-REPRO5","PATH-REPRO6","PATH-REPRO7","PATH-MSK1","PATH-MSK2","PATH-MSK3","PATH-MSK4","PATH-MSK5","PATH-MSK6","PATH-SKIN1","PATH-SKIN2","PATH-SKIN3","PATH-CNS1","PATH-CNS2","PATH-CNS3","PATH-CNS4","PATH-CNS5","PATH-CNS6","PATH-RESP1","PATH-RESP2","PATH-RESP3","PATH-RESP4"],["COMM-1","COMM-2","COMM-3","COMM-4","COMM-5","COMM-6","COMM-7","COMM-8","COMM-9","COMM-10","COMM-11","COMM-12","COMM-13","COMM-14","COMM-15"],["ENT-1","ENT-3","ENT-4","ENT-9","ENT-10","ENT-11","ENT-2","ENT-5","ENT-6","ENT-7","ENT-8","ENT-12","ENT-13","ENT-14","ENT-15","ENT-16"],["EYE-1","EYE-2","EYE-3","EYE-4","EYE-5","EYE-6","EYE-7","EYE-8","EYE-9","EYE-10","EYE-11","EYE-12"],["RAD-R1","RAD-R5","RAD-R6","RAD-R2","RAD-R3","RAD-R4","RAD-R7","RAD-R8","RAD-R9","RAD-R10"],["FOR-1","FOR-2","FOR-3","FOR-4","FOR-5","FOR-6","FOR-7","FOR-8","FOR-9","FOR-10","FOR-11","FOR-12","TOX-1","TOX-2","TOX-3","TOX-4","TOX-5","TOX-6","TOX-7","TOX-8","TOX-9","TOX-10","TOX-11","TOX-12"],["INF-M1","INF-M2","INF-M3","INF-M4","INF-M5","INF-M6","INF-M7","INF-M8","INF-M9","INF-P1","INF-P2","INF-P3","INF-P4","INF-P5"],["PSY-1","PSY-2","PSY-3","PSY-4","PSY-5","PSY-6","PSY-7","PSY-8","PSY-9","PSY-10","PSY-11","PSY-12","PSY-13"],["DERM-1","DERM-2","DERM-3","DERM-4","DERM-5","DERM-6","DERM-7","DERM-8","DERM-9","DERM-10"],["ETH-1","ETH-2","ETH-3","ETH-4","ETH-5","ETH-6","ETH-7","ETH-8","ETH-9","ETH-10","ETH-11","ETH-12","ETH-13","ETH-14","ETH-15","ETH-16","ETH-17","ETH-18","ETH-19","ETH-20","ETH-21"]];
// What card 6 rows meant on the 6 Dec page (before the hepatitis split).
export const V1_INF_BEFORE_SPLIT: (string | string[])[] = ["INF-M1",["INF-M2","INF-M3"],"INF-M4","INF-M5","INF-M6","INF-M7","INF-M8","INF-M9","INF-P1","INF-P2","INF-P3","INF-P4","INF-P5"];

export function migrateV1(old: { name?: string; done?: Record<string, unknown> }): Progress {
  const done: Record<string, 1> = {};
  const inf: Record<number, 1> = {};
  for (const k of Object.keys(old.done || {})) {
    if (!old.done![k]) continue;
    const m = /^s(\d+)t(\d+)$/.exec(k);
    if (!m) continue;
    const c = +m[1], t = +m[2];
    if (c === 6) { inf[t] = 1; continue; }
    const id = V1_IDS[c] && V1_IDS[c][t];
    if (id) done[id] = 1;
  }
  const rows = Object.keys(inf).map(Number);
  const after: string[] = [];
  let before: string[] = [];
  for (const t of rows) {
    if (V1_IDS[6][t]) after.push(V1_IDS[6][t]);
    const b = V1_INF_BEFORE_SPLIT[t];
    if (b) before = before.concat(b);
  }
  for (const id of after) done[id] = 1;
  const surelyAfter = rows.some(t => t >= 13); // row 13 didn't exist before the split
  const unclear = !surelyAfter && rows.some(t => (t >= 3 && t <= 12) || (t === 2 && !inf[1]));
  const st: Progress = { v: 2, name: old.name || '', done, stamps: {}, migratedFrom: 'v1' };
  if (unclear) st.infCheck = { after, before };
  return st;
}

/** Accepts anything that looks like saved progress (v2 or v1) and returns v2, or null. */
export function normalize(raw: unknown): Progress | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as { v?: number; name?: unknown; done?: unknown; stamps?: unknown; infCheck?: InfCheck };
  if (!r.done || typeof r.done !== 'object') return null;
  const keys = Object.keys(r.done as object);
  const looksV1 = r.v !== 2 && keys.length > 0 && keys.every(k => /^s\d+t\d+$/.test(k));
  if (looksV1) return migrateV1(r as { name?: string; done: Record<string, unknown> });
  const done: Record<string, 1> = {};
  for (const k of keys) {
    if ((r.done as Record<string, unknown>)[k] && /^[A-Z]+-[A-Z]*\d+$/.test(k)) done[k] = 1;
  }
  const p: Progress = { v: 2, name: typeof r.name === 'string' ? r.name.slice(0, 80) : '', done, stamps: {} };
  if (r.stamps && typeof r.stamps === 'object') {
    for (const [k, v] of Object.entries(r.stamps as Record<string, unknown>)) {
      if (typeof v === 'number' && isFinite(v)) p.stamps![k] = v;
    }
  }
  if (r.infCheck && Array.isArray(r.infCheck.after) && Array.isArray(r.infCheck.before)) p.infCheck = r.infCheck;
  return p;
}

export function toggle(p: Progress, id: string, now = Date.now()): Progress {
  const done = { ...p.done };
  if (done[id]) delete done[id]; else done[id] = 1;
  return { ...p, done, stamps: { ...(p.stamps || {}), [id]: now } };
}

export function setMany(p: Progress, ids: string[], on: boolean, now = Date.now()): Progress {
  const done = { ...p.done };
  const stamps = { ...(p.stamps || {}) };
  for (const id of ids) {
    if (on && !done[id]) { done[id] = 1; stamps[id] = now; }
    if (!on && done[id]) { delete done[id]; stamps[id] = now; }
  }
  return { ...p, done, stamps };
}

/** Answer to the one-time hepatitis-split question (same as the website asks). */
export function resolveInfCheck(p: Progress, savedBeforeSplit: boolean, now = Date.now()): Progress {
  if (!p.infCheck) return p;
  let next: Progress = { ...p };
  if (savedBeforeSplit) {
    next = setMany(next, p.infCheck.after, false, now);
    next = setMany(next, p.infCheck.before, true, now);
  }
  delete next.infCheck;
  return next;
}

/** Union of two copies: a lesson stays ticked if either copy has it, unless the
 *  other copy unticked it more recently. */
export function merge(a: Progress, b: Progress): Progress {
  const done: Record<string, 1> = {};
  const stamps: Record<string, number> = {};
  const ids = new Set([...Object.keys(a.done), ...Object.keys(b.done), ...Object.keys(a.stamps || {}), ...Object.keys(b.stamps || {})]);
  for (const id of ids) {
    const sa = a.stamps?.[id] ?? 0, sb = b.stamps?.[id] ?? 0;
    const ina = !!a.done[id], inb = !!b.done[id];
    let on: boolean;
    if (ina === inb) on = ina;
    else if (sa === sb) on = true; // no dates to compare: keep the tick
    else on = sa > sb ? ina : inb;
    if (on) done[id] = 1;
    const s = Math.max(sa, sb);
    if (s) stamps[id] = s;
  }
  const out: Progress = { v: 2, name: a.name || b.name, done, stamps };
  const check = a.infCheck || b.infCheck;
  if (check) out.infCheck = check;
  return out;
}

export type Stats = { mine: number; total: number; pct: number; taught: number; taughtMine: number };

function statsFor(topics: { id: string; taught: boolean }[], p: Progress): Stats {
  let mine = 0, taught = 0, taughtMine = 0;
  for (const t of topics) {
    const on = !!p.done[t.id];
    if (on) mine++;
    if (t.taught) { taught++; if (on) taughtMine++; }
  }
  const total = topics.length;
  return { mine, total, pct: total ? Math.round((mine / total) * 100) : 0, taught, taughtMine };
}

export const overallStats = (c: Curriculum, p: Progress) => statsFor(allTopics(c), p);
export const subjectStats = (s: Subject, p: Progress) => statsFor(subjectTopics(s), p);

/** Ticks whose lesson no longer exists in the curriculum (kept, but not counted). */
export function orphanIds(c: Curriculum, p: Progress): string[] {
  const known = new Set(allTopics(c).map(t => t.id));
  return Object.keys(p.done).filter(id => !known.has(id));
}

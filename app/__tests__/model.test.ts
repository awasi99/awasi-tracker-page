import { bundled, allTopics, validateCurriculum } from '../src/data/curriculum';
import { merge, migrateV1, normalize, overallStats, resolveInfCheck, setMany, toggle, V1_IDS } from '../src/progress/model';

describe('curriculum', () => {
  it('bundled copy has 207 unique lessons, and the taught count matches the page totals', () => {
    const t = allTopics(bundled);
    expect(t).toHaveLength(207);
    expect(new Set(t.map(x => x.id)).size).toBe(207);
    expect(t.filter(x => x.taught)).toHaveLength(bundled.totals.taught);
    expect(bundled.totals.taught).toBeGreaterThanOrEqual(41); // 41 on 9 Dec, only grows
    expect(validateCurriculum(JSON.parse(JSON.stringify(bundled)))).not.toBeNull();
  });
  it('rejects broken downloads', () => {
    expect(validateCurriculum(null)).toBeNull();
    expect(validateCurriculum({ format: 2 })).toBeNull();
    const dup = JSON.parse(JSON.stringify(bundled));
    dup.subjects[1].groups[0].topics[0].id = 'PATH-T1';
    expect(validateCurriculum(dup)).toBeNull();
  });
  it('every v1 position ID exists in the curriculum', () => {
    const ids = new Set(allTopics(bundled).map(t => t.id));
    for (const id of V1_IDS.flat()) expect(ids.has(id)).toBe(true);
  });
});

describe('v1 migration (same rules as the website)', () => {
  it('maps positions to fixed IDs', () => {
    const p = migrateV1({ name: 'Omar', done: { s0t0: 1, s0t13: 1, s2t1: 1, s4t1: 1 } });
    expect(Object.keys(p.done).sort()).toEqual(['ENT-3', 'PATH-G1', 'PATH-T1', 'RAD-R5']);
    expect(p.name).toBe('Omar');
    expect(p.infCheck).toBeUndefined();
  });
  it('asks about infectious ticks that only fit the pre-split page', () => {
    const p = migrateV1({ done: { s6t3: 1 } });
    expect(p.done['INF-M4']).toBe(1);
    expect(p.infCheck).toEqual({ after: ['INF-M4'], before: ['INF-M5'] });
    const fixed = resolveInfCheck(p, true);
    expect(fixed.done['INF-M4']).toBeUndefined();
    expect(fixed.done['INF-M5']).toBe(1);
    expect(fixed.infCheck).toBeUndefined();
    const kept = resolveInfCheck(p, false);
    expect(kept.done['INF-M4']).toBe(1);
    expect(kept.infCheck).toBeUndefined();
  });
  it('does not ask when the two hepatitis rows are ticked together', () => {
    expect(migrateV1({ done: { s6t1: 1, s6t2: 1 } }).infCheck).toBeUndefined();
  });
  it('does not ask when a row only the new page has is ticked', () => {
    expect(migrateV1({ done: { s6t3: 1, s6t13: 1 } }).infCheck).toBeUndefined();
  });
});

describe('normalize', () => {
  it('reads website v2 data', () => {
    const p = normalize({ v: 2, name: 'Sara', done: { 'PATH-G4': 1, 'INF-M2': 1, junk: 1 } })!;
    expect(p.done).toEqual({ 'PATH-G4': 1, 'INF-M2': 1 });
  });
  it('reads v1 data', () => {
    expect(normalize({ name: '', done: { s3t0: 1 } })!.done).toEqual({ 'EYE-1': 1 });
  });
  it('rejects junk', () => {
    expect(normalize('x')).toBeNull();
    expect(normalize({})).toBeNull();
  });
});

describe('ticks, merge and stats', () => {
  it('toggles and stamps', () => {
    let p = normalize({ v: 2, name: '', done: {} })!;
    p = toggle(p, 'EYE-1', 100);
    expect(p.done['EYE-1']).toBe(1);
    p = toggle(p, 'EYE-1', 200);
    expect(p.done['EYE-1']).toBeUndefined();
    expect(p.stamps!['EYE-1']).toBe(200);
  });
  it('merge keeps ticks from both, newest untick wins', () => {
    const a = { v: 2 as const, name: 'A', done: { 'EYE-1': 1 as const, 'EYE-2': 1 as const }, stamps: { 'EYE-2': 10 } };
    const b = { v: 2 as const, name: '', done: { 'EYE-3': 1 as const }, stamps: { 'EYE-2': 20 } };
    const m = merge(a, b);
    expect(Object.keys(m.done).sort()).toEqual(['EYE-1', 'EYE-3']);
    expect(m.name).toBe('A');
  });
  it('mark all taught ticks every taught lesson', () => {
    let p = normalize({ v: 2, name: '', done: {} })!;
    p = setMany(p, allTopics(bundled).filter(t => t.taught).map(t => t.id), true);
    const st = overallStats(bundled, p);
    const n = bundled.totals.taught;
    expect(st).toMatchObject({ mine: n, total: 207, taught: n, taughtMine: n, pct: Math.round((n / 207) * 100) });
  });
});

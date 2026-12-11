// Checks that the tracker page still gives every Awasi app a clean topic list.
// Run: node --test tests/ecosystem.test.mjsecosystem.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const D = createRequire(import.meta.url)('../core/awasi-data.js');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const cur = D.parse(html);

test('every lesson row is read, with a unique fixed ID', () => {
  const rows = html.match(/<li data-state="\w+" data-id="[^"]+"/g) || [];
  assert.ok(rows.length > 150, 'expected the full curriculum');
  assert.equal(cur.total, rows.length);
  assert.equal(new Set(cur.topics.map(t => t.id)).size, cur.total);
});

test('IDs keep their subject prefix', () => {
  const ok = { path: /^PATH-/, comm: /^COMM-/, ent: /^ENT-/, eye: /^EYE-/, rad: /^RAD-R\d+$/, for: /^(FOR|TOX)-/, inf: /^INF-[MP]\d+$/, psy: /^PSY-/, der: /^DERM-/, eth: /^ETH-/ };
  for (const t of cur.topics) assert.match(t.id, ok[t.subject] || /./, t.id);
});

test('ten subjects, counts add up', () => {
  assert.equal(cur.subjects.length, 10);
  assert.equal(cur.subjects.reduce((n, s) => n + s.total, 0), cur.total);
  assert.equal(cur.topics.filter(t => t.state === 'done').length, cur.done);
});

test('taught lessons that list a date are read correctly', () => {
  const dated = cur.topics.filter(t => t.taught_on);
  assert.ok(dated.length > 20);
  for (const t of dated) assert.match(t.taught_on, /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, t.id);
  assert.match(cur.updated || '', /^20\d\d-\d\d-\d\d$/, 'last-update line');
});

test('atlas links cover the same topics the atlas has', () => {
  const expect = [...Array(13)].map((_, i) => 'T' + (i + 1)).concat([...Array(17)].map((_, i) => 'G' + (i + 1)),
    [...Array(9)].map((_, i) => 'C' + (i + 1)), [...Array(10)].map((_, i) => 'R' + (i + 1)));
  const got = cur.topics.filter(t => t.atlas).map(t => t.atlas);
  assert.deepEqual(new Set(got), new Set(expect));
  assert.equal(D.links('PATH-G4').atlas, 'https://awasi-atlas.pages.dev/#/G4');
  assert.equal(D.links('RAD-R8').atlas, 'https://awasi-atlas.pages.dev/#/R8');
  assert.equal(D.links('PATH-RENAL1').atlas, null);
});

test('note parsing', () => {
  assert.deepEqual(D.parseNote('د. تسنيم — الأحد 22 نوفمبر 2026'), { lecturer: 'د. تسنيم', date: '2026-11-22', approx: false, planned: null });
  assert.equal(D.parseNote('الأربعاء 9 ديسمبر 2026').lecturer, null);
  assert.equal(D.parseNote('تبدأ يناير 2027').planned, '2027-01');
});

test('JSON copy has no loose ends', () => {
  const j = D.toJSON(cur);
  assert.equal(j.subjects.flatMap(s => s.topics).length, cur.total);
  assert.equal(j.apps.length, D.APP_ORDER.length);
  JSON.parse(JSON.stringify(j));
});

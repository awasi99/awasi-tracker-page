import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseCurriculum } from '../src/data/parse';
import { validateCurriculum } from '../src/data/curriculum';

const html = readFileSync(join(__dirname, '../../index.html'), 'utf8');

// The bundled curriculum.json must match what the parser makes from the
// current index.html, so the app never ships stale lessons.
it('bundled curriculum.json is up to date with index.html', () => {
  const fresh = parseCurriculum(html);
  const bundled = JSON.parse(readFileSync(join(__dirname, '../src/data/curriculum.json'), 'utf8'));
  expect(bundled).toEqual(JSON.parse(JSON.stringify(fresh)));
  expect(validateCurriculum(fresh)).not.toBeNull();
});

it('reads every lesson ID on the page, so ticks carry over', () => {
  const pageIds = [...html.matchAll(/data-id="([^"]+)"/g)].map(m => m[1]);
  const appIds = parseCurriculum(html).subjects.flatMap(s => s.groups.flatMap(g => g.topics.map(t => t.id)));
  expect(new Set(appIds)).toEqual(new Set(pageIds));
  expect(appIds.length).toBe(pageIds.length);
});

it('refuses a page it cannot read instead of showing an empty list', () => {
  expect(() => parseCurriculum('<html><body>maintenance</body></html>')).toThrow();
});

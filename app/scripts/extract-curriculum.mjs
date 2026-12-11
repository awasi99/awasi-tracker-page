#!/usr/bin/env node
// Makes the curriculum copy bundled in the app from the tracker page.
//   node scripts/extract-curriculum.mjs ../index.html src/data/curriculum.json
// The parsing itself is src/data/parse.ts, the same code the app runs on the
// live page, so the two never drift apart. Needs Node 22.18 or newer (it loads
// the .ts file directly).
import { readFileSync, writeFileSync } from 'node:fs';
import { parseCurriculum } from '../src/data/parse.ts';

const [, , src = '../index.html', out = 'src/data/curriculum.json'] = process.argv;
const data = parseCurriculum(readFileSync(src, 'utf8'));
writeFileSync(out, JSON.stringify(data, null, 1) + '\n');
console.log(`${out}: ${data.subjects.length} subjects, ${data.totals.lessons} lessons, ${data.totals.taught} taught, ${data.timeline.length} timeline items`);

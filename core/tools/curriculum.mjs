#!/usr/bin/env node
// Prints the shared Awasi topic list as JSON, read from the tracker page.
//   node core/tools/curriculum.mjs            -> JSON on stdout
//   node core/tools/curriculum.mjs --summary  -> one line per subject
// Any app or bot can use the same list (or fetch the live page and use core/awasi-data.js).
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const D = createRequire(import.meta.url)(join(here, '..', 'awasi-data.js'));
const file = process.argv.find((a, i) => i > 1 && !a.startsWith('--')) || join(here, '..', '..', 'index.html');
const cur = D.parse(readFileSync(file, 'utf8'));

if (process.argv.includes('--summary')) {
  console.log(`Updated ${cur.updated}: ${cur.done}/${cur.total} topics taught (${cur.pct}%)`);
  for (const s of cur.subjects) console.log(`  ${s.prefix.padEnd(5)} ${String(s.done).padStart(2)}/${String(s.total).padEnd(3)} ${s.en}`);
} else {
  process.stdout.write(JSON.stringify(D.toJSON(cur), null, 2) + '\n');
}

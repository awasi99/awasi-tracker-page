# Awasi curriculum tracker

Batch 99 curriculum progress page (`index.html`), with personal tracking that each student keeps on their own device.

## Editing lesson rows

Every lesson row has a fixed ID, for example:

```html
<li data-state="todo" data-id="INF-M4">…4. Urinary tract infection…</li>
```

Students' ticks are saved by this ID, so rows can be added, split, renumbered or moved between "done" and "remaining" without moving anyone's ticks.

- A new row gets a new ID that has never been used (for example `INF-M10`).
- Never change or reuse an existing ID, even if the lesson's displayed number changes.
- If a lesson is split, keep the old ID on one part and give the other part a new ID.
- The weekly `data-state="prog"` row has no ID and is not tracked.

ID prefixes: `PATH-` (chapters T, G, C as in the atlas, then RENAL, REPRO, MSK, SKIN, CNS, RESP), `COMM-`, `ENT-`, `EYE-`, `RAD-R` (as in the atlas), `FOR-`, `TOX-`, `INF-M` / `INF-P`, `PSY-`, `DERM-`, `ETH-`.

## Saved progress

Ticks are stored in the browser under `awasi99-my-progress-v2` as `{ v: 2, name, done: { "<ID>": 1 } }`.

Older versions stored ticks by row position under `awasi99-my-progress-v1`. On first load the page converts them once, using the layout of the 9 Dec 2026 page, and leaves the old entry in place. When a student's Infectious Diseases ticks can only be explained as saved before the 9 Dec hepatitis split, the page asks them once whether to correct them.

## Awasi ecosystem (`core/`, `hub/`)

This page is the one topic list for every Awasi app. The IDs above are what join the apps together, so the rules for IDs matter even more now.

| File | What it does |
| --- | --- |
| `core/awasi-data.js` | Reads this page into one curriculum object (subjects, chapters, topics with ID, state, date taught, lecturer) and builds the links between apps. Works in the browser (`window.AwasiData`) and in Node. |
| `core/awasi-bar.js` | `<awasi-switcher current="tracker">`: the app switcher button used in every Awasi app (Hub, Tracker, Atlas, Quiz Web, Study groups). |
| `core/awasi.css` | Brand kit v1 tokens (Quiz Web palette, light and dark). |
| `core/tracker-connect.js` | Loaded by `index.html`: puts the switcher in the top bar, adds "الأطلس" and "تدرّب" links to lessons, and opens a lesson from `#t=<ID>`. |
| `core/alawasi-logo.svg` | The Al-Awasi logo. |
| `hub/index.html` | The Awasi Hub at `/hub/`: what was taught lately, batch and personal progress, every topic searchable with its links, and all the apps. |
| `core/tools/curriculum.mjs` | Prints the topic list as JSON (`--summary` for a short table). |
| `tests/ecosystem.test.mjs` | Run by GitHub Actions on every change to `index.html`: checks IDs are unique, dates read, atlas links match. |

Links every app uses:

- Lesson in the tracker: `https://awasi99.github.io/awasi-tracker-page/#t=PATH-G4`
- Topic in the atlas: `https://awasi-atlas.pages.dev/#/G4` (pathology T1–T13, G1–G17, C1–C9 and radiology R1–R10 share the tracker's numbers)
- Practice in Quiz Web: `<Quiz Web>/?practice=PATH-G4&topic=<name>#ai_tutor`

The atlas and the BatchConvert bot read the live tracker page, so updating `index.html` as usual updates every app. Keep the date at the end of each taught lesson's note (`د. … — الأحد 22 نوفمبر 2026`) and the `آخر تحديث:` line, because the hub and the bot show them.

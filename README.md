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

## Phone app

`app/` is the native Android and iOS app for this tracker. It reads its lessons from this page, so editing `index.html` updates the app too. See [app/README.md](app/README.md).

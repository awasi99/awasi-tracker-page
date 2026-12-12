// Turns the tracker page (index.html) into the data the app shows.
// index.html stays the one place lessons are edited: the app downloads the live
// page and runs this on it, and scripts/extract-curriculum.mjs runs the same
// code to make the copy bundled in the app. No dependencies, so it runs in the
// app, in Node (type stripping) and in CI.
import type { Curriculum } from './types';

const ENT: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
function text(s: string | null | undefined): string {
  return (s || '')
    .replace(/<svg[\s\S]*?<\/svg>/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m: string, e: string) =>
      e[0] === '#'
        ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1))
        : ENT[e] ?? m)
    .replace(/[‎‏]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
function attr(tag: string, name: string): string | null {
  const m = new RegExp(`\\s${name}="([^"]*)"`).exec(tag);
  return m ? m[1] : null;
}
function first(re: RegExp, s: string): string | null {
  const m = re.exec(s);
  return m ? m[1] : null;
}

export function parseCurriculum(html: string): Curriculum {
  const subjects: any[] = [];
  const seen = new Set<string>();
  const cardRe = /<article class="card[^"]*"[^>]*>[\s\S]*?<\/article>/g;
  for (const [card] of html.matchAll(cardRe)) {
    const open = card.slice(0, card.indexOf('>') + 1);
    const key = (attr(open, 'id') || '').replace(/^subj-/, '');
    const subject: any = {
      key,
      nameAr: text(first(/<h3>([\s\S]*?)<\/h3>/, card)),
      nameEn: text(first(/<p class="en">([\s\S]*?)<\/p>/, card)),
      status: attr(open, 'data-status'),
      batchPct: Number(attr(open, 'data-pct') || 0),
      countsLine: text(first(/<p class="counts">([\s\S]*?)<\/p>/, card)),
      badge: text(first(/<span class="badge[^"]*">([\s\S]*?)<\/span>/, card)),
      // The subject's line icon (24x24, stroke), drawn by the app in its own colours.
      icon: (first(/<span class="subj-ic"><svg viewBox="0 0 24 24"[^>]*>([\s\S]*?)<\/svg>/, card) || '').trim(),
      ongoing: [],
      groups: [],
    };
    const detail = card.slice(card.indexOf('class="detail"'));
    // Walk the detail in page order: section headings, chapter heads and lesson rows.
    const tokRe = /<h4 class="dsec">([\s\S]*?)<\/h4>|<button class="chap-head"[\s\S]*?<b>([\s\S]*?)<\/b>|<li data-state="(\w+)"([^>]*)>([\s\S]*?)<\/li>/g;
    let section: string | null = null;
    let group: any = null;
    const hasChapters = /class="chapter"/.test(detail);
    for (const m of detail.matchAll(tokRe)) {
      if (m[1] !== undefined) {
        section = text(m[1]);
        continue;
      }
      if (m[2] !== undefined) {
        group = { title: text(m[2]), section: section && section.split('·')[0].trim(), topics: [] };
        subject.groups.push(group);
        continue;
      }
      const state = m[3];
      const id = attr(m[4], 'data-id');
      const body = m[5];
      const title = text(first(/<span class="tname">([\s\S]*?)<\/span>/, body));
      const note = text(first(/<small>([\s\S]*?)<\/small>/, body)) || null;
      if (state === 'prog' || !id) {
        subject.ongoing.push({ title, note });
        continue;
      }
      if (seen.has(id)) throw new Error(`Duplicate data-id ${id} in ${key}`);
      seen.add(id);
      if (!hasChapters) {
        if (!group) {
          group = { title: null, section: null, topics: [] };
          subject.groups.push(group);
        }
      } else if (!group) {
        throw new Error(`Lesson ${id} sits outside a chapter in ${key}`);
      }
      group.topics.push({ id, title, taught: state === 'done', note });
    }
    // Flat lists are shown on the page as "done" then "remaining"; the app shows
    // them in course order (by the number in the ID, keeping each prefix together).
    if (!hasChapters && group) {
      const order: string[] = [];
      for (const t of group.topics) {
        const p = t.id.replace(/\d+$/, '');
        if (!order.includes(p)) order.push(p);
      }
      group.topics.sort((a: any, b: any) => {
        const pa = a.id.replace(/\d+$/, ''), pb = b.id.replace(/\d+$/, '');
        if (pa !== pb) return order.indexOf(pa) - order.indexOf(pb);
        return Number(a.id.match(/\d+$/)![0]) - Number(b.id.match(/\d+$/)![0]);
      });
    }
    subjects.push(subject);
  }

  const timeline: any[] = [];
  const tl = html.slice(html.indexOf('<ul class="timeline">'));
  for (const m of tl.slice(0, tl.indexOf('</ul>')).matchAll(/<li>[\s\S]*?<b>(\d+)<\/b><span>([^<]*)<\/span>[\s\S]*?<p>([\s\S]*?)<\/p>(?:\s*<small>([\s\S]*?)<\/small>)?[\s\S]*?<\/li>/g)) {
    timeline.push({ day: Number(m[1]), month: text(m[2]), title: text(m[3]), note: m[4] ? text(m[4]) : null });
  }

  const total = subjects.reduce((n: number, s: any) => n + s.groups.reduce((k: number, g: any) => k + g.topics.length, 0), 0);
  const taught = subjects.reduce((n: number, s: any) => n + s.groups.reduce((k: number, g: any) => k + g.topics.filter((t: any) => t.taught).length, 0), 0);
  const data = {
    format: 1,
    updatedLabel: text(first(/<span>🗓\s*([^<]*)<\/span>/, html)),
    sheetUrl: first(/<a href="(https:\/\/docs\.google\.com\/spreadsheets\/[^"]+)"/, html),
    totals: { lessons: total, taught },
    subjects,
    timeline,
  };
  if (!subjects.length || total < 50) throw new Error(`Only found ${subjects.length} subjects / ${total} lessons; page layout changed?`);
  return data as Curriculum;
}

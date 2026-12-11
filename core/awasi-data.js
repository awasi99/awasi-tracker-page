/*!
 * Awasi core data  ·  Batch 99 (Al-Awasi), Faculty of Medicine, University of Khartoum
 *
 * One topic list for every Awasi app. The tracker page (index.html) is the single
 * source: every lesson row there carries a fixed ID (data-id="PATH-G4"), its state
 * (done / todo) and, once taught, the lecturer and the date. This file reads that
 * page and turns it into one curriculum object, and builds the links that join the
 * apps together:
 *
 *   PATH-G4  ->  Atlas topic G4, its tracker row, a Quiz Web practice session
 *   RAD-R8   ->  Atlas radiology lesson R8, ...
 *
 * Works in the browser (window.AwasiData) and in Node (require / import), no
 * dependencies. Never renumber or reuse an ID: see README.md.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.AwasiData = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var VERSION = 1;

  /* ---------- the apps ---------- */
  var BASE = 'https://awasi99.github.io/awasi-tracker-page/';
  var APPS = {
    hub:     { id: 'hub',     ar: 'بوابة الأواسي',      en: 'Awasi Hub',        url: BASE + 'hub/',
               desc: 'كل تطبيقات الدفعة في مكان واحد: ما درّسناه اليوم، تقدّمك، وروابط كل موضوع.' },
    tracker: { id: 'tracker', ar: 'متابعة المنهج',      en: 'Awasi Tracker',    url: BASE,
               desc: 'تقدّم الدفعة في كل مادة، مع متابعتك الشخصية لكل درس.' },
    atlas:   { id: 'atlas',   ar: 'أطلس الأواسي الطبي', en: 'Awasi Medical Atlas', url: 'https://awasi-atlas.pages.dev/',
               desc: 'الباثولوجي والأشعة: أعضاء ثلاثية الأبعاد، صور حقيقية، فيديوهات واختبارات.' },
    quiz:    { id: 'quiz',    ar: 'كويز ويب',           en: 'Awasi Quiz Web',
               url: 'https://medpulse-medical-education-question-bank-592922509152.europe-west2.run.app/',
               desc: 'بنك الأسئلة، المراجعة المتباعدة، نقاط الضعف، المجموعات الدراسية والمساعد الذكي.' },
    groups:  { id: 'groups',  ar: 'المجموعات الدراسية', en: 'Awasi Study Groups',
               url: 'https://medpulse-medical-education-question-bank-592922509152.europe-west2.run.app/#study_groups',
               desc: 'ذاكر مع زملائك: محادثات، مكالمات صوتية ومراجعة جماعية داخل كويز ويب.' }
  };
  var APP_ORDER = ['hub', 'tracker', 'atlas', 'quiz', 'groups'];

  /* ---------- subjects (card id on the tracker page -> subject) ---------- */
  var SUBJECTS = {
    'subj-path': { key: 'path', prefix: 'PATH', icon: 'flask' },
    'subj-comm': { key: 'comm', prefix: 'COMM', icon: 'people' },
    'subj-ent':  { key: 'ent',  prefix: 'ENT',  icon: 'ear' },
    'subj-eye':  { key: 'eye',  prefix: 'EYE',  icon: 'eye' },
    'subj-rad':  { key: 'rad',  prefix: 'RAD',  icon: 'scan' },
    'subj-for':  { key: 'for',  prefix: 'FOR',  icon: 'scale' },
    'subj-inf':  { key: 'inf',  prefix: 'INF',  icon: 'virus' },
    'subj-psy':  { key: 'psy',  prefix: 'PSY',  icon: 'brain' },
    'subj-der':  { key: 'der',  prefix: 'DERM', icon: 'hand' },
    'subj-eth':  { key: 'eth',  prefix: 'ETH',  icon: 'shield' }
  };

  /* topics the atlas has its own page for (same numbering as the course sheet) */
  var ATLAS_RANGE = { T: 13, G: 17, C: 9, R: 10 };

  var MONTHS = { 'يناير': 1, 'فبراير': 2, 'مارس': 3, 'أبريل': 4, 'ابريل': 4, 'مايو': 5, 'يونيو': 6, 'يوليو': 7,
                 'أغسطس': 8, 'اغسطس': 8, 'سبتمبر': 9, 'أكتوبر': 10, 'اكتوبر': 10, 'نوفمبر': 11, 'ديسمبر': 12 };
  var MONTH_AR = ['', 'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

  /* ---------- small helpers ---------- */
  var ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', '#39': "'" };
  function decode(s) {
    return String(s).replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, function (m, e) {
      if (e[0] === '#') return String.fromCharCode(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1));
      return Object.prototype.hasOwnProperty.call(ENT, e) ? ENT[e] : m;
    });
  }
  function text(html) { return decode(String(html || '').replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim(); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /** "د. تسنيم — الأحد 22 نوفمبر 2026" -> { lecturer, date:'2026-11-22', approx } */
  function parseNote(note) {
    var out = { lecturer: null, date: null, approx: false, planned: null };
    if (!note) return out;
    var m = note.match(/(\d{1,2})\s+([؀-ۿ]+)\s+(\d{4})/);
    if (m && MONTHS[m[2]]) out.date = m[3] + '-' + pad(MONTHS[m[2]]) + '-' + pad(+m[1]);
    if (/تقريبي/.test(note)) out.approx = true;
    var p = note.match(/^تبدأ\s+([؀-ۿ]+)\s+(\d{4})/);
    if (p && MONTHS[p[1]]) out.planned = p[2] + '-' + pad(MONTHS[p[1]]);
    var lec = note.split(/\s+[—·]\s+/)[0].trim();
    if (/^(د\.|أ\.د\.|بروف|مس|مستر|أ\.)\s*\S/.test(lec)) out.lecturer = lec;
    return out;
  }

  /** "4. Disease of stomach II (peptic ulcer)" -> "Disease of stomach II (peptic ulcer)" */
  function cleanName(n) { return n.replace(/^\s*\d+\s*[.)-]\s*/, '').trim(); }

  /* ---------- links between the apps ---------- */
  function atlasCode(id) {
    var m = /^PATH-([TGC])(\d+)$/.exec(id) || /^RAD-(R)(\d+)$/.exec(id);
    if (!m) return null;
    var n = +m[2];
    return n >= 1 && n <= ATLAS_RANGE[m[1]] ? m[1] + n : null;
  }
  function links(topic) {
    var id = typeof topic === 'string' ? topic : topic.id;
    var name = typeof topic === 'string' ? '' : (topic.name || '');
    var code = atlasCode(id);
    var out = {
      tracker: APPS.tracker.url + '#t=' + encodeURIComponent(id),
      practice: APPS.quiz.url + '?practice=' + encodeURIComponent(id) + (name ? '&topic=' + encodeURIComponent(name) : '') + '#ai_tutor',
      atlas: code ? APPS.atlas.url + '#/' + code : null
    };
    return out;
  }

  /* ---------- the parser ---------- */
  /**
   * Reads the tracker page's HTML and returns
   * { version, updated, subjects:[{id,key,prefix,ar,en,chapters,topics:[...]}], topics:[...], byId:{} }
   */
  function parse(html) {
    html = String(html || '');
    var subjects = [], all = [], byId = {};
    var cardRe = /<article class="card[^"]*"[^>]*\sid="(subj-[\w-]+)"[^>]*>([\s\S]*?)<\/article>/g, cm;
    while ((cm = cardRe.exec(html))) {
      var cardId = cm[1], body = cm[2], meta = SUBJECTS[cardId] || { key: cardId.replace(/^subj-/, ''), prefix: '', icon: 'book' };
      var h3 = /<h3>([\s\S]*?)<\/h3>/.exec(body), en = /<p class="en">([\s\S]*?)<\/p>/.exec(body);
      var subj = { id: cardId, key: meta.key, prefix: meta.prefix, icon: meta.icon,
                   ar: h3 ? text(h3[1]) : meta.key, en: en ? text(en[1]).split(/\s+—\s+/)[0] : '',
                   chapters: [], topics: [] };
      /* chapters: each "chapter" block names itself in <span class="ct"><b>NAME</b> */
      var marks = [], chRe = /<span class="ct"><b>([\s\S]*?)<\/b>/g, chm;
      while ((chm = chRe.exec(body))) { marks.push({ at: chm.index, name: text(chm[1]) }); subj.chapters.push(text(chm[1])); }
      var rowRe = /<li data-state="(\w+)" data-id="([^"]+)"[^>]*>([\s\S]*?)<\/li>/g, rm;
      while ((rm = rowRe.exec(body))) {
        var nameM = /class="tname">([\s\S]*?)<\/span>/.exec(rm[3]), noteM = /<small>([\s\S]*?)<\/small>/.exec(rm[3]);
        var label = nameM ? text(nameM[1]) : '';
        var note = noteM ? text(noteM[1]) : '';
        var chapter = null;
        for (var i = 0; i < marks.length; i++) if (marks[i].at < rm.index) chapter = marks[i].name;
        var info = parseNote(note);
        var state = rm[1] === 'done' ? 'done' : rm[1] === 'prog' ? 'prog' : 'todo';
        var t = { id: rm[2], subject: meta.key, chapter: chapter, label: label, name: cleanName(label), state: state,
                  taught_on: state === 'done' ? info.date : null, approx: info.approx,
                  lecturer: state === 'done' ? info.lecturer : null, planned: info.planned, atlas: atlasCode(rm[2]) };
        if (byId[t.id]) throw new Error('Duplicate topic ID on the tracker page: ' + t.id);
        byId[t.id] = t; subj.topics.push(t); all.push(t);
      }
      subj.done = subj.topics.filter(function (t) { return t.state === 'done'; }).length;
      subj.total = subj.topics.length;
      subj.pct = subj.total ? Math.round(100 * subj.done / subj.total) : 0;
      subjects.push(subj);
    }
    var upd = /آخر تحديث:\s*([^<]+)</.exec(html);
    var done = all.filter(function (t) { return t.state === 'done'; }).length;
    return { version: VERSION, source: APPS.tracker.url, updated: upd ? parseNote(text(upd[1])).date : null,
             subjects: subjects, topics: all, byId: byId,
             done: done, total: all.length, pct: all.length ? Math.round(100 * done / all.length) : 0 };
  }

  /** topics taught, newest first (topics with no date at the end) */
  function recent(cur, n) {
    return cur.topics.filter(function (t) { return t.state === 'done'; })
      .slice().sort(function (a, b) { return (b.taught_on || '').localeCompare(a.taught_on || ''); })
      .slice(0, n || 8);
  }

  /** a plain JSON copy (no byId), for curriculum.json and the bot */
  function toJSON(cur) {
    return { version: cur.version, source: cur.source, updated: cur.updated, done: cur.done, total: cur.total, pct: cur.pct,
             apps: APP_ORDER.map(function (k) { return APPS[k]; }),
             subjects: cur.subjects.map(function (s) {
               return { id: s.key, prefix: s.prefix, ar: s.ar, en: s.en, chapters: s.chapters, done: s.done, total: s.total, pct: s.pct,
                        topics: s.topics.map(function (t) {
                          var o = { id: t.id, name: t.name, state: t.state };
                          if (t.chapter) o.chapter = t.chapter;
                          if (t.taught_on) o.taught_on = t.taught_on;
                          if (t.lecturer) o.lecturer = t.lecturer;
                          if (t.planned) o.planned = t.planned;
                          if (t.atlas) o.atlas = t.atlas;
                          return o;
                        }) };
             }) };
  }

  /** "2026-12-11" -> "11 ديسمبر" */
  function arDate(iso, withYear) {
    if (!iso) return '';
    var p = iso.split('-');
    return (+p[2]) + ' ' + MONTH_AR[+p[1]] + (withYear ? ' ' + p[0] : '');
  }

  /* ---------- browser: load the live tracker page once per visit ---------- */
  var CACHE_KEY = 'awasi.curriculum.v1';
  function load(opts) {
    opts = opts || {};
    var url = opts.url || APPS.tracker.url;
    var ls = null; try { ls = window.localStorage; } catch (e) {}
    function fromCache() {
      try { var c = JSON.parse(ls.getItem(CACHE_KEY)); if (c && c.html) { var cur = parse(c.html); cur.cachedAt = c.at; return cur; } } catch (e) {}
      return null;
    }
    if (opts.html) return Promise.resolve(parse(opts.html));
    if (typeof fetch !== 'function') return Promise.resolve(fromCache());
    return fetch(url, { cache: 'no-cache', credentials: 'omit' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.text();
    }).then(function (html) {
      var cur = parse(html);
      if (!cur.topics.length) throw new Error('no topics');
      try { ls && ls.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), html: html.replace(/data:image\/[^"')]+/g, '') })); } catch (e) {}
      return cur;
    }).catch(function () { return fromCache(); });
  }

  return { VERSION: VERSION, APPS: APPS, APP_ORDER: APP_ORDER, SUBJECTS: SUBJECTS,
           parse: parse, parseNote: parseNote, links: links, atlasCode: atlasCode,
           recent: recent, toJSON: toJSON, arDate: arDate, load: load };
});

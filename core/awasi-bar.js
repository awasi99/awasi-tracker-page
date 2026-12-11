/*!
 * <awasi-switcher> · the one app switcher for every Awasi app
 *
 *   <script src="core/awasi-bar.js" defer></script>
 *   <awasi-switcher current="tracker"></awasi-switcher>
 *
 * A small button for an app's top bar. It opens a panel with every Awasi app, so a
 * student can move from the tracker to the atlas to Quiz Web in one tap, and always
 * finds them in the same order with the same names. Self-contained (shadow DOM, no
 * dependencies), right-to-left, follows light/dark mode. Colours are the Awasi brand
 * kit (Quiz Web palette). Keep the APPS list here in step with core/awasi-data.js.
 *
 * Attributes:  current="hub|tracker|atlas|quiz|groups"  label="..." (button text)
 *              compact (icon only)                         align="start|end"
 */
(function () {
  'use strict';
  if (typeof window === 'undefined' || !window.customElements || customElements.get('awasi-switcher')) return;

  var QUIZ = 'https://medpulse-medical-education-question-bank-592922509152.europe-west2.run.app/';
  var APPS = [
    { id: 'hub', ar: 'بوابة الأواسي', en: 'Hub', url: 'https://awasi99.github.io/awasi-tracker-page/hub/',
      tip: 'اليوم، تقدّمك، وكل موضوع بروابطه',
      icon: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h5v-6h4v6h5V9.5"/>' },
    { id: 'tracker', ar: 'متابعة المنهج', en: 'Tracker', url: 'https://awasi99.github.io/awasi-tracker-page/',
      tip: 'ما تمّ تدريسه في كل مادة',
      icon: '<path d="M4 19V5"/><path d="M4 19h16"/><path d="M8 15v-4"/><path d="M12 15V8"/><path d="M16 15v-6"/>' },
    { id: 'atlas', ar: 'الأطلس الطبي', en: 'Atlas', url: 'https://awasi-atlas.pages.dev/',
      tip: 'باثولوجي وأشعة: صور وأعضاء ثلاثية الأبعاد',
      icon: '<path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v16H5.5c-.8 0-1.5-.7-1.5-1.5z"/><path d="M13 4h5.5c.8 0 1.5.7 1.5 1.5v13c0 .8-.7 1.5-1.5 1.5H13z"/><path d="M7 8h1.5M7 11h1.5M15.5 8H17M15.5 11H17"/>' },
    { id: 'quiz', ar: 'كويز ويب', en: 'Quiz Web', url: QUIZ,
      tip: 'بنك الأسئلة والمراجعة والمساعد الذكي',
      icon: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6"/><path d="M12 17h.01"/>' },
    { id: 'groups', ar: 'المجموعات الدراسية', en: 'Study groups', url: QUIZ + '#study_groups',
      tip: 'ذاكر مع زملائك داخل كويز ويب',
      icon: '<circle cx="9" cy="8" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.2A4.5 4.5 0 0 1 21 18.5"/>' }
  ];

  function svg(paths, size) {
    return '<svg viewBox="0 0 24 24" width="' + (size || 20) + '" height="' + (size || 20) + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + '</svg>';
  }
  var GRID = '<rect x="4" y="4" width="6" height="6" rx="1.6"/><rect x="14" y="4" width="6" height="6" rx="1.6"/><rect x="4" y="14" width="6" height="6" rx="1.6"/><rect x="14" y="14" width="6" height="6" rx="1.6"/>';
  var LOGO = '<span class="logo"><img src="https://awasi99.github.io/awasi-tracker-page/core/alawasi-logo.svg" alt="" width="30" height="30" onerror="this.remove()"></span>';

  var CSS = [
    ':host{--aw-surface:#fff;--aw-surface2:#f1f5f9;--aw-ink:#0f172a;--aw-muted:#556275;--aw-line:#e2e8f0;--aw-brand:#2563eb;--aw-brand-ink:#fff;--aw-logo:#0D75B4;',
    'position:relative;display:inline-block;font-family:"IBM Plex Sans Arabic",Cairo,Inter,system-ui,"Segoe UI",Tahoma,sans-serif;direction:rtl;line-height:1.4}',
    '@media (prefers-color-scheme: dark){:host{--aw-surface:#0f172a;--aw-surface2:#1e293b;--aw-ink:#f8fafc;--aw-muted:#94a3b8;--aw-line:#1e293b;--aw-brand:#fbbf24;--aw-brand-ink:#020617}}',
    ':host([theme="light"]){--aw-surface:#fff;--aw-surface2:#f1f5f9;--aw-ink:#0f172a;--aw-muted:#556275;--aw-line:#e2e8f0;--aw-brand:#2563eb;--aw-brand-ink:#fff}',
    ':host([theme="dark"]){--aw-surface:#0f172a;--aw-surface2:#1e293b;--aw-ink:#f8fafc;--aw-muted:#94a3b8;--aw-line:#1e293b;--aw-brand:#fbbf24;--aw-brand-ink:#020617}',
    '*{box-sizing:border-box}',
    '.btn{display:inline-flex;align-items:center;gap:7px;height:40px;padding:0 12px;border-radius:12px;border:1px solid var(--aw-line);background:var(--aw-surface2);color:var(--aw-ink);font:inherit;font-weight:700;font-size:.9rem;cursor:pointer;transition:border-color .15s,transform .15s,box-shadow .15s}',
    '.btn:hover{border-color:var(--aw-brand);box-shadow:0 4px 14px rgba(37,99,235,.15)}',
    '.btn:focus-visible,.app:focus-visible{outline:2px solid var(--aw-brand);outline-offset:2px}',
    '.btn svg{color:var(--aw-brand)}',
    ':host([compact]) .btn{width:40px;padding:0;justify-content:center} :host([compact]) .lbl{display:none}',
    '.panel{position:absolute;top:calc(100% + 10px);inset-inline-end:0;width:min(360px,calc(100vw - 24px));background:var(--aw-surface);color:var(--aw-ink);border:1px solid var(--aw-line);border-radius:18px;box-shadow:0 18px 50px rgba(2,6,23,.28);padding:14px;z-index:2147483000;opacity:0;transform:translateY(-6px) scale(.98);transform-origin:top left;pointer-events:none;transition:opacity .16s,transform .16s}',
    ':host([align="start"]) .panel{inset-inline-end:auto;inset-inline-start:0;transform-origin:top right}',
    ':host([open]) .panel{opacity:1;transform:none;pointer-events:auto}',
    '.head{display:flex;align-items:center;gap:10px;padding:2px 4px 12px;border-bottom:1px solid var(--aw-line);margin-bottom:10px}',
    '.logo{flex:0 0 auto;width:30px;height:30px;border-radius:9px;background:#0D75B4;overflow:hidden;display:block} .logo img{display:block;width:30px;height:30px}',
    '.head b{display:block;font-size:.98rem} .head small{display:block;color:var(--aw-muted);font-size:.76rem;font-weight:600}',
    '.grid{display:grid;gap:6px}',
    '.app{display:flex;align-items:center;gap:12px;padding:10px;border-radius:14px;text-decoration:none;color:inherit;border:1px solid transparent;transition:background .15s,border-color .15s}',
    '.app:hover{background:var(--aw-surface2);border-color:var(--aw-line)}',
    '.ic{flex:0 0 auto;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:linear-gradient(135deg,#1e3a8a,#0D75B4);color:#fff;box-shadow:0 4px 12px rgba(13,117,180,.3)}',
    '.app[data-id="atlas"] .ic{background:linear-gradient(135deg,#0f766e,#0D75B4)} .app[data-id="quiz"] .ic{background:linear-gradient(135deg,#2563eb,#7c3aed)}',
    '.app[data-id="groups"] .ic{background:linear-gradient(135deg,#7c3aed,#db2777)} .app[data-id="hub"] .ic{background:linear-gradient(135deg,#172554,#2563eb)}',
    '.txt{min-width:0;flex:1} .txt b{display:flex;align-items:center;gap:6px;font-size:.92rem} .txt small{display:block;color:var(--aw-muted);font-size:.76rem;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.en{color:var(--aw-muted);font-weight:600;font-size:.72rem;direction:ltr}',
    '.here{margin-inline-start:auto;font-size:.68rem;font-weight:800;background:var(--aw-brand);color:var(--aw-brand-ink);border-radius:999px;padding:2px 8px}',
    '.app[aria-current="page"]{background:var(--aw-surface2);border-color:var(--aw-line)}',
    '.foot{margin-top:10px;padding:10px 6px 2px;border-top:1px solid var(--aw-line);color:var(--aw-muted);font-size:.74rem;text-align:center}',
    '@media (prefers-reduced-motion: reduce){.panel,.btn,.app{transition:none}}'
  ].join('');

  class Switcher extends HTMLElement {}

  Switcher.prototype.connectedCallback = function () {
    if (this._ready) return;
    this._ready = true;
    var self = this, cur = this.getAttribute('current') || '';
    var root = this.attachShadow({ mode: 'open' });
    var items = APPS.map(function (a) {
      var here = a.id === cur;
      return '<a class="app" data-id="' + a.id + '" href="' + a.url + '"' + (here ? ' aria-current="page"' : '') + '>' +
        '<span class="ic">' + svg(a.icon, 21) + '</span>' +
        '<span class="txt"><b>' + a.ar + ' <span class="en">' + a.en + '</span>' + (here ? '<span class="here">أنت هنا</span>' : '') + '</b>' +
        '<small>' + a.tip + '</small></span></a>';
    }).join('');
    root.innerHTML = '<style>' + CSS + '</style>' +
      '<button class="btn" type="button" aria-haspopup="true" aria-expanded="false" title="تطبيقات الأواسي">' + svg(GRID, 18) +
      '<span class="lbl">' + (this.getAttribute('label') || 'تطبيقات الأواسي') + '</span></button>' +
      '<div class="panel" role="menu" aria-label="تطبيقات الأواسي">' +
      '<div class="head">' + LOGO + '<div><b>منظومة الأواسي</b><small>دفعة 99 · كلية الطب · جامعة الخرطوم</small></div></div>' +
      '<nav class="grid">' + items + '</nav>' +
      '<div class="foot">حساب واحد وتقدّم واحد في كل التطبيقات قريباً</div></div>';
    var btn = root.querySelector('.btn');
    function set(open) {
      if (open) self.setAttribute('open', ''); else self.removeAttribute('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    btn.addEventListener('click', function (e) { e.stopPropagation(); set(!self.hasAttribute('open')); });
    root.querySelector('.panel').addEventListener('click', function (e) { e.stopPropagation(); });
    root.querySelectorAll('.app[aria-current="page"]').forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); set(false); });
    });
    document.addEventListener('click', function () { set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && self.hasAttribute('open')) { set(false); btn.focus(); } });
  };

  customElements.define('awasi-switcher', Switcher);
  window.AwasiSwitcherApps = APPS;
})();

/*!
 * Connects the tracker page to the other Awasi apps.
 *
 *  - puts the Awasi app switcher in the top bar
 *  - gives each taught lesson a "Practice" link (Quiz Web) and, where the atlas has the
 *    topic, an "Atlas" link that opens that exact topic
 *  - opens a lesson from a link: index.html#t=PATH-G4 opens Pathology, the GIT chapter,
 *    and highlights the lesson (the hub, the atlas and the bot all link here this way)
 *
 * Needs core/awasi-data.js. Changes nothing in the page's own data.
 */
(function () {
  'use strict';
  var D = window.AwasiData;
  if (!D || !document.querySelector) return;

  var CSS = [
    '.aw-links{display:inline-flex;flex-wrap:wrap;gap:6px;margin-top:5px}',
    '.aw-chip{display:inline-flex;align-items:center;gap:4px;font-size:.74rem;font-weight:700;line-height:1;padding:5px 9px;border-radius:999px;text-decoration:none;border:1px solid var(--line);background:var(--surface2);color:var(--brand);white-space:nowrap;transition:border-color .15s,background .15s}',
    '.aw-chip:hover{border-color:var(--brand);background:var(--surface)}',
    '.aw-chip svg{width:13px;height:13px;flex:0 0 auto}',
    '.aw-chip.atlas{color:#0f766e} @media (prefers-color-scheme: dark){.aw-chip.atlas{color:#5eead4}}',
    '.aw-hit{animation:awHit 2.4s ease-out 1;border-radius:10px}',
    '@keyframes awHit{0%,30%{box-shadow:0 0 0 3px var(--brand);background:var(--prog-bg)}100%{box-shadow:0 0 0 0 transparent}}',
    '.topbar-actions{align-items:center}',
    '@media (max-width:640px){.topbar-actions awasi-switcher{display:inline-block}}',
    '@media (prefers-reduced-motion: reduce){.aw-hit{animation:none;box-shadow:0 0 0 3px var(--brand)}}'
  ].join('');

  var ICON = {
    atlas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v16H5.5c-.8 0-1.5-.7-1.5-1.5z"/><path d="M13 4h5.5c.8 0 1.5.7 1.5 1.5v13c0 .8-.7 1.5-1.5 1.5H13z"/></svg>',
    practice: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>'
  };

  function addStyle() {
    var st = document.createElement('style');
    st.id = 'awasiConnectCss';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function addSwitcher() {
    var bar = document.querySelector('.topbar-actions');
    if (!bar || bar.querySelector('awasi-switcher')) return;
    var sw = document.createElement('awasi-switcher');
    sw.setAttribute('current', 'tracker');
    sw.setAttribute('label', 'التطبيقات');
    if (window.matchMedia && matchMedia('(max-width: 640px)').matches) sw.setAttribute('compact', '');
    bar.insertBefore(sw, bar.firstChild);
  }

  function chip(cls, href, label, title) {
    var a = document.createElement('a');
    a.className = 'aw-chip ' + cls;
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener';
    a.title = title;
    a.innerHTML = ICON[cls] + '<span>' + label + '</span>';
    a.addEventListener('click', function (e) { e.stopPropagation(); });
    return a;
  }

  function addRowLinks() {
    document.querySelectorAll('li[data-id][data-state]').forEach(function (li) {
      if (li.querySelector('.aw-links')) return;
      var main = li.querySelector('.tmain');
      var nameEl = li.querySelector('.tname');
      if (!main || !nameEl) return;
      var id = li.getAttribute('data-id');
      var raw = '';
      nameEl.childNodes.forEach(function (n) { if (n.nodeType === 3) raw += n.nodeValue; });
      var name = (raw || nameEl.textContent).replace(/^\s*\d+\s*[.)-]\s*/, '').trim();
      var L = D.links({ id: id, name: name });
      var box = document.createElement('span');
      box.className = 'aw-links';
      if (L.atlas) box.appendChild(chip('atlas', L.atlas, 'الأطلس', 'افتح "' + name + '" في أطلس الأواسي'));
      if (li.getAttribute('data-state') === 'done') box.appendChild(chip('practice', L.practice, 'تدرّب', 'أسئلة على "' + name + '" في كويز ويب'));
      if (box.childNodes.length) main.appendChild(box);
    });
  }

  /* ---- #t=ID: open the card and chapter, then point at the lesson ---- */
  function openTopic(id) {
    var li = document.querySelector('li[data-id="' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"]');
    if (!li) return false;
    var card = li.closest('.card');
    if (card) {
      var panel = card.querySelector('.detail'), btn = card.querySelector('.toggle');
      if (card.classList.contains('hidden')) {
        var q = document.getElementById('q');
        if (q && q.value) { q.value = ''; q.dispatchEvent(new Event('input')); }
        var all = document.querySelector('.chip[data-filter="all"]');
        if (all) all.click();
      }
      if (panel && panel.hidden && btn) btn.click();
      var dall = card.querySelector('.dchip[data-df="all"]');
      if (dall && dall.getAttribute('aria-pressed') !== 'true') dall.click();
    }
    var ch = li.closest('.chapter');
    if (ch) {
      var body = ch.querySelector('.chap-body'), head = ch.querySelector('.chap-head');
      if (body && body.hidden && head) head.click();
    }
    requestAnimationFrame(function () {
      li.scrollIntoView({ behavior: 'smooth', block: 'center' });
      li.classList.remove('aw-hit');
      void li.offsetWidth;
      li.classList.add('aw-hit');
    });
    return true;
  }
  function fromHash() {
    var m = /^#t=([A-Za-z0-9-]+)$/.exec(location.hash);
    if (m) openTopic(decodeURIComponent(m[1]));
  }

  function init() {
    addStyle();
    addSwitcher();
    addRowLinks();
    fromHash();
    window.addEventListener('hashchange', fromHash);
    window.AwasiTracker = { openTopic: openTopic };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

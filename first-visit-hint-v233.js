/* first-visit-hint-v233.js (r118)
   Gentle first-time hint that replaces the removed 'A first look' popup (Ignacio, 2026-12-23).
   English only. Non-blocking inline strip right under the top header:
   "New here? Check Grown-ups / Help, or scroll down to set up Kids and pick a Look." + Got it.
   Wording approved by Ignacio 2026-12-23. Returning visitors see the strip once until Got it
   (or until both Kids and Look were visited).
   Subtle warm Bedtime Glow breath on the top-bar Grown-ups / Help button and on the Home
   Grown-ups / Help tiles Kids and Look while the hint is active. Each glow stops once that
   button is tapped; all glows and the strip stop on Got it or once both Kids and Look were visited.
   State in localStorage lamp_first_hint233 (JSON {done,gu,kids,look}). No outside requests.
   Marks: _lpFVH233AfterShow, _lpFVH233Hub, _lpFVH233Lang, _lpFVH233Bound. */
(function () {
  'use strict';
  if (window._lpFVH233Bound) return;
  window._lpFVH233Bound = 1;
  var KEY = 'lamp_first_hint233';
  var SID = 'fvh233-css';
  var st = null;
  var mo = null;
  var queued = false;

  function lang() {
    try { if (typeof LANG !== 'undefined' && LANG) return String(LANG); } catch (e) {}
    return (document.documentElement.getAttribute('lang') || 'en').toLowerCase();
  }
  function english() { return lang() === 'en'; }
  function load() {
    var o = null;
    try { o = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { o = null; }
    if (!o || typeof o !== 'object') o = {};
    return { done: o.done ? 1 : 0, gu: o.gu ? 1 : 0, kids: o.kids ? 1 : 0, look: o.look ? 1 : 0 };
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function active() { return english() && st && !st.done; }

  function css() {
    if (document.getElementById(SID)) return;
    var s = document.createElement('style');
    s.id = SID;
    s.textContent =
      '#fvh233{display:flex;align-items:center;gap:12px;margin:0 0 14px;padding:10px 12px 10px 14px;border-radius:16px;' +
      'border:1px solid rgba(194,133,0,.38);background:#fff8ea;color:#3a2f22;box-shadow:0 1px 0 rgba(255,255,255,.6) inset,0 2px 10px rgba(194,133,0,.08);' +
      'font-size:1rem;line-height:1.45}' +
      '#fvh233 .fvh233-ico{flex:none;width:30px;height:30px;display:block}' +
      '#fvh233 .fvh233-txt{flex:1 1 auto;min-width:0;margin:0}' +
      '#fvh233 .fvh233-txt b,#fvh233 .fvh233-txt strong{font-weight:700}' +
      '#fvh233 .fvh233-ok{flex:none;min-height:44px;min-width:72px;padding:8px 14px;border-radius:12px;border:1px solid rgba(194,133,0,.55);' +
      'background:#fffdf8;color:#3a2f22;font:inherit;font-weight:700;cursor:pointer}' +
      '#fvh233 .fvh233-ok:focus-visible{outline:3px solid #c28500;outline-offset:2px}' +
      '@media (max-width:420px){#fvh233{gap:9px;padding:9px 10px 9px 11px;font-size:.96rem}#fvh233 .fvh233-ico{width:26px;height:26px}}' +
      'html[data-look-theme="dark"] #fvh233{background:#2a2419;color:#f3e7cf;border-color:rgba(230,180,84,.45);box-shadow:none}' +
      'html[data-look-theme="dark"] #fvh233 .fvh233-ok{background:#3a3122;color:#f3e7cf;border-color:rgba(230,180,84,.6)}' +
      'html[data-look-theme="contrast"] #fvh233,html[data-look-theme="high-contrast"] #fvh233{background:#000;color:#fff;border:2px solid #ffd966;box-shadow:none}' +
      'html[data-look-theme="contrast"] #fvh233 .fvh233-ok,html[data-look-theme="high-contrast"] #fvh233 .fvh233-ok{background:#000;color:#fff;border:2px solid #ffd966}' +
      '@keyframes fvh233Breath{0%,100%{box-shadow:0 0 0 2px rgba(226,168,74,.30),0 0 8px 2px rgba(230,180,84,.22)}' +
      '50%{box-shadow:0 0 0 3px rgba(226,168,74,.55),0 0 18px 6px rgba(230,180,84,.45)}}' +
      '.fvh233-glow{animation:fvh233Breath 2.8s ease-in-out infinite}' +
      'html[data-look-theme="dark"] .fvh233-glow{animation-name:fvh233BreathDark}' +
      '@keyframes fvh233BreathDark{0%,100%{box-shadow:0 0 0 2px rgba(240,196,110,.30),0 0 8px 2px rgba(240,196,110,.20)}' +
      '50%{box-shadow:0 0 0 3px rgba(240,196,110,.60),0 0 18px 6px rgba(240,196,110,.42)}}' +
      'html[data-look-theme="contrast"] .fvh233-glow,html[data-look-theme="high-contrast"] .fvh233-glow{animation-name:fvh233BreathHC}' +
      '@keyframes fvh233BreathHC{0%,100%{box-shadow:0 0 0 2px rgba(255,217,102,.55)}50%{box-shadow:0 0 0 3px #ffd966,0 0 16px 5px rgba(255,217,102,.55)}}' +
      '@media (prefers-reduced-motion: reduce){.fvh233-glow,html[data-look-theme="dark"] .fvh233-glow,html[data-look-theme="contrast"] .fvh233-glow,' +
      'html[data-look-theme="high-contrast"] .fvh233-glow{animation:none;box-shadow:0 0 0 3px rgba(226,168,74,.5),0 0 14px 4px rgba(230,180,84,.36)}}' +
      '@media print{#fvh233{display:none!important}.fvh233-glow{animation:none!important;box-shadow:none!important}}';
    (document.head || document.documentElement).appendChild(s);
  }

  function guBtn() {
    var nav = document.querySelector('header nav');
    if (!nav) return null;
    var b = nav.querySelectorAll('button'), i, oc;
    for (i = 0; i < b.length; i++) {
      oc = b[i].getAttribute('onclick') || '';
      if (oc.indexOf("show('adults')") >= 0 || oc.indexOf('show("adults")') >= 0) return b[i];
    }
    return null;
  }
  function tile(id) {
    var hub = document.getElementById('hub');
    if (!hub) return null;
    var g = hub.querySelector('.hubgrid.small');
    if (!g) return null;
    var b = g.querySelectorAll('button.hubtile'), i, oc;
    for (i = 0; i < b.length; i++) {
      oc = b[i].getAttribute('onclick') || '';
      if (oc.indexOf("show('" + id + "')") >= 0 || oc.indexOf('show("' + id + '")') >= 0) return b[i];
    }
    return null;
  }
  function setGlow(el, on) {
    if (!el) return;
    if (on) { if (!el.classList.contains('fvh233-glow')) el.classList.add('fvh233-glow'); }
    else if (el.classList.contains('fvh233-glow')) el.classList.remove('fvh233-glow');
  }

  var LANTERN = '<svg class="fvh233-ico" viewBox="0 0 32 32" aria-hidden="true" focusable="false">' +
    '<defs><radialGradient id="fvh233g" cx="50%" cy="55%" r="50%"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".55" stop-color="#f2bf5a" stop-opacity=".75"/><stop offset="1" stop-color="#f2bf5a" stop-opacity="0"/></radialGradient></defs>' +
    '<circle cx="16" cy="17" r="15" fill="url(#fvh233g)"/>' +
    '<rect x="12" y="4" width="8" height="3" rx="1.2" fill="#8a6a3a"/>' +
    '<path d="M10 8h12l1.5 4v11L22 26H10l-1.5-3V12z" fill="#fff3cf" stroke="#8a6a3a" stroke-width="1.4" stroke-linejoin="round"/>' +
    '<path d="M16 12.5c1.8 2 2.6 3.3 2.6 4.6a2.6 2.6 0 0 1-5.2 0c0-1.3.8-2.6 2.6-4.6z" fill="#e8a13a"/>' +
    '<rect x="11" y="26" width="10" height="2.4" rx="1" fill="#8a6a3a"/></svg>';

  function strip() { return document.getElementById('fvh233'); }
  function removeStrip() { var s = strip(); if (s && s.parentNode) s.parentNode.removeChild(s); }
  function ensureStrip() {
    var hdr = document.querySelector('header');
    if (!hdr || !hdr.parentNode) return;
    var s = strip();
    if (!s) {
      s = document.createElement('div');
      s.id = 'fvh233';
      s.className = 'noprint';
      s.setAttribute('role', 'note');
      s.innerHTML = LANTERN +
        '<p class="fvh233-txt">New here? Check <strong>Grown-ups / Help</strong>, or scroll down to set up <strong>Kids</strong> and pick a <strong>Look</strong>.</p>' +
        '<button type="button" class="fvh233-ok">Got it</button>';
      s.querySelector('.fvh233-ok').addEventListener('click', function () { finish(); });
    }
    if (s.previousSibling !== hdr) hdr.parentNode.insertBefore(s, hdr.nextSibling);
  }

  function finish() {
    st.done = 1;
    save();
    render();
  }

  function render() {
    css();
    var on = active();
    if (on) ensureStrip(); else removeStrip();
    setGlow(guBtn(), on && !st.gu);
    setGlow(tile('kids'), on && !st.kids);
    setGlow(tile('look'), on && !st.look);
  }
  function schedule() {
    if (queued) return;
    queued = true;
    setTimeout(function () { queued = false; try { render(); } catch (e) {} }, 30);
  }

  function mark(k) {
    if (!active() || st[k]) return;
    st[k] = 1;
    if (st.kids && st.look) st.done = 1;
    save();
    render();
  }
  function onTap(ev) {
    if (!active()) return;
    var t = ev.target;
    if (!t || !t.closest) return;
    var b = t.closest('button');
    if (!b) return;
    var oc = b.getAttribute('onclick') || '';
    if (b.closest('header nav') && oc.indexOf("show('adults')") >= 0) mark('gu');
    else if (b.closest('#hub .hubgrid.small')) {
      if (oc.indexOf("show('kids')") >= 0) mark('kids');
      else if (oc.indexOf("show('look')") >= 0) mark('look');
    }
  }

  function hook(name, markName) {
    try {
      var f = window[name];
      if (typeof f !== 'function' || f[markName]) return;
      var w = function () { var r = f.apply(this, arguments); schedule(); return r; };
      w[markName] = 1;
      for (var k in f) { try { if (!(k in w)) w[k] = f[k]; } catch (e) {} }
      window[name] = w;
    } catch (e) {}
  }

  function boot() {
    st = load();
    document.addEventListener('click', onTap, true);
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' || ev.key === ' ' || ev.keyCode === 13 || ev.keyCode === 32) onTap(ev);
    }, true);
    hook('afterShow95', '_lpFVH233AfterShow');
    hook('renderHub', '_lpFVH233Hub');
    try {
      mo = new MutationObserver(function () { if (active() || strip() || document.querySelector('.fvh233-glow')) schedule(); });
      mo.observe(document.body, { childList: true, subtree: true });
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-look-theme', 'lang'] });
    } catch (e) {}
    /* safety: never leave a stray first-look dialog around */
    try { var d = document.querySelector('dialog.tour148'); if (d) { try { if (d.open) d.close(); } catch (e2) {} d.remove(); } } catch (e) {}
    render();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.FVH233 = { state: function () { return load(); }, refresh: render, key: KEY };
})();

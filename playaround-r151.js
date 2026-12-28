/* r151 play-around Batch 2: layout, print, and polish. ES5. */
(function () {
  'use strict';
  var doc = document;
  function $(id) { return doc.getElementById(id); }
  function lang() { try { return typeof LANG !== 'undefined' ? LANG : 'en'; } catch (e) { return 'en'; } }
  function tt(s) { try { return typeof gT === 'function' ? gT(s) : s; } catch (e) { return s; } }

  var css = ''
    /* 6: tracing phone — bottom clearance so the floating Home button can scroll clear of the card controls */
    + '@media (max-width:640px){#trace{padding-bottom:88px}#trace .card{box-sizing:border-box;max-width:100%}#trace .trwrap199{max-width:100%;box-sizing:border-box}#trace #trc{max-width:100%!important;box-sizing:border-box}}'
    /* 7: tracing print — white paper, dark heading, picker and canvas on one page */
    + '@media print{'
    + 'html:has(#trace:not(.hidden)),html:has(#trace:not(.hidden)) body{background:#fff!important;background-image:none!important;color:#111!important;color-scheme:light!important}'
    + '#trace,#trace .card,#trace .trwrap199{background:#fff!important;background-image:none!important;color:#111!important;box-shadow:none!important}'
    + '#trace h2,#trace h2 *,#trace p,#trace button,#trace .soft{color:#111!important;-webkit-text-fill-color:#111!important;text-shadow:none!important;opacity:1!important}'
    + '#trace h2{font-size:1.45rem!important;margin:0 0 4px!important}'
    + '#trace .card{border:none!important;padding:6px 8px!important}'
    + '#trace button{background:#fff!important;border:1px solid #444!important;box-shadow:none!important}'
    + '#trace .trwrap199{width:250px!important;height:250px!important;margin:4px auto 0!important}'
    + '#trace button{min-height:0!important;padding:2px 8px!important;margin:2px!important;font-size:.9rem!important}'
    + '#trace .pchip{padding:2px 6px!important}'
    + '#trace p{margin:2px 0!important}'
    + '#trace #trc{background:#fff!important;border-color:#444!important}'
    + '#trace canvas.trfinger199,#trace canvas.wc230-layer,#trace canvas.wc230-model{background:transparent!important}'
    + '#trace button,#trace .trrow{break-inside:avoid}'
    + '#trace .trwrap199,#trace .card{break-inside:avoid;page-break-inside:avoid}'
    + '#fhome,#offpill{display:none!important}'
    /* 8: library one-page sheets */
    + '#print .ppage{padding:0!important}'
    + '#print .ppage h1{font-size:1.45rem!important;margin:2px 0 4px!important}'
    + '#print .ppage .ptext{font-size:1.05rem!important;line-height:1.28!important}'
    + '#print .ppage h3{margin:4px 0 2px!important;font-size:1.05rem!important}'
    + '#print .ppage .tline{margin:2px 0!important;padding:1px 0!important;font-size:1.45rem!important}'
    + '#print .ppage svg{width:132px!important;height:132px!important}'
    + '#print .ppage p{margin:3px 0!important}'
    + '#print .paperQuiz64 ol{margin:2px 0!important;padding-left:1.2em!important}'
    + '#print .paperQuiz64 li{margin:0!important}'
    + '#print .paperQuiz64 li p{margin:0!important;line-height:1.15!important}'
    + '}'
    /* 9: lantern onset contrast on the glowing glass, and longer words stay inside */
    + 'html[data-look-theme=dark] .rc227-word .rc227-on{color:#5A2208!important}'
    + 'html[data-look-theme=contrast] .rc227-word .rc227-on{color:#1A1200!important}'
    + '.rc227-word.rc227-long{font-size:2.15rem!important}'
    + '.rc227-word.rc227-xlong{font-size:1.7rem!important}'
    /* 10: letters strip */
    + '.letstrip151 span{opacity:.82}'
    + '.letstrip151 span[data-known="1"]{opacity:1}'
    + 'html[data-look-theme=dark] .letstrip151{color:#f3ead8}'
    + 'html[data-look-theme=contrast] .letstrip151{color:#fff}'
    /* 11: word ladder phone picker + home clearance */
    + '.ladpick151{display:none}'
    + '@media (max-width:640px){'
    + '.ladpick151{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:48px;margin:6px 0;border-radius:14px;font-size:1.05rem}'
    + '#games .glv.ladcollapsed151{display:none!important}'
    + '#games .lkeys{padding-left:48px;padding-right:48px;box-sizing:border-box}'
    + '#lib .grid .card{padding-left:46px;box-sizing:border-box}'
    + '#games{padding-bottom:80px}'
    + '#lib{padding-bottom:80px}'
    + '}'
    /* 12: horizon note */
    + '.sc151-horizon{text-align:center;margin:8px auto;max-width:28rem;font-size:1.05rem}'
    + '#math .sc132-board{pointer-events:none!important}'
    + '#math .sc132-card .sc132-star{pointer-events:auto!important;cursor:pointer}'
    + '#math .sc132-card .sc132-star .sc151-hit{fill:transparent;stroke:none;pointer-events:all}'
    + '#math .sc132-card .sc132-star circle:not(.sc151-hit){stroke:#1a140c;stroke-width:0.7}'
    ;
  function inject() {
    if ($('r151css')) return;
    var s = doc.createElement('style');
    s.id = 'r151css';
    s.textContent = css;
    (doc.head || doc.documentElement).appendChild(s);
  }

  function markStrip() {
    var strip = doc.querySelector('#letters .letstrip151');
    if (!strip) return;
    var spans = strip.querySelectorAll('span');
    for (var i = 0; i < spans.length; i++) {
      var known = (spans[i].style.opacity === '1');
      spans[i].setAttribute('data-known', known ? '1' : '0');
    }
  }

  function fitLantern() {
    var w = doc.querySelector('#rc227lantern .rc227-word');
    if (!w) return;
    var n = (w.textContent || '').replace(/\s+/g, '').length;
    w.classList.toggle('rc227-long', n >= 4 && n < 6);
    w.classList.toggle('rc227-xlong', n >= 6);
  }
  function hideLanternByGrade() {
    var card = $('rc227card');
    if (!card) return;
    var g = '';
    try { g = LF && LF.g; } catch (e) {}
    if (g === 'g35') card.style.display = 'none';
    else card.style.display = '';
  }

  var ladOpen = false;
  var skyDate = null;
  function compactLadder() {
    var games = $('games');
    if (!games) return;
    var glv = games.querySelector('.glv');
    var panel = games.querySelector('.lpanel');
    var old = games.querySelector('.ladpick151');
    if (!glv || !panel) { if (old) old.parentNode.removeChild(old); return; }
    if (!glv.querySelector('button[onclick*="GM.lad"]')) { if (old) old.parentNode.removeChild(old); return; }
    var cur = glv.querySelector('button.p');
    var label = '';
    if (cur) {
      var bits = [];
      for (var n = 0; n < cur.childNodes.length; n++) {
        var node = cur.childNodes[n];
        if (node.nodeType === 3) bits.push(node.nodeValue);
        else if (node.nodeType === 1 && node.tagName !== 'SMALL') bits.push(node.textContent);
      }
      label = bits.join('').replace(/\s+/g, ' ').trim();
    }
    if (!old) {
      old = doc.createElement('button');
      old.type = 'button';
      old.className = 'ladpick151';
      glv.parentNode.insertBefore(old, glv);
      old.onclick = function () {
        ladOpen = !ladOpen;
        compactLadder();
      };
    }
    old.setAttribute('aria-expanded', ladOpen ? 'true' : 'false');
    var want = (ladOpen ? tt('Hide ladders') : tt('Choose a ladder')) + (label ? ' · ' + label : '');
    if (old.getAttribute('data-want') !== want) {
      old.setAttribute('data-want', want);
      old.textContent = '';
      old.appendChild(doc.createTextNode((ladOpen ? tt('Hide ladders') : tt('Choose a ladder'))));
      if (label) {
        old.appendChild(doc.createTextNode(' · '));
        var sp = doc.createElement('span');
        sp.textContent = label;
        old.appendChild(sp);
        /* keep the ladder words in their own element so the Spanish dictionary does not swap CAT → DOG */
        var parts = label.split('→');
        if (parts.length === 2) {
          sp.textContent = '';
          sp.appendChild(doc.createTextNode(parts[0].trim()));
          var ar = doc.createElement('span');
          ar.textContent = ' → ';
          sp.appendChild(ar);
          sp.appendChild(doc.createTextNode(parts[1].trim()));
        }
      }
    }
    if (window.innerWidth <= 640 && !ladOpen) glv.classList.add('ladcollapsed151');
    else glv.classList.remove('ladcollapsed151');
  }

  function starAlt(st, jd, city) {
    try {
      if (typeof skyAltAz112 === 'function') return skyAltAz112(st.ra, st.dec, jd, city).alt;
    } catch (e) {}
    try { return SkyTonight.altAz(st.ra, st.dec, city.lat, city.lon, jd).alt; } catch (e2) { return 90; }
  }
  function cityObj() {
    try {
      var list = typeof skyCities112 === 'function' ? skyCities112() : [];
      var sel = $('starCity132');
      var i = sel ? +sel.value : 0;
      var c = list[i];
      if (c) return { name: c[0], lat: c[1], lon: c[2] };
    } catch (e) {}
    return null;
  }
  function horizonNote() {
    var math = $('math');
    if (!math || typeof MATH !== 'object' || MATH.unit !== 'stars') return;
    var old = math.querySelector('.sc151-horizon');
    var st = null;
    try { st = StarCount132.state(); } catch (e) {}
    if (!st) { if (old) old.remove(); return; }
    var fig = StarCount132.core[st.id];
    var city = cityObj();
    var below = 0;
    if (fig && city) {
      var jd = StarCount132.jdNow ? StarCount132.jdNow(skyDate || undefined) : null;
      for (var i = 0; i < fig.stars.length; i++) if (starAlt(fig.stars[i], jd, city) < 0) below++;
    }
    /* also note when a drawn star sits in the lower band that used to hide behind the lantern, if it is below the horizon */
    if (!below) { if (old) old.remove(); }
    else {
      if (!old) {
        old = doc.createElement('p');
        old.className = 'sc151-horizon soft';
        var stage = math.querySelector('.toy132-stage');
        if (stage && stage.parentNode) stage.parentNode.insertBefore(old, stage.nextSibling);
        else math.appendChild(old);
      }
      old.textContent = below === 1
        ? tt('One star is below the horizon, so it is not in the sky right now.')
        : tt('Some stars are below the horizon, so they are not in the sky right now.');
    }
    var stars = math.querySelectorAll('g.sc132-star');
    for (var k = 0; k < stars.length; k++) {
      if (stars[k].querySelector('.sc151-hit')) continue;
      var c = stars[k].querySelector('circle');
      if (!c) continue;
      var hit = doc.createElementNS('http://www.w3.org/2000/svg', 'circle');
      hit.setAttribute('class', 'sc151-hit');
      hit.setAttribute('cx', c.getAttribute('cx'));
      hit.setAttribute('cy', c.getAttribute('cy'));
      hit.setAttribute('r', '14');
      stars[k].insertBefore(hit, stars[k].firstChild);
    }
  }

  var busy = false;
  var again = false;
  function refresh() {
    if (busy) { again = true; return; }
    busy = true;
    try {
      inject();
      markStrip();
      fitLantern();
      hideLanternByGrade();
      compactLadder();
      horizonNote();
    } finally {
      setTimeout(function () {
        busy = false;
        if (again) { again = false; refresh(); }
      }, 0);
    }
  }

  function wrap(name) {
    var prev = window[name];
    if (typeof prev !== 'function' || prev._r151) return;
    var f = function () {
      var r = prev.apply(this, arguments);
      try { refresh(); } catch (e) {}
      if (r && typeof r.then === 'function') r.then(function () { try { refresh(); } catch (e2) {} });
      return r;
    };
    f._r151 = 1;
    window[name] = f;
  }
  function rememberDate() {
    try {
      if (window.StarCount132 && typeof StarCount132.setDate === 'function' && !StarCount132.setDate._r151) {
        var prev = StarCount132.setDate;
        var f = function (d) { skyDate = d || null; return prev.apply(this, arguments); };
        f._r151 = 1;
        StarCount132.setDate = f;
      }
    } catch (e) {}
  }
  function install() {
    inject();
    rememberDate();
    ['show', 'render', 'renderLib', 'renderLetters', 'renderTrace', 'renderMath', 'mathOpen', 'ladRender'].forEach(wrap);
    refresh();
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', install);
  else install();
  window.addEventListener('load', function () { install(); refresh(); });
  window.addEventListener('resize', function () { try { compactLadder(); } catch (e) {} });
  if (typeof MutationObserver === 'function') {
    var mo = new MutationObserver(function () { try { refresh(); } catch (e) {} });
    function watch() {
      ['trace', 'letters', 'lib', 'games', 'math', 'print'].forEach(function (id) {
        var el = $(id);
        if (el && !el._r151w) { el._r151w = 1; mo.observe(el, { childList: true, subtree: true }); }
      });
    }
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', watch);
    else watch();
    window.addEventListener('load', watch);
  }
})();

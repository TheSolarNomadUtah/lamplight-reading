/* grownups-help-v217.js — Merge Help into Grown-ups, tuck Credits behind a button,
   and put a new Print button in Help's spot on Home (and Grown-ups).
   ES5 only (iOS 15 Safari). Zero data, offline-friendly, no outside requests.
   Spanish frozen (lang/es.json untouched; drafts in es-drafts-grownups-help.json).
   Unique wrap marks: _lpGH217Show, _lpGH217Show97, _lpGH217Hub, _lpGH217Adults,
   _lpGH217About, _lpGH217AfterShow, _lpGH217Art,
   _lpGH217Lib, _lpGH217LibShow. r65: the story-print tile is removed (its tip moves to the Story library). */
(function(root){
'use strict';

var D = document;
function $i(id){ return D.getElementById(id); }
function T(k, o){
  try{ return typeof gT === 'function' ? gT(k, o) : String(k || ''); }
  catch(e){ return String(k || ''); }
}
function E(s){
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
function hasMark(fn, mark){
  var i = 0;
  while (fn && i < 64) {
    if (fn[mark]) return true;
    fn = fn._lpPrev;
    i++;
  }
  return false;
}
function wrapObj(obj, key, mark, make){
  if (!obj || typeof obj[key] !== 'function') return false;
  var prev = obj[key];
  if (hasMark(prev, mark)) return false;
  var next = make(prev);
  next[mark] = 1;
  next._lpPrev = prev;
  obj[key] = next;
  return true;
}

/* Expressive original SVGs matching icons65.js storybook style */
var SVG_GROWNUPS =
  '<svg class="lamp-art63 gh217-ico" viewBox="0 0 100 100" width="44" height="44" aria-hidden="true" focusable="false">' +
    '<g stroke="#72583f" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M12 72 Q30 62 48 72 L48 34 Q30 24 12 34 Z" fill="#f4e4bf"/>' +
      '<path d="M48 72 Q66 62 84 72 L84 34 Q66 24 48 34 Z" fill="#efd8b0"/>' +
      '<path d="M20 45 H40 M20 55 H38 M56 45 H76 M56 55 H74" fill="none" stroke="#9b7d5c" stroke-width="2.2"/>' +
      '<circle cx="48" cy="22" r="14" fill="#ffe9a8"/>' +
      '<path d="M48 11 L50.8 18.6 L58.6 21.5 L50.8 24.4 L48 32 L45.2 24.4 L37.4 21.5 L45.2 18.6 Z" fill="#e7b64c"/>' +
      '<path d="M26 83 Q48 76 70 83" fill="none" stroke="#72583f" stroke-width="2.8"/>' +
    '</g>' +
  '</svg>';

var SVG_PRINT =
  '<svg class="lamp-art63 gh217-ico" data-original-art="gh217-printed-pages" viewBox="0 0 100 100" width="100" height="100" aria-hidden="true" focusable="false">' +
    '<circle class="art-plate63" cx="50" cy="50" r="47" fill="#fff2d8" stroke="#72583f" stroke-width="2"/>' +
    '<g transform="translate(17 17) scale(.66)" stroke="#72583f" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">' +
      '<rect x="26" y="12" width="48" height="28" rx="4" fill="#fff6e2"/>' +
      '<path d="M35 21 H65 M35 29 H58" fill="none" stroke="#9b7d5c" stroke-width="2.2"/>' +
      '<rect x="14" y="34" width="72" height="34" rx="10" fill="#b4c7b3"/>' +
      '<circle cx="72" cy="46" r="3.6" fill="#f3d792"/>' +
      '<rect x="24" y="54" width="52" height="34" rx="4" fill="#fff6e2"/>' +
      '<path d="M34 65 H66 M34 73 H58" fill="none" stroke="#72583f" stroke-width="2.2"/>' +
      '<path d="M50 78 L52 82 L56 82.6 L53 85.2 L53.8 89 L50 87 L46.2 89 L47 85.2 L44 82.6 L48 82 Z" fill="#e7b64c" stroke-width="1.8"/>' +
    '</g>' +
  '</svg>';

var SVG_CREDITS =
  '<svg class="lamp-art63 gh217-ico-sm" viewBox="0 0 100 100" width="26" height="26" aria-hidden="true" focusable="false">' +
    '<g stroke="#72583f" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">' +
      '<rect x="18" y="16" width="64" height="68" rx="9" fill="#f4e4bf"/>' +
      '<path d="M32 34 H68 M32 47 H68 M32 60 H54" fill="none" stroke="#72583f" stroke-width="2.6"/>' +
      '<circle cx="67" cy="67" r="13" fill="#e7c785"/>' +
      '<path d="M67 59 L69.3 64.4 L75 65 L70.6 68.7 L71.9 74.4 L67 71.4 L62.1 74.4 L63.4 68.7 L59 65 L64.7 64.4 Z" fill="#fff6e2" stroke-width="1.8"/>' +
    '</g>' +
  '</svg>';

var creditsOpen = false;

function openPrintables(){
  /* Printables133.hub() only draws the hub; it does not show the section. Show it first. */
  try{ if (typeof show === 'function') show('printables'); }catch(e2){}
  try{
    if (root.Printables133 && typeof root.Printables133.hub === 'function') root.Printables133.hub();
  }catch(e){}
}
root.ghOpenPrint217 = openPrintables;

function injectCSS(){
  if ($i('gh217css')) return;
  var s = D.createElement('style');
  s.id = 'gh217css';
  s.textContent =
    'header nav{display:flex;flex-wrap:wrap;justify-content:center;gap:6px}' +
    'header nav button[data-gh217-nav]{display:inline-flex;align-items:center;justify-content:center;gap:5px;white-space:nowrap}' +
    'header nav button[data-gh217-nav] .gh217-ico{width:26px;height:26px;flex:none}' +
    '@media (max-width:420px){header nav button{padding-left:9px;padding-right:9px;font-size:.94rem;min-height:48px}header nav button[data-gh217-nav] .gh217-ico{width:22px;height:22px}}' +
    '.hubtile[data-gh217-print] .gh217-ico{display:block;margin:0 auto}' +
    '#adults h2 .gh217-ico{width:34px;height:34px;vertical-align:-7px;margin-inline-end:6px}' +
    '#adults .gh217-guide-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:10px}' +
    '@media (max-width:560px){#adults .gh217-guide-grid{grid-template-columns:1fr}}' +
    '#adults .gh217-guide-item{border:1px solid var(--soft);border-radius:14px;padding:10px 12px;background:var(--bg);color:var(--ink)}' +
    '#adults .gh217-guide-item h4{margin:0 0 4px;font-size:1rem;color:var(--ink)}' +
    '#adults .gh217-guide-item p{margin:0;font-size:.95rem;line-height:1.45;color:var(--ink)}' +
    '#adults .gh217-move-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;align-items:center}' +
    '#adults .gh217-move-actions button,#adults .gh217-move-actions label.button{min-height:48px;display:inline-flex;align-items:center;justify-content:center;padding:8px 14px;color:var(--ink);background:var(--bg);border:2px solid var(--acc);border-radius:12px;font-weight:700;cursor:pointer}' +
    '#adults .gh217-cred-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px}' +
    '#adults .gh217-cred-btn{display:inline-flex;align-items:center;gap:8px;min-height:52px;padding:10px 16px;font-weight:700;border-radius:14px}' +
    '#adults .gh217-cred-btn .gh217-ico-sm{width:24px;height:24px;flex:none}' +
    '#adults .gh217-cred-panel{margin-top:12px;border:2px solid var(--acc)}' +
    '#adults .gh217-cred-panel[hidden]{display:none!important}' +
    '#adults .gh217-cred-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px;flex-wrap:wrap}' +
    '#adults .gh217-cred-head h3{margin:0;color:var(--ink)}' +
    '#adults .gh217-cred-sec{border-top:1px solid var(--soft);padding-top:10px;margin-top:10px}' +
    '#adults .gh217-cred-sec:first-of-type{border-top:none;padding-top:0;margin-top:4px}' +
    '#adults .gh217-cred-sec h4{margin:0 0 6px;font-size:1rem;color:var(--ink)}' +
    '#adults .gh217-cred-sec p{margin:0 0 8px;font-size:.94rem;line-height:1.45;color:var(--ink);overflow-wrap:break-word}' +
    '#adults .gh217-cred-sec a{color:var(--ink);font-weight:700;text-decoration:underline;text-underline-offset:3px;display:inline-flex;align-items:center;min-height:44px;padding:0 2px}' +
    '#adults .gh217-cred-close{min-height:48px;padding:8px 14px;font-weight:700}' +
    '#adults[data-gh217-ready="1"] > .lunacredit89,' +
    '#adults[data-gh217-ready="1"] > .singcredit,' +
    '#adults[data-gh217-ready="1"] > .sfxcredit,' +
    '#adults[data-gh217-ready="1"] > .instcredit,' +
    '#adults[data-gh217-ready="1"] > .bellcredit{display:none!important}' +
    '#adults[data-gh217-ready="1"] [data-print133]{display:none!important}' +
    '#adults .gh217-tight{margin:.3em 0 0;padding-inline-start:1.2em}' +
    '#adults .gh217-tight li{margin:.25em 0;line-height:1.45}' +
    '#adults [data-gh217-seedshort] p{line-height:1.45}' +
    '@media (max-width:640px){#adults .gh217-cred-panel{margin-inline-start:44px}#adults .gh217-cred-panel .gh217-cred-panel{margin-inline-start:0}}' +
    '#adults [data-skyhelp112].gh217-skyshortcard > p{display:none!important}' +
    '#adults .gh217-cred-panel a,#adults .gh217-cred-panel p{overflow-wrap:anywhere;word-break:break-word}' +
    '#lib p.gh217-libtip{margin:.15em 0 .7em;font-size:.95rem;line-height:1.4;color:var(--ink);overflow-wrap:break-word;max-width:100%}';
  (D.head || D.documentElement).appendChild(s);
}

/* 1. Header nav: rename Grown-ups -> Grown-ups / Help + fresh icon */
function updateHeaderNav(){
  var nav = D.querySelector('header nav');
  if (!nav) return;
  var btns = nav.querySelectorAll('button');
  for (var i = 0; i < btns.length; i++) {
    var b = btns[i];
    var oc = b.getAttribute('onclick') || '';
    if (oc.indexOf("show('adults')") >= 0 || oc.indexOf('show("adults")') >= 0) {
      if (b.getAttribute('data-gh217-nav') !== '1') {
        b.setAttribute('data-gh217-nav', '1');
        b.innerHTML = SVG_GROWNUPS + ' <span>' + E(T('Grown-ups / Help')) + '</span>';
      }
    }
  }
}

/* 2. Build a Print tile for Home or Grown-ups */
function makePrintTile(){
  var b = D.createElement('button');
  b.type = 'button';
  b.className = 'hubtile';
  b.setAttribute('data-gh217-print', '1');
  b.setAttribute('onclick', 'ghOpenPrint217()');
  b.innerHTML = SVG_PRINT + E(T('Printed pages'));
  return b;
}

/* r65: a story-print tile opens the Library (show('lib')) and is labelled Print / Print pages / Print stories. */
function isStoryPrintTile(t, oc, txt){
  if (t && t.getAttribute('data-gh217-storyprint')) return true;
  if (!(oc === "show('lib')" || oc === 'show("lib")')) return false;
  return /print|imprimir/i.test(txt || '');
}

/* 3. Home (#hub): replace Help tile in its exact spot with Print; relabel story-print tile; update Grown-ups heading */
function patchHub(){
  var hub = $i('hub');
  if (!hub) return;
  var hs = hub.querySelectorAll('h3.hh');
  for (var h = 0; h < hs.length; h++) {
    var ht = (hs[h].textContent || '').replace(/\s+/g, ' ').trim();
    if (ht === 'Grown-ups' || ht === T('Grown-ups')) {
      hs[h].textContent = T('Grown-ups / Help');
    }
  }
  var small = hub.querySelector('.hubgrid.small');
  if (!small) return;
  var tiles = small.querySelectorAll('button.hubtile');
  var replaced = false;
  for (var i = 0; i < tiles.length; i++) {
    var t = tiles[i];
    var oc = t.getAttribute('onclick') || '';
    var txt = (t.textContent || '').replace(/\s+/g, ' ').trim();
    if (oc.indexOf("show('about')") >= 0 || oc.indexOf('show("about")') >= 0) {
      var pt = makePrintTile();
      t.parentNode.replaceChild(pt, t);
      replaced = true;
    } else if (isStoryPrintTile(t, oc, txt)) {
      /* r65 (Ignacio 2026-12-19): the story-print tile repeats the Library; remove it.
         The print tip now sits at the top of the Story library. */
      t.parentNode.removeChild(t);
    }
  }
  if (!replaced && !small.querySelector('[data-gh217-print]')) {
    small.appendChild(makePrintTile());
  }
}

/* r65: one-line print tip at the top of the regular Story library (#lib). Not added when the
   old print-mode note (#printnote, PRINTMODE) is showing, so the two never stack. */
var LIBTIP_EN = 'Tap Print on any story to print a one-page sheet from this device.';
var LIBTIP_ES = 'Toca Imprimir en cualquier cuento para imprimir una hoja de una p\u00e1gina desde este dispositivo.';
function libTipText(){
  var lang = '';
  try{ lang = typeof LANG !== 'undefined' ? String(LANG) : ''; }catch(e){}
  if (lang === 'es') return LIBTIP_ES;
  return LIBTIP_EN;
}
function printModeOn(lib){
  try{ if (typeof PRINTMODE !== 'undefined' && PRINTMODE) return true; }catch(e){}
  return !!(lib && lib.querySelector('#printnote'));
}
function patchLib(){
  var lib = $i('lib');
  if (!lib) return;
  var tip = lib.querySelector('[data-gh217-libtip]');
  var card = lib.querySelector(':scope > .card');
  var h2 = card ? card.querySelector('h2') : null;
  if (!h2 || printModeOn(lib)) {
    if (tip && tip.parentNode) tip.parentNode.removeChild(tip);
    return;
  }
  var tips = lib.querySelectorAll('[data-gh217-libtip]');
  for (var i = 1; i < tips.length; i++) tips[i].parentNode.removeChild(tips[i]);
  if (!tip) {
    tip = D.createElement('p');
    tip.className = 'soft gh217-libtip';
    tip.setAttribute('data-gh217-libtip', '1');
  }
  var txt = libTipText();
  if (tip.textContent !== txt) tip.textContent = txt;
  if (tip.previousSibling !== h2 || tip.parentNode !== h2.parentNode) {
    h2.parentNode.insertBefore(tip, h2.nextSibling);
  }
}

function isYoursOpen(sec){
  if (!sec) return false;
  if (sec.getAttribute('data-yours-open')) return true;
  if (sec.querySelector('[data-yours-editor125],[data-yours-gate125]')) return true;
  return false;
}

function fixLicenseHref(h){
  if (!h) return h;
  var p = String(h).split('?')[0].split('#')[0];
  if (p === 'LICENSE' || p === '/LICENSE') return 'LICENSE.txt';
  if (p === 'LICENSE-CONTENT' || p === '/LICENSE-CONTENT' || p === 'LICENSES.md' || p === '/LICENSES.md') return 'LICENSE-CONTENT.txt';
  return h;
}

function fixLinksIn(el){
  if (!el || !el.querySelectorAll) return;
  var links = el.querySelectorAll('a[href]');
  for (var i = 0; i < links.length; i++) {
    var cur = links[i].getAttribute('href') || '';
    var next = fixLicenseHref(cur);
    if (next && next !== cur) links[i].setAttribute('href', next);
  }
}

function guideCardHTML(){
  return '<div class="card" data-gh217-guide="1">' +
    '<h3 class="kline" style="margin-top:0">' + E(T('Quick guide')) + '</h3>' +
    '<div class="gh217-guide-grid">' +
      '<div class="gh217-guide-item">' +
        '<h4>' + E(T("Today's Story")) + '</h4>' +
        '<p>' + E(T('On Home, share a story in Solo (self-paced with gentle questions), Read Together (tap tricky words), or Printed Page.')) + '</p>' +
      '</div>' +
      '<div class="gh217-guide-item">' +
        '<h4>' + E(T('Kids & Lamp')) + '</h4>' +
        '<p>' + E(T('Add each child in Kids for separate progress, Lamp colors, companions (Moth, Owl, and more), and an optional story grade.')) + '</p>' +
      '</div>' +
      '<div class="gh217-guide-item">' +
        '<h4>' + E(T('Explore & Games')) + '</h4>' +
        '<p>' + E(T('Explore holds more to enjoy, including games. Games are gentle, self-paced practice, and harder levels open when your child is ready. There are no timers and no scores.')) + '</p>' +
      '</div>' +
      '<div class="gh217-guide-item">' +
        '<h4>' + E(T('Settings & Offline')) + '</h4>' +
        '<p>' + E(T('Menu language is on Home. Colors and text size are in Look. Lamplight opens offline after the first visit.')) + '</p>' +
      '</div>' +
    '</div>' +
  '</div>';
}

function moveCardHTML(){
  var name = 'this child';
  try{
    if (typeof curProfile === 'function' && curProfile()) name = curProfile().name || name;
  }catch(e){}
  var onOld = false;
  try{ onOld = typeof ON_OLD !== 'undefined' && !!ON_OLD; }catch(e2){}
  return '<div class="card" data-gh217-move="1">' +
    '<h3 class="kline" style="margin-top:0">' + E(T('Backups & moving devices')) + '</h3>' +
    '<p>' + E(T('Progress stays only on this device. Save a backup file to carry kids and progress to another device.')) + '</p>' +
    '<div class="gh217-move-actions">' +
      '<button type="button" onclick="exportAll()">' + E(T('Save progress file')) + '</button>' +
      '<label class="button">' + E(T('Load progress file')) + '<input type="file" accept=".json,application/json" hidden onchange="mvImportFile(this.files[0])"></label>' +
      '<button type="button" onclick="exportLog()">' + E(T('Export log (JSON)')) + '</button>' +
      '<button type="button" onclick="pErase68()">' + E(T("Erase {name}'s progress", { name: name })) + '</button>' +
      (onOld ? '<button type="button" class="p" onclick="location.href=mvLink()">' + E(T('Move everything to lamplightlearn.org')) + '</button>' : '') +
    '</div>' +
  '</div>';
}

function toggleCredits(force){
  var panel = $i('gh217CreditsPanel');
  var btn = D.querySelector('#adults [data-gh217-credits-btn]');
  if (!panel || !btn) return;
  var next = typeof force === 'boolean' ? force : panel.hidden;
  creditsOpen = next;
  panel.hidden = !next;
  btn.setAttribute('aria-expanded', next ? 'true' : 'false');
  if (next) {
    try{ panel.scrollIntoView({ behavior: 'auto', block: 'nearest' }); }catch(e){}
  } else {
    try{ btn.focus(); }catch(e2){}
  }
}
root.ghToggleCredits217 = toggleCredits;

function cleanLeadingEmoji(s){
  return String(s || '').replace(/^[^A-Za-z0-9(]+/, '').trim();
}

function collectCreditsInto(sec, panel){
  var audioBox = panel.querySelector('[data-gh217-sec="audio"]');
  var starsBox = panel.querySelector('[data-gh217-sec="stars"]');
  var artBox = panel.querySelector('[data-gh217-sec="art"]');
  var licBox = panel.querySelector('[data-gh217-sec="licenses"]');
  if (!audioBox || !starsBox || !artBox || !licBox) return;

  function addPara(box, key, text){
    if (!text) return;
    if (box.querySelector('[data-gh217-ck="' + key + '"]')) return;
    var p = D.createElement('p');
    p.setAttribute('data-gh217-ck', key);
    p.textContent = text;
    box.appendChild(p);
  }

  /* Audio / voice / singing credits */
  var kokoroText = '';
  try{ if (typeof KOKORO_CREDIT === 'string') kokoroText = KOKORO_CREDIT; }catch(e){}
  var cards = sec.querySelectorAll(':scope > .card');
  for (var i = 0; i < cards.length; i++) {
    var c = cards[i];
    if (c.hasAttribute('data-gh217-credits-wrap') || c.hasAttribute('data-gh217-guide') || c.hasAttribute('data-gh217-move')) continue;
    var ct = (c.textContent || '').replace(/\s+/g, ' ').trim();
    if (/Kokoro-82M voices/i.test(ct) && c.children.length <= 2) {
      if (!kokoroText) kokoroText = cleanLeadingEmoji(ct);
      c.parentNode.removeChild(c);
    }
  }
  if (kokoroText) addPara(audioBox, 'kokoro', cleanLeadingEmoji(kokoroText));
  addPara(audioBox, 'luna', T('Singing: Luna. Played as recorded, with no pitch changes.'));

  var sfxEl = sec.querySelector(':scope > .sfxcredit');
  var sfxTxt = sfxEl ? cleanLeadingEmoji(sfxEl.textContent) : (typeof SFX_CREDIT === 'string' ? T(SFX_CREDIT) : '');
  if (sfxTxt) addPara(audioBox, 'sfx', sfxTxt);

  var instEl = sec.querySelector(':scope > .instcredit');
  var instTxt = instEl ? cleanLeadingEmoji(instEl.textContent) : (typeof INST_CREDIT === 'string' ? T(INST_CREDIT) : '');
  if (instTxt) addPara(audioBox, 'inst', instTxt);

  var bellEl = sec.querySelector(':scope > .bellcredit');
  var bellTxt = bellEl ? cleanLeadingEmoji(bellEl.textContent) : (typeof BELL_CREDIT === 'string' ? T(BELL_CREDIT) : '');
  if (bellTxt) addPara(audioBox, 'bell', bellTxt);

  /* Star friends & Sky Tonight credits */
  var starCred = sec.querySelector('[data-starcredits212]');
  if (starCred && !panel.contains(starCred)) {
    starsBox.appendChild(starCred);
  }
  var norma = sec.querySelector('[data-il-credit123]');
  if (norma && !panel.contains(norma)) {
    starsBox.appendChild(norma);
  }

  /* Art & inspiration credits from Keep the Seed card ([data-seed145]) */
  var seed = sec.querySelector('[data-seed145]');
  if (seed && !seed.getAttribute('data-gh217-trimmed')) {
    seed.setAttribute('data-gh217-trimmed', '1');
    var children = [];
    for (var k = 0; k < seed.children.length; k++) children.push(seed.children[k]);
    var movingArt = false;
    for (var m = 0; m < children.length; m++) {
      var ch = children[m];
      var txt = (ch.textContent || '').replace(/\s+/g, ' ').trim();
      if (ch.tagName === 'H3' && /Where the art comes from/i.test(txt)) {
        movingArt = true;
        ch.parentNode.removeChild(ch);
        continue;
      }
      if (ch.hasAttribute && ch.hasAttribute('data-starcredits212')) {
        starsBox.appendChild(ch);
        continue;
      }
      if (movingArt) {
        if (ch.querySelector && ch.querySelector('a[href*="LICENSE"]')) {
          licBox.appendChild(ch);
        } else {
          artBox.appendChild(ch);
        }
      }
    }
  }

  /* Shell / Owl / Moth (Haeckel & Audubon) + Inner light credits */
  var il119 = sec.querySelector('[data-il-credit119]');
  if (il119 && !panel.contains(il119)) {
    il119.classList.remove('card');
    artBox.appendChild(il119);
  }
  var il120 = sec.querySelector('[data-il-credit120]');
  if (il120 && !panel.contains(il120)) {
    artBox.appendChild(il120);
  }

  /* Licenses card ([data-licenses122]) */
  var lic = sec.querySelector('[data-licenses122]');
  if (lic && !panel.contains(lic)) {
    lic.classList.remove('card');
    var lh = lic.querySelector('h3');
    if (lh && lh.parentNode) lh.parentNode.removeChild(lh);
    licBox.insertBefore(lic, licBox.firstChild);
  }

  ensureCredits217(panel, starsBox, artBox, licBox);
  dedupeStarCredits217(starsBox);
  fixLinksIn(panel);
}

/* r65: the Credits panel already titles this section "Star friends & Sky Tonight", and the Norma
   paragraph repeats the HYG Star Database sentences word for word. Keep the HYG credit once (in the
   Star friends block) and keep Norma's own sentences. */
function dedupeStarCredits217(starsBox){
  if (!starsBox) return;
  var star = starsBox.querySelector('[data-starcredits212]');
  if (!star) return;
  var hs = star.querySelectorAll('h4');
  for (var i = 0; i < hs.length; i++) {
    if (/^Star friends (and|&) Sky Tonight$/i.test((hs[i].textContent || '').replace(/\s+/g, ' ').trim())) {
      hs[i].parentNode.removeChild(hs[i]);
    }
  }
  var starTxt = (star.textContent || '').replace(/\s+/g, ' ');
  if (!/HYG Star Database/i.test(starTxt)) return;
  var norma = starsBox.querySelector('[data-il-credit123], [data-gh217-ck="norma"]');
  if (!norma || norma.getAttribute('data-gh217-norma-trim')) return;
  var t = norma.textContent || '';
  var a = t.indexOf('Star places and brightness come from');
  var endMark = 'does not go online to fetch stars.';
  var b = t.indexOf(endMark);
  if (a < 0 || b < a) return;
  var rest = t.slice(b + endMark.length).replace(/^\s+/, '');
  var head = t.slice(0, a).replace(/\s+$/, '');
  norma.textContent = head + (rest ? ' ' + rest : '');
  norma.setAttribute('data-gh217-norma-trim', '1');
}

/* Credits that the base attaches only from the renderAdults chain (Haeckel & Audubon,
   Inner light, Norma, the Licenses card). If that chain did not paint them, add the
   same original text so no credit is lost. Runs after the moved nodes are collected. */
function ensureCredits217(panel, starsBox, artBox, licBox){
  function has(re){ return re.test(panel.textContent || ''); }
  function para(box, key, text){
    if (box.querySelector('[data-gh217-ck="' + key + '"]')) return;
    var p = D.createElement('p');
    p.className = 'soft';
    p.setAttribute('data-gh217-ck', key);
    p.textContent = T(text);
    box.appendChild(p);
  }
  if (!has(/Ernst Haeckel/i) || !has(/Audubon/i)) {
    para(artBox, 'haeckel', 'The Shell, Owl, and Moth pictures take a little inspiration from two public-domain works: Ernst Haeckel, Kunstformen der Natur (1904), and John James Audubon, The Birds of America, plate 171, \u201cBarn Owl\u201d (1833, engraved by Robert Havell Jr.). The marks are original, drawn from code, not traced from those plates.');
  }
  if (!has(/Inner light form/i)) {
    para(artBox, 'innerlight', 'The Lamp\u2019s Inner light form, and the other Inner light friends, are original pictures, drawn from code, in the same style. Name meanings inspired the friends; no names or personal data are in the app.');
  }
  if (!has(/Norma/i)) {
    para(starsBox, 'norma', 'Norma, the Carpenter\u2019s Square. Star places and brightness come from a small copy of the HYG Star Database (v4.4, Astronomy Nexus), used under CC BY-SA 4.0. https://creativecommons.org/licenses/by-sa/4.0/ Positions are for the year 2000. The stick-figure lines follow the Stellarium modern star pictures. The app does not go online to fetch stars. The square is turned so it reads above the lantern; it is not a real sky placement. From Cache County, Utah, Norma only peeks a hair above our southern horizon, too low to see \u2014 its highest star culminates only about 3\u00b0 up.');
  }
  if (!has(/GPL-3\.0/i) && !licBox.querySelector('[data-gh217-lic217]')) {
    var d = D.createElement('div');
    d.setAttribute('data-gh217-lic217', '1');
    var p1 = D.createElement('p');
    p1.className = 'soft';
    p1.textContent = T('The app\'s code is licensed under GPL-3.0. The original stories, art, and lessons are licensed under CC BY-SA 4.0. Some pictures and data keep their own licenses, shown with the credits already in the app.');
    var p2 = D.createElement('p');
    p2.className = 'soft';
    p2.innerHTML = '<a href="LICENSE-CONTENT.txt">' + E(T('License map')) + '</a> \u00b7 <a href="LICENSE.txt">' + E(T('GPL-3.0')) + '</a> \u00b7 <a href="LICENSE-CONTENT.txt">' + E(T('CC BY-SA 4.0')) + '</a>';
    d.appendChild(p1); d.appendChild(p2);
    licBox.insertBefore(d, licBox.firstChild);
  }
}

/* 4. Patch Grown-ups / Help (#adults) */
/* Tighten the two long cards at the bottom (English only; Spanish content untouched). */
function isEnglish(){
  try{ return typeof LANG === 'undefined' || LANG === 'en'; }catch(e){ return true; }
}
function tightenLongCards(sec){
  if (!isEnglish()) return;
  var seed = sec.querySelector('[data-seed145]');
  if (seed && !seed.querySelector('[data-gh217-seedshort]')) {
    var art = seed.querySelector('.seed145-art');
    var kids = [];
    for (var i = 0; i < seed.children.length; i++) kids.push(seed.children[i]);
    for (var j = 0; j < kids.length; j++) {
      var ch = kids[j];
      if (ch === art) continue;
      if (ch.tagName === 'H3' && /Keep the Seed forever/i.test(ch.textContent || '')) continue;
      if (ch.parentNode) ch.parentNode.removeChild(ch);
    }
    var d = D.createElement('div');
    d.setAttribute('data-gh217-seedshort', '1');
    d.innerHTML =
      '<p>The Seed is this app, saved as ordinary files on your device. Save it to keep every voice, song and language offline, and share a copy with another family.</p>' +
      '<p>The code is free under the GPL. Our stories, pictures and songs are free to share and adapt under CC BY-SA, with credit to Lamplight Learning.</p>';
    seed.appendChild(d);
  }
  var sky = sec.querySelector('[data-skyhelp112]');
  if (sky && !sky.querySelector('[data-gh217-skyshort]')) {
    var ps = sky.querySelectorAll('p');
    for (var k = 0; k < ps.length; k++) ps[k].parentNode.removeChild(ps[k]);
    sky.className += (sky.className ? ' ' : '') + 'gh217-skyshortcard';
    var q = D.createElement('div');
    q.setAttribute('data-gh217-skyshort', '1');
    q.innerHTML =
      '<ul class="gh217-tight">' +
        '<li>Sky Tonight lives in Look Up.</li>' +
        '<li>Your city list stays on this device: no GPS, and no online star lookup.</li>' +
        '<li>Away from our own era, the time slider hides the Moon and planets with a gentle note.</li>' +
        '<li>The optional sky diary is local; clearing this site\u2019s storage clears it.</li>' +
      '</ul>';
    sky.appendChild(q);
  }
}

function patchAdults(){
  var sec = $i('adults');
  if (!sec || isYoursOpen(sec)) return;
  sec.setAttribute('data-gh217-ready', '1');

  /* Top card: heading + replace Help & feedback tile with Print */
  var topCard = null;
  for (var i = 0; i < sec.children.length; i++) {
    if (sec.children[i].classList && sec.children[i].classList.contains('card') && sec.children[i].querySelector('.hubgrid')) {
      topCard = sec.children[i];
      break;
    }
  }
  if (topCard) {
    var h2 = topCard.querySelector('h2');
    if (h2 && !h2.getAttribute('data-gh217-h2')) {
      h2.setAttribute('data-gh217-h2', '1');
      h2.innerHTML = SVG_GROWNUPS + ' ' + E(T('Grown-ups / Help'));
    }
    var grid = topCard.querySelector('.hubgrid');
    if (grid) {
      var tiles = grid.querySelectorAll('button.hubtile');
      var replaced = false;
      for (var j = 0; j < tiles.length; j++) {
        var t = tiles[j];
        var oc = t.getAttribute('onclick') || '';
        var txt = (t.textContent || '').replace(/\s+/g, ' ').trim();
        if (oc.indexOf("show('about')") >= 0 || oc.indexOf('show("about")') >= 0) {
          t.parentNode.replaceChild(makePrintTile(), t);
          replaced = true;
        } else if (isStoryPrintTile(t, oc, txt)) {
          /* r65: remove the story-print tile inside Grown-ups / Help too. */
          t.parentNode.removeChild(t);
        }
      }
      if (!replaced && !grid.querySelector('[data-gh217-print]')) {
        grid.appendChild(makePrintTile());
      }
    }
  }

  /* Quick guide card right after top card */
  if (!sec.querySelector('[data-gh217-guide]')) {
    if (topCard) topCard.insertAdjacentHTML('afterend', guideCardHTML());
    else sec.insertAdjacentHTML('afterbegin', guideCardHTML());
  }

  /* Backups & moving devices card right after Offline card (or Quick guide) */
  if (!sec.querySelector('[data-gh217-move]')) {
    var off = $i('offcard');
    var guide = sec.querySelector('[data-gh217-guide]');
    var anchor = (off && off.parentNode === sec) ? off : guide;
    if (anchor) anchor.insertAdjacentHTML('afterend', moveCardHTML());
    else sec.insertAdjacentHTML('beforeend', moveCardHTML());
  }

  /* Credits & licenses button + collapsible panel */
  var wrap = sec.querySelector('[data-gh217-credits-wrap]');
  if (!wrap) {
    var html =
      '<div class="card" data-gh217-credits-wrap="1">' +
        '<div class="gh217-cred-bar">' +
          '<button type="button" class="gh217-cred-btn" data-gh217-credits-btn="1" aria-expanded="' + (creditsOpen ? 'true' : 'false') + '" aria-controls="gh217CreditsPanel" onclick="ghToggleCredits217()">' +
            SVG_CREDITS + '<span>' + E(T('Credits & licenses')) + '</span>' +
          '</button>' +
          '<span class="soft">' + E(T('Voices, star data, art inspiration, and open licenses')) + '</span>' +
        '</div>' +
        '<div id="gh217CreditsPanel" class="card gh217-cred-panel" data-gh217-credits-panel="1"' + (creditsOpen ? '' : ' hidden') + '>' +
          '<div class="gh217-cred-head">' +
            '<h3 class="kline">' + E(T('Credits & licenses')) + '</h3>' +
            '<button type="button" class="gh217-cred-close" data-gh217-credits-close="1" onclick="ghToggleCredits217(false)">' + E(T('Close')) + '</button>' +
          '</div>' +
          '<div class="gh217-cred-sec" data-gh217-sec="audio"><h4>' + E(T('Voice, singing & audio')) + '</h4></div>' +
          '<div class="gh217-cred-sec" data-gh217-sec="stars"><h4>' + E(T('Star friends & Sky Tonight')) + '</h4></div>' +
          '<div class="gh217-cred-sec" data-gh217-sec="art"><h4>' + E(T('Art & inspiration')) + '</h4></div>' +
          '<div class="gh217-cred-sec" data-gh217-sec="licenses"><h4>' + E(T('Licenses')) + '</h4></div>' +
          '<p style="margin:12px 0 0"><button type="button" class="gh217-cred-close" data-gh217-credits-close="1" onclick="ghToggleCredits217(false)">' + E(T('Close credits')) + '</button></p>' +
        '</div>' +
      '</div>';
    var ver = sec.querySelector(':scope > .ver188');
    if (ver) ver.insertAdjacentHTML('beforebegin', html);
    else sec.insertAdjacentHTML('beforeend', html);
    wrap = sec.querySelector('[data-gh217-credits-wrap]');
  }

  var panel = $i('gh217CreditsPanel');
  if (panel) {
    collectCreditsInto(sec, panel);
  }
  try{ tightenLongCards(sec); }catch(e){}
}

/* 5. Redirect any show('about') -> show('adults') */
function installWraps(){
  wrapObj(root, 'show', '_lpGH217Show', function(prev){
    return function(id){
      var args = Array.prototype.slice.call(arguments);
      if (id === 'about') args[0] = 'adults';
      var r = prev.apply(this, args);
      try{
        updateHeaderNav();
        if (args[0] === 'hub') patchHub();
        if (args[0] === 'adults') patchAdults();
        if (args[0] === 'lib') patchLib();
      }catch(e){}
      return r;
    };
  });

  if (typeof root.showImpl97 === 'function') {
    wrapObj(root, 'showImpl97', '_lpGH217Show97', function(prev){
      return function(id){
        var args = Array.prototype.slice.call(arguments);
        if (id === 'about') args[0] = 'adults';
        var r = prev.apply(this, args);
        try{
          updateHeaderNav();
          if (args[0] === 'hub') patchHub();
          if (args[0] === 'adults') patchAdults();
          if (args[0] === 'lib') patchLib();
        }catch(e){}
        return r;
      };
    });
  }

  if (typeof root.renderHub === 'function') {
    wrapObj(root, 'renderHub', '_lpGH217Hub', function(prev){
      return function(){
        var r = prev.apply(this, arguments);
        try{ updateHeaderNav(); patchHub(); }catch(e){}
        return r;
      };
    });
  }
  if (root.RENDER && typeof root.RENDER.hub === 'function') {
    wrapObj(root.RENDER, 'hub', '_lpGH217Hub', function(prev){
      return function(){
        var r = prev.apply(this, arguments);
        try{ updateHeaderNav(); patchHub(); }catch(e){}
        return r;
      };
    });
  }

  if (typeof root.renderLib === 'function') {
    wrapObj(root, 'renderLib', '_lpGH217Lib', function(prev){
      return function(){
        var r = prev.apply(this, arguments);
        try{ patchLib(); }catch(e){}
        return r;
      };
    });
  }
  if (root.RENDER && typeof root.RENDER.lib === 'function') {
    wrapObj(root.RENDER, 'lib', '_lpGH217Lib', function(prev){
      return function(){
        var r = prev.apply(this, arguments);
        try{ patchLib(); }catch(e){}
        return r;
      };
    });
  }

  if (typeof root.renderAdults === 'function') {
    wrapObj(root, 'renderAdults', '_lpGH217Adults', function(prev){
      return function(){
        var r = prev.apply(this, arguments);
        try{ updateHeaderNav(); patchAdults(); }catch(e){}
        return r;
      };
    });
  }
  if (root.RENDER && typeof root.RENDER.adults === 'function') {
    wrapObj(root.RENDER, 'adults', '_lpGH217Adults', function(prev){
      return function(){
        var r = prev.apply(this, arguments);
        try{ updateHeaderNav(); patchAdults(); }catch(e){}
        return r;
      };
    });
  }

  if (typeof root.afterShow95 === 'function') {
    wrapObj(root, 'afterShow95', '_lpGH217AfterShow', function(prev){
      return function(id){
        var r = prev.apply(this, arguments);
        try{
          updateHeaderNav();
          if (id === 'hub') patchHub();
          if (id === 'adults' || id === 'about') patchAdults();
          if (id === 'lib') patchLib();
        }catch(e){}
        return r;
      };
    });
  }

  if (typeof root.artRefresh63 === 'function') {
    wrapObj(root, 'artRefresh63', '_lpGH217Art', function(prev){
      return function(el){
        var r = prev.apply(this, arguments);
        try{
          updateHeaderNav();
          if (!el || el === D.body || el.id === 'hub') patchHub();
          if (!el || el === D.body || el.id === 'adults') patchAdults();
          if (!el || el === D.body || el.id === 'lib') patchLib();
        }catch(e){}
        return r;
      };
    });
  }
}

/* Watch #adults for late credit injections (e.g. star-cleanup-v212 MutationObserver) */
var adultsObs = null;
var adultsTimer = 0;
function watchAdults(){
  var sec = $i('adults');
  if (!sec || adultsObs || typeof MutationObserver !== 'function') return;
  adultsObs = new MutationObserver(function(){
    if (adultsTimer) return;
    adultsTimer = setTimeout(function(){
      adultsTimer = 0;
      try{ patchAdults(); }catch(e){}
    }, 40);
  });
  adultsObs.observe(sec, { childList: true });
}

D.addEventListener('keydown', function(ev){
  if (ev && ev.key === 'Escape' && creditsOpen) {
    var sec = $i('adults');
    if (sec && !sec.classList.contains('hidden')) toggleCredits(false);
  }
});

function boot(){
  injectCSS();
  installWraps();
  updateHeaderNav();
  patchHub();
  patchAdults();
  patchLib();
  watchAdults();
}

boot();
if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
root.addEventListener('load', function(){
  boot();
  setTimeout(boot, 100);
  setTimeout(boot, 600);
});

root.GrownupsHelp217 = {
  boot: boot,
  patchHub: patchHub,
  patchAdults: patchAdults,
  patchLib: patchLib,
  openPrintables: openPrintables,
  toggleCredits: toggleCredits
};
})(typeof window !== 'undefined' ? window : this);

/* math-sense-kit.js - CC0. Calm number-sense kit: ES5, no dependencies, no network, storage, audio or timers. MathSenseKit.mount(el,'ten'|'rods'|'frac'|'tangram',{theme,strings,seed,mode}) */
(function (root) {
'use strict';
var K = {}, D = [1, 2, 3, 4, 6, 8];
var T = K.strings = { ten: 'Ten-frame lanterns', see: 'Light up', make: 'Make ten', card: 'How many?', nw: 'New numbers', rods: 'Number rods', lf: 'Left side', rt: 'Right side', clr: 'Clear', frac: 'Fraction wall', tang: 'Tangram', l1: 'Outlines', l2: 'Silhouette', done: 'All seven pieces fit.', slice: 'Slice', piece: 'Piece', rod: 'Rod', cell: 'Lantern', again: 'Start again' };
K.equiv = function (n, d) { var o = [], i, m; if (!(n > 0 && d > 0)) { return o; } for (i = 0; i < D.length; i++) { m = n * D[i]; if (m % d === 0) { o.push([m / d, D[i]]); } } return o; };
K.eqText = function (n, d) { return K.equiv(n, d).map(function (p) { return p[1] === 1 ? '1' : p[0] + '/' + p[1]; }).join(' = '); };
K.slice = function (i, d, cx, cy, r) { var a = -Math.PI / 2 + 2 * Math.PI * i / d, b = a + 2 * Math.PI / d; return 'M' + cx + ' ' + cy + 'L' + (cx + r * Math.cos(a)).toFixed(2) + ' ' + (cy + r * Math.sin(a)).toFixed(2) + 'A' + r + ' ' + r + ' 0 0 1 ' + (cx + r * Math.cos(b)).toFixed(2) + ' ' + (cy + r * Math.sin(b)).toFixed(2) + 'Z'; };
K.pat = function (n) { var o = [], i; for (i = 0; i < n; i++) { o.push([i % 5, Math.floor(i / 5) % 2, Math.floor(i / 10)]); } return o; };
K.regroup = function (a, b) { return Math.min(b, Math.max(0, 10 - a)); };
K.regText = function (a, b, mv) { return a + ' + ' + b + ' = ' + (a + mv) + ' + ' + (b - mv); };
K.sum = function (l) { var s = 0, i; for (i = 0; i < l.length; i++) { s += l[i]; } return s; };
K.fits = function (l, r) { return K.sum(l) + r <= 10; };
K.tilt = function (l, r) { return Math.max(-6, Math.min(6, (l - r) * 1.5)); };
K.rodText = function (l) { var i, same = l.length > 1; for (i = 1; i < l.length; i++) { if (l[i] !== l[0]) { same = false; } } return l.length ? (same ? l.length + ' \u00d7 ' + l[0] : l.join(' + ')) + ' = ' + K.sum(l) : ''; };
K.area = function (p) { var s = 0, i, j; for (i = 0; i < p.length; i++) { j = (i + 1) % p.length; s += p[i][0] * p[j][1] - p[j][0] * p[i][1]; } return Math.abs(s) / 2; };
K.pieces = [{ t: 'L', p: [[0, 0], [4, 0], [2, 2]] }, { t: 'L', p: [[0, 0], [0, 4], [2, 2]] }, { t: 'M', p: [[4, 4], [4, 2], [2, 4]] }, { t: 'S', p: [[4, 0], [4, 2], [3, 1]] }, { t: 'Q', p: [[3, 1], [4, 2], [3, 3], [2, 2]] }, { t: 'S', p: [[1, 3], [2, 2], [3, 3]] }, { t: 'P', p: [[0, 4], [1, 3], [3, 3], [2, 4]] }];
var CSS = '.msk{--b:#f6efe0;--i:#2f2a24;--p:#ece2cc;--l:#7d6f58;--g:#b07408;--u:#3e6fb0;--r:#c4503a;--k:#5a4f3e;font:16px/1.4 -apple-system,system-ui,Arial,sans-serif;color:var(--i);background:var(--b);border-radius:14px;padding:10px;max-width:420px;margin:10px auto}' +
 '.msk[data-t=night]{--b:#120e18;--i:#f6ecd8;--p:#221b2e;--l:#8f86ad;--g:#ffd97a;--u:#7fa6e6;--r:#e36a54;--k:#a39cc0}' +
 '.msk h3{margin:0 0 6px}.msk svg{display:block;width:100%;height:auto;touch-action:manipulation}.msk .m{text-align:center}.msk [data-a]:focus{outline:3px solid var(--g);outline-offset:2px}' +
 '.msk .c{font:inherit;color:var(--i);background:var(--p);border:2px solid var(--l);border-radius:12px;min-width:44px;min-height:44px;margin:2px;padding:4px 10px}.msk .c.on{border-color:var(--i);box-shadow:0 0 0 2px var(--g)}' +
 '.msk .eq{text-align:center;font-size:1.5rem;min-height:2.2em;padding-top:6px}.msk .fr,.msk .sl,.msk .bar{fill:var(--p);stroke:var(--l);stroke-width:2}.msk .k{fill:var(--k)}.msk .ex{fill:none;stroke:var(--l);stroke-width:2;stroke-dasharray:3 4}' +
 '.msk .ld,.msk .on{fill:var(--g)}.msk .ld.b{stroke:var(--u);stroke-width:5}.msk .gl{fill:var(--g);opacity:.3}.msk .hl{fill:none;stroke:var(--g);stroke-width:4}.msk .eqv{fill:var(--g);fill-opacity:.55;stroke:var(--g);stroke-width:3}' +
 '.msk text{fill:var(--i);font-size:15px}.msk .sh{stroke:var(--g)!important;stroke-width:5!important}';
function inject() { var s; if (document.getElementById('msk-css')) { return; } s = document.createElement('style'); s.id = 'msk-css'; s.textContent = CSS; document.head.appendChild(s); }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function g(a, v, lab, inner) { return a ? '<g data-a="' + a + '" data-v="' + v + '" role="button" tabindex="0" aria-label="' + esc(lab) + '">' + inner + '</g>' : '<g>' + inner + '</g>'; }
function btn(a, v, txt, on) { return '<button type="button" class="c' + (on ? ' on' : '') + '" data-a="' + a + '" data-v="' + v + '"' + (on ? ' aria-pressed="true"' : '') + '>' + esc(txt) + '</button>'; }
function svg(w, h, inner) { return '<svg viewBox="0 0 ' + w + ' ' + h + '">' + inner + '</svg>'; }
function tx(x, y, s, a) { return '<text x="' + x + '" y="' + y + '" text-anchor="' + (a || 'middle') + '">' + esc(s) + '</text>'; }
function rodSvg(len, x, y, hh) { var h = '', i; for (i = 0; i < len; i++) { h += '<rect x="' + (x + i * 22) + '" y="' + y + '" width="21" height="' + hh + '" rx="3" style="fill:var(' + (i % 2 ? '--u' : '--r') + ')"/>'; } return h; }
function lamp(x, y, z, ring) { return '<circle class="gl" cx="' + (x + z / 2) + '" cy="' + (y + z / 2) + '" r="' + (z / 2 - 1) + '"/><circle class="ld' + (ring ? ' b' : '') + '" cx="' + (x + z / 2) + '" cy="' + (y + z / 2) + '" r="' + Math.round(z * 0.33) + '"/>'; }
function grid(y0, z, st, a, on, ring, num) {
  var h = '', i, x, y;
  for (i = 0; i < 10; i++) {
    x = 10 + (i % 5) * st; y = y0 + Math.floor(i / 5) * st;
    h += g(a, i, T.cell + ' ' + (i + 1), '<rect class="fr" x="' + x + '" y="' + y + '" width="' + z + '" height="' + z + '" rx="8"/>' + (on(i) ? lamp(x, y, z, ring(i)) + (num ? '<text x="' + (x + z / 2) + '" y="' + (y + z / 2 + 5) + '" text-anchor="middle" style="fill:var(--b);font-size:18px;font-weight:700">' + (i + 1) + '</text>' : '') : a ? '<circle class="ex" cx="' + (x + z / 2) + '" cy="' + (y + z / 2) + '" r="' + Math.round(z * 0.29) + '"/>' : ''));
  }
  return h;
}
function tenView(s) {
  var h, i, n = 0, c = '';
  if (s.m === 'see') {
    for (i = 0; i < 10; i++) { n += s.lit[i] ? 1 : 0; }
    return svg(300, 126, grid(8, 52, 56, 'c', function (k) { return s.lit[k]; }, function (k) { return k > 4; })) + '<div class="eq">' + (n > 5 ? '5 + ' + (n - 5) + ' = ' + n : n) + '</div>';
  }
  if (s.m === 'card') {
    h = grid(8, 52, 56, 0, function (k) { return k < s.n; }, function (k) { return k > 4; }, s.g !== null && s.g !== s.n) + (s.g === s.n ? '<rect class="hl" x="4" y="2" width="292" height="120" rx="12"/>' : '');
    for (i = 1; i <= 10; i++) { c += btn('g', i, i, s.g === i); }
    return svg(300, 126, h) + '<div class="eq">' + (s.g === s.n ? s.n : '') + '</div><div class="m">' + c + '</div>';
  }
  h = grid(6, 40, 44, 'p', function (k) { return k < s.a + s.mv; }, function (k) { return k >= s.a; }) + grid(106, 40, 44, 'q', function (k) { return k < s.b - s.mv; }, function () { return 1; }) + (s.a + s.mv === 10 ? '<rect class="hl" x="4" y="0" width="232" height="96" rx="10"/>' : '');
  return svg(240, 200, h) + '<div class="eq">' + K.regText(s.a, s.b, s.mv) + '</div><div class="m">' + btn('nw', 0, T.nw) + '</div>';
}
function tenAct(s, a, v, rnd) {
  var i, cap = K.regroup(s.a, s.b);
  v = +v;
  if (a === 'm') { s.m = v; s.g = null; } else if (a === 'c') { s.lit[v] = !s.lit[v]; } else if (a === 'g') { s.g = v; } else if (a === 'nw') { s.a = 6 + Math.floor(rnd() * 4); s.b = 11 - s.a + Math.floor(rnd() * s.a); s.mv = 0; } else if (a === 'q' && v < s.b - s.mv && s.mv < cap) { s.mv++; } else if (a === 'p' && v >= s.a && v < s.a + s.mv) { s.mv--; } else if (a === 'p' && v >= s.a + s.mv && s.mv < cap) { s.mv++; }
}
function rodsView(s) {
  var h = '', k, i, x, ln, lane, r, a = K.sum(s.L[0]), b = K.sum(s.L[1]);
  for (k = 0; k < 2; k++) {
    lane = s.L[k]; ln = 10 + k * 40;
    h += g('l', k, (k ? T.rt : T.lf) + ' ' + K.sum(lane), '<rect x="14" y="' + ln + '" width="262" height="34" rx="8" class="fr"' + (s.act === k ? ' style="stroke:var(--g);stroke-width:4"' : '') + '/>');
    for (x = 20, i = 0; i < lane.length; i++) { h += g('x', k + ':' + i, T.rod + ' ' + lane[i], rodSvg(lane[i], x, ln + 4, 26)); x += lane[i] * 22 + 3; }
  }
  h += '<g transform="rotate(' + K.tilt(a, b) + ' 145 112)"><rect class="k" x="45" y="108" width="200" height="8" rx="4"/><circle cx="45" cy="112" r="9" style="fill:var(--g)"/><circle cx="245" cy="112" r="9" style="fill:var(--g)"/></g><path class="k" d="M145 112L129 138H161Z"/>' + (a === b && a ? '<rect class="hl" x="35" y="98" width="220" height="28" rx="12"/>' : '') + tx(20, 118, a) + tx(270, 118, b);
  for (r = 1; r <= 10; r++) { h += g('t', r, T.rod + ' ' + r, '<g' + (K.fits(s.L[s.act], r) ? '' : ' opacity=".3"') + '><rect x="0" y="' + (112 + r * 32) + '" width="290" height="32" style="fill:transparent"/>' + rodSvg(r, 30, 116 + r * 32, 24) + tx(14, 134 + r * 32, r) + '</g>'); }
  return svg(290, 464, h) + '<div class="eq">' + esc(K.rodText(s.L[0]) + (b ? '   |   ' + K.rodText(s.L[1]) : '')) + '</div><div class="m">' + btn('clr', 0, T.clr) + '</div>';
}
function rodsAct(s, a, v) {
  var p;
  if (a === 'l') { s.act = +v; } else if (a === 't') { if (K.fits(s.L[s.act], +v)) { s.L[s.act].push(+v); } } else if (a === 'x') { p = String(v).split(':'); s.act = +p[0]; s.L[+p[0]].splice(+p[1], 1); } else if (a === 'clr') { s.L = [[], []]; s.act = 0; }
}
function fracView(s) {
  var h = '', i, j, d = s.d, n = s.n, dd, y, k, w;
  if (d === 1) { h += g('s', 0, T.slice + ' 1/1', '<circle class="sl' + (n ? ' on' : '') + '" cx="140" cy="72" r="62"/>'); }
  else { for (i = 0; i < d; i++) { h += g('s', i, T.slice + ' ' + (i + 1) + '/' + d, '<path class="sl' + (i < n ? ' on' : '') + '" d="' + K.slice(i, d, 140, 72, 62) + '"/>'); } }
  for (j = 0; j < D.length; j++) {
    dd = D[j]; y = 150 + j * 34; k = n * dd % d === 0 ? n * dd / d : -1; w = 232 / dd;
    h += tx(4, y + 20, '1/' + dd, 'start');
    for (i = 0; i < dd; i++) { h += g('b', dd + ':' + i, i + 1 + '/' + dd, '<rect class="bar' + (n > 0 && i < k ? (dd === d ? ' on' : ' eqv') : '') + '" x="' + (40 + i * w) + '" y="' + y + '" width="' + w + '" height="28" rx="4"/>'); }
  }
  if (n > 0) { h += '<path d="M' + (40 + 232 * n / d) + ' 144V354" style="stroke:var(--i);stroke-width:2;stroke-dasharray:4 4"/>'; }
  return svg(280, 358, h) + '<div class="eq">' + (n ? K.eqText(n, d) : '') + '</div>';
}
function fracAct(s, a, v) {
  var p;
  if (a === 's') { v = +v; s.n = v + 1 === s.n ? v : v + 1; } else if (a === 'b') { p = String(v).split(':'); v = +p[1]; if (s.d === +p[0] && v + 1 === s.n) { s.n = v; } else { s.d = +p[0]; s.n = v + 1; } }
}
var CC = ['--r', '--u', '--g', '--k', '--u', '--r', '--k'];
function pts(q, f) { var i, a = []; for (i = 0; i < q.length; i++) { a.push(f(q[i])); } return a.join(' '); }
function tangView(s) {
  var h = '<rect x="20" y="10" width="240" height="240" rx="6" style="fill:var(--p);stroke:' + (s.lv === 2 ? 'var(--l)' : 'none') + ';stroke-width:2"/>', i, q, P = K.pieces, x0, y0, fx, fy, st, k;
  for (i = 0; i < 7; i++) {
    st = s.f[i] === null ? (s.lv === 1 ? 'fill:none;stroke:var(--l);stroke-width:2;stroke-dasharray:4 4' : 'fill:none;stroke:none') : 'fill:var(' + CC[s.f[i]] + ');stroke:var(--i);stroke-width:2';
    h += g('s', i, T.piece + ' ' + (i + 1), '<polygon' + (s.bad === i ? ' class="sh"' : '') + ' points="' + pts(P[i].p, function (z) { return (20 + z[0] * 60) + ',' + (10 + z[1] * 60); }) + '" style="pointer-events:all;' + st + '"/>');
  }
  if (s.f.indexOf(null) < 0) { h += '<rect class="hl" x="14" y="4" width="252" height="252" rx="10"/>'; }
  for (i = 0; i < 7; i++) {
    q = P[i].p; x0 = 9; y0 = 9; fx = 18 + (i % 4) * 66; fy = 270 + Math.floor(i / 4) * 70;
    for (k = 0; k < q.length; k++) { x0 = Math.min(x0, q[k][0]); y0 = Math.min(y0, q[k][1]); }
    if (s.f.indexOf(i) < 0) { h += g('p', i, T.piece + ' ' + (i + 1), '<rect x="' + (fx - 6) + '" y="' + (fy - 6) + '" width="64" height="66" style="fill:transparent"/><polygon points="' + pts(q, function (z) { return (fx + (z[0] - x0) * 15) + ',' + (fy + (z[1] - y0) * 15); }) + '" style="fill:var(' + CC[i] + ');stroke:' + (s.sel === i ? 'var(--g)' : 'var(--i)') + ';stroke-width:' + (s.sel === i ? 5 : 2) + '"/>'); }
  }
  return svg(280, 410, h) + '<div class="eq">' + (s.f.indexOf(null) < 0 ? esc(T.done) : '') + '</div><div class="m">' + btn('lv', 1, T.l1, s.lv === 1) + btn('lv', 2, T.l2, s.lv === 2) + btn('rs', 0, T.again) + '</div>';
}
function tangAct(s, a, v) {
  var P = K.pieces;
  s.bad = -1; v = +v;
  if (a === 'p') { s.sel = s.sel === v ? null : v; } else if (a === 'lv') { s.lv = v; } else if (a === 'rs') { s.f = [null, null, null, null, null, null, null]; s.sel = null; } else if (a === 's' && s.sel !== null && s.f[v] === null) { if (P[s.sel].t === P[v].t) { s.f[v] = s.sel; s.sel = null; } else { s.bad = v; } }
}
K.mount = function (el, kind, o) {
  o = o || {};
  var seed = o.seed || 0, S, api, k, KEY = { ten: 'ten', rods: 'rods', frac: 'frac', tangram: 'tang' };
  function rnd() { if (!seed) { return Math.random(); } seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
  if (o.strings) { for (k in o.strings) { if (o.strings.hasOwnProperty(k)) { T[k] = o.strings[k]; } } }
  inject();
  S = kind === 'ten' ? { m: o.mode || 'see', lit: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], n: 7, g: null, a: 7, b: 5, mv: 0 } : kind === 'rods' ? { L: [[], []], act: 0 } : kind === 'frac' ? { d: 2, n: 1 } : { lv: 1, sel: null, bad: -1, f: [null, null, null, null, null, null, null] };
  function draw() { el.className = 'msk'; el.setAttribute('data-t', o.theme === 'night' ? 'night' : 'day'); el.innerHTML = '<h3>' + esc(T[KEY[kind]]) + '</h3>' + (kind === 'ten' ? '<div class="m">' + btn('m', 'see', T.see, S.m === 'see') + btn('m', 'make', T.make, S.m === 'make') + btn('m', 'card', T.card, S.m === 'card') + '</div>' : '') + (kind === 'ten' ? tenView(S) : kind === 'rods' ? rodsView(S) : kind === 'frac' ? fracView(S) : tangView(S)); }
  function act(a, v) { (kind === 'ten' ? tenAct : kind === 'rods' ? rodsAct : kind === 'frac' ? fracAct : tangAct)(S, a, v, rnd); draw(); }
  function hit(e) { var t = e.target; while (t && t !== el) { if (t.getAttribute && t.getAttribute('data-a')) { return t; } t = t.parentNode; } return null; }
  el.addEventListener('click', function (e) { var t = hit(e); if (t) { act(t.getAttribute('data-a'), t.getAttribute('data-v')); } });
  el.addEventListener('keydown', function (e) { var t = hit(e); if (t && (e.key === 'Enter' || e.key === ' ') && t.tagName !== 'BUTTON') { e.preventDefault(); act(t.getAttribute('data-a'), t.getAttribute('data-v')); } });
  api = { state: S, act: act, setTheme: function (t) { o.theme = t; draw(); } };
  draw();
  return api;
};
if (typeof module !== 'undefined' && module.exports) { module.exports = K; } else { root.MathSenseKit = K; }
}(typeof window !== 'undefined' ? window : this));

/* ======================= r112 app integration ======================= */
(function (root) {
"use strict";
var K = root.MathSenseKit;
if (!K || root.MS229) return;

/* ---- one string table (Professor Pi wording tweaks are one-line edits here) ---- */
var MS229_S = {
  ten: "Ten-frame lanterns", tenSub: "Light up, make ten, and see how many.",
  rods: "Number rods", rodsSub: "Build numbers on a little balance.",
  tang: "Tangram", tangSub: "Fit all seven pieces.",
  frac: "Fraction wall", fracSub: "See the same amount in different pieces.",
  l2: "Shadow"
};
var UNITS = { msten: { kind: "ten", mode: "see", t: "ten", host: "math" }, msrods: { kind: "rods", t: "rods", host: "math" }, mstang: { kind: "tangram", t: "tang", host: "math" }, msfrac: { kind: "frac", t: "frac", host: "patterns" } };
var MATH_TILES = ["msten", "msrods", "mstang"];

function $(id) { return document.getElementById(id); }
function hasMark(f, m) { for (var i = 0; f && i < 64; i++) { if (f[m]) return true; f = f._lpPrev; } return false; }
function wrapG(obj, name, mark, make) { var prev = obj && obj[name]; if (typeof prev !== "function" || hasMark(prev, mark)) return false;
  var next = make(prev); next[mark] = 1; next._lpPrev = prev; obj[name] = next; return true; }
function lang() { try { if (typeof LANG === "string" && LANG) return LANG; } catch (e) {} try { return document.documentElement.lang || "en"; } catch (e2) { return "en"; } }
/* English content only: the Spanish strings are an unreviewed draft, so Spanish surfaces stay exactly as shipped. */
function allowed() { return !/^es/i.test(lang()); }
function bgLum() { try { var m = (getComputedStyle(document.body).backgroundColor || "").match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/); if (m) return (+m[1] * 299 + +m[2] * 587 + +m[3] * 114) / 1000; } catch (e) {} return 255; }
function night() {
  try { var look = JSON.parse(localStorage.getItem("lamp_look") || "null"); if (look && /night|dark|contrast/i.test(String(look.theme || look.color || look.paper || ""))) return true; } catch (e) {}
  try { if (typeof patNight === "function" && patNight()) return true; } catch (e2) {}
  return bgLum() < 90;
}
function contrast() { try { var look = JSON.parse(localStorage.getItem("lamp_look") || "null"); if (look && /contrast/i.test(String(look.theme || ""))) return true; } catch (e) {} return bgLum() < 12; }
function soft(s) { try { return typeof mathT === "function" ? mathT(s) : s; } catch (e) { return s; } }

/* Professor Pi: the bridge 7 + 5 = 10 + 2 only splits into 10 + r when a + b > 10, so sums <= 10 never show "10 + 0". */
var regPrev = K.regText;
K.regText = function (a, b, mv) {
  if (a + b <= 10) { return a + " + " + b + " = " + (a + b); }
  if (a + mv === 10) { return a + " + " + b + " = 10 + " + (b - mv); }
  return regPrev.call(K, a, b, mv);
};
K.regText._lpMS229RegText = 1; K.regText._lpPrev = regPrev;
/* SVG y-down: heavier side sinks down (r > l => positive/clockwise, l > r => negative/counter-clockwise). */
var tiltPrev = K.tilt;
K.tilt = function (l, r) { return tiltPrev.call(K, r, l); };
K.tilt._lpMS229Tilt = 1; K.tilt._lpPrev = tiltPrev;

/* ignore the tap that opened a screen (LESSONS) */
var openedAt = 0;
function guard(el) {
  if (el._lpMS229Guard) return; el._lpMS229Guard = 1;
  var stop = function (e) { if (Date.now() - openedAt < 450) { e.stopPropagation(); e.preventDefault(); } };
  el.addEventListener("click", stop, true);
  el.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") stop(e); }, true);
}

function css() {
  if ($("ms229css")) return;
  var s = document.createElement("style"); s.id = "ms229css";
  s.textContent =
    ".ms229{margin:6px auto 0}" +
    ".ms229 .msk{max-width:440px}" +
    ".ms229 .msk h3{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}" +
    ".ms229 .msk text.ms229-quiet{opacity:.62}" +
    ".ms229-hc .msk[data-t]{--b:#000;--i:#fff;--p:#111;--l:#fff;--g:#ffd400;--u:#7fd4ff;--r:#ff8a70;--k:#ddd}" +
    ".ms229-hc .msk .c{border-color:#fff}.ms229-hc .msk .c.on{box-shadow:0 0 0 3px #ffd400}" +
    ".ms229-hc .msk text.ms229-quiet{opacity:.85}" +
    ".ms229 .msk,.ms229 .msk *{animation:none!important;transition:none!important}" +
    ".ms229-tile svg{display:block;margin:0 auto}";
  document.head.appendChild(s);
}

function cells() { var h = "", i, x, y, lit = [1, 1, 1, 1, 1, 1, 1, 0, 0, 0]; for (i = 0; i < 10; i++) { x = 15 + (i % 5) * 14; y = 32 + Math.floor(i / 5) * 18; h += '<rect x="' + x + '" y="' + y + '" width="13" height="16" rx="2" fill="#ece2cc"/>'; if (lit[i]) h += '<circle cx="' + (x + 6.5) + '" cy="' + (y + 8) + '" r="4.6" fill="#e0a12a"' + (i > 4 ? ' stroke="#3e6fb0" stroke-width="1.6"' : "") + "/>"; } return h; }
var PLATE = '<circle class="art-plate63" cx="50" cy="50" r="47" fill="#fff2d8" stroke="#72583f" stroke-width="2"/>';
var SVG0 = '<svg class="lamp-art63" viewBox="0 0 100 100" width="100" height="100" aria-hidden="true" focusable="false">';
var ART = {
  msten: SVG0 + PLATE + '<g stroke="#72583f" stroke-width="1.6">' + cells() + "</g></svg>",
  msrods: SVG0 + PLATE +
    '<rect x="18" y="30" width="20" height="9" rx="2" fill="#c4503a" stroke="#72583f" stroke-width="1.2"/><rect x="42" y="30" width="40" height="9" rx="2" fill="#3e6fb0" stroke="#72583f" stroke-width="1.2"/>' +
    '<rect x="18" y="43" width="64" height="9" rx="2" fill="#e0a12a" stroke="#72583f" stroke-width="1.2"/>' +
    '<rect x="20" y="62" width="60" height="5" rx="2.5" fill="#5a4f3e"/><path d="M50 66L42 80H58Z" fill="#5a4f3e"/><circle cx="22" cy="64" r="4" fill="#e0a12a"/><circle cx="78" cy="64" r="4" fill="#e0a12a"/></svg>',
  mstang: SVG0 + PLATE +
    '<g stroke="#72583f" stroke-width="1.4" stroke-linejoin="round"><polygon points="24,24 76,24 50,50" fill="#c4503a"/><polygon points="24,24 24,76 50,50" fill="#3e6fb0"/>' +
    '<polygon points="76,76 76,50 50,76" fill="#e0a12a"/><polygon points="76,24 76,50 63,37" fill="#8fbb92"/><polygon points="63,37 76,50 63,63 50,50" fill="#d9a6c9"/>' +
    '<polygon points="37,63 50,50 63,63" fill="#96bfd5"/><polygon points="24,76 37,63 63,63 50,76" fill="#b7a27a"/></g></svg>',
  msfrac: SVG0 + PLATE +
    '<g stroke="#72583f" stroke-width="1.4"><rect x="20" y="24" width="60" height="11" rx="2" fill="#e0a12a"/>' +
    '<rect x="20" y="39" width="30" height="11" rx="2" fill="#e0a12a"/><rect x="50" y="39" width="30" height="11" rx="2" fill="#ece2cc"/>' +
    '<rect x="20" y="54" width="15" height="11" rx="2" fill="#e0a12a"/><rect x="35" y="54" width="15" height="11" rx="2" fill="#e0a12a"/><rect x="50" y="54" width="30" height="11" rx="2" fill="#ece2cc"/>' +
    '<rect x="20" y="69" width="7.5" height="11" rx="2" fill="#e0a12a"/><rect x="27.5" y="69" width="7.5" height="11" rx="2" fill="#e0a12a"/><rect x="35" y="69" width="7.5" height="11" rx="2" fill="#e0a12a"/><rect x="42.5" y="69" width="7.5" height="11" rx="2" fill="#e0a12a"/><rect x="50" y="69" width="30" height="11" rx="2" fill="#ece2cc"/></g>' +
    '<path d="M50 21V83" stroke="#2f2a24" stroke-width="1.6" stroke-dasharray="3 3"/></svg>'
};

function tile(u) {
  var b = document.createElement("button"), U = UNITS[u]; b.type = "button"; b.className = "hubtile ms229-tile";
  b.setAttribute(U.host === "math" ? "data-math" : "data-pat", u);
  b.setAttribute("data-ms229", u);
  b.innerHTML = ART[u] + MS229_S[U.t] + "<small>" + MS229_S[U.t + "Sub"] + "</small>";
  b.addEventListener("click", function () { open(u); });
  return b;
}
function open(u) {
  openedAt = Date.now();
  if (!allowed()) return;
  if (UNITS[u].host === "math") { try { MATH.unit = u; MATH.msg = ""; } catch (e) {} drawMath(u); }
  else { try { PAT106.unit = u; } catch (e2) {} drawPat(); }
}
/* Kit quirk: tenAct does v = +v before "m" (mode) handling, so the Light up / Make ten / How many? buttons set mode NaN.
   Catch those taps first and set the mode through the public state + setTheme redraw. */
function modeFix(inner) {
  var h = function (e) {
    var t = e.target, v;
    if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
    while (t && t !== inner) { if (t.getAttribute && t.getAttribute("data-a") === "m") break; t = t.parentNode; }
    if (!t || t === inner || !mounted) return;
    if (Date.now() - openedAt < 450) return;
    v = t.getAttribute("data-v");
    e.preventDefault(); e.stopPropagation();
    mounted.state.m = v; mounted.state.g = null;
    mounted.setTheme(inner.getAttribute("data-t") === "night" ? "night" : "day");
    if (e.type === "keydown" || e.detail === 0) { var nb = inner.querySelector('button[data-a="m"][data-v="' + v + '"]'); if (nb) nb.focus(); }
  };
  inner.addEventListener("click", h, true);
  inner.addEventListener("keydown", h, true);
}
function quiet(box) {
  var t = box.querySelectorAll(".msk svg text"), i;
  for (i = 0; i < t.length; i++) { if (t[i].getAttribute("text-anchor") === "start" && /^1\/\d$/.test(t[i].textContent)) t[i].setAttribute("class", "ms229-quiet"); }
}
var mounted = null;
function mountInto(u, host) {
  var U = UNITS[u], box = document.createElement("div");
  box.className = "ms229" + (contrast() ? " ms229-hc" : ""); box.setAttribute("data-ms229-unit", u);
  host.appendChild(box);
  guard(box);
  var o = { theme: night() ? "night" : "day", strings: { l2: MS229_S.l2 } };
  if (U.mode) o.mode = U.mode;
  var inner = document.createElement("div"); box.appendChild(inner);
  if (U.kind === "ten") modeFix(inner);
  mounted = K.mount(inner, U.kind, o); /* kit sets its own className on the mount element, so mount inside the .ms229 box */
  quiet(box);
  if (typeof MutationObserver === "function") { new MutationObserver(function () { quiet(box); }).observe(box, { childList: true, subtree: true }); }
}
function drawMath(u) {
  var el = $("math"); if (!el) return;
  if (!allowed()) { try { MATH.unit = null; } catch (e) {} if (typeof renderMath === "function") renderMath(); return; }
  css();
  var title = MS229_S[UNITS[u].t];
  el.innerHTML = typeof mathShell === "function" ? mathShell(title, '<p class="soft">' + soft("There is no timer.") + "</p>") : '<div class="card math-card"><h2>' + title + "</h2></div>";
  mountInto(u, el.querySelector(".math-card") || el);
}
function drawPat() {
  var el = $("patterns"); if (!el) return;
  if (!allowed()) { try { PAT106.unit = null; } catch (e) {} if (typeof renderPatterns106 === "function") renderPatterns106(); return; }
  css();
  el.innerHTML = typeof patShell === "function" ? patShell(MS229_S.frac, "") : '<div class="card math-card"><h2>' + MS229_S.frac + "</h2></div>";
  mountInto("msfrac", el.querySelector(".math-card") || el);
}
function mathUnit() { try { return typeof MATH === "object" && MATH ? MATH.unit : null; } catch (e) { return null; } }
function patUnit() { try { return typeof PAT106 === "object" && PAT106 ? PAT106.unit : null; } catch (e) { return null; } }
function dropMine(grid) { var n = grid.querySelectorAll("[data-ms229]"), i; for (i = 0; i < n.length; i++) n[i].remove(); }

function addMathTiles() {
  var el = $("math"), grid, i, u, after;
  if (!el || mathUnit()) return;
  grid = el.querySelector(".math-units"); if (!grid) return;
  if (!allowed()) { dropMine(grid); return; }
  if (grid.querySelector('[data-ms229="msten"]')) return;
  css();
  after = grid.querySelector('[data-math="shapes"]') || grid.lastElementChild;
  for (i = 0; i < MATH_TILES.length; i++) {
    u = MATH_TILES[i];
    var t = tile(u);
    if (after && after.parentNode === grid) { grid.insertBefore(t, after.nextSibling); after = t; } else grid.appendChild(t);
  }
}
function addPatTile() {
  var el = $("patterns"), grid, f;
  if (!el || patUnit()) return;
  grid = el.querySelector(".pat-units"); if (!grid) return;
  if (!allowed()) { dropMine(grid); return; }
  if (grid.querySelector('[data-ms229="msfrac"]')) return;
  css();
  var t = tile("msfrac");
  f = grid.querySelector('[data-pat="frac"]');
  if (f) grid.insertBefore(t, f.nextSibling); else { var z = grid.querySelector('[data-pat="zoom"]'); if (z) grid.insertBefore(t, z); else grid.appendChild(t); } /* Half and Quarter tile removed: keep Fraction wall in its old slot, just before Zoom a Fractal */
}
function sync() {
  try {
    var mu = mathUnit(), el = $("math"), pe = $("patterns");
    if (mu && UNITS[mu] && UNITS[mu].host === "math") { if (el && !el.querySelector('[data-ms229-unit="' + mu + '"]')) drawMath(mu); else if (el && !allowed()) drawMath(mu); }
    else addMathTiles();
    if (patUnit() === "msfrac") { if (pe && (!pe.querySelector('[data-ms229-unit="msfrac"]') || !allowed())) drawPat(); }
    else addPatTile();
  } catch (e) { root.__ms229err = String(e); }
}
var pending = 0;
function later() { if (pending) return; pending = 1; setTimeout(function () { pending = 0; sync(); }, 0); }
function isMathToy(u) { return !!(u && UNITS[u] && UNITS[u].host === "math"); }

function wraps() {
  wrapG(root, "mathOpen", "_lpMS229MathOpen", function (prev) { return function (unit) {
    if (isMathToy(unit)) { if (allowed()) { openedAt = Date.now(); try { MATH.unit = unit; MATH.msg = ""; } catch (e) {} drawMath(unit); return; } unit = null; arguments[0] = null; }
    var r = prev.apply(this, arguments); later(); return r; }; });
  wrapG(root, "renderMath", "_lpMS229RenderMath", function (prev) { return function () {
    var u = mathUnit(); if (isMathToy(u)) { drawMath(u); return; }
    var r = prev.apply(this, arguments); addMathTiles(); return r; }; });
  wrapG(root, "patOpen106", "_lpMS229PatOpen", function (prev) { return function (unit) {
    if (unit === "msfrac") { if (allowed()) { openedAt = Date.now(); try { PAT106.unit = unit; } catch (e) {} drawPat(); return; } arguments[0] = null; }
    var r = prev.apply(this, arguments); later(); return r; }; });
  wrapG(root, "renderPatterns106", "_lpMS229RenderPat", function (prev) { return function () {
    if (patUnit() === "msfrac") { drawPat(); return; }
    var r = prev.apply(this, arguments); addPatTile(); return r; }; });
  if (typeof RENDER === "object" && RENDER) {
    wrapG(RENDER, "math", "_lpMS229RENDERMath", function (prev) { return function () {
      var u = mathUnit(); if (isMathToy(u)) { drawMath(u); return; }
      var r = prev.apply(this, arguments); addMathTiles(); return r; }; });
    wrapG(RENDER, "patterns", "_lpMS229RENDERPat", function (prev) { return function () {
      if (patUnit() === "msfrac") { drawPat(); return; }
      var r = prev.apply(this, arguments); addPatTile(); return r; }; });
  }
}
function install() {
  css(); wraps();
  ["math", "patterns"].forEach(function (id) { var el = $(id); if (el && !el._lpMS229Obs && typeof MutationObserver === "function") { el._lpMS229Obs = 1; new MutationObserver(function () { later(); }).observe(el, { childList: true, subtree: true }); } });
  [500, 1500, 4000].forEach(function (ms) { setTimeout(function () { wraps(); sync(); }, ms); });
  sync();
}
root.MS229 = { S: MS229_S, units: UNITS, sync: sync, api: function () { return mounted; }, version: 229 };
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", install); else install();
root.addEventListener("load", function () { install(); });
})(typeof window !== "undefined" ? window : this);

/* r132: on phones the floating Home button (#fhome, x 10..54, near the bottom) sat on the left side of
   "Another count" in Counting and on the left edge of the Tangram tile on the Numbers hub, and the zero-data
   footer ran under it at the bottom of Lamp Math. Phones only: the Numbers screens get a left inset so their
   content starts right of the button, and the practice screens (Lamp Math) get room under the footer so it can
   scroll up clear of the button. Desktop is unchanged. */
(function () {
  "use strict";
  if (document.getElementById("ms229HomeClearCss")) return;
  var s = document.createElement("style");
  s.id = "ms229HomeClearCss";
  s.textContent =
    "@media (max-width:640px){#math{padding-left:44px;box-sizing:border-box}body.practice71>footer.zero{margin-bottom:112px}}";
  (document.head || document.documentElement).appendChild(s);
})();

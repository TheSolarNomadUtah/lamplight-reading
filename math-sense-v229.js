/* math-sense-kit.js - CC0. Calm number-sense kit: ES5, no dependencies, no network, storage, audio or timers. MathSenseKit.mount(el,'ten'|'rods'|'frac'|'tangram',{theme,strings,seed,mode}) */
(function (root) {
'use strict';
var K = {}, D = [1, 2, 3, 4, 6, 8];
var T = K.strings = { ten: 'Ten-frame lanterns', see: 'Light up', make: 'Make ten', card: 'How many?', nw: 'New numbers', rods: 'Number rods', lf: 'Left side', rt: 'Right side', clr: 'Clear', frac: 'Fraction wall', tang: 'Lantern Shadows', l1: 'Outlines', l2: 'Silhouette', done: 'All seven pieces fit.', slice: 'Slice', piece: 'Piece', rod: 'Rod', cell: 'Lantern', again: 'Start again' };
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
/* ===== Lantern Shadows (LB-116): 9 verified 7-piece silhouettes (Professor Pi, lantern-shadows-v1.json):
   Square warm-up + Lantern, Moon Owl, Fox, Cat, Turtle, Dragon, Crescent Moon, Pine Tree.
   Warm Wood + Lantern Glass looks, shadow-to-light reveal, quiet lantern shelf (Art Director, tangram_style_v1 + lantern_shadows_v1).
   Keeps the internal tangram / mstang route. ===== */
var TGM_PZ = [
  { id: 'square', name: 'Square', art: 'square', flipP: false, whisper: "Seven quiet shapes rest inside one cozy square.", box: [38,18,204,204], slots: [[[38,18],[242,18],[140,120]],[[38,18],[38,222],[140,120]],[[242,222],[242,120],[140,222]],[[242,18],[242,120],[191,69]],[[191,69],[242,120],[191,171],[140,120]],[[89,171],[140,120],[191,171]],[[38,222],[89,171],[191,171],[140,222]]], out: [[[38,18],[242,18],[242,222],[38,222]]] },
  { id: 'lantern', name: 'Lantern', art: 'lantern', flipP: false, whisper: "A warm little lantern lights the quiet room.", box: [63.5,18,153,204], slots: [[[89,69],[191,69],[89,171]],[[191,69],[191,171],[89,171]],[[63.5,222],[165.5,222],[114.5,171]],[[63.5,69],[114.5,69],[114.5,18]],[[114.5,69],[165.5,69],[165.5,18],[114.5,18]],[[165.5,69],[216.5,69],[165.5,18]],[[165.5,222],[216.5,222],[165.5,171],[114.5,171]]], out: [[[89,171],[89,69],[63.5,69],[114.5,18],[165.5,18],[216.5,69],[191,69],[191,171],[165.5,171],[216.5,222],[63.5,222],[114.5,171]]] },
  { id: 'moon_owl', name: 'Moon Owl', art: 'moonOwl', flipP: false, whisper: "A sleepy owl watches softly from its branch.", box: [78.8,18,122.4,204], slots: [[[99.2,99.6],[180.8,99.6],[99.2,181.2]],[[180.8,99.6],[180.8,181.2],[99.2,181.2]],[[78.8,99.6],[160.4,99.6],[119.6,58.8]],[[99.2,18],[99.2,58.8],[140,58.8]],[[119.6,181.2],[160.4,181.2],[160.4,222],[119.6,222]],[[180.8,18],[180.8,58.8],[140,58.8]],[[160.4,99.6],[201.2,99.6],[160.4,58.8],[119.6,58.8]]], out: [[[99.2,181.2],[99.2,99.6],[78.8,99.6],[119.6,58.8],[99.2,58.8],[99.2,18],[140,58.8],[180.8,18],[180.8,58.8],[160.4,58.8],[201.2,99.6],[180.8,99.6],[180.8,181.2],[160.4,181.2],[160.4,222],[119.6,222],[119.6,181.2]]] },
  { id: 'fox', name: 'Fox', art: 'fox', flipP: false, whisper: "A soft fox trots home through the grass.", box: [18,38.67,244,162.66], slots: [[[99.33,92.89],[99.33,201.33],[153.56,147.11]],[[99.33,92.89],[207.78,92.89],[153.56,147.11]],[[180.67,120],[234.89,120],[234.89,174.22]],[[45.11,92.89],[72.22,65.78],[18,65.78]],[[45.11,92.89],[72.22,65.78],[99.33,92.89],[72.22,120]],[[72.22,65.78],[99.33,92.89],[99.33,38.67]],[[180.67,120],[207.78,92.89],[262,92.89],[234.89,120]]], out: [[[99.3,201.3],[99.3,92.9],[72.2,120],[18,65.8],[72.2,65.8],[99.3,38.7],[99.3,92.9],[262,92.9],[234.9,120],[234.9,174.2],[180.7,120]]] },
  { id: 'cat', name: 'Cat', art: 'cat', flipP: false, whisper: "A sleepy cat curls up by the lantern.", box: [52.57,18,174.86,204], slots: [[[110.86,105.43],[169.14,163.71],[110.86,222]],[[110.86,222],[227.43,222],[169.14,163.71]],[[52.57,222],[110.86,222],[110.86,163.71]],[[81.71,76.29],[81.71,18],[110.86,47.14]],[[81.71,76.29],[110.86,47.14],[140,76.29],[110.86,105.43]],[[140,76.29],[140,18],[110.86,47.14]],[[198.29,192.86],[227.43,222],[227.43,163.71],[198.29,134.57]]], out: [[[110.9,105.4],[198.3,192.9],[198.3,134.6],[227.4,163.7],[227.4,222],[52.6,222],[110.9,163.7]],[[81.7,76.3],[81.7,18],[110.9,47.1],[140,18],[140,76.3],[110.9,105.4]]] },
  { id: 'turtle', name: 'Turtle', art: 'turtle', flipP: true, whisper: "A gentle turtle glides slowly across the pond.", box: [18,52.22,244,135.56], slots: [[[18,160.67],[72.22,106.44],[126.44,160.67]],[[72.22,106.44],[180.67,106.44],[126.44,160.67]],[[126.44,160.67],[180.67,106.44],[180.67,160.67]],[[45.11,160.67],[99.33,160.67],[72.22,187.78]],[[207.78,79.33],[234.89,52.22],[262,79.33],[234.89,106.44]],[[126.44,160.67],[180.67,160.67],[153.56,187.78]],[[180.67,160.67],[207.78,133.56],[207.78,79.33],[180.67,106.44]]], out: [[[18,160.7],[72.2,106.4],[180.7,106.4],[234.9,52.2],[262,79.3],[234.9,106.4],[207.8,79.3],[207.8,133.6],[153.6,187.8],[126.4,160.7],[99.3,160.7],[72.2,187.8],[45.1,160.7]]] },
  { id: 'dragon', name: 'Dragon', art: 'dragon', flipP: true, whisper: "A quiet dragon folds its wings for sleep.", box: [18,57.43,244,125.14], slots: [[[121.67,130.74],[225.35,130.74],[173.51,182.57]],[[121.67,130.74],[194.98,130.74],[194.98,57.43]],[[173.51,182.57],[225.35,130.74],[225.35,182.57]],[[43.92,104.82],[69.84,78.9],[18,78.9]],[[69.84,130.74],[43.92,104.82],[69.84,78.9],[95.75,104.82]],[[225.35,130.74],[262,130.74],[262,94.08]],[[121.67,130.74],[147.59,156.65],[95.75,156.65],[69.84,130.74]]], out: [[[195,130.7],[225.3,130.7],[262,94.1],[262,130.7],[225.3,130.7],[225.3,182.6],[173.5,182.6],[147.6,156.7],[95.8,156.7],[18,78.9],[69.8,78.9],[95.8,104.8],[69.8,130.7],[121.7,130.7],[195,57.4]]] },
  { id: 'crescent_moon', name: 'Crescent Moon', art: 'crescentMoon', flipP: false, whisper: "A silver crescent moon rocks in the sky.", box: [89,18,102,204], slots: [[[89,69],[140,18],[140,120]],[[89,171],[140,222],[140,120]],[[140,18],[191,18],[140,69]],[[89,120],[89,69],[114.5,94.5]],[[89,120],[114.5,94.5],[140,120],[114.5,145.5]],[[89,120],[89,171],[114.5,145.5]],[[140,222],[140,185.94],[176.06,149.88],[176.06,185.94]]], out: [[[89,69],[140,18],[191,18],[140,69],[140,185.9],[176.1,149.9],[176.1,185.9],[140,222],[89,171]]] },
  { id: 'pine_tree', name: 'Pine Tree', art: 'pineTree', flipP: false, whisper: "A tall pine tree hums in the breeze.", box: [18,22.4,244,195.2], slots: [[[18,168.8],[115.6,168.8],[115.6,71.2]],[[164.4,168.8],[262,168.8],[164.4,71.2]],[[91.2,71.2],[188.8,71.2],[140,22.4]],[[115.6,71.2],[164.4,71.2],[115.6,120]],[[115.6,168.8],[164.4,168.8],[164.4,217.6],[115.6,217.6]],[[164.4,120],[115.6,168.8],[164.4,168.8]],[[164.4,71.2],[115.6,120],[115.6,168.8],[164.4,120]]], out: [[[115.6,168.8],[18,168.8],[115.6,71.2],[91.2,71.2],[140,22.4],[188.8,71.2],[164.4,71.2],[262,168.8],[164.4,168.8],[164.4,217.6],[115.6,217.6]]] }
];
var TGM_DEFS = "<defs><linearGradient id=\"tgm-w0\" x1=\"0\" y1=\"0\" x2=\"0.25\" y2=\"1\"><stop class=\"tgm-a0\" offset=\"0\"/><stop class=\"tgm-b0\" offset=\"1\"/></linearGradient><linearGradient id=\"tgm-w1\" x1=\"0\" y1=\"0\" x2=\"0.25\" y2=\"1\"><stop class=\"tgm-a1\" offset=\"0\"/><stop class=\"tgm-b1\" offset=\"1\"/></linearGradient><linearGradient id=\"tgm-w2\" x1=\"0\" y1=\"0\" x2=\"0.25\" y2=\"1\"><stop class=\"tgm-a2\" offset=\"0\"/><stop class=\"tgm-b2\" offset=\"1\"/></linearGradient><linearGradient id=\"tgm-w3\" x1=\"0\" y1=\"0\" x2=\"0.25\" y2=\"1\"><stop class=\"tgm-a3\" offset=\"0\"/><stop class=\"tgm-b3\" offset=\"1\"/></linearGradient><linearGradient id=\"tgm-w4\" x1=\"0\" y1=\"0\" x2=\"0.25\" y2=\"1\"><stop class=\"tgm-a4\" offset=\"0\"/><stop class=\"tgm-b4\" offset=\"1\"/></linearGradient><linearGradient id=\"tgm-w5\" x1=\"0\" y1=\"0\" x2=\"0.25\" y2=\"1\"><stop class=\"tgm-a5\" offset=\"0\"/><stop class=\"tgm-b5\" offset=\"1\"/></linearGradient><linearGradient id=\"tgm-w6\" x1=\"0\" y1=\"0\" x2=\"0.25\" y2=\"1\"><stop class=\"tgm-a6\" offset=\"0\"/><stop class=\"tgm-b6\" offset=\"1\"/></linearGradient><linearGradient id=\"tgm-w0-night\" x1=\"0\" y1=\"0\" x2=\"0.25\" y2=\"1\"><stop class=\"tgm-a0\" offset=\"0\" stop-color=\"#F0C67C\"/><stop class=\"tgm-b0\" offset=\"1\" stop-color=\"#D9A049\"/></linearGradient><linearGradient id=\"tgm-w1-night\" x1=\"0\" y1=\"0\" x2=\"0.25\" y2=\"1\"><stop class=\"tgm-a1\" offset=\"0\" stop-color=\"#8FBBA0\"/><stop class=\"tgm-b1\" offset=\"1\" stop-color=\"#64957A\"/></linearGradient><linearGradient id=\"tgm-w2-night\" x1=\"0\" y1=\"0\" x2=\"0.25\" y2=\"1\"><stop class=\"tgm-a2\" offset=\"0\" stop-color=\"#E89C88\"/><stop class=\"tgm-b2\" offset=\"1\" stop-color=\"#CF7259\"/></linearGradient><linearGradient id=\"tgm-w3-night\" x1=\"0\" y1=\"0\" x2=\"0.25\" y2=\"1\"><stop class=\"tgm-a3\" offset=\"0\" stop-color=\"#8DB3D6\"/><stop class=\"tgm-b3\" offset=\"1\" stop-color=\"#6290BA\"/></linearGradient><linearGradient id=\"tgm-w4-night\" x1=\"0\" y1=\"0\" x2=\"0.25\" y2=\"1\"><stop class=\"tgm-a4\" offset=\"0\" stop-color=\"#F8E8BE\"/><stop class=\"tgm-b4\" offset=\"1\" stop-color=\"#EBCF93\"/></linearGradient><linearGradient id=\"tgm-w5-night\" x1=\"0\" y1=\"0\" x2=\"0.25\" y2=\"1\"><stop class=\"tgm-a5\" offset=\"0\" stop-color=\"#D2ACCD\"/><stop class=\"tgm-b5\" offset=\"1\" stop-color=\"#B488AE\"/></linearGradient><linearGradient id=\"tgm-w6-night\" x1=\"0\" y1=\"0\" x2=\"0.25\" y2=\"1\"><stop class=\"tgm-a6\" offset=\"0\" stop-color=\"#C0925F\"/><stop class=\"tgm-b6\" offset=\"1\" stop-color=\"#9C6E42\"/></linearGradient><linearGradient id=\"tgm-w0-hc\" x1=\"0\" y1=\"0\" x2=\"0.25\" y2=\"1\"><stop class=\"tgm-a0\" offset=\"0\" stop-color=\"#FFD27A\"/><stop class=\"tgm-b0\" offset=\"1\" stop-color=\"#F2B84E\"/></linearGradient><linearGradient id=\"tgm-w1-hc\" x1=\"0\" y1=\"0\" x2=\"0.25\" y2=\"1\"><stop class=\"tgm-a1\" offset=\"0\" stop-color=\"#8FD3A8\"/><stop class=\"tgm-b1\" offset=\"1\" stop-color=\"#5FB585\"/></linearGradient><linearGradient id=\"tgm-w2-hc\" x1=\"0\" y1=\"0\" x2=\"0.25\" y2=\"1\"><stop class=\"tgm-a2\" offset=\"0\" stop-color=\"#FF9A80\"/><stop class=\"tgm-b2\" offset=\"1\" stop-color=\"#EE7458\"/></linearGradient><linearGradient id=\"tgm-w3-hc\" x1=\"0\" y1=\"0\" x2=\"0.25\" y2=\"1\"><stop class=\"tgm-a3\" offset=\"0\" stop-color=\"#8CCBFF\"/><stop class=\"tgm-b3\" offset=\"1\" stop-color=\"#5AA9EE\"/></linearGradient><linearGradient id=\"tgm-w4-hc\" x1=\"0\" y1=\"0\" x2=\"0.25\" y2=\"1\"><stop class=\"tgm-a4\" offset=\"0\" stop-color=\"#FFF3CC\"/><stop class=\"tgm-b4\" offset=\"1\" stop-color=\"#F7E2A4\"/></linearGradient><linearGradient id=\"tgm-w5-hc\" x1=\"0\" y1=\"0\" x2=\"0.25\" y2=\"1\"><stop class=\"tgm-a5\" offset=\"0\" stop-color=\"#F0B4EA\"/><stop class=\"tgm-b5\" offset=\"1\" stop-color=\"#D68FCF\"/></linearGradient><linearGradient id=\"tgm-w6-hc\" x1=\"0\" y1=\"0\" x2=\"0.25\" y2=\"1\"><stop class=\"tgm-a6\" offset=\"0\" stop-color=\"#D9A066\"/><stop class=\"tgm-b6\" offset=\"1\" stop-color=\"#B87F45\"/></linearGradient><pattern id=\"tgm-grain\" width=\"18\" height=\"12\" patternUnits=\"userSpaceOnUse\"><path d=\"M0 3.2c4-1.4 8 1.2 12-.2s4-1 6 .3M0 8.6c5 1.2 7-1.3 11-.3s5 .8 7-.4\" fill=\"none\" stroke=\"#5A3E26\" stroke-width=\".55\" opacity=\".16\"/><path d=\"M2 6c3 .5 6-.4 9 .2\" fill=\"none\" stroke=\"#FFF6E2\" stroke-width=\".5\" opacity=\".22\"/></pattern><radialGradient id=\"tgm-halo\"><stop offset=\"0\" stop-color=\"#FFE7A0\" stop-opacity=\".85\"/><stop offset=\".45\" stop-color=\"#F5B742\" stop-opacity=\".42\"/><stop offset=\"1\" stop-color=\"#CF7E19\" stop-opacity=\"0\"/></radialGradient><radialGradient id=\"tgm-flamehalo\"><stop offset=\"0\" stop-color=\"#FFF6D8\" stop-opacity=\".95\"/><stop offset=\".5\" stop-color=\"#FFE4A4\" stop-opacity=\".45\"/><stop offset=\"1\" stop-color=\"#E6B454\" stop-opacity=\"0\"/></radialGradient></defs><defs><radialGradient id=\"lsh-g0\" cx=\".42\" cy=\".38\" r=\".72\"><stop class=\"lsh-ga0\" offset=\"0\"/><stop class=\"lsh-gb0\" offset=\".55\"/><stop class=\"lsh-gc0\" offset=\"1\"/></radialGradient><radialGradient id=\"lsh-g1\" cx=\".42\" cy=\".38\" r=\".72\"><stop class=\"lsh-ga1\" offset=\"0\"/><stop class=\"lsh-gb1\" offset=\".55\"/><stop class=\"lsh-gc1\" offset=\"1\"/></radialGradient><radialGradient id=\"lsh-g2\" cx=\".42\" cy=\".38\" r=\".72\"><stop class=\"lsh-ga2\" offset=\"0\"/><stop class=\"lsh-gb2\" offset=\".55\"/><stop class=\"lsh-gc2\" offset=\"1\"/></radialGradient><radialGradient id=\"lsh-g3\" cx=\".42\" cy=\".38\" r=\".72\"><stop class=\"lsh-ga3\" offset=\"0\"/><stop class=\"lsh-gb3\" offset=\".55\"/><stop class=\"lsh-gc3\" offset=\"1\"/></radialGradient><radialGradient id=\"lsh-g4\" cx=\".42\" cy=\".38\" r=\".72\"><stop class=\"lsh-ga4\" offset=\"0\"/><stop class=\"lsh-gb4\" offset=\".55\"/><stop class=\"lsh-gc4\" offset=\"1\"/></radialGradient><radialGradient id=\"lsh-g5\" cx=\".42\" cy=\".38\" r=\".72\"><stop class=\"lsh-ga5\" offset=\"0\"/><stop class=\"lsh-gb5\" offset=\".55\"/><stop class=\"lsh-gc5\" offset=\"1\"/></radialGradient><radialGradient id=\"lsh-g6\" cx=\".42\" cy=\".38\" r=\".72\"><stop class=\"lsh-ga6\" offset=\"0\"/><stop class=\"lsh-gb6\" offset=\".55\"/><stop class=\"lsh-gc6\" offset=\"1\"/></radialGradient><radialGradient id=\"lsh-g0-night\" cx=\".42\" cy=\".38\" r=\".72\"><stop class=\"lsh-ga0\" offset=\"0\" stop-color=\"#FFEBB0\"/><stop class=\"lsh-gb0\" offset=\".55\" stop-color=\"#F8C356\"/><stop class=\"lsh-gc0\" offset=\"1\" stop-color=\"#E09A26\"/></radialGradient><radialGradient id=\"lsh-g1-night\" cx=\".42\" cy=\".38\" r=\".72\"><stop class=\"lsh-ga1\" offset=\"0\" stop-color=\"#C6EDC6\"/><stop class=\"lsh-gb1\" offset=\".55\" stop-color=\"#69BF86\"/><stop class=\"lsh-gc1\" offset=\"1\" stop-color=\"#37915D\"/></radialGradient><radialGradient id=\"lsh-g2-night\" cx=\".42\" cy=\".38\" r=\".72\"><stop class=\"lsh-ga2\" offset=\"0\" stop-color=\"#FFC9B6\"/><stop class=\"lsh-gb2\" offset=\".55\" stop-color=\"#EE796B\"/><stop class=\"lsh-gc2\" offset=\"1\" stop-color=\"#C44844\"/></radialGradient><radialGradient id=\"lsh-g3-night\" cx=\".42\" cy=\".38\" r=\".72\"><stop class=\"lsh-ga3\" offset=\"0\" stop-color=\"#C6DDF9\"/><stop class=\"lsh-gb3\" offset=\".55\" stop-color=\"#6791D8\"/><stop class=\"lsh-gc3\" offset=\"1\" stop-color=\"#3859A8\"/></radialGradient><radialGradient id=\"lsh-g4-night\" cx=\".42\" cy=\".38\" r=\".72\"><stop class=\"lsh-ga4\" offset=\"0\" stop-color=\"#FFF8DE\"/><stop class=\"lsh-gb4\" offset=\".55\" stop-color=\"#FAE29E\"/><stop class=\"lsh-gc4\" offset=\"1\" stop-color=\"#EBC76A\"/></radialGradient><radialGradient id=\"lsh-g5-night\" cx=\".42\" cy=\".38\" r=\".72\"><stop class=\"lsh-ga5\" offset=\"0\" stop-color=\"#E9CEF2\"/><stop class=\"lsh-gb5\" offset=\".55\" stop-color=\"#AE7CCB\"/><stop class=\"lsh-gc5\" offset=\"1\" stop-color=\"#784C9E\"/></radialGradient><radialGradient id=\"lsh-g6-night\" cx=\".42\" cy=\".38\" r=\".72\"><stop class=\"lsh-ga6\" offset=\"0\" stop-color=\"#C2F0E8\"/><stop class=\"lsh-gb6\" offset=\".55\" stop-color=\"#5AC1B6\"/><stop class=\"lsh-gc6\" offset=\"1\" stop-color=\"#2D8A84\"/></radialGradient><radialGradient id=\"lsh-g0-hc\" cx=\".42\" cy=\".38\" r=\".72\"><stop class=\"lsh-ga0\" offset=\"0\" stop-color=\"#FFE89A\"/><stop class=\"lsh-gb0\" offset=\".55\" stop-color=\"#FFC93C\"/><stop class=\"lsh-gc0\" offset=\"1\" stop-color=\"#E8A400\"/></radialGradient><radialGradient id=\"lsh-g1-hc\" cx=\".42\" cy=\".38\" r=\".72\"><stop class=\"lsh-ga1\" offset=\"0\" stop-color=\"#B8FFC8\"/><stop class=\"lsh-gb1\" offset=\".55\" stop-color=\"#4FD07E\"/><stop class=\"lsh-gc1\" offset=\"1\" stop-color=\"#1E9A4E\"/></radialGradient><radialGradient id=\"lsh-g2-hc\" cx=\".42\" cy=\".38\" r=\".72\"><stop class=\"lsh-ga2\" offset=\"0\" stop-color=\"#FFB3A0\"/><stop class=\"lsh-gb2\" offset=\".55\" stop-color=\"#FF6A5A\"/><stop class=\"lsh-gc2\" offset=\"1\" stop-color=\"#D8322E\"/></radialGradient><radialGradient id=\"lsh-g3-hc\" cx=\".42\" cy=\".38\" r=\".72\"><stop class=\"lsh-ga3\" offset=\"0\" stop-color=\"#B8DCFF\"/><stop class=\"lsh-gb3\" offset=\".55\" stop-color=\"#4F97FF\"/><stop class=\"lsh-gc3\" offset=\"1\" stop-color=\"#1E5FD8\"/></radialGradient><radialGradient id=\"lsh-g4-hc\" cx=\".42\" cy=\".38\" r=\".72\"><stop class=\"lsh-ga4\" offset=\"0\" stop-color=\"#FFF8CC\"/><stop class=\"lsh-gb4\" offset=\".55\" stop-color=\"#FFE58A\"/><stop class=\"lsh-gc4\" offset=\"1\" stop-color=\"#F2C84E\"/></radialGradient><radialGradient id=\"lsh-g5-hc\" cx=\".42\" cy=\".38\" r=\".72\"><stop class=\"lsh-ga5\" offset=\"0\" stop-color=\"#F0C8FF\"/><stop class=\"lsh-gb5\" offset=\".55\" stop-color=\"#C07AE8\"/><stop class=\"lsh-gc5\" offset=\"1\" stop-color=\"#8A3CC0\"/></radialGradient><radialGradient id=\"lsh-g6-hc\" cx=\".42\" cy=\".38\" r=\".72\"><stop class=\"lsh-ga6\" offset=\"0\" stop-color=\"#B4FFF4\"/><stop class=\"lsh-gb6\" offset=\".55\" stop-color=\"#3FD6C8\"/><stop class=\"lsh-gc6\" offset=\"1\" stop-color=\"#149A90\"/></radialGradient><linearGradient id=\"lsh-sheen\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\".28\" stop-color=\"#FFFDF4\" stop-opacity=\"0\"/><stop offset=\".42\" stop-color=\"#FFFDF4\" stop-opacity=\".5\"/><stop offset=\".5\" stop-color=\"#FFFDF4\" stop-opacity=\".08\"/><stop offset=\".58\" stop-color=\"#FFFDF4\" stop-opacity=\".3\"/><stop offset=\".7\" stop-color=\"#FFFDF4\" stop-opacity=\"0\"/></linearGradient><radialGradient id=\"lsh-cast\"><stop offset=\"0\" stop-color=\"#FFE2A6\" stop-opacity=\".55\"/><stop offset=\".55\" stop-color=\"#E9C48C\" stop-opacity=\".22\"/><stop offset=\"1\" stop-color=\"#6B4A6E\" stop-opacity=\".16\"/></radialGradient><radialGradient id=\"lsh-cast-night\"><stop offset=\"0\" stop-color=\"#6A5436\" stop-opacity=\".55\"/><stop offset=\".6\" stop-color=\"#3A2E44\" stop-opacity=\".3\"/><stop offset=\"1\" stop-color=\"#120E1C\" stop-opacity=\".35\"/></radialGradient><radialGradient id=\"lsh-bloom\"><stop offset=\"0\" stop-color=\"#FFF3C4\" stop-opacity=\".9\"/><stop offset=\".5\" stop-color=\"#F5B742\" stop-opacity=\".45\"/><stop offset=\"1\" stop-color=\"#CF7E19\" stop-opacity=\"0\"/></radialGradient><radialGradient id=\"lsh-ember\"><stop offset=\"0\" stop-color=\"#FFF1C0\" stop-opacity=\".85\"/><stop offset=\".5\" stop-color=\"#F5A23A\" stop-opacity=\".4\"/><stop offset=\"1\" stop-color=\"#E0662A\" stop-opacity=\"0\"/></radialGradient></defs>";
var TGM_CSS = ".tgm{--tgm-0a:#F2CB84;--tgm-0b:#E0A84E;--tgm-1a:#86B096;--tgm-1b:#5E8C71;--tgm-2a:#E69783;--tgm-2b:#CC6E57;--tgm-3a:#86ACD0;--tgm-3b:#5C88B3;--tgm-4a:#F9EBC6;--tgm-4b:#EED49A;--tgm-5a:#CDA6C8;--tgm-5b:#AE82A8;--tgm-6a:#BA8C5E;--tgm-6b:#96693F;--tgm-mat:#FBF3E1;--tgm-mat-edge:#E4D3B2;--tgm-tray:#F6EBD4;--tgm-line:#72583F;--tgm-guide:#9A8262;--tgm-shadow:#CDBB9E;--tgm-shadow-edge:#A8926F;--tgm-sel:#C28500;--tgm-sel-soft:#F5B742;--tgm-glow:#F5B742;--tgm-ink:#2F2A24;--tgm-bevel:#FFF8E8}.msk[data-t=night] .tgm,.tgm[data-theme=night],[data-look-theme=dark] .tgm,body.night .tgm{--tgm-0a:#F0C67C;--tgm-0b:#D9A049;--tgm-1a:#8FBBA0;--tgm-1b:#64957A;--tgm-2a:#E89C88;--tgm-2b:#CF7259;--tgm-3a:#8DB3D6;--tgm-3b:#6290BA;--tgm-4a:#F8E8BE;--tgm-4b:#EBCF93;--tgm-5a:#D2ACCD;--tgm-5b:#B488AE;--tgm-6a:#C0925F;--tgm-6b:#9C6E42;--tgm-mat:#1C1726;--tgm-mat-edge:#3A3149;--tgm-tray:#221B2E;--tgm-line:#E2D1AE;--tgm-guide:#A99BC4;--tgm-shadow:#4A4160;--tgm-shadow-edge:#7C7099;--tgm-sel:#FFD97A;--tgm-sel-soft:#FFE7A0;--tgm-glow:#FFD97A;--tgm-ink:#F6EFE0;--tgm-bevel:#FFF8E8}.ms229-hc .tgm,.tgm[data-theme=hc],[data-look-theme=contrast] .tgm,[data-look-theme=high-contrast] .tgm{--tgm-0a:#FFD27A;--tgm-0b:#F2B84E;--tgm-1a:#8FD3A8;--tgm-1b:#5FB585;--tgm-2a:#FF9A80;--tgm-2b:#EE7458;--tgm-3a:#8CCBFF;--tgm-3b:#5AA9EE;--tgm-4a:#FFF3CC;--tgm-4b:#F7E2A4;--tgm-5a:#F0B4EA;--tgm-5b:#D68FCF;--tgm-6a:#D9A066;--tgm-6b:#B87F45;--tgm-mat:#000;--tgm-mat-edge:#FFF;--tgm-tray:#0A0A0A;--tgm-line:#FFF;--tgm-guide:#FFF;--tgm-shadow:#3A3A3A;--tgm-shadow-edge:#FFF;--tgm-sel:#FFD400;--tgm-sel-soft:#FFD400;--tgm-glow:#FFD400;--tgm-ink:#FFF;--tgm-bevel:#FFF}.tgm-a0{stop-color:var(--tgm-0a)}.tgm-b0{stop-color:var(--tgm-0b)}.tgm-p0{fill:url(#tgm-w0)}.tgm-a1{stop-color:var(--tgm-1a)}.tgm-b1{stop-color:var(--tgm-1b)}.tgm-p1{fill:url(#tgm-w1)}.tgm-a2{stop-color:var(--tgm-2a)}.tgm-b2{stop-color:var(--tgm-2b)}.tgm-p2{fill:url(#tgm-w2)}.tgm-a3{stop-color:var(--tgm-3a)}.tgm-b3{stop-color:var(--tgm-3b)}.tgm-p3{fill:url(#tgm-w3)}.tgm-a4{stop-color:var(--tgm-4a)}.tgm-b4{stop-color:var(--tgm-4b)}.tgm-p4{fill:url(#tgm-w4)}.tgm-a5{stop-color:var(--tgm-5a)}.tgm-b5{stop-color:var(--tgm-5b)}.tgm-p5{fill:url(#tgm-w5)}.tgm-a6{stop-color:var(--tgm-6a)}.tgm-b6{stop-color:var(--tgm-6b)}.tgm-p6{fill:url(#tgm-w6)}.tgm{color:var(--tgm-ink)}.tgm-mat{fill:var(--tgm-mat);stroke:var(--tgm-mat-edge);stroke-width:2}.tgm-tray{fill:var(--tgm-tray);stroke:var(--tgm-mat-edge);stroke-width:1.5}.tgm-guide{fill:none;stroke:var(--tgm-guide);stroke-width:2;stroke-dasharray:5 5;stroke-linecap:round;stroke-linejoin:round;vector-effect:non-scaling-stroke}.tgm-shadow{fill:var(--tgm-shadow);stroke:var(--tgm-shadow-edge);stroke-width:2;stroke-linejoin:round;vector-effect:non-scaling-stroke}.tgm-piece{stroke:var(--tgm-line);stroke-width:2.2;vector-effect:non-scaling-stroke;stroke-linejoin:round;stroke-linecap:round}.tgm-grain{fill:url(#tgm-grain);pointer-events:none}.msk[data-t=night] .tgm-p0,.tgm[data-theme=night] .tgm-p0,[data-look-theme=dark] .tgm-p0,body.night .tgm-p0{fill:url(#tgm-w0-night)}.msk[data-t=night] .tgm-p1,.tgm[data-theme=night] .tgm-p1,[data-look-theme=dark] .tgm-p1,body.night .tgm-p1{fill:url(#tgm-w1-night)}.msk[data-t=night] .tgm-p2,.tgm[data-theme=night] .tgm-p2,[data-look-theme=dark] .tgm-p2,body.night .tgm-p2{fill:url(#tgm-w2-night)}.msk[data-t=night] .tgm-p3,.tgm[data-theme=night] .tgm-p3,[data-look-theme=dark] .tgm-p3,body.night .tgm-p3{fill:url(#tgm-w3-night)}.msk[data-t=night] .tgm-p4,.tgm[data-theme=night] .tgm-p4,[data-look-theme=dark] .tgm-p4,body.night .tgm-p4{fill:url(#tgm-w4-night)}.msk[data-t=night] .tgm-p5,.tgm[data-theme=night] .tgm-p5,[data-look-theme=dark] .tgm-p5,body.night .tgm-p5{fill:url(#tgm-w5-night)}.msk[data-t=night] .tgm-p6,.tgm[data-theme=night] .tgm-p6,[data-look-theme=dark] .tgm-p6,body.night .tgm-p6{fill:url(#tgm-w6-night)}.ms229-hc .tgm-p0,.tgm[data-theme=hc] .tgm-p0,[data-look-theme=contrast] .tgm-p0,[data-look-theme=high-contrast] .tgm-p0{fill:url(#tgm-w0-hc)}.ms229-hc .tgm-p1,.tgm[data-theme=hc] .tgm-p1,[data-look-theme=contrast] .tgm-p1,[data-look-theme=high-contrast] .tgm-p1{fill:url(#tgm-w1-hc)}.ms229-hc .tgm-p2,.tgm[data-theme=hc] .tgm-p2,[data-look-theme=contrast] .tgm-p2,[data-look-theme=high-contrast] .tgm-p2{fill:url(#tgm-w2-hc)}.ms229-hc .tgm-p3,.tgm[data-theme=hc] .tgm-p3,[data-look-theme=contrast] .tgm-p3,[data-look-theme=high-contrast] .tgm-p3{fill:url(#tgm-w3-hc)}.ms229-hc .tgm-p4,.tgm[data-theme=hc] .tgm-p4,[data-look-theme=contrast] .tgm-p4,[data-look-theme=high-contrast] .tgm-p4{fill:url(#tgm-w4-hc)}.ms229-hc .tgm-p5,.tgm[data-theme=hc] .tgm-p5,[data-look-theme=contrast] .tgm-p5,[data-look-theme=high-contrast] .tgm-p5{fill:url(#tgm-w5-hc)}.ms229-hc .tgm-p6,.tgm[data-theme=hc] .tgm-p6,[data-look-theme=contrast] .tgm-p6,[data-look-theme=high-contrast] .tgm-p6{fill:url(#tgm-w6-hc)}.tgm-bevel{fill:none;stroke:var(--tgm-bevel);stroke-width:1.6;stroke-linejoin:round;opacity:.55;pointer-events:none;vector-effect:non-scaling-stroke}.ms229-hc .tgm-grain,.tgm[data-theme=hc] .tgm-grain{opacity:.5}.ms229-hc .tgm-bevel,.tgm[data-theme=hc] .tgm-bevel{opacity:.3}.tgm-selring{fill:none;stroke:var(--tgm-sel);stroke-width:5;stroke-linejoin:round;pointer-events:none;vector-effect:non-scaling-stroke}.tgm-selhalo{fill:none;stroke:var(--tgm-sel-soft);stroke-width:11;stroke-linejoin:round;opacity:.38;pointer-events:none;vector-effect:non-scaling-stroke}.tgm-lift{filter:drop-shadow(0 5px 5px rgba(74,53,36,.32))}.msk[data-t=night] .tgm-lift{filter:drop-shadow(0 5px 6px rgba(0,0,0,.6))}.ms229-hc .tgm-lift{filter:none}.ms229-hc .tgm-selhalo{opacity:.55;stroke-width:13}.tgm-bad{fill:none;stroke:var(--tgm-sel);stroke-width:4;stroke-dasharray:6 4;stroke-linejoin:round;vector-effect:non-scaling-stroke}.tgm-snap{stroke:var(--tgm-sel-soft);stroke-width:3}.tgm-halo{fill:url(#tgm-halo);pointer-events:none}.tgm-done-edge{fill:none;stroke:var(--tgm-glow);stroke-width:3.5;stroke-linejoin:round;pointer-events:none;vector-effect:non-scaling-stroke}.tgm-accent-wrap{pointer-events:none}.tgm [data-a]:focus,.tgm [data-a]:focus-visible{outline:none}.tgm [data-a]:focus .tgm-piece{stroke:var(--tgm-sel);stroke-width:4.5}@media (prefers-reduced-motion:no-preference){.ms229 .msk .tgm-breathe{animation:tgmBreathe 5.5s ease-in-out infinite!important}.ms229 .msk .tgm-reveal{animation:tgmReveal .9s ease-out both!important}.ms229 .msk .tgm-lift{transition:transform .18s ease-out!important}}@keyframes tgmBreathe{0%,100%{opacity:.62}50%{opacity:1}}@keyframes tgmReveal{0%{opacity:0}100%{opacity:1}}@media (prefers-reduced-motion:reduce){.tgm-breathe,.tgm-reveal{animation:none!important;opacity:1}}.tgm,.tgm-shelf,.tgm-look-toggle{--lsh-0a:#FFE7A3;--lsh-0b:#F6BE4E;--lsh-0c:#D98E1E;--lsh-1a:#BDE8BE;--lsh-1b:#5FB57C;--lsh-1c:#2F7F52;--lsh-2a:#FFC2AE;--lsh-2b:#EA6F63;--lsh-2c:#B83E3C;--lsh-3a:#BDD6F6;--lsh-3b:#5C86CE;--lsh-3c:#2E4F9A;--lsh-4a:#FFF6D6;--lsh-4b:#F8DE93;--lsh-4c:#E6BD5E;--lsh-5a:#E4C6EE;--lsh-5b:#A472C2;--lsh-5c:#6E4292;--lsh-6a:#B8EBE2;--lsh-6b:#4FB6AC;--lsh-6c:#257A76;--lsh-lead:#4D3A2B;--lsh-cast:#C4AC8C;--lsh-castedge:#8A6E52;--lsh-ink:#3B2E26;--lsh-ripple:#5E8FA8;--lsh-shelf:#F6EBD4;--lsh-chip:#FBF3E1;--lsh-chipedge:#E4D3B2;--lsh-unlit:#EFE3CB;--lsh-unlitedge:#A8926F;--lsh-dot:#F5B742;--lsh-dotcore:#FFE7A0}.msk[data-t=night] .tgm,[data-look-theme=dark] .tgm,body.night .tgm,.tgm[data-theme=night],.msk[data-t=night] .tgm-shelf,.msk[data-t=night] .tgm-look-toggle,[data-look-theme=dark] .tgm-shelf,body.night .tgm-shelf,.tgm-shelf[data-theme=night]{--lsh-0a:#FFEBB0;--lsh-0b:#F8C356;--lsh-0c:#E09A26;--lsh-1a:#C6EDC6;--lsh-1b:#69BF86;--lsh-1c:#37915D;--lsh-2a:#FFC9B6;--lsh-2b:#EE796B;--lsh-2c:#C44844;--lsh-3a:#C6DDF9;--lsh-3b:#6791D8;--lsh-3c:#3859A8;--lsh-4a:#FFF8DE;--lsh-4b:#FAE29E;--lsh-4c:#EBC76A;--lsh-5a:#E9CEF2;--lsh-5b:#AE7CCB;--lsh-5c:#784C9E;--lsh-6a:#C2F0E8;--lsh-6b:#5AC1B6;--lsh-6c:#2D8A84;--lsh-lead:#D9BC86;--lsh-cast:#4A3D60;--lsh-castedge:#8A7AA8;--lsh-ink:#FFE9C2;--lsh-ripple:#8FC3D8;--lsh-shelf:#221B2E;--lsh-chip:#2A2236;--lsh-chipedge:#3A3149;--lsh-unlit:#2A2236;--lsh-unlitedge:#7C7099;--lsh-dot:#F5B742;--lsh-dotcore:#FFE7A0}.ms229-hc .tgm,[data-look-theme=contrast] .tgm,[data-look-theme=high-contrast] .tgm,.tgm[data-theme=hc],.ms229-hc .tgm-shelf,.ms229-hc .tgm-look-toggle,[data-look-theme=contrast] .tgm-shelf,[data-look-theme=high-contrast] .tgm-shelf,.tgm-shelf[data-theme=hc]{--lsh-0a:#FFE89A;--lsh-0b:#FFC93C;--lsh-0c:#E8A400;--lsh-1a:#B8FFC8;--lsh-1b:#4FD07E;--lsh-1c:#1E9A4E;--lsh-2a:#FFB3A0;--lsh-2b:#FF6A5A;--lsh-2c:#D8322E;--lsh-3a:#B8DCFF;--lsh-3b:#4F97FF;--lsh-3c:#1E5FD8;--lsh-4a:#FFF8CC;--lsh-4b:#FFE58A;--lsh-4c:#F2C84E;--lsh-5a:#F0C8FF;--lsh-5b:#C07AE8;--lsh-5c:#8A3CC0;--lsh-6a:#B4FFF4;--lsh-6b:#3FD6C8;--lsh-6c:#149A90;--lsh-lead:#FFFFFF;--lsh-cast:#2A2A2A;--lsh-castedge:#FFFFFF;--lsh-ink:#FFFFFF;--lsh-ripple:#FFFFFF;--lsh-shelf:#000;--lsh-chip:#000;--lsh-chipedge:#FFF;--lsh-unlit:#000;--lsh-unlitedge:#FFF;--lsh-dot:#FFE040;--lsh-dotcore:#FFE040}.lsh-ga0{stop-color:var(--lsh-0a)}.lsh-gb0{stop-color:var(--lsh-0b)}.lsh-gc0{stop-color:var(--lsh-0c)}[data-look=glass] .tgm-p0{fill:url(#lsh-g0)}.msk[data-t=night] [data-look=glass] .tgm-p0,.msk[data-t=night] [data-look=glass].tgm .tgm-p0,[data-look-theme=dark] [data-look=glass] .tgm-p0,body.night [data-look=glass] .tgm-p0,[data-look=glass][data-theme=night] .tgm-p0{fill:url(#lsh-g0-night)}.ms229-hc [data-look=glass] .tgm-p0,.ms229-hc .msk[data-t=night] [data-look=glass] .tgm-p0,.ms229-hc [data-look=glass].tgm .tgm-p0,[data-look-theme=contrast] [data-look=glass] .tgm-p0,[data-look-theme=high-contrast] [data-look=glass] .tgm-p0,[data-look=glass][data-theme=hc] .tgm-p0{fill:url(#lsh-g0-hc)}.lsh-ga1{stop-color:var(--lsh-1a)}.lsh-gb1{stop-color:var(--lsh-1b)}.lsh-gc1{stop-color:var(--lsh-1c)}[data-look=glass] .tgm-p1{fill:url(#lsh-g1)}.msk[data-t=night] [data-look=glass] .tgm-p1,.msk[data-t=night] [data-look=glass].tgm .tgm-p1,[data-look-theme=dark] [data-look=glass] .tgm-p1,body.night [data-look=glass] .tgm-p1,[data-look=glass][data-theme=night] .tgm-p1{fill:url(#lsh-g1-night)}.ms229-hc [data-look=glass] .tgm-p1,.ms229-hc .msk[data-t=night] [data-look=glass] .tgm-p1,.ms229-hc [data-look=glass].tgm .tgm-p1,[data-look-theme=contrast] [data-look=glass] .tgm-p1,[data-look-theme=high-contrast] [data-look=glass] .tgm-p1,[data-look=glass][data-theme=hc] .tgm-p1{fill:url(#lsh-g1-hc)}.lsh-ga2{stop-color:var(--lsh-2a)}.lsh-gb2{stop-color:var(--lsh-2b)}.lsh-gc2{stop-color:var(--lsh-2c)}[data-look=glass] .tgm-p2{fill:url(#lsh-g2)}.msk[data-t=night] [data-look=glass] .tgm-p2,.msk[data-t=night] [data-look=glass].tgm .tgm-p2,[data-look-theme=dark] [data-look=glass] .tgm-p2,body.night [data-look=glass] .tgm-p2,[data-look=glass][data-theme=night] .tgm-p2{fill:url(#lsh-g2-night)}.ms229-hc [data-look=glass] .tgm-p2,.ms229-hc .msk[data-t=night] [data-look=glass] .tgm-p2,.ms229-hc [data-look=glass].tgm .tgm-p2,[data-look-theme=contrast] [data-look=glass] .tgm-p2,[data-look-theme=high-contrast] [data-look=glass] .tgm-p2,[data-look=glass][data-theme=hc] .tgm-p2{fill:url(#lsh-g2-hc)}.lsh-ga3{stop-color:var(--lsh-3a)}.lsh-gb3{stop-color:var(--lsh-3b)}.lsh-gc3{stop-color:var(--lsh-3c)}[data-look=glass] .tgm-p3{fill:url(#lsh-g3)}.msk[data-t=night] [data-look=glass] .tgm-p3,.msk[data-t=night] [data-look=glass].tgm .tgm-p3,[data-look-theme=dark] [data-look=glass] .tgm-p3,body.night [data-look=glass] .tgm-p3,[data-look=glass][data-theme=night] .tgm-p3{fill:url(#lsh-g3-night)}.ms229-hc [data-look=glass] .tgm-p3,.ms229-hc .msk[data-t=night] [data-look=glass] .tgm-p3,.ms229-hc [data-look=glass].tgm .tgm-p3,[data-look-theme=contrast] [data-look=glass] .tgm-p3,[data-look-theme=high-contrast] [data-look=glass] .tgm-p3,[data-look=glass][data-theme=hc] .tgm-p3{fill:url(#lsh-g3-hc)}.lsh-ga4{stop-color:var(--lsh-4a)}.lsh-gb4{stop-color:var(--lsh-4b)}.lsh-gc4{stop-color:var(--lsh-4c)}[data-look=glass] .tgm-p4{fill:url(#lsh-g4)}.msk[data-t=night] [data-look=glass] .tgm-p4,.msk[data-t=night] [data-look=glass].tgm .tgm-p4,[data-look-theme=dark] [data-look=glass] .tgm-p4,body.night [data-look=glass] .tgm-p4,[data-look=glass][data-theme=night] .tgm-p4{fill:url(#lsh-g4-night)}.ms229-hc [data-look=glass] .tgm-p4,.ms229-hc .msk[data-t=night] [data-look=glass] .tgm-p4,.ms229-hc [data-look=glass].tgm .tgm-p4,[data-look-theme=contrast] [data-look=glass] .tgm-p4,[data-look-theme=high-contrast] [data-look=glass] .tgm-p4,[data-look=glass][data-theme=hc] .tgm-p4{fill:url(#lsh-g4-hc)}.lsh-ga5{stop-color:var(--lsh-5a)}.lsh-gb5{stop-color:var(--lsh-5b)}.lsh-gc5{stop-color:var(--lsh-5c)}[data-look=glass] .tgm-p5{fill:url(#lsh-g5)}.msk[data-t=night] [data-look=glass] .tgm-p5,.msk[data-t=night] [data-look=glass].tgm .tgm-p5,[data-look-theme=dark] [data-look=glass] .tgm-p5,body.night [data-look=glass] .tgm-p5,[data-look=glass][data-theme=night] .tgm-p5{fill:url(#lsh-g5-night)}.ms229-hc [data-look=glass] .tgm-p5,.ms229-hc .msk[data-t=night] [data-look=glass] .tgm-p5,.ms229-hc [data-look=glass].tgm .tgm-p5,[data-look-theme=contrast] [data-look=glass] .tgm-p5,[data-look-theme=high-contrast] [data-look=glass] .tgm-p5,[data-look=glass][data-theme=hc] .tgm-p5{fill:url(#lsh-g5-hc)}.lsh-ga6{stop-color:var(--lsh-6a)}.lsh-gb6{stop-color:var(--lsh-6b)}.lsh-gc6{stop-color:var(--lsh-6c)}[data-look=glass] .tgm-p6{fill:url(#lsh-g6)}.msk[data-t=night] [data-look=glass] .tgm-p6,.msk[data-t=night] [data-look=glass].tgm .tgm-p6,[data-look-theme=dark] [data-look=glass] .tgm-p6,body.night [data-look=glass] .tgm-p6,[data-look=glass][data-theme=night] .tgm-p6{fill:url(#lsh-g6-night)}.ms229-hc [data-look=glass] .tgm-p6,.ms229-hc .msk[data-t=night] [data-look=glass] .tgm-p6,.ms229-hc [data-look=glass].tgm .tgm-p6,[data-look-theme=contrast] [data-look=glass] .tgm-p6,[data-look-theme=high-contrast] [data-look=glass] .tgm-p6,[data-look=glass][data-theme=hc] .tgm-p6{fill:url(#lsh-g6-hc)}[data-look=glass] .tgm-piece{stroke:var(--lsh-lead);stroke-width:2;fill-opacity:.9}.msk[data-t=night] [data-look=glass] .tgm-piece{stroke-width:1.8}[data-look=glass] .tgm-grain,[data-look=glass] .tgm-bevel{display:none}.lsh-sheen{fill:url(#lsh-sheen);pointer-events:none}[data-look=wood] .lsh-sheen,.tgm:not([data-look]) .lsh-sheen{display:none}.ms229-hc .lsh-sheen{opacity:.45}[data-look=glass] .tgm-snapped{stroke:#E9A93A}.msk[data-t=night] [data-look=glass] .tgm-snapped{stroke:#FFE7A0}.ms229-hc [data-look=glass] .tgm-snapped{stroke:#FFE040;stroke-width:3}[data-look=glass] .tgm-snapped-glow{fill:none;stroke:#F5B742;stroke-width:7;opacity:.38;stroke-linejoin:round;pointer-events:none;vector-effect:non-scaling-stroke}.tgm-cast-vignette{fill:url(#lsh-cast);pointer-events:none}.msk[data-t=night] .tgm-cast-vignette,[data-look-theme=dark]  .tgm-cast-vignette,body.night .tgm-cast-vignette{fill:url(#lsh-cast-night)}.ms229-hc  .tgm-cast-vignette{fill:none}.tgm-shadow-cast{fill:var(--lsh-cast);fill-opacity:.7;stroke:var(--lsh-castedge);stroke-width:1.5;stroke-linejoin:round;stroke-opacity:.55;vector-effect:non-scaling-stroke}.ms229-hc  .tgm-shadow-cast{fill:#3A3A3A;fill-opacity:1;stroke-width:2;stroke-opacity:1;stroke-dasharray:6 4}.tgm-done-halo{fill:url(#lsh-bloom);pointer-events:none}.tgm-bloom{fill:url(#lsh-bloom);pointer-events:none;opacity:0}.tgm-accent .lsh-ink,.tgm-accent.lsh-ink{stroke:var(--lsh-ink);color:var(--lsh-ink)}.tgm-accent .lsh-ink[fill=\"currentColor\"]{fill:var(--lsh-ink)}.lsh-ripple{stroke:var(--lsh-ripple)}.tgm-shelf{display:flex;flex-wrap:wrap;gap:8px;padding:10px;border-radius:16px;background:var(--lsh-shelf)}.tgm-chip{position:relative;display:inline-flex;align-items:center;gap:6px;min-width:44px;min-height:44px;padding:6px 10px;border-radius:12px;background:var(--lsh-chip);border:1.5px solid var(--lsh-chipedge);color:var(--lsh-ink);cursor:pointer}.tgm-chip .tgm-chip-dot{display:inline-block;width:11px;height:11px;flex:none;border-radius:50%;background:var(--lsh-unlit);border:1.5px solid var(--lsh-unlitedge);box-sizing:border-box;opacity:.85}.tgm-chip.is-done{border-color:#E0B25E}.tgm-chip.is-done .tgm-chip-dot{background:var(--lsh-dot);background-image:radial-gradient(circle at 38% 34%,var(--lsh-dotcore) 0,#F5B742 70%);opacity:1;border-color:#C28500;box-shadow:0 0 7px 3px rgba(245,183,66,.7)}.ms229-hc  .tgm-chip,.ms229-hc  .tgm-shelf{border-color:#FFF;background:#000;color:#FFF}.ms229-hc  .tgm-chip .tgm-chip-dot{opacity:1;border:2px solid #FFF;background:#000}.ms229-hc  .tgm-chip.is-done .tgm-chip-dot{background:#FFE040;border-color:#FFF;box-shadow:0 0 0 2px #000,0 0 0 4px #FFE040}.tgm-chip[aria-current=true],.tgm-chip:focus-visible{outline:3px solid var(--tgm-sel,#C28500);outline-offset:2px}.tgm-look-toggle{display:inline-flex;padding:3px;border-radius:999px;background:var(--lsh-shelf);border:1.5px solid var(--lsh-chipedge)}.tgm-look-toggle button{min-height:40px;padding:6px 14px;border:0;border-radius:999px;background:transparent;color:var(--lsh-ink);font:inherit;cursor:pointer}.tgm-look-toggle button[aria-pressed=true]{background:var(--lsh-chip);box-shadow:0 1px 3px rgba(74,53,36,.25),inset 0 0 0 1.5px #E0B25E}.ms229-hc  .tgm-look-toggle{background:#000;border-color:#FFF}.ms229-hc  .tgm-look-toggle button{color:#FFF}.ms229-hc  .tgm-look-toggle button[aria-pressed=true]{background:#FFE040;color:#000;box-shadow:none}@media (prefers-reduced-motion:no-preference){.ms229 .msk .tgm-bloom,.tgm-bloom{animation:lshBloom .65s ease-out both!important}.ms229 .msk .tgm-snapped.tgm-bloom-piece,.tgm-bloom-piece{animation:lshSeat .65s ease-out both!important}.ms229 .msk .tgm-done-halo,.tgm-done-halo{animation:lshHalo 5.5s ease-in-out infinite!important}.ms229 .msk .lsh-flame,.lsh-flame{animation:lshFlame 3.8s ease-in-out infinite!important;transform-box:fill-box;transform-origin:50% 100%}.ms229 .msk .lsh-blink,.lsh-blink{animation:lshBlink 5.5s ease-in-out infinite!important;transform-box:fill-box;transform-origin:50% 50%}.ms229 .msk .lsh-ripple path,.lsh-ripple path{animation:lshRipple 4.6s ease-in-out infinite!important}.ms229 .msk .lsh-breath,.lsh-breath{animation:lshHalo 4.2s ease-in-out infinite!important}.ms229 .msk .lsh-star,.lsh-star{animation:lshStar 4.8s ease-in-out infinite!important;transform-box:fill-box;transform-origin:50% 50%}.ms229 .msk .lsh-fly,.lsh-fly{animation:lshFly 7s ease-in-out infinite!important}.ms229 .msk .lsh-glint,.lsh-glint{animation:lshStar 5.2s ease-in-out infinite!important;transform-box:fill-box;transform-origin:50% 50%}.ms229 .msk .tgm-chip.is-done .tgm-chip-dot,.tgm-chip.is-done .tgm-chip-dot{animation:lshHalo 6s ease-in-out infinite!important}}@keyframes lshBloom{0%{opacity:0;transform:scale(.85);transform-box:fill-box;transform-origin:50% 50%}35%{opacity:1}100%{opacity:.35}}@keyframes lshSeat{0%{filter:brightness(1.35)}100%{filter:none}}@keyframes lshHalo{0%,100%{opacity:.62}50%{opacity:1}}@keyframes lshFlame{0%,100%{transform:scale(1,1)}50%{transform:scale(.94,1.07)}}@keyframes lshBlink{0%,90%,100%{transform:scaleY(1)}94%{transform:scaleY(.12)}}@keyframes lshRipple{0%,100%{opacity:.45}50%{opacity:1}}@keyframes lshStar{0%,100%{opacity:.45;transform:scale(.85)}50%{opacity:1;transform:scale(1)}}@keyframes lshFly{0%,100%{opacity:.4;transform:translate(0,0)}50%{opacity:1;transform:translate(3px,-4px)}}@media (prefers-reduced-motion:reduce){.tgm-bloom,.tgm-bloom-piece,.tgm-done-halo,.tgm-accent,.tgm-accent *,.tgm-chip-dot{animation:none!important;transition:none!important}.tgm-bloom{opacity:.35}}.msk .tgm-picks{display:flex;flex-wrap:wrap;justify-content:center;margin:0 0 4px}.msk .c[disabled]{opacity:.45;cursor:default}.lsh-defs{position:absolute!important;width:0!important;height:0!important;overflow:hidden;pointer-events:none}.lsh-top{display:flex;justify-content:center;margin:0 0 6px}.tgm-look-toggle button{min-width:44px}.tgm-chip{font:inherit;font-size:14px}.tgm-chip .tgm-chip-art{width:30px;height:26px;display:block;flex:none}.tgm-chip .tgm-chip-art polygon{fill:var(--lsh-castedge);opacity:.8}.tgm-chip.is-done .tgm-chip-art polygon{fill:var(--lsh-dot);opacity:1}.tgm-chip[aria-pressed=true]{box-shadow:0 0 0 2px var(--tgm-sel,#C28500)}.ms229-hc .tgm-chip[aria-pressed=true]{box-shadow:0 0 0 3px #FFD400}.tgm-shelf{justify-content:center;margin:8px 0 2px}.msk .eq.lsh-whisper{font-size:1.12rem;font-style:italic;min-height:2.2em;padding:6px 8px 0;color:var(--i)}.tgm-snapped-glow{fill:none;pointer-events:none}[data-look=wood] .tgm-snapped-glow,.tgm:not([data-look]) .tgm-snapped-glow{display:none}.lsh-name{text-align:center;font-weight:600;margin:2px 0 0;color:var(--i)}";
var TGM_SQUARE_ACC = "<g class=\"tgm-accent\" fill=\"#F5B742\" stroke=\"#72583F\" stroke-width=\"3\" stroke-linejoin=\"round\"><path d=\"M50 14c3 20 16 33 36 36-20 3-33 16-36 36-3-20-16-33-36-36 20-3 33-16 36-36z\"/><path d=\"M82 70l3 8 8 3-8 3-3 8-3-8-8-3 8-3z\" stroke-width=\"2\"/></g>";
var LSH_ACC = {"lantern":{"anchor":[0.5,0.45],"scale":0.3,"svg":"<circle cx=\"50\" cy=\"52\" r=\"46\" fill=\"url(#lsh-bloom)\"/><g class=\"lsh-flame\"><path d=\"M50 18c-12 15-17 25-17 33 0 10 7.5 17 17 17s17-7 17-17c0-8-5-18-17-33z\" fill=\"#F0A23A\" stroke=\"#3B2E26\" stroke-width=\"4\" stroke-linejoin=\"round\"/><path d=\"M50 36c-6 7.5-8.5 12.5-8.5 17 0 5 3.8 8.5 8.5 8.5s8.5-3.5 8.5-8.5c0-4.5-2.5-9.5-8.5-17z\" fill=\"#FFF6DC\"/></g>"},"moonOwl":{"anchor":[0.5,0.36],"scale":0.34,"svg":"<g class=\"lsh-blink lsh-ink\" fill=\"none\" stroke-width=\"6\" stroke-linecap=\"round\"><path d=\"M16 46q12 14 24 0\"/><path d=\"M60 46q12 14 24 0\"/></g><path d=\"M43 62h14l-7 10z\" fill=\"#E9A23B\" stroke=\"#3B2E26\" stroke-width=\"3\" stroke-linejoin=\"round\"/>"},"fox":{"anchor":[0.5,0.34],"scale":0.28,"svg":"<g class=\"lsh-blink lsh-ink\" style=\"animation-delay:-1.7s\"><ellipse cx=\"44\" cy=\"50\" rx=\"10\" ry=\"13\" fill=\"currentColor\"/><circle cx=\"48\" cy=\"45\" r=\"3.6\" fill=\"#FFF6DC\"/></g><path class=\"lsh-glint\" d=\"M78 70l3 7 7 3-7 3-3 7-3-7-7-3 7-3z\" fill=\"#F5B742\" stroke=\"#C28500\" stroke-width=\"2\"/>"},"cat":{"anchor":[0.36,0.28],"scale":0.34,"svg":"<path class=\"lsh-blink lsh-ink\" d=\"M28 44q12 14 24 0\" fill=\"none\" stroke-width=\"6\" stroke-linecap=\"round\"/><g class=\"lsh-ink\" fill=\"none\" stroke-width=\"3.5\" stroke-linecap=\"round\" opacity=\".85\"><path d=\"M62 62l26-6\"/><path d=\"M62 72l26 6\"/></g>"},"turtle":{"anchor":[0.5,1.06],"scale":0.5,"svg":"<g fill=\"none\" stroke-width=\"5\" stroke-linecap=\"round\" class=\"lsh-ripple\"><path d=\"M14 40q18 18 36 0t36 0\" /><path d=\"M24 66q13 13 26 0t26 0\" opacity=\".7\" style=\"animation-delay:-1.6s\"/></g>"},"dragon":{"anchor":[0.9,0.2],"scale":0.3,"svg":"<circle class=\"lsh-breath\" cx=\"50\" cy=\"50\" r=\"46\" fill=\"url(#lsh-ember)\"/><path d=\"M30 74c-10-8-8-22 2-26-4 8 0 12 6 12-2-10 6-18 16-18-6 6-4 12 2 14 8 3 10 12 4 18\" fill=\"none\" stroke=\"#F0A23A\" stroke-width=\"6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"50\" cy=\"66\" r=\"5\" fill=\"#FFF1C0\"/>"},"crescentMoon":{"anchor":[0.78,0.3],"scale":0.42,"svg":"<path class=\"lsh-star\" style=\"animation-delay:0s\" d=\"M28 10c1.6 12 8 18.400000000000002 20 20c-12 1.6-18.400000000000002 8-20 20c-1.6-12-8-18.400000000000002-20-20c12-1.618.400000000000002-8 20-20z\" fill=\"#FFE7A0\" stroke=\"#C28500\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path class=\"lsh-star\" style=\"animation-delay:-1.9s\" d=\"M72 39c1.04 7.8 5.2 11.96 13 13c-7.8 1.04-11.96 5.2-13 13c-1.04-7.8-5.2-11.96-13-13c7.8-1.0411.96-5.2 13-13z\" fill=\"#FFE7A0\" stroke=\"#C28500\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path class=\"lsh-star\" style=\"animation-delay:-3.4s\" d=\"M44 71c0.72 5.3999999999999995 3.6 8.280000000000001 9 9c-5.3999999999999995 0.72-8.280000000000001 3.6-9 9c-0.72-5.3999999999999995-3.6-8.280000000000001-9-9c5.3999999999999995-0.728.280000000000001-3.6 9-9z\" fill=\"#FFE7A0\" stroke=\"#C28500\" stroke-width=\"2\" stroke-linejoin=\"round\"/>"},"pineTree":{"anchor":[0.5,0.6],"scale":0.9,"svg":"<circle class=\"lsh-fly\" style=\"animation-delay:0s\" cx=\"14\" cy=\"36\" r=\"6\" fill=\"#FFE7A0\" stroke=\"#C28500\" stroke-width=\"2\"/><circle class=\"lsh-fly\" style=\"animation-delay:-2.3s\" cx=\"86\" cy=\"52\" r=\"6\" fill=\"#FFE7A0\" stroke=\"#C28500\" stroke-width=\"2\"/><circle class=\"lsh-fly\" style=\"animation-delay:-4.1s\" cx=\"24\" cy=\"82\" r=\"6\" fill=\"#FFE7A0\" stroke=\"#C28500\" stroke-width=\"2\"/>"}};
/* accent anchors: Art Director starting points, nudged by eye onto Pi's verified figures (stage units dx, dy) */
var LSH_NUDGE = { fox: [-92, -8], dragon: [-176, 8] };
var LSH_KEY = 'lamp_lantern_shadows_v1';
function tgmInstall() {
  var s;
  if (!document.getElementById('tgm-css')) { s = document.createElement('style'); s.id = 'tgm-css'; s.textContent = TGM_CSS + LSH3_CSS; document.head.appendChild(s); }
  else if (document.getElementById('tgm-css').textContent.indexOf('lsh3-hud') < 0) { document.getElementById('tgm-css').textContent += LSH3_CSS; }
}
function tgmPts(q) { var i, a = []; for (i = 0; i < q.length; i++) { a.push(q[i][0] + ',' + q[i][1]); } return a.join(' '); }
function tgmInset(q, k) {
  var i, cx = 0, cy = 0, a = [];
  for (i = 0; i < q.length; i++) { cx += q[i][0]; cy += q[i][1]; }
  cx /= q.length; cy /= q.length;
  for (i = 0; i < q.length; i++) { a.push([cx + (q[i][0] - cx) * k, cy + (q[i][1] - cy) * k]); }
  return a;
}
function tgmBox(pz) {
  var i, j, q, b = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 };
  for (i = 0; i < 7; i++) { q = pz.slots[i]; for (j = 0; j < q.length; j++) { b.x0 = Math.min(b.x0, q[j][0]); b.y0 = Math.min(b.y0, q[j][1]); b.x1 = Math.max(b.x1, q[j][0]); b.y1 = Math.max(b.y1, q[j][1]); } }
  return b;
}
function lshR2(v) { return Math.round(v * 100) / 100; }
/* saved shelf + look: { done: { id: 1 }, look: 'wood' | 'glass' } */
function lshLoad() {
  var o = null;
  try { o = JSON.parse(localStorage.getItem(LSH_KEY) || 'null'); } catch (e) { o = null; }
  if (!o || typeof o !== 'object') { o = {}; }
  if (!o.done || typeof o.done !== 'object') { o.done = {}; }
  if (o.look !== 'glass') { o.look = 'wood'; }
  return o;
}
function lshSave(o) { try { localStorage.setItem(LSH_KEY, JSON.stringify({ done: o.done, look: o.look })); } catch (e) {} }
/* one tile: painted wood (gradient + grain + bevel) or lantern glass (jewel gradient + sheen); snapped tiles get the warm seat + bloom */
function tgmTile(q, pc, snap, bloom) {
  var pts = tgmPts(q), h = '';
  if (bloom) { h += '<polygon class="tgm-bloom" points="' + pts + '"/>'; }
  h += '<polygon class="tgm-piece tgm-p' + pc + (snap ? ' tgm-snapped' : '') + (bloom ? ' tgm-bloom-piece' : '') + '" points="' + pts + '" pointer-events="all"/>' +
    '<polygon class="tgm-grain" points="' + tgmPts(q) + '"/>' +
    '<polygon class="tgm-bevel" points="' + tgmPts(tgmInset(q, 0.84)) + '"/>' +
    '<polygon class="lsh-sheen" points="' + pts + '"/>';
  if (snap) { h += '<polygon class="tgm-snapped-glow" points="' + pts + '"/>'; }
  return h;
}
function lshAccent(pz) {
  var a = LSH_ACC[pz.art], b = pz.box, nd = LSH_NUDGE[pz.id] || [0, 0], x, y, sc;
  if (pz.art === 'square') {
    x = b[0] + 0.86 * b[2]; y = b[1] + 0.14 * b[3];
    return '<g class="tgm-accent tgm-accent-wrap tgm-reveal" transform="translate(' + lshR2(x) + ' ' + lshR2(y) + ') scale(' + lshR2(0.22 * Math.max(b[2], b[3]) / 100) + ') translate(-50 -50)" pointer-events="none" aria-hidden="true">' + TGM_SQUARE_ACC + '</g>';
  }
  if (!a) { return ''; }
  x = b[0] + a.anchor[0] * b[2] + nd[0]; y = b[1] + a.anchor[1] * b[3] + nd[1]; sc = a.scale * Math.max(b[2], b[3]) / 100;
  return '<g class="tgm-accent tgm-accent-wrap tgm-reveal" transform="translate(' + lshR2(x) + ' ' + lshR2(y) + ') scale(' + lshR2(sc) + ') translate(-50 -50)" pointer-events="none" aria-hidden="true">' + a.svg + '</g>';
}
function tgmOutline(pz, cls) {
  var i, h = '';
  for (i = 0; i < pz.out.length; i++) { h += '<polygon class="' + cls + '" points="' + tgmPts(pz.out[i]) + '" pointer-events="none"/>'; }
  return h;
}
/* ===== Lantern Shadows v3 "All-Out" Awakening (LB-116) =====
   Fuses Professor Pi LANTERN_SHADOWS_AWAKENING_SPEC (area 16 triangle units, sqrt2 edge classes, live symmetry, candle optics),
   Art Director lantern-shadows-v3 VISUAL_SPEC (tea candle, dual-look shadows, calm pills, tooltips, HC, reduced motion),
   Studio LANTERN_SHADOWS_AUDIO (window.LanternShadowsAudio, safety bus). Pure ES5, no network. */
var LSH3_HOME = [40, 38];
var LSH3_SCALE = { square: 51.0, lantern: 36.0624, moon_owl: 28.85, fox: 27.1111, cat: 29.1429, turtle: 27.1111, dragon: 25.9183, crescent_moon: 25.5, pine_tree: 34.5068 };
var LSH3_UNITS = [4, 4, 2, 1, 2, 1, 2];
var LSH3_GLASS = ['#F8C356', '#69BF86', '#EE796B', '#6791D8', '#FAE29E', '#AE7CCB', '#5AC1B6'];
var LSH3_GLASS_W = ['#F6BE4E', '#5FB57C', '#EA6F63', '#5C86CE', '#F8DE93', '#A472C2', '#4FB6AC'];
var LSH3_JEWEL = '<svg viewBox="0 0 64 24" width="40" height="15" aria-hidden="true" focusable="false"><text x="32" y="17" text-anchor="middle" font-size="14" font-family="Georgia,serif">1 : \u221A2</text></svg>';
function lsh3ES() { try { var l = (typeof LANG === 'string' && LANG) ? LANG : (document.documentElement.lang || 'en'); return /^es/i.test(l); } catch (e) { return false; } }
var LSH3_T = {
  en: { wood: 'Warm Wood', glass: 'Lantern Glass', candle: 'Candle', area: 'Area', ratio: '\u221A2', sym: 'Symmetry',
    tipWood: 'Warm Wood tiles', tipGlass: 'Lantern Glass tiles', tipCandle: 'Candle \u00b7 drag to move the light', tipArea: 'Area \u00b7 every piece in small triangles',
    tipRatio: 'Edges \u00b7 gold 1, 2 \u00b7 seafoam \u221A2', tipSym: 'Symmetry \u00b7 mirror line', candleAria: 'Candle, drag to move the light',
    lookGroup: 'Tile look', rowGroup: 'Candle and math lenses', conserved: '16 = 16 \u25B3 conserved', of16: ' of 16', shelf: 'Lantern shelf',
    outlines: 'Outlines', shadow: 'Shadow', again: 'Start again', peek: 'Peek', piece: 'Piece', title: 'Lantern Shadows', sub: 'Fit all seven pieces and light the shadows.',
    names: { square: 'Square', lantern: 'Lantern', moon_owl: 'Moon Owl', fox: 'Fox', cat: 'Cat', turtle: 'Turtle', dragon: 'Dragon', crescent_moon: 'Crescent Moon', pine_tree: 'Pine Tree' },
    whispers: {} },
  es: { wood: 'Madera', glass: 'Vidriera', candle: 'Vela', area: '\u00C1rea', ratio: '\u221A2', sym: 'Simetr\u00EDa',
    tipWood: 'Piezas de madera', tipGlass: 'Piezas de vidriera', tipCandle: 'Vela \u00b7 arrastra para mover la luz', tipArea: '\u00C1rea \u00b7 cada pieza en tri\u00E1ngulos',
    tipRatio: 'Lados \u00b7 dorado 1, 2 \u00b7 verde \u221A2', tipSym: 'Simetr\u00EDa \u00b7 l\u00EDnea de espejo', candleAria: 'Vela, arrastra para mover la luz',
    lookGroup: 'Aspecto de las piezas', rowGroup: 'Vela y lentes de matem\u00E1ticas', conserved: '16 = 16 \u25B3 se conserva', of16: ' de 16', shelf: 'Estante de faroles',
    outlines: 'Contornos', shadow: 'Sombra', again: 'Empezar de nuevo', peek: 'Pista', piece: 'Pieza', title: 'Sombras del farol', sub: 'Encaja las siete piezas y enciende las sombras.',
    names: { square: 'Cuadrado', lantern: 'Farol', moon_owl: 'B\u00FAho lunar', fox: 'Zorro', cat: 'Gato', turtle: 'Tortuga', dragon: 'Drag\u00F3n', crescent_moon: 'Luna creciente', pine_tree: 'Pino' },
    whispers: { square: 'Siete formas tranquilas descansan dentro de un cuadrado acogedor.', lantern: 'Un farolito c\u00E1lido ilumina la habitaci\u00F3n tranquila.',
      moon_owl: 'Un b\u00FAho so\u00F1oliento mira suavemente desde su rama.', fox: 'Un zorro suave trota a casa entre la hierba.', cat: 'Un gato so\u00F1oliento se acurruca junto al farol.',
      turtle: 'Una tortuga tranquila se desliza despacio por el estanque.', dragon: 'Un drag\u00F3n tranquilo pliega sus alas para dormir.', crescent_moon: 'Una luna creciente plateada se mece en el cielo.',
      pine_tree: 'Un pino alto susurra con la brisa.' } }
};
function lsh3t() { return lsh3ES() ? LSH3_T.es : LSH3_T.en; }
function lsh3Name(pz) { return lsh3t().names[pz.id] || pz.name; }
function lsh3Whisper(pz) { return lsh3t().whispers[pz.id] || pz.whisper; }

/* ---- save: extends lamp_lantern_shadows_v1 { done, look, candle, cx, cy, lens:{area,ratio,sym} } ---- */
function lshLoad() {
  var o = null;
  try { o = JSON.parse(localStorage.getItem(LSH_KEY) || 'null'); } catch (e) { o = null; }
  if (!o || typeof o !== 'object') { o = {}; }
  if (!o.done || typeof o.done !== 'object') { o.done = {}; }
  if (o.look !== 'glass') { o.look = 'wood'; }
  o.candle = o.candle === false ? false : true;
  if (typeof o.cx !== 'number' || typeof o.cy !== 'number' || !isFinite(o.cx) || !isFinite(o.cy)) { o.cx = LSH3_HOME[0]; o.cy = LSH3_HOME[1]; }
  o.cx = Math.max(30, Math.min(250, o.cx)); o.cy = Math.max(30, Math.min(232, o.cy));
  if (!o.lens || typeof o.lens !== 'object') { o.lens = {}; }
  o.lens = { area: o.lens.area === true, ratio: o.lens.ratio === true, sym: o.lens.sym === true };
  return o;
}
function lshSave(o) {
  try {
    localStorage.setItem(LSH_KEY, JSON.stringify({ done: o.done, look: o.look, candle: o.candle !== false, cx: lshR2(o.cx), cy: lshR2(o.cy),
      lens: { area: !!(o.lens && o.lens.area), ratio: !!(o.lens && o.lens.ratio), sym: !!(o.lens && o.lens.sym) } }));
  } catch (e) {}
}
function lsh3Sync(s) {
  var o = lshLoad();
  s.candleOn = o.candle; s.cx = o.cx; s.cy = o.cy; s.lens = { area: o.lens.area, ratio: o.lens.ratio, sym: o.lens.sym };
}
function lsh3Store(s) {
  var o = lshLoad();
  o.look = s.look === 'glass' ? 'glass' : 'wood'; o.candle = s.candleOn !== false; o.cx = s.cx; o.cy = s.cy; o.lens = s.lens || {};
  lshSave(o);
}

/* ---- geometry helpers (stage units, SVG y-down) ---- */
function lsh3Signed(p) { var a = 0, i, n = p.length, q; for (i = 0; i < n; i++) { q = p[(i + 1) % n]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a / 2; }
function lsh3CCW(p) { return lsh3Signed(p) > 0 ? p : p.slice().reverse(); }
function lsh3Cen(p) { var x = 0, y = 0, i; for (i = 0; i < p.length; i++) { x += p[i][0]; y += p[i][1]; } return [x / p.length, y / p.length]; }
function lsh3Mid(a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }
function lsh3Dist(a, b) { return Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1])); }
function lsh3Hull(pts) {
  var p = pts.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }), lo = [], up = [], i, q;
  function cr(o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }
  if (p.length < 3) { return p; }
  for (i = 0; i < p.length; i++) { q = p[i]; while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) { lo.pop(); } lo.push(q); }
  for (i = p.length - 1; i >= 0; i--) { q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) { up.pop(); } up.push(q); }
  lo.pop(); up.pop();
  return lo.concat(up);
}
/* Pi 4A: an edge A->B of a CCW piece faces away from the flame when (B-A) x (L-A) > 0 */
function lsh3Away(A, B, L) { return (B[0] - A[0]) * (L[1] - A[1]) - (B[1] - A[1]) * (L[0] - A[0]) > 0; }
/* Pi 4A finite flame: tangent half-angle alpha = asin(r / D) at silhouette vertex V */
function lsh3Tangent(V, L, r) {
  var dx = V[0] - L[0], dy = V[1] - L[1], D = Math.sqrt(dx * dx + dy * dy);
  if (!(D > r + 1e-6)) { return null; }
  var phi = Math.atan2(dy, dx), al = Math.asin(Math.min(1, r / D));
  return { D: D, a: phi - al, b: phi + al };
}
/* Pi 4B wall penumbra: w = 2 r d_toWall / d_piece, with d_toWall = (candle-to-wall) - 1 when d_wall is candle-to-wall */
function lsh3PenumbraWidth(r, Lx, Px, Xw) {
  var dp = Math.max(Px - Lx, 1e-3);
  return 2 * r * Math.max(Xw - Px, 0) / dp;
}
function lsh3Placed(s, pz) {
  var out = [], i;
  for (i = 0; i < 7; i++) { if (s.f[i] !== null) { out.push({ slot: i, pc: s.f[i], p: pz.slots[i] }); } }
  return out;
}

/* ---- shadows: Art Director hull model + Pi finite-flame widening ---- */
var LSH3_FLAME_R = 5; /* stage px, flame radius */
function lsh3ShadowPolys(poly, C) {
  var i, v, dx, dy, d, L, ux, uy, px, py, t, spread, umbra = poly.slice(), pen = poly.slice(), contact = poly.slice();
  var ccw = lsh3CCW(poly), n = ccw.length, awayV = {}, sil = [];
  for (i = 0; i < n; i++) {
    if (lsh3Away(ccw[i], ccw[(i + 1) % n], C)) { awayV[ccw[i][0] + ',' + ccw[i][1]] = 1; awayV[ccw[(i + 1) % n][0] + ',' + ccw[(i + 1) % n][1]] = 1; }
  }
  /* silhouette vertices: endpoints shared by one lit and one away edge */
  for (i = 0; i < n; i++) {
    var e1 = lsh3Away(ccw[(i + n - 1) % n], ccw[i], C), e2 = lsh3Away(ccw[i], ccw[(i + 1) % n], C);
    if (e1 !== e2) { sil.push(ccw[i]); }
  }
  for (i = 0; i < poly.length; i++) {
    v = poly[i]; dx = v[0] - C[0]; dy = v[1] - C[1]; d = Math.sqrt(dx * dx + dy * dy) || 1;
    ux = dx / d; uy = dy / d; px = -uy; py = ux;
    L = Math.min(58, Math.max(26, 0.42 * d));
    t = lsh3Tangent(v, C, LSH3_FLAME_R);
    spread = t ? Math.min(14, Math.max(3, L * Math.tan(Math.asin(Math.min(1, LSH3_FLAME_R / t.D))))) : 14;
    umbra.push([v[0] + ux * L, v[1] + uy * L]);
    contact.push([v[0] + ux * L * 0.8, v[1] + uy * L * 0.8]);
    pen.push([v[0] + ux * L * 1.4, v[1] + uy * L * 1.4]);
    pen.push([v[0] + ux * L * 1.4 + px * spread, v[1] + uy * L * 1.4 + py * spread]);
    pen.push([v[0] + ux * L * 1.4 - px * spread, v[1] + uy * L * 1.4 - py * spread]);
  }
  return { pen: lsh3Hull(pen), umbra: lsh3Hull(umbra), contact: lsh3Hull(contact), sil: sil };
}
function lsh3ShadowLayer(s, pz, look, nightMode, hc, done) {
  var C = [s.cx, s.cy], placed = lsh3Placed(s, pz), h = '', i, j, sh, col, soft = done ? 0.8 : 1, glass = look === 'glass';
  var pool = '<radialGradient id="lsh3-pool" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#FFE7B0" stop-opacity="' + (nightMode ? 0.2 : 0.14) + '"/><stop offset="1" stop-color="#FFE7B0" stop-opacity="0"/></radialGradient>';
  h += '<circle class="lsh3-pool" cx="' + lshR2(C[0]) + '" cy="' + lshR2(C[1]) + '" r="150" fill="url(#lsh3-pool)"/>';
  for (i = 0; i < placed.length; i++) {
    sh = lsh3ShadowPolys(placed[i].p, C);
    /* HC: same soft cast shadow as Night (dark, blurred, no outline). The old flat #FFE040 fill +
       2 px outline drew the shadow hull as hard yellow light-wedges, which read as beams from the candle. */
    /* HC glass: coloured screen-blended caustic hulls still drew bright light-wedges from the candle;
       use the same dark soft Night cast shadow as HC wood instead. */
    if (glass && !hc) {
      col = nightMode ? LSH3_GLASS[placed[i].pc] : LSH3_GLASS_W[placed[i].pc];
      h += '<g class="lsh3-caustic" style="mix-blend-mode:' + (nightMode ? 'screen' : 'multiply') + '">' +
        '<polygon points="' + tgmPts(sh.pen) + '" fill="' + col + '" fill-opacity="' + lshR2(0.16 * soft) + '" filter="url(#lsh3-pen)"/>' +
        '<polygon points="' + tgmPts(sh.umbra) + '" fill="' + col + '" fill-opacity="' + lshR2((nightMode ? 0.30 : 0.26) * soft) + '" filter="url(#lsh3-umb)"/>' +
        '<polygon points="' + tgmPts(sh.contact) + '" fill="' + col + '" fill-opacity="' + lshR2(0.10 * soft) + '" filter="url(#lsh3-con)"/></g>';
      /* leaded-came edge shadow: outline shifted 3 px away from the candle */
      var c0 = lsh3Cen(placed[i].p), ddx = c0[0] - C[0], ddy = c0[1] - C[1], dd = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
      h += '<polygon class="lsh3-came" points="' + tgmPts(placed[i].p) + '" transform="translate(' + lshR2(ddx / dd * 3) + ' ' + lshR2(ddy / dd * 3) + ')" stroke-opacity="' + ((nightMode ? 0.55 : 0.35) * soft).toFixed(2) + '" filter="url(#lsh3-con)"/>';
    } else {
      col = nightMode ? 'rgb(20,14,26)' : 'rgb(46,34,25)';
      h += '<polygon points="' + tgmPts(sh.pen) + '" fill="' + col + '" fill-opacity="' + (0.14 * soft).toFixed(3) + '" filter="url(#lsh3-pen)"/>' +
        '<polygon points="' + tgmPts(sh.umbra) + '" fill="' + col + '" fill-opacity="' + (0.20 * soft).toFixed(3) + '" filter="url(#lsh3-umb)"/>' +
        '<polygon points="' + tgmPts(sh.contact) + '" fill="' + col + '" fill-opacity="' + (0.16 * soft).toFixed(3) + '" filter="url(#lsh3-con)"/>';
    }
  }
  /* clip wrapper OUTSIDE any transformed group: shadows never leave the mat */
  return { defs: pool, html: '<g class="lsh3-clipwrap" clip-path="url(#lsh3-matclip)" pointer-events="none"><g class="lsh3-shadows" data-look="' + look + '">' + h + '</g></g>' };
}
function lsh3Rims(s, look, nightMode, hc) {
  if (look !== 'wood' || hc || s.candleOn === false) { return ''; }
  var C = [s.cx, s.cy], h = '', i, j, p, ccw, n, A, B, mx, my, ex, ey, el, nx, ny, lx, ly, ld, dot, cen;
  var placed = [];
  for (i = 0; i < 7; i++) { if (s.f[i] !== null) { placed.push(s._pz.slots[i]); } }
  for (i = 0; i < placed.length; i++) {
    p = placed[i]; ccw = lsh3CCW(p); n = ccw.length; cen = lsh3Cen(p);
    for (j = 0; j < n; j++) {
      A = ccw[j]; B = ccw[(j + 1) % n];
      if (lsh3Away(A, B, C)) { continue; }
      mx = (A[0] + B[0]) / 2; my = (A[1] + B[1]) / 2;
      ex = B[0] - A[0]; ey = B[1] - A[1]; el = Math.sqrt(ex * ex + ey * ey) || 1;
      nx = ey / el; ny = -ex / el; /* right normal of CCW edge = outward */
      if ((mx - cen[0]) * nx + (my - cen[1]) * ny < 0) { nx = -nx; ny = -ny; }
      lx = C[0] - mx; ly = C[1] - my; ld = Math.sqrt(lx * lx + ly * ly) || 1;
      dot = (nx * lx + ny * ly) / ld;
      if (dot > 0.15) {
        h += '<line class="lsh3-rim" x1="' + lshR2(A[0] + (cen[0] - A[0]) * 0.05) + '" y1="' + lshR2(A[1] + (cen[1] - A[1]) * 0.05) + '" x2="' + lshR2(B[0] + (cen[0] - B[0]) * 0.05) + '" y2="' + lshR2(B[1] + (cen[1] - B[1]) * 0.05) + '" stroke-opacity="' + (0.9 * Math.min(1, 1.3 * dot)).toFixed(2) + '"/>';
      }
    }
  }
  return h ? '<g class="lsh3-rims" pointer-events="none">' + h + '</g>' : '';
}

/* ---- Area lens ---- */
function lsh3AreaLines(pc, p) {
  var t = K.pieces[pc].t, lines = [], m, i, best, ri, v1, v2, cs, pair;
  function ang(a, b, c) { var u = [a[0] - b[0], a[1] - b[1]], w = [c[0] - b[0], c[1] - b[1]]; return (u[0] * w[0] + u[1] * w[1]) / ((Math.sqrt(u[0] * u[0] + u[1] * u[1]) * Math.sqrt(w[0] * w[0] + w[1] * w[1])) || 1); }
  if (t === 'L') { m = [lsh3Mid(p[0], p[1]), lsh3Mid(p[1], p[2]), lsh3Mid(p[2], p[0])]; lines.push([m[0], m[1]], [m[1], m[2]], [m[2], m[0]]); }
  else if (t === 'M') {
    best = 9; ri = 0;
    for (i = 0; i < 3; i++) { cs = Math.abs(ang(p[(i + 2) % 3], p[i], p[(i + 1) % 3])); if (cs < best) { best = cs; ri = i; } }
    lines.push([p[ri], lsh3Mid(p[(ri + 1) % 3], p[(ri + 2) % 3])]);
  } else if (t === 'Q') { lines.push([p[0], p[2]]); }
  else if (t === 'P') {
    var d02 = lsh3Dist(p[0], p[2]), d13 = lsh3Dist(p[1], p[3]);
    lines.push(d02 <= d13 ? [p[0], p[2]] : [p[1], p[3]]);
  }
  return lines;
}
function lsh3AreaLens(s, pz, all3) {
  var placed = lsh3Placed(s, pz), h = '', i, j, ln, c, sum = 0, tt = lsh3t(), chip, w = 0;
  for (i = 0; i < placed.length; i++) {
    ln = lsh3AreaLines(placed[i].pc, placed[i].p);
    for (j = 0; j < ln.length; j++) { h += '<line class="lsh3-unit" x1="' + lshR2(ln[j][0][0]) + '" y1="' + lshR2(ln[j][0][1]) + '" x2="' + lshR2(ln[j][1][0]) + '" y2="' + lshR2(ln[j][1][1]) + '"/>'; }
    c = lsh3Cen(placed[i].p); sum += LSH3_UNITS[placed[i].pc];
    if (all3) { h += '<circle class="lsh3-badge-dot" cx="' + lshR2(c[0]) + '" cy="' + lshR2(c[1]) + '" r="3"/>'; }
    else {
      h += '<circle class="lsh3-badge" cx="' + lshR2(c[0]) + '" cy="' + lshR2(c[1]) + '" r="9"/>' +
        '<text class="lsh3-badge-t" x="' + lshR2(c[0]) + '" y="' + lshR2(c[1] + 4) + '" text-anchor="middle">' + LSH3_UNITS[placed[i].pc] + '</text>';
    }
  }
  chip = placed.length === 7 ? tt.conserved : (sum + tt.of16);
  w = chip.length * 6.4 + 18;
  h += '<g class="lsh3-chip"><rect x="' + lshR2(140 - w / 2) + '" y="236" width="' + lshR2(w) + '" height="17" rx="8.5"/>' +
    '<text x="140" y="248.5" text-anchor="middle">' + esc(chip) + '</text></g>';
  return '<g class="lsh3-lens lsh3-area" pointer-events="none" data-sum="' + sum + '">' + h + '</g>';
}

/* ---- sqrt2 lens ---- */
function lsh3EdgeKind(lenStage, scale) {
  var u = lenStage / (scale * Math.SQRT2); /* length in leg units (small leg = 1) */
  if (Math.abs(u - 1) < 0.06 || Math.abs(u - 2) < 0.06) { return 'rational'; }
  return 'irrational';
}
function lsh3RatioLens(s, pz) {
  var placed = lsh3Placed(s, pz), scale = LSH3_SCALE[pz.id] || 40, seen = {}, h = '', under = '', i, j, p, a, b, key, kind, jewel = null, edges = [];
  for (i = 0; i < placed.length; i++) {
    p = placed[i].p;
    for (j = 0; j < p.length; j++) {
      a = p[j]; b = p[(j + 1) % p.length];
      key = [lshR2(a[0]) + ',' + lshR2(a[1]), lshR2(b[0]) + ',' + lshR2(b[1])].sort().join('|');
      if (seen[key]) { continue; }
      seen[key] = 1;
      kind = lsh3EdgeKind(lsh3Dist(a, b), scale);
      edges.push({ a: a, b: b, kind: kind, pc: placed[i].pc });
    }
  }
  for (i = 0; i < edges.length; i++) {
    a = edges[i].a; b = edges[i].b;
    var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy) || 1, k = Math.min(0.12, 2.5 / L);
    var x1 = a[0] + dx * k, y1 = a[1] + dy * k, x2 = b[0] - dx * k, y2 = b[1] - dy * k;
    under += '<line class="lsh3-edge-under" x1="' + lshR2(x1) + '" y1="' + lshR2(y1) + '" x2="' + lshR2(x2) + '" y2="' + lshR2(y2) + '"/>';
    h += '<line class="lsh3-edge ' + (edges[i].kind === 'rational' ? 'lsh3-rat' : 'lsh3-irr') + '" x1="' + lshR2(x1) + '" y1="' + lshR2(y1) + '" x2="' + lshR2(x2) + '" y2="' + lshR2(y2) + '"/>';
  }
  /* one jewel badge where a rational edge meets an irrational edge, near the upper-right of the figure */
  var bestScore = -1e9, vx, vy, e1, e2, m;
  for (i = 0; i < edges.length; i++) {
    for (j = 0; j < edges.length; j++) {
      if (edges[i].kind !== 'rational' || edges[j].kind !== 'irrational') { continue; }
      e1 = edges[i]; e2 = edges[j];
      var pts4 = [[e1.a, e2.a], [e1.a, e2.b], [e1.b, e2.a], [e1.b, e2.b]], q;
      for (q = 0; q < 4; q++) {
        if (lsh3Dist(pts4[q][0], pts4[q][1]) < 0.6) {
          vx = pts4[q][0][0]; vy = pts4[q][0][1];
          m = lsh3Mid(lsh3Mid(e1.a, e1.b), lsh3Mid(e2.a, e2.b));
          var score = vx - vy * 0.8;
          if (score > bestScore) { bestScore = score; jewel = [vx, vy, m[0], m[1]]; }
        }
      }
    }
  }
  if (jewel) {
    /* fixed in the lower-right corner of the mat: clear of every silhouette (all 9 puzzles) and of the Area chip */
    var bx = 246, by = 241;
    h += '<g class="lsh3-jewel" transform="translate(' + lshR2(bx) + ' ' + lshR2(by) + ')"><rect x="-22" y="-10" width="44" height="20" rx="10"/>' +
      '<text x="0" y="4.5" text-anchor="middle">1 : \u221A2</text></g>';
  }
  return '<g class="lsh3-lens lsh3-ratio" pointer-events="none" data-edges="' + edges.length + '">' + under + h + '</g>';
}

/* ---- live symmetry (Pi section 3) ---- */
function lsh3InPoly(pt, p) {
  var x = pt[0], y = pt[1], c = false, i, n = p.length, a, b;
  for (i = 0; i < n; i++) { a = p[i]; b = p[(i + 1) % n]; if ((a[1] > y) !== (b[1] > y) && x < a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1])) { c = !c; } }
  return c;
}
function lsh3Samples(pieces, N) {
  N = N || 40;
  var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, i, j, k, q, pts = [];
  for (i = 0; i < pieces.length; i++) { for (j = 0; j < pieces[i].length; j++) { q = pieces[i][j]; x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); } }
  var hx = (x1 - x0) / N, hy = (y1 - y0) / N;
  for (i = 0; i < N; i++) { for (j = 0; j < N; j++) {
    var p = [x0 + (i + 0.5) * hx, y0 + (j + 0.5) * hy], hit = false;
    for (k = 0; k < pieces.length && !hit; k++) { hit = lsh3InPoly(p, pieces[k]); }
    if (hit) { pts.push(p); }
  } }
  var cx = 0, cy = 0;
  for (i = 0; i < pts.length; i++) { cx += pts[i][0]; cy += pts[i][1]; }
  cx /= pts.length || 1; cy /= pts.length || 1;
  return { pts: pts, pieces: pieces, cx: cx, cy: cy, tol: 0.35 * Math.max(hx, hy), box: [x0, y0, x1, y1] };
}
function lsh3Inside(S, x, y) {
  var k, p, i, a, b, dx, dy, L2, t;
  for (k = 0; k < S.pieces.length; k++) { if (lsh3InPoly([x, y], S.pieces[k])) { return true; } }
  for (k = 0; k < S.pieces.length; k++) {
    p = S.pieces[k];
    for (i = 0; i < p.length; i++) {
      a = p[i]; b = p[(i + 1) % p.length]; dx = b[0] - a[0]; dy = b[1] - a[1]; L2 = dx * dx + dy * dy || 1;
      t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L2));
      if (Math.sqrt((x - a[0] - t * dx) * (x - a[0] - t * dx) + (y - a[1] - t * dy) * (y - a[1] - t * dy)) < S.tol) { return true; }
    }
  }
  return false;
}
function lsh3Reflect(S, th) {
  var c2 = Math.cos(2 * th), s2 = Math.sin(2 * th), hit = 0, i, dx, dy;
  for (i = 0; i < S.pts.length; i++) { dx = S.pts[i][0] - S.cx; dy = S.pts[i][1] - S.cy; if (lsh3Inside(S, S.cx + dx * c2 + dy * s2, S.cy + dx * s2 - dy * c2)) { hit++; } }
  return hit / (S.pts.length || 1);
}
function lsh3Rotate(S, ang) {
  var c = Math.cos(ang), s = Math.sin(ang), hit = 0, i, dx, dy;
  for (i = 0; i < S.pts.length; i++) { dx = S.pts[i][0] - S.cx; dy = S.pts[i][1] - S.cy; if (lsh3Inside(S, S.cx + dx * c - dy * s, S.cy + dx * s + dy * c)) { hit++; } }
  return hit / (S.pts.length || 1);
}
function lsh3Refine(S, th) {
  var step = 2.5 * Math.PI / 180, best = th, bs = lsh3Reflect(S, th), i, c, sc;
  for (i = 0; i < 4; i++) {
    for (c = -1; c <= 1; c += 2) { sc = lsh3Reflect(S, best + c * step); if (sc > bs) { bs = sc; best = best + c * step; } }
    step /= 2;
  }
  return { th: ((best % Math.PI) + Math.PI) % Math.PI, score: bs };
}
function lsh3Symmetry(pieces) {
  var res = { axes: [], rot180: false, rot90: false, group: 'C1', cx: 0, cy: 0, box: null };
  if (!pieces.length) { return res; }
  var S = lsh3Samples(pieces, 40), i, cands = [], Ixx = 0, Iyy = 0, Ixy = 0, dx, dy, r, axes = [];
  if (S.pts.length < 8) { return res; }
  for (i = 0; i < 8; i++) { cands.push(i * 22.5 * Math.PI / 180); }
  for (i = 0; i < S.pts.length; i++) { dx = S.pts[i][0] - S.cx; dy = S.pts[i][1] - S.cy; Ixx += dx * dx; Iyy += dy * dy; Ixy += dx * dy; }
  var thp = 0.5 * Math.atan2(2 * Ixy, Ixx - Iyy);
  cands.push(thp, thp + Math.PI / 2);
  for (i = 0; i < 36; i++) { cands.push(i * 5 * Math.PI / 180); }
  for (i = 0; i < cands.length; i++) {
    if (lsh3Reflect(S, cands[i]) < 0.93) { continue; }
    r = lsh3Refine(S, cands[i]);
    if (r.score >= 0.985) {
      var dup = false, j;
      for (j = 0; j < axes.length; j++) { var dd = Math.abs(axes[j] - r.th); dd = Math.min(dd, Math.PI - dd); if (dd < 3 * Math.PI / 180) { dup = true; } }
      if (!dup) { axes.push(r.th); }
    }
  }
  res.axes = axes; res.cx = S.cx; res.cy = S.cy; res.box = S.box;
  res.rot180 = lsh3Rotate(S, Math.PI) >= 0.985;
  res.rot90 = lsh3Rotate(S, Math.PI / 2) >= 0.985;
  var nA = axes.length;
  if (nA >= 4 && res.rot90) { res.group = 'D4'; }
  else if (nA === 2 && res.rot180) { res.group = 'D2'; }
  else if (nA >= 1) { res.group = 'D1'; }
  else if (res.rot180) { res.group = 'C2'; }
  return res;
}
function lsh3AxisEnds(sym, th) {
  var b = sym.box, cx = sym.cx, cy = sym.cy, ux = Math.cos(th), uy = Math.sin(th), ts = [], k, corners = [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]];
  /* extent: project box corners onto axis direction */
  var tmin = 1e9, tmax = -1e9;
  for (k = 0; k < 4; k++) { var t = (corners[k][0] - cx) * ux + (corners[k][1] - cy) * uy; tmin = Math.min(tmin, t); tmax = Math.max(tmax, t); }
  var pad = 0.08 * (tmax - tmin) + 6;
  tmin -= pad; tmax += pad;
  /* keep inside the mat */
  function clipT(t, dir) {
    var x = cx + ux * t, y = cy + uy * t, guard = 0;
    while ((x < 12 || x > 268 || y < 10 || y > 252) && guard++ < 200) { t -= dir * 1; x = cx + ux * t; y = cy + uy * t; }
    return t;
  }
  tmin = clipT(tmin, -1); tmax = clipT(tmax, 1);
  return [[cx + ux * tmin, cy + uy * tmin], [cx + ux * tmax, cy + uy * tmax]];
}
function lsh3SymLens(s, pz) {
  var pieces = [], i, sym, h = '', e, k;
  for (i = 0; i < 7; i++) { if (s.f[i] !== null) { pieces.push(pz.slots[i]); } }
  if (pieces.length < 2) { return '<g class="lsh3-lens lsh3-sym" data-group="C1" data-axes="0" pointer-events="none"></g>'; }
  sym = lsh3Symmetry(pieces);
  for (k = 0; k < sym.axes.length; k++) {
    e = lsh3AxisEnds(sym, sym.axes[k]);
    h += '<line class="lsh3-axis-glow" x1="' + lshR2(e[0][0]) + '" y1="' + lshR2(e[0][1]) + '" x2="' + lshR2(e[1][0]) + '" y2="' + lshR2(e[1][1]) + '"/>' +
      '<line class="lsh3-axis" x1="' + lshR2(e[0][0]) + '" y1="' + lshR2(e[0][1]) + '" x2="' + lshR2(e[1][0]) + '" y2="' + lshR2(e[1][1]) + '"/>';
    for (i = 0; i < 2; i++) { h += '<rect class="lsh3-diamond" x="-3.2" y="-3.2" width="6.4" height="6.4" transform="translate(' + lshR2(e[i][0]) + ' ' + lshR2(e[i][1]) + ') rotate(45)"/>'; }
  }
  if (!sym.axes.length && sym.rot180) {
    h += '<g class="lsh3-c2" transform="translate(' + lshR2(sym.cx) + ' ' + lshR2(sym.cy) + ')"><circle r="7"/><path d="M-4.5 -1.5 A4.6 4.6 0 0 1 3.6 -2.6 M4.5 1.5 A4.6 4.6 0 0 1 -3.6 2.6"/></g>';
  }
  return '<g class="lsh3-lens lsh3-sym" data-group="' + sym.group + '" data-axes="' + sym.axes.length + '" pointer-events="none">' + h + '</g>';
}

/* ---- candle ---- */
function lsh3Candle(s) {
  var tt = lsh3t();
  return '<g class="lsh3-candle" transform="translate(' + lshR2(s.cx) + ' ' + lshR2(s.cy) + ')" tabindex="0" role="button" aria-label="' + esc(tt.candleAria) + '" data-lsh3-candle="1">' +
    '<circle class="lsh3-halo" r="62" fill="url(#lsh3-halo)"/>' +
    '<circle class="lsh3-hit" r="24" fill="transparent"/>' +
    '<circle class="lsh3-grab" r="25"/>' +
    '<g class="lsh3-candle-art" pointer-events="none">' +
    '<ellipse cx="0" cy="15" rx="12" ry="3.2" fill="rgba(40,26,14,.28)"/>' +
    '<path d="M-11 4 Q-11 15 0 15.5 Q11 15 11 4 Z" fill="#B8863B" stroke="#6E4E1E" stroke-width="1.2"/>' +
    '<ellipse cx="0" cy="4" rx="11" ry="3.6" fill="#F6E3B0" stroke="#6E4E1E" stroke-width="1"/>' +
    '<path d="M-8 4.2 Q0 6.6 8 4.2" fill="none" stroke="#E4C98A" stroke-width="0.8"/>' +
    '<line x1="0" y1="3.4" x2="0" y2="-1" stroke="#3A2A1A" stroke-width="1.1"/>' +
    '<path class="lsh3-flame" d="M0 -17 C4.6 -11.5 5.4 -6.6 0 -1.6 C-5.4 -6.6 -4.6 -11.5 0 -17 Z" fill="url(#lsh3-flame)"/>' +
    '<path d="M0 -12.5 C2.2 -9.4 2.5 -6.4 0 -3.6 C-2.5 -6.4 -2.2 -9.4 0 -12.5 Z" fill="#FFF2D8" opacity=".9"/>' +
    '</g></g>';
}
function lsh3Defs() { return LSH3_DEFS; }
var LSH3_DEFS = '<clipPath id="lsh3-matclip" clipPathUnits="userSpaceOnUse"><rect x="8" y="6" width="264" height="250" rx="10"/></clipPath>' +
  '<filter id="lsh3-pen" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter>' +
  '<filter id="lsh3-umb" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3.2"/></filter>' +
  '<filter id="lsh3-con" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.4"/></filter>' +
  '<radialGradient id="lsh3-pool"><stop offset="0" stop-color="#FFE7B0" stop-opacity=".2"/><stop offset="1" stop-color="#FFE7B0" stop-opacity="0"/></radialGradient>' +
  '<radialGradient id="lsh3-halo"><stop offset="0" stop-color="#FFD98A" stop-opacity=".55"/><stop offset=".55" stop-color="#F5B742" stop-opacity=".22"/><stop offset="1" stop-color="#F5B742" stop-opacity="0"/></radialGradient>' +
  '<radialGradient id="lsh3-flame" cx=".5" cy=".7" r=".6"><stop offset="0" stop-color="#FFF2D8"/><stop offset=".55" stop-color="#F5B742"/><stop offset="1" stop-color="#CF7E19"/></radialGradient>';

/* ---- pills + tooltips ---- */
function lsh3Icon(kind) {
  var a = '<svg class="lsh3-ico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">';
  if (kind === 'wood') { return a + '<rect x="4" y="5" width="16" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M6 9c3 1 6-1 12 0M6 13c4-1 7 1 12 0M6 16.5c3 .8 7-.6 12 .2" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>'; }
  if (kind === 'glass') { return a + '<path d="M12 3l8 5v8l-8 5-8-5V8z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 3v18M4 8l16 8M20 8L4 16" fill="none" stroke="currentColor" stroke-width="1.1"/></svg>'; }
  if (kind === 'candle') { return a + '<path d="M12 2.5c2.4 2.8 2.8 5.2 0 7.6-2.8-2.4-2.4-4.8 0-7.6z" fill="currentColor"/><path d="M7 12h10v7a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>'; }
  if (kind === 'area') { return a + '<path d="M12 4l9 16H3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M7.5 12h9M12 4v16" fill="none" stroke="currentColor" stroke-width="1.1" stroke-dasharray="2 2"/></svg>'; }
  if (kind === 'ratio') { return a + '<rect x="4" y="4" width="16" height="16" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M4 20L20 4" stroke="currentColor" stroke-width="1.4"/></svg>'; }
  return a + '<path d="M12 3v18" stroke="currentColor" stroke-width="1.4" stroke-dasharray="3 2.4"/><path d="M9 8L4 12l5 4M15 8l5 4-5 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg>';
}
function lsh3Pill(a, v, kind, label, tip, on) {
  return '<span class="lsh3-pw"><button type="button" class="lsh3-pill" data-a="' + a + '" data-v="' + v + '" aria-pressed="' + (on ? 'true' : 'false') + '" aria-label="' + esc(tip) + '">' +
    lsh3Icon(kind) + '<span class="lsh3-lbl">' + esc(label) + '</span></button><span class="lsh3-tip" role="tooltip" aria-hidden="true">' + esc(tip) + '</span></span>';
}
function lsh3Rows(s, look) {
  var tt = lsh3t(), L = s.lens || {};
  return '<div class="lsh3-hud">' +
    '<div class="lsh3-row lsh3-looks" role="group" aria-label="' + esc(tt.lookGroup) + '">' +
      lsh3Pill('lk', 'wood', 'wood', tt.wood, tt.tipWood, look === 'wood') + lsh3Pill('lk', 'glass', 'glass', tt.glass, tt.tipGlass, look === 'glass') + '</div>' +
    '<div class="lsh3-row lsh3-tools" role="group" aria-label="' + esc(tt.rowGroup) + '">' +
      lsh3Pill('l3c', 'candle', 'candle', tt.candle, tt.tipCandle, s.candleOn !== false) +
      lsh3Pill('l3l', 'area', 'area', tt.area, tt.tipArea, !!L.area) +
      lsh3Pill('l3l', 'ratio', 'ratio', tt.ratio, tt.tipRatio, !!L.ratio) +
      lsh3Pill('l3l', 'sym', 'sym', tt.sym, tt.tipSym, !!L.sym) + '</div>' +
    '<p class="lsh3-cap" aria-hidden="true"></p></div>';
}

var LSH3_CSS = '' +
'.lsh3-hud{display:flex;flex-direction:column;align-items:center;gap:8px;margin:8px 0 2px}' +
'.lsh3-row{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;max-width:100%}' +
'.lsh3-pw{position:relative;display:inline-flex}' +
'.lsh3-pill{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:46px;min-height:46px;padding:0 14px;border-radius:23px;font:inherit;font-size:15px;cursor:pointer;background:rgba(255,251,242,.94);border:1.5px solid #D9C6A3;color:#4A3524;box-sizing:border-box}' +
'.lsh3-pill[aria-pressed=true]{background:#FFF4DC;border:2px solid #F5B742;box-shadow:0 0 0 1px rgba(245,183,66,.25)}' +
'.lsh3-pill:focus-visible{outline:3px solid #C28500;outline-offset:2px}' +
'.msk svg.lsh3-ico,.lsh3-ico{flex:none;display:block;width:18px!important;height:18px!important}' +
'.lsh3-tip{display:none!important;position:absolute;left:50%;bottom:calc(100% + 8px);transform:translateX(-50%);white-space:nowrap;background:#2A2133;border:1px solid rgba(245,183,66,.85);color:#FFF2D8;font-size:13px;line-height:1.2;padding:6px 10px;border-radius:12px;opacity:0;visibility:hidden;pointer-events:none;z-index:6;box-shadow:0 2px 8px rgba(0,0,0,.25)}' +
'.lsh3-pw:hover .lsh3-tip,.lsh3-pw:focus-within .lsh3-tip,.lsh3-pw.lsh3-show .lsh3-tip{opacity:1;visibility:visible}' +
'.lsh3-row .lsh3-pw:first-child .lsh3-tip{left:0;transform:none}.lsh3-row .lsh3-pw:last-child .lsh3-tip{left:auto;right:0;transform:none}' +
'@media (max-width:520px){.lsh3-tools .lsh3-pw:nth-child(3) .lsh3-tip{left:auto;right:0;transform:none}}' +
'.msk[data-t=night] .lsh3-pill{background:rgba(34,27,46,.92);border-color:#5A4E70;color:#F6ECD8}' +
'.msk[data-t=night] .lsh3-pill[aria-pressed=true]{background:#3A2E1C;border-color:#F5B742;color:#FFF2D8}' +
'.ms229-hc .lsh3-pill{background:#000!important;border:2px solid #FFF!important;color:#FFF!important;box-shadow:none!important}' +
'.ms229-hc .lsh3-pill[aria-pressed=true]{background:#FFE040!important;color:#000!important;border-color:#FFE040!important}' +
'.ms229-hc .lsh3-tip{background:#000;border-color:#FFE040;color:#FFF}' +
'@media (max-width:339px){.lsh3-pill{width:48px;padding:0}.lsh3-lbl{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}}' +
'.lsh3-cap{box-sizing:border-box;width:100%;max-width:420px;min-height:22px;margin:6px 0 10px;padding:1px 8px;text-align:center;font-size:13px;line-height:1.35;color:#6B5236;opacity:0;transition:opacity .18s ease}' +
'.lsh3-cap.lsh3-cap-on{opacity:1}' +
'.msk[data-t=night] .lsh3-cap{color:#F1DFC0}' +
'.ms229-hc .lsh3-cap{color:#FFF!important;font-weight:700}' +
'@media (prefers-reduced-motion:reduce){.lsh3-cap{transition:none}}' +
'.lsh3-candle{cursor:grab;outline:none;touch-action:none}' +
'.lsh3-candle.lsh3-drag{cursor:grabbing}' +
'.lsh3-grab{fill:none;stroke:#FFE7A8;stroke-width:1.4;stroke-dasharray:3 4;opacity:0}' +
'.lsh3-candle:hover .lsh3-grab,.lsh3-candle:focus .lsh3-grab,.lsh3-candle.lsh3-drag .lsh3-grab{opacity:.75}' +
'.lsh3-candle:focus .lsh3-grab{stroke-width:2}' +
'.lsh3-halo{pointer-events:none;transform-box:fill-box;transform-origin:center}' +
'.lsh3-rim{stroke:#FFF2D8;stroke-width:3.6;stroke-linecap:round}' +
'.lsh3-came{fill:none;stroke:#2E2219;stroke-width:2.2;stroke-linejoin:round}' +
'.lsh3-unit{stroke:rgba(114,88,63,.75);stroke-width:1.4;stroke-dasharray:4 4}' +
'.msk[data-t=night] .lsh3-unit{stroke:rgba(255,242,216,.72)}' +
'.lsh3-badge{fill:rgba(255,251,242,.8);stroke:rgba(114,88,63,.6);stroke-width:1}' +
'.msk[data-t=night] .lsh3-badge{fill:rgba(20,14,26,.55);stroke:rgba(255,242,216,.45)}' +
'.lsh3-badge-t{font-size:11px!important;font-weight:600;fill:#5A4326!important}' +
'.msk[data-t=night] .lsh3-badge-t{fill:#FFF2D8!important}' +
'.lsh3-badge-dot{fill:#72583F}.msk[data-t=night] .lsh3-badge-dot{fill:#FFF2D8}' +
'.lsh3-chip rect{fill:rgba(255,251,242,.88);stroke:#D9C6A3;stroke-width:1}' +
'.lsh3-chip text{font-size:11px!important;fill:#5A4326!important}' +
'.msk[data-t=night] .lsh3-chip rect{fill:rgba(20,14,26,.72);stroke:#5A4E70}' +
'.msk[data-t=night] .lsh3-chip text{fill:#FFF2D8!important}' +
'.lsh3-edge-under{stroke:rgba(26,18,12,.35);stroke-width:6.5;stroke-linecap:round}' +
'.lsh3-edge{stroke-width:3.6;stroke-linecap:round}' +
'.lsh3-rat{stroke:#B7791A;stroke-opacity:.85}.lsh3-irr{stroke:#5C8A72;stroke-opacity:.85}' +
'.msk[data-t=night] .lsh3-rat{stroke:#F5B742;stroke-opacity:.75}.msk[data-t=night] .lsh3-irr{stroke:#78B094;stroke-opacity:.8}' +
'.lsh3-jewel rect{fill:rgba(255,251,242,.92);stroke:#C9A45A;stroke-width:1.2}.lsh3-jewel text{font-size:12px!important;fill:#5A4326!important;font-family:Georgia,serif}' +
'.msk[data-t=night] .lsh3-jewel rect{fill:rgba(30,22,40,.9);stroke:#F5B742}.msk[data-t=night] .lsh3-jewel text{fill:#FFF2D8!important}' +
'.lsh3-axis{stroke:#8A6432;stroke-opacity:.95;stroke-width:2;stroke-dasharray:10 7}' +
'.lsh3-axis-glow{stroke:#8A6432;stroke-opacity:.32;stroke-width:8;stroke-linecap:round}' +
'.lsh3-diamond{fill:#8A6432;fill-opacity:.85}' +
'.msk[data-t=night] .lsh3-axis{stroke:#FFF6E2;stroke-opacity:.95;stroke-width:2.2}.msk[data-t=night] .lsh3-axis-glow{stroke:#FFD98A;stroke-opacity:.5;stroke-width:9}.msk[data-t=night] .lsh3-diamond{fill:#FFF2D8}' +
'.lsh3-c2 circle{fill:none;stroke:#8A6432;stroke-width:1.2}.lsh3-c2 path{fill:none;stroke:#8A6432;stroke-width:1.4}' +
'.msk[data-t=night] .lsh3-c2 circle,.msk[data-t=night] .lsh3-c2 path{stroke:#FFF2D8}' +
'.lsh3-lens{opacity:1}' +
'@media (prefers-reduced-motion:no-preference){' +
'.ms229 .msk .lsh3-lens{animation:lsh3Fade .3s ease-out both!important}' +
'.ms229 .msk .lsh3-halo{animation:lsh3Breath 4.5s ease-in-out infinite!important}' +
'.ms229 .msk .lsh3-axis,.ms229 .msk .lsh3-axis-glow{animation:lsh3Pulse 5s ease-in-out infinite!important}' +
'.ms229 .msk .lsh3-candle.lsh3-bloom .lsh3-halo{animation:lsh3Bloom .9s ease-out both!important}' +
'}' +
'@keyframes lsh3Fade{from{opacity:0}to{opacity:1}}' +
'@keyframes lsh3Breath{0%,100%{transform:scale(1);opacity:.92}50%{transform:scale(1.06);opacity:1}}' +
'@keyframes lsh3Pulse{0%,100%{opacity:1}50%{opacity:.78}}' +
'@keyframes lsh3Bloom{from{opacity:.6;transform:scale(.92)}to{opacity:1;transform:scale(1.12)}}' +
'@media (prefers-reduced-motion:reduce){.lsh3-lens,.lsh3-halo,.lsh3-axis,.lsh3-axis-glow{animation:none!important;opacity:1}}' +
'.ms229-hc .lsh3-hc-shadow{fill:#FFE040;fill-opacity:.55;stroke:#FFE040;stroke-width:2}' +
'.ms229-hc .lsh3-pool{display:none}' +
'.ms229-hc .lsh3-candle-art path,.ms229-hc .lsh3-candle-art ellipse{fill:#FFE040!important;stroke:#FFF!important}' +
'.ms229-hc .lsh3-halo{display:none}.ms229-hc .lsh3-grab{stroke:#FFE040;stroke-dasharray:3 3}' +
'.ms229-hc .lsh3-unit{stroke:#FFF!important}.ms229-hc .lsh3-badge{fill:#000!important;stroke:#FFF!important}.ms229-hc .lsh3-badge-t{fill:#FFF!important}' +
'.ms229-hc .lsh3-chip rect{fill:#000!important;stroke:#FFF!important}.ms229-hc .lsh3-chip text{fill:#FFF!important}' +
'.ms229-hc .lsh3-edge-under{stroke:#000!important}.ms229-hc .lsh3-rat{stroke:#FFE040!important;stroke-opacity:1}.ms229-hc .lsh3-irr{stroke:#FFF!important;stroke-opacity:1;stroke-dasharray:6 4}' +
'.ms229-hc .lsh3-jewel rect{fill:#000!important;stroke:#FFE040!important}.ms229-hc .lsh3-jewel text{fill:#FFF!important}' +
'.ms229-hc .lsh3-axis,.ms229-hc .lsh3-diamond{stroke:#FFE040!important;fill:#FFE040!important;stroke-opacity:1}.ms229-hc .lsh3-axis-glow{display:none}' +
'.ms229-hc .lsh3-c2 circle,.ms229-hc .lsh3-c2 path{stroke:#FFE040!important}' +
'.tgm-chip .tgm-chip-dot{margin-right:4px}';

function tangView(s) {
  var pz = TGM_PZ[s.pz || 0], h, i, q, P = K.pieces, x0, y0, fx, fy, k, done = s.f.indexOf(null) < 0, b, b2, look = s.look === 'glass' ? 'glass' : 'wood';
  var saved = lshLoad(), chips = '', snap = s.snap, tt3 = lsh3t(), nightMode, hc3, sh3, all3, placedN = 0;
  if (!s.lens) { lsh3Sync(s); }
  s._pz = pz;
  tgmInstall();
  nightMode = false; hc3 = false;
  try { var bx3 = document.querySelector('.ms229'); hc3 = !!(bx3 && bx3.className.indexOf('ms229-hc') >= 0); } catch (e3) {}
  try { var mk3 = document.querySelector('.ms229 .msk'); nightMode = !!(mk3 && mk3.getAttribute('data-t') === 'night'); } catch (e4) {}
  for (i = 0; i < 7; i++) { if (s.f[i] !== null) { placedN++; } }
  b = tgmBox(pz); b2 = pz.box;
  /* defs once per render, inside a hidden wrapper that carries class tgm (and sits inside .msk) so the gradient stops resolve */
  h = '<svg class="tgm lsh-defs" width="0" height="0" aria-hidden="true" focusable="false" data-look="' + look + '">' + TGM_DEFS.replace('</defs>', lsh3Defs() + '</defs>') + '</svg>';
  h += '<svg class="tgm lsh-stage" viewBox="0 0 280 410" data-look="' + look + '">';
  h += '<rect class="tgm-mat" x="8" y="6" width="264" height="250" rx="10"/>';
  if (done) {
    h += '<circle class="tgm-done-halo" cx="' + lshR2((b.x0 + b.x1) / 2) + '" cy="' + lshR2((b.y0 + b.y1) / 2) + '" r="' + lshR2(Math.max(b.x1 - b.x0, b.y1 - b.y0) / 2 + 30) + '"/>';
  }
  if (s.lv === 2 && !done) {
    h += tgmOutline(pz, 'tgm-shadow-cast');
    h += '<rect class="tgm-cast-vignette" x="8" y="6" width="264" height="250" rx="10"/>';
  }
  if (s.candleOn !== false && placedN > 0) { sh3 = lsh3ShadowLayer(s, pz, look, nightMode, hc3, done); h += sh3.html; }
  for (i = 0; i < 7; i++) {
    q = pz.slots[i];
    if (s.f[i] !== null) {
      h += g('s', i, T.piece + ' ' + (i + 1), tgmTile(q, s.f[i], true, snap === i));
    } else if (s.lv === 1) {
      h += g('s', i, T.piece + ' ' + (i + 1), '<polygon class="tgm-guide' + (s.bad === i ? ' sh' : '') + '" points="' + tgmPts(q) + '" pointer-events="all"/>');
    } else {
      h += g('s', i, T.piece + ' ' + (i + 1), '<polygon points="' + tgmPts(q) + '" fill="transparent" stroke="none" pointer-events="all"/>' +
        (s.peek === i ? '<polygon class="tgm-guide tgm-peek" points="' + tgmPts(q) + '" pointer-events="none"/>' : ''));
    }
    if (s.bad === i && s.f[i] === null) { h += '<polygon class="tgm-bad" points="' + tgmPts(q) + '" pointer-events="none"/>'; }
  }
  h += lsh3Rims(s, look, nightMode, hc3);
  all3 = !!(s.lens.area && s.lens.ratio && s.lens.sym);
  if (s.lens.area && placedN > 0) { h += lsh3AreaLens(s, pz, all3); }
  if (s.lens.ratio && placedN > 0) { h += lsh3RatioLens(s, pz); }
  if (s.lens.sym) { h += lsh3SymLens(s, pz); }
  if (done) {
    h += tgmOutline(pz, 'tgm-done-edge');
    h += lshAccent(pz);
  }
  h += '<rect class="tgm-tray" x="8" y="262" width="264" height="142" rx="10"/>';
  for (i = 0; i < 7; i++) {
    q = P[i].p;
    if (i === 6 && pz.flipP) { q = pts6Mirror(q); }
    x0 = 9; y0 = 9; fx = 18 + (i % 4) * 66; fy = 272 + Math.floor(i / 4) * 66;
    for (k = 0; k < q.length; k++) { x0 = Math.min(x0, q[k][0]); y0 = Math.min(y0, q[k][1]); }
    (function (q, x0, y0, fx, fy) {
      var tq = [], m;
      for (m = 0; m < q.length; m++) { tq.push([fx + (q[m][0] - x0) * 15, fy + (q[m][1] - y0) * 15]); }
      if (s.f.indexOf(i) < 0) {
        h += g('p', i, T.piece + ' ' + (i + 1), '<rect x="' + (fx - 6) + '" y="' + (fy - 6) + '" width="64" height="64" fill="transparent" pointer-events="all"/>' +
          (s.sel === i ? '<g class="tgm-lift"><polygon class="tgm-selhalo" points="' + tgmPts(tq) + '"/><polygon class="tgm-selring" points="' + tgmPts(tq) + '"/>' : '<g>') +
          tgmTile(tq, i, false, false) + '</g>');
      }
    }(q, x0, y0, fx, fy));
  }
  if (s.candleOn !== false) { h += lsh3Candle(s); }
  h += '</svg>';
  for (i = 0; i < TGM_PZ.length; i++) {
    chips += '<button type="button" class="tgm-chip' + (saved.done[TGM_PZ[i].id] ? ' is-done' : '') + '" data-a="pz" data-v="' + i + '" aria-pressed="' + ((s.pz || 0) === i ? 'true' : 'false') + '"' +
      ((s.pz || 0) === i ? ' aria-current="true"' : '') + '>' +
      '<svg class="tgm-chip-art" viewBox="0 0 280 240" aria-hidden="true" focusable="false">' + tgmOutline(TGM_PZ[i], 'lsh-chip-shape') + '</svg>' +
      '<span><i class="tgm-chip-dot" aria-hidden="true"></i>' + esc(lsh3Name(TGM_PZ[i])) + '</span></button>';
  }
  return h + '<div class="lsh-name">' + esc(lsh3Name(pz)) + '</div>' +
    '<div class="eq lsh-whisper">' + (done ? esc(lsh3Whisper(pz)) : '') + '</div>' + lsh3Rows(s, look) + '<div class="m">' + btn('lv', 1, tt3.outlines, s.lv === 1) + btn('lv', 2, tt3.shadow, s.lv === 2) +
    (s.lv === 2 ? '<button type="button" class="c" data-a="pk" data-v="0"' + (done ? ' disabled' : '') + '>' + esc(tt3.peek) + '</button>' : '') +
    btn('rs', 0, tt3.again) + '</div>' +
    '<div class="tgm-shelf" data-look="' + look + '" role="group" aria-label="' + esc(tt3.shelf) + '">' + chips + '</div>';
}
/* ---- v3 interaction: candle drag / keyboard / double-tap home, pill tooltips on tap ---- */
var LSH3 = { s: null, redraw: null, drag: null, lastTap: 0, tipT: null };
function lsh3StagePoint(svg, cx, cy) {
  var m = svg.getScreenCTM && svg.getScreenCTM(), pt;
  if (!m) { return null; }
  if (svg.createSVGPoint) { pt = svg.createSVGPoint(); pt.x = cx; pt.y = cy; pt = pt.matrixTransform(m.inverse()); return [pt.x, pt.y]; }
  return [(cx - m.e) / m.a, (cy - m.f) / m.d];
}
function lsh3RepaintShadows(root) {
  var s = LSH3.s, svg = root.querySelector('svg.lsh-stage'), old, tmp, pz, nightMode = false, hc3 = false, look, wrap, placedN = 0, i, holder;
  if (!s || !svg) { return; }
  pz = TGM_PZ[s.pz || 0]; look = s.look === 'glass' ? 'glass' : 'wood';
  var candle = svg.querySelector('.lsh3-candle');
  if (candle) { candle.setAttribute('transform', 'translate(' + lshR2(s.cx) + ' ' + lshR2(s.cy) + ')'); }
  try { var bx = root.querySelector('.ms229') || (root.closest && root.closest('.ms229')); hc3 = !!(bx && bx.className.indexOf('ms229-hc') >= 0); } catch (e) {}
  var mk = svg.parentNode; nightMode = !!(mk && mk.getAttribute && mk.getAttribute('data-t') === 'night');
  for (i = 0; i < 7; i++) { if (s.f[i] !== null) { placedN++; } }
  old = svg.querySelector('.lsh3-clipwrap');
  if (placedN > 0 && s.candleOn !== false) {
    holder = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    holder.innerHTML = lsh3ShadowLayer(s, pz, look, nightMode, hc3, s.f.indexOf(null) < 0).html;
    wrap = holder.firstChild;
    if (old) { old.parentNode.replaceChild(wrap, old); }
    else { var mat = svg.querySelector('.tgm-mat'); svg.insertBefore(wrap, mat.nextSibling); }
  } else if (old) { old.parentNode.removeChild(old); }
  var rims = svg.querySelector('.lsh3-rims'), rh = lsh3Rims(s, look, nightMode, hc3);
  if (rims) { rims.parentNode.removeChild(rims); }
  if (rh) {
    holder = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    holder.innerHTML = rh;
    var lens = svg.querySelector('.lsh3-lens') || svg.querySelector('.tgm-done-edge') || svg.querySelector('.tgm-tray');
    svg.insertBefore(holder.firstChild, lens);
  }
}
/* caption line under the lens row: shows the hovered / focused pill, else the pill tapped in the last 1.6 s */
function lsh3SyncCap(root) {
  var cap, pw = null, tip, hover = null, foc = null, parts, btn;
  if (!root || !root.querySelector) { return; }
  cap = root.querySelector('.lsh3-cap');
  if (!cap) { return; }
  try { hover = root.querySelector('.lsh3-pw:hover'); } catch (e1) { hover = null; }
  try { foc = root.querySelector('.lsh3-pw:focus-within'); } catch (e2) { foc = null; }
  pw = hover || foc;
  if (!pw && LSH3.tipKey && Date.now() <= (LSH3.tipUntil || 0)) {
    parts = LSH3.tipKey.split('|');
    btn = root.querySelector('.lsh3-pill[data-a="' + parts[0] + '"][data-v="' + parts[1] + '"]');
    pw = btn && btn.parentNode;
  }
  tip = pw && pw.querySelector ? pw.querySelector('.lsh3-tip') : null;
  if (tip) { cap.textContent = tip.textContent; cap.className = 'lsh3-cap lsh3-cap-on'; }
  else { cap.textContent = ''; cap.className = 'lsh3-cap'; }
}
function lsh3RestoreTip(root) {
  var key = LSH3.tipKey, parts, btn, pw;
  if (!root || !root.querySelector) { return; }
  if (key && Date.now() <= (LSH3.tipUntil || 0)) {
    parts = key.split('|');
    btn = root.querySelector('.lsh3-pill[data-a="' + parts[0] + '"][data-v="' + parts[1] + '"]');
    pw = btn && btn.parentNode;
    if (pw && pw.classList) { pw.classList.add('lsh3-show'); }
  }
  lsh3SyncCap(root);
}
function lsh3Bind(root, S, redraw) {
  if (root._lpLSH3Bound) { LSH3.s = S; LSH3.redraw = redraw; return; }
  root._lpLSH3Bound = 1; LSH3.s = S; LSH3.redraw = redraw;
  function candleOf(t) { while (t && t !== root) { if (t.getAttribute && t.getAttribute('data-lsh3-candle')) { return t; } t = t.parentNode; } return null; }
  root.addEventListener('pointerdown', function (e) {
    var c = candleOf(e.target), svg, p, now;
    if (!c) { return; }
    svg = c.ownerSVGElement; p = lsh3StagePoint(svg, e.clientX, e.clientY);
    if (!p) { return; }
    e.preventDefault();
    now = Date.now();
    if (now - LSH3.lastTap < 380) { LSH3.s.cx = LSH3_HOME[0]; LSH3.s.cy = LSH3_HOME[1]; lsh3Store(LSH3.s); LSH3.lastTap = 0; lsh3RepaintShadows(root); return; }
    LSH3.lastTap = now;
    LSH3.drag = { dx: LSH3.s.cx - p[0], dy: LSH3.s.cy - p[1], id: e.pointerId };
    c.classList.add('lsh3-drag');
    try { c.setPointerCapture(e.pointerId); } catch (e2) {}
    try { c.focus({ preventScroll: true }); } catch (e3) { try { c.focus(); } catch (e4) {} }
  });
  root.addEventListener('pointermove', function (e) {
    if (!LSH3.drag || e.pointerId !== LSH3.drag.id) { return; }
    var svg = root.querySelector('svg.lsh-stage'), p = svg && lsh3StagePoint(svg, e.clientX, e.clientY);
    if (!p) { return; }
    e.preventDefault();
    LSH3.s.cx = Math.max(30, Math.min(250, p[0] + LSH3.drag.dx));
    LSH3.s.cy = Math.max(30, Math.min(232, p[1] + LSH3.drag.dy));
    lsh3RepaintShadows(root);
  });
  function endDrag(e) {
    if (!LSH3.drag || (e && e.pointerId !== undefined && e.pointerId !== LSH3.drag.id)) { return; }
    LSH3.drag = null;
    var c = root.querySelector('.lsh3-candle'); if (c) { c.classList.remove('lsh3-drag'); }
    lsh3Store(LSH3.s);
  }
  root.addEventListener('pointerup', endDrag);
  root.addEventListener('pointercancel', endDrag);
  root.addEventListener('lostpointercapture', endDrag);
  root.addEventListener('keydown', function (e) {
    var c = candleOf(e.target), step = e.shiftKey ? 18 : 6, k = e.key, s = LSH3.s;
    if (!c || !s) { return; }
    if (k === 'ArrowLeft') { s.cx -= step; } else if (k === 'ArrowRight') { s.cx += step; }
    else if (k === 'ArrowUp') { s.cy -= step; } else if (k === 'ArrowDown') { s.cy += step; }
    else if (k === 'Home') { s.cx = LSH3_HOME[0]; s.cy = LSH3_HOME[1]; }
    else { return; }
    e.preventDefault(); e.stopPropagation();
    s.cx = Math.max(30, Math.min(250, s.cx)); s.cy = Math.max(30, Math.min(232, s.cy));
    lsh3Store(s); lsh3RepaintShadows(root);
  });
  /* tap shows the pill tooltip for 1.6 s */
  root.addEventListener('click', function (e) {
    var t = e.target, pw = null, all, i;
    while (t && t !== root) { if (t.className && typeof t.className === 'string' && (' ' + t.className + ' ').indexOf(' lsh3-pw ') >= 0) { pw = t; break; } t = t.parentNode; }
    all = root.querySelectorAll('.lsh3-pw.lsh3-show');
    for (i = 0; i < all.length; i++) { if (all[i] !== pw) { all[i].classList.remove('lsh3-show'); } }
    if (!pw) { LSH3.tipKey = null; lsh3SyncCap(root); return; }
    pw.classList.add('lsh3-show');
    var tipBtn = pw.querySelector('.lsh3-pill');
    LSH3.tipKey = tipBtn ? (tipBtn.getAttribute('data-a') + '|' + tipBtn.getAttribute('data-v')) : null;
    LSH3.tipUntil = Date.now() + 1600;
    if (LSH3.tipT) { clearTimeout(LSH3.tipT); }
    /* the pill click redraws the board, which drops lsh3-show; put it back on the new pill */
    setTimeout(function () { lsh3RestoreTip(root); }, 0);
    LSH3.tipT = setTimeout(function () { LSH3.tipKey = null; var a = document.querySelectorAll('.lsh3-pw.lsh3-show'), j; for (j = 0; j < a.length; j++) { a[j].classList.remove('lsh3-show'); } lsh3SyncCap(root); }, 1600);
  }, true);
  root.addEventListener('mouseover', function () { lsh3SyncCap(root); }, true);
  root.addEventListener('mouseout', function () { setTimeout(function () { lsh3SyncCap(root); }, 0); }, true);
  root.addEventListener('focusin', function () { lsh3SyncCap(root); }, true);
  root.addEventListener('focusout', function () { setTimeout(function () { lsh3SyncCap(root); }, 0); }, true);
}
/* chime when a snap makes the placed pieces newly symmetric (mirror axes or half-turn) */
function lsh3SymCheck(s, pz) {
  var pieces = [], i, sym, key;
  for (i = 0; i < 7; i++) { if (s.f[i] !== null) { pieces.push(pz.slots[i]); } }
  if (pieces.length < 2) { s.symSeen = ''; return; }
  sym = lsh3Symmetry(pieces);
  key = sym.axes.length ? 'm' + sym.axes.length : (sym.rot180 ? 'r' : '');
  if (key && key !== s.symSeen && window.LanternShadowsAudio) {
    window.LanternShadowsAudio.playSymmetryAlign({ kind: key === 'r' ? 'rotation' : 'mirror', interval: sym.group === 'D4' ? 'octave' : 'fifth' });
  }
  s.symSeen = key;
}
function pts6Mirror(q) { var i, a = [], x0 = 9, x1 = -9; for (i = 0; i < q.length; i++) { x0 = Math.min(x0, q[i][0]); x1 = Math.max(x1, q[i][0]); } for (i = 0; i < q.length; i++) { a.push([x0 + x1 - q[i][0], q[i][1]]); } return a; }
function tangAct(s, a, v) {
  var P = K.pieces, pz = TGM_PZ[s.pz || 0], i, ev = null, saved;
  s.bad = -1; s.snap = -1;
  var pc3 = s.sel;
  if (!s.lens) { lsh3Sync(s); }
  if (a === 'lk') {
    s.look = v === 'glass' ? 'glass' : 'wood';
    lsh3Store(s);
    return;
  }
  if (a === 'l3c') {
    s.candleOn = s.candleOn === false;
    if (s.candleOn) { s.cx = LSH3_HOME[0]; s.cy = LSH3_HOME[1]; }
    lsh3Store(s);
    return;
  }
  if (a === 'l3l') {
    if (v === 'area' || v === 'ratio' || v === 'sym') { s.lens[v] = !s.lens[v]; }
    lsh3Store(s);
    return;
  }
  v = +v;
  if (a === 'p') { s.sel = s.sel === v ? null : v; }
  else if (a === 'lv') { s.lv = v; s.peek = -1; }
  else if (a === 'rs') { s.f = [null, null, null, null, null, null, null]; s.sel = null; s.peek = -1; s.symSeen = ''; }
  else if (a === 'pz') { if (v >= 0 && v < TGM_PZ.length && v !== s.pz) { s.pz = v; s.f = [null, null, null, null, null, null, null]; s.sel = null; s.peek = -1; s.symSeen = ''; } }
  else if (a === 'pk') {
    s.peek = -1;
    if (s.lv === 2) { for (i = 0; i < 7; i++) { if (s.f[i] === null) { s.peek = i; break; } } }
  }
  else if (a === 's' && s.sel !== null && s.f[v] === null) {
    if (P[s.sel].t === P[v].t) {
      s.f[v] = s.sel; s.sel = null; s.snap = v; ev = s.f.indexOf(null) < 0 ? 'done' : 'snap'; if (s.peek === v) { s.peek = -1; }
      if (ev === 'done') { saved = lshLoad(); saved.done[pz.id] = 1; lshSave(saved); }
    }
    else { s.bad = v; ev = 'miss'; }
  }
  if (ev && ev !== 'miss' && window.LanternShadowsAudio) {
    try {
      var sx3 = 0, sq3 = pz.slots[v] || [], z3;
      for (z3 = 0; z3 < sq3.length; z3++) { sx3 += sq3[z3][0]; }
      sx3 = sq3.length ? sx3 / sq3.length / 280 : 0.5;
      if (ev === 'snap') {
        window.LanternShadowsAudio.playPieceLock({ piece: pc3, type: pc3 != null ? P[pc3].t : null, slot: v, look: s.look, xNorm: sx3 });
        lsh3SymCheck(s, pz);
      } else if (ev === 'done') {
        window.LanternShadowsAudio.playSilhouetteBloom({ puzzleId: pz.id, look: s.look });
      }
    } catch (eA) {}
  } else if (ev && typeof K.tangCue === 'function') { try { K.tangCue(ev, s.look); } catch (e) {} }
}
K.mount = function (el, kind, o) {
  o = o || {};
  var seed = o.seed || 0, S, api, k, KEY = { ten: 'ten', rods: 'rods', frac: 'frac', tangram: 'tang' };
  function rnd() { if (!seed) { return Math.random(); } seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
  if (o.strings) { for (k in o.strings) { if (o.strings.hasOwnProperty(k)) { T[k] = o.strings[k]; } } }
  inject();
  S = kind === 'ten' ? { m: o.mode || 'see', lit: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], n: 7, g: null, a: 7, b: 5, mv: 0 } : kind === 'rods' ? { L: [[], []], act: 0 } : kind === 'frac' ? { d: 2, n: 1 } : { lv: 1, sel: null, bad: -1, pz: 0, peek: -1, snap: -1, look: lshLoad().look, f: [null, null, null, null, null, null, null] };
  if (kind === 'tangram') { lsh3Sync(S); S.symSeen = ''; }
  function draw() { el.className = 'msk'; el.setAttribute('data-t', o.theme === 'night' ? 'night' : 'day'); el.innerHTML = '<h3>' + esc(T[KEY[kind]]) + '</h3>' + (kind === 'ten' ? '<div class="m">' + btn('m', 'see', T.see, S.m === 'see') + btn('m', 'make', T.make, S.m === 'make') + btn('m', 'card', T.card, S.m === 'card') + '</div>' : '') + (kind === 'ten' ? tenView(S) : kind === 'rods' ? rodsView(S) : kind === 'frac' ? fracView(S) : tangView(S)); }
  var peekT = null;
  function act(a, v) {
    (kind === 'ten' ? tenAct : kind === 'rods' ? rodsAct : kind === 'frac' ? fracAct : tangAct)(S, a, v, rnd); draw();
    if (kind === 'tangram') {
      if (peekT) { clearTimeout(peekT); peekT = null; }
      if (S.peek >= 0) { peekT = setTimeout(function () { peekT = null; S.peek = -1; draw(); }, 1800); }
    }
  }
  function hit(e) { var t = e.target; while (t && t !== el) { if (t.getAttribute && t.getAttribute('data-a')) { return t; } t = t.parentNode; } return null; }
  el.addEventListener('click', function (e) { var t = hit(e); if (t) { act(t.getAttribute('data-a'), t.getAttribute('data-v')); } });
  el.addEventListener('keydown', function (e) { var t = hit(e); if (t && (e.key === 'Enter' || e.key === ' ') && t.tagName !== 'BUTTON') { e.preventDefault(); act(t.getAttribute('data-a'), t.getAttribute('data-v')); } });
  api = { state: S, act: act, setTheme: function (t) { o.theme = t; draw(); } };
  if (kind === 'tangram') { lsh3Bind(el, S, draw); }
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
  tang: "Lantern Shadows", tangSub: "Fit all seven pieces and light the shadows.",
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
/* Lantern Shadows v3: full Spanish draft UI (names, whispers, pills, tooltips), so its tile and screen open in Spanish too. */
function allowedTang() { return true; }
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
  if (!allowed() && !(u === 'mstang' && allowedTang())) return;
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
  if (!allowed() && !(u === "mstang" && allowedTang())) { try { MATH.unit = null; } catch (e) {} if (typeof renderMath === "function") renderMath(); return; }
  css();
  var title = MS229_S[UNITS[u].t];
  if (u === "mstang" && /^es/i.test(lang())) { title = "Sombras del farol"; }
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
  if (!allowed()) {
    /* Keep an existing Sombras del farol tile in place: dropping and re-adding it every sync retriggers the #math MutationObserver in a loop. */
    var esKeep = allowedTang() ? grid.querySelector('[data-ms229="mstang"]') : null, esMine = grid.querySelectorAll("[data-ms229]"), esI;
    for (esI = 0; esI < esMine.length; esI++) { if (esMine[esI] !== esKeep) esMine[esI].remove(); }
    if (allowedTang() && !esKeep) {
      css();
      var tEs = tile("mstang"), aEs = grid.querySelector('[data-math="shapes"]') || grid.lastElementChild;
      tEs.innerHTML = ART.mstang + "Sombras del farol<small>Encaja las siete piezas y enciende las sombras.</small>";
      if (aEs && aEs.parentNode === grid) { grid.insertBefore(tEs, aEs.nextSibling); } else { grid.appendChild(tEs); }
    }
    return;
  }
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
    if (mu && UNITS[mu] && UNITS[mu].host === "math") { if (el && !el.querySelector('[data-ms229-unit="' + mu + '"]')) drawMath(mu); else if (el && !allowed() && !(mu === "mstang" && allowedTang())) drawMath(mu); }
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
    if (isMathToy(unit)) { if (allowed() || (unit === "mstang" && allowedTang())) { openedAt = Date.now(); try { MATH.unit = unit; MATH.msg = ""; } catch (e) {} drawMath(unit); return; } unit = null; arguments[0] = null; }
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
/* Tangram v2 Bedtime Glow cues (synthesized, zero audio files): soft wooden tok on a snap, gentle muted low tap on a
   wrong slot, warm harp/kalimba chord when all seven fit. Silent when lampSfxOn73() is off; softer at night. */
var tgmCtx = null;
function tgmSfxOn() { try { return typeof lampSfxOn73 === "function" ? !!lampSfxOn73() : true; } catch (e) { return true; } }
function tgmAudio() {
  try { if (typeof ac === "function") { var a = ac(); if (a) return a; } } catch (e) {}
  try {
    var C = root.AudioContext || root.webkitAudioContext; if (!C) return null;
    if (!tgmCtx) tgmCtx = new C();
    if (tgmCtx.state === "suspended") tgmCtx.resume();
    return tgmCtx;
  } catch (e2) { return null; }
}
function tgmNote(ctx, type, f, t, peak, atk, dur, lp) {
  var o = ctx.createOscillator(), g = ctx.createGain(), dest = ctx.destination;
  o.type = type; o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + atk);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  if (lp && ctx.createBiquadFilter) { var fl = ctx.createBiquadFilter(); fl.type = "lowpass"; fl.frequency.setValueAtTime(lp, t); g.connect(fl); fl.connect(dest); }
  else { g.connect(dest); }
  o.connect(g); o.start(t); o.stop(t + dur + 0.05);
}
K.tangCue = function (kind, look) {
  if (!tgmSfxOn()) return;
  var ctx = tgmAudio(), t, i, soft = night() ? 0.55 : 1;
  if (!ctx) return;
  try {
    t = ctx.currentTime;
    if (kind === "snap" && look === "glass") { /* lantern glass: soft glassy tick + gentle high shimmer */
      tgmNote(ctx, "sine", 1320, t, 0.045 * soft, 0.003, 0.22, 4200);
      tgmNote(ctx, "sine", 1980, t + 0.012, 0.018 * soft, 0.004, 0.3);
      tgmNote(ctx, "sine", 330, t, 0.035 * soft, 0.003, 0.09, 900);
    } else if (kind === "snap") { /* wooden tok: short pitched knock with a soft lowpass */
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "triangle"; o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(300, t + 0.07);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09 * soft, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
      o.connect(g);
      if (ctx.createBiquadFilter) { var fl = ctx.createBiquadFilter(); fl.type = "lowpass"; fl.frequency.setValueAtTime(1400, t); g.connect(fl); fl.connect(ctx.destination); } else { g.connect(ctx.destination); }
      o.start(t); o.stop(t + 0.14);
      tgmNote(ctx, "sine", 180, t, 0.05 * soft, 0.003, 0.08);
    } else if (kind === "miss") { /* gentle muted low tap */
      tgmNote(ctx, "sine", 150, t, 0.045 * soft, 0.006, 0.16, 500);
    } else if (kind === "done") { /* warm harp / kalimba chord, rolled */
      var notes = [392.00, 493.88, 587.33, 783.99, 987.77];
      for (i = 0; i < notes.length; i++) {
        tgmNote(ctx, "triangle", notes[i], t + 0.08 + i * 0.11, 0.04 * soft, 0.012, 1.3, 3200);
        tgmNote(ctx, "sine", notes[i] * 2, t + 0.08 + i * 0.11, 0.008 * soft, 0.012, 0.5);
      }
    }
  } catch (e) {}
};
root.MS229 = { S: MS229_S, units: UNITS, sync: sync, api: function () { return mounted; }, version: 229 };
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", install); else install();
root.addEventListener("load", function () { install(); });
})(typeof window !== "undefined" ? window : this);

/* ===== Studio: Lantern Shadows Awakening chimes (Bedtime Glow, ES5, synthesized, offline) ===== */
(function (root) {
  "use strict";
  if (root.LanternShadowsAudio) { return; }
  var D4 = 293.66;
  var JI = { D3: D4 / 2, D4: D4, E4: D4 * 9 / 8, Fs4: D4 * 5 / 4, A4: D4 * 3 / 2, B4: D4 * 5 / 3, D5: D4 * 2, E5: D4 * 9 / 4, Fs5: D4 * 5 / 2 };
  var PIECE_NOTE = { 0: JI.D4, 1: JI.E4, 2: JI.A4, 3: JI.B4, 4: JI.A4, 5: JI.D5, 6: JI.B4 };
  var MAX_VOICES = 6;
  var ctx = null, voiceBus = null, master = null, noise = null;
  var enabled = true, muted = false, activeVoices = 0;
  var lastLockMs = 0, lastSymMs = 0, lastBloomMs = 0;
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function sfxOn() { try { return typeof lampSfxOn73 === "function" ? !!lampSfxOn73() : true; } catch (e) { return true; } }
  function isNight() { try { return typeof night === "function" ? !!night() : false; } catch (e) { return false; } }
  function makeNoise(c) {
    var len = Math.floor(c.sampleRate * 0.25), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0), i;
    for (i = 0; i < len; i++) { d[i] = Math.random() * 2 - 1; }
    return buf;
  }
  function ensure() {
    if (!enabled || muted || !sfxOn()) { return false; }
    if (ctx) { if (ctx.state === "suspended" && ctx.resume) { try { ctx.resume(); } catch (e) {} } return true; }
    try { if (typeof ac === "function") { ctx = ac(); } } catch (e0) { ctx = null; }
    if (!ctx) {
      var AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) { return false; }
      ctx = new AC();
    }
    var hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 55; hp.Q.value = 0.5;
    var lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1800; lp.Q.value = 0.5;
    var comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -20; comp.knee.value = 24; comp.ratio.value = 4; comp.attack.value = 0.025; comp.release.value = 0.25;
    master = ctx.createGain(); master.gain.value = 0.24;
    voiceBus = ctx.createGain(); voiceBus.gain.value = 1;
    voiceBus.connect(hp); hp.connect(lp); lp.connect(comp); comp.connect(master); master.connect(ctx.destination);
    noise = makeNoise(ctx);
    return true;
  }
  function outNode(pan) {
    if (pan == null || !ctx.createStereoPanner) { return voiceBus; }
    var p = ctx.createStereoPanner();
    p.pan.value = clamp(pan, -1, 1);
    p.connect(voiceBus);
    return p;
  }
  function voiceDone(osc) {
    activeVoices++;
    osc.onended = function () { activeVoices = Math.max(0, activeVoices - 1); };
  }
  function wood(f, t0, peak, bright, pan) {
    var lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1500; lp.Q.value = 0.6;
    var env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(peak, t0 + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.324);
    lp.connect(env); env.connect(outNode(pan));
    var o1 = ctx.createOscillator(); o1.type = "sine"; o1.frequency.value = f;
    o1.connect(lp); o1.start(t0); o1.stop(t0 + 0.36);
    var o2 = ctx.createOscillator(), g2 = ctx.createGain();
    o2.type = "sine"; o2.frequency.value = Math.min(1900, f * 3.98);
    g2.gain.setValueAtTime(0.06, t0);
    g2.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.045);
    o2.connect(g2); g2.connect(lp); o2.start(t0); o2.stop(t0 + 0.06);
    var ns = ctx.createBufferSource(); ns.buffer = noise;
    var bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 500 + 400 * clamp(bright || 0, 0, 1); bp.Q.value = 1.6;
    var ng = ctx.createGain();
    ng.gain.setValueAtTime(0.0001, t0);
    ng.gain.linearRampToValueAtTime(0.010, t0 + 0.002);
    ng.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.012);
    ns.connect(bp); bp.connect(ng); ng.connect(outNode(pan));
    ns.start(t0); ns.stop(t0 + 0.015);
    voiceDone(o1);
  }
  function glass(f, t0, peak, onset, tail, pan, cents) {
    var lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = Math.min(1800, f * 4.5); lp.Q.value = 0.55;
    var env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(peak, t0 + onset);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + onset + tail);
    lp.connect(env); env.connect(outNode(pan));
    var parts = [[1, 0.81], [2.0, 0.14], [2.76, 0.05]], i, first = null;
    for (i = 0; i < parts.length; i++) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.value = f * parts[i][0];
      if (cents) { o.detune.value = cents; }
      g.gain.value = parts[i][1];
      o.connect(g); g.connect(lp);
      o.start(t0); o.stop(t0 + onset + tail + 0.05);
      if (!first) { first = o; }
    }
    voiceDone(first);
  }
  function softK(info) { return (info && info.night) || isNight() ? 0.55 : 1; }
  function playPieceLock(info) {
    info = info || {};
    if (!ensure() || activeVoices >= MAX_VOICES) { return; }
    var ms = Date.now();
    if (ms - lastLockMs < 90) { return; }
    lastLockMs = ms;
    var pc = info.piece == null ? 0 : info.piece | 0;
    var f = PIECE_NOTE[pc] || JI.A4;
    var glassLook = info.look === "glass";
    var k = softK(info);
    var x = info.xNorm == null ? 0.5 : clamp(info.xNorm, 0, 1);
    var pan = (x - 0.5) * 0.7;
    var t0 = ctx.currentTime;
    wood(f, t0, 0.06 * k * (glassLook ? 0.8 : 1), pc <= 1 ? 0.2 : 0.8, pan);
    glass(f * (pc <= 1 ? 2 : 1.5), t0 + 0.03, 0.025 * k * (glassLook ? 1.3 : 0.85), 0.035, 0.9, pan, 0);
  }
  function playSymmetryAlign(axis) {
    axis = axis || {};
    if (!ensure() || activeVoices + 2 > MAX_VOICES) { return; }
    var ms = Date.now();
    if (ms - lastSymMs < 350) { return; }
    lastSymMs = ms;
    var k = softK(axis), t0 = ctx.currentTime;
    var f = JI.D4 * (axis.kind === "rotation" ? 1.5 : 1);
    var upper = axis.interval === "octave" ? 2 : 1.5;
    glass(f, t0, 0.035 * k, 0.08, 1.1, -0.35, -3);
    glass(f * upper, t0 + 0.02, 0.030 * k, 0.08, 1.1, 0.35, 3);
  }
  function playSilhouetteBloom(info) {
    info = info || {};
    if (!ensure()) { return; }
    var ms = Date.now();
    if (ms - lastBloomMs < 1800) { return; }
    lastBloomMs = ms;
    var k = softK(info), t0 = ctx.currentTime + 0.05, i;
    var notes = [JI.D4, JI.Fs4, JI.A4, JI.D5];
    for (i = 0; i < notes.length; i++) { glass(notes[i], t0 + i * 0.11, 0.040 * k, 0.05, 1.4, (i - 1.5) * 0.12, 0); }
    var lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 600; lp.Q.value = 0.7;
    var env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(0.030 * k, t0 + 0.35);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.35 + 2.2);
    lp.connect(env); env.connect(voiceBus);
    var pad = ctx.createOscillator(); pad.type = "triangle"; pad.frequency.value = JI.D3;
    pad.connect(lp); pad.start(t0); pad.stop(t0 + 2.65);
  }
  function setMuted(m) { muted = !!m; if (master && ctx) { master.gain.setTargetAtTime(muted ? 0.0001 : 0.24, ctx.currentTime, muted ? 0.08 : 0.2); } }
  function setEnabled(on) { enabled = !!on; if (!enabled && master && ctx) { master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08); } }
  function suspend() { if (master && ctx) { master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08); } }
  function resume() { if (master && ctx && !muted && enabled) { master.gain.setTargetAtTime(0.24, ctx.currentTime, 0.2); } }
  function dispose() { try { if (master) { master.disconnect(); } } catch (e) {} ctx = null; master = null; voiceBus = null; activeVoices = 0; }
  root.LanternShadowsAudio = { playPieceLock: playPieceLock, playSymmetryAlign: playSymmetryAlign, playSilhouetteBloom: playSilhouetteBloom,
    setMuted: setMuted, setEnabled: setEnabled, suspend: suspend, resume: resume, dispose: dispose, MAX_VOICES: MAX_VOICES,
    _debug: function () { return { activeVoices: activeVoices, master: master ? master.gain.value : null, hasBus: !!voiceBus }; } };
})(typeof window !== "undefined" ? window : this);

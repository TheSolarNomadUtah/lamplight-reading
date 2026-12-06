/* paint-brushes-v204.js  (Lamplight v204, Paint upgrade)
   Magic brushes for Paint: Tile, Nested worlds, Fractal tree, Lightning.
   Built from Curator's paint-brushes.js (v197 preview copy) plus the
   preview override: the drawn stroke is the one trunk of the Fractal tree,
   branches spread from along it and from its top. Lightning is unchanged.
   On light paper, Magic strokes get a soft darker edge so pale brush
   colors stay readable. The dark-paper look is unchanged except a light
   rim when the ink itself would fall under 3:1 against the night paper.
   Wired to the Brush / Magic rows by paint-menu-v204.js.
*/
/* (original header) paint-brushes.js
   Curator drop-in Magic brushes for Lamplight Paint.
   Wire these four onto the Magic row (see HANDOFF.md and
   /workspace/audit-paint-brushes/MENU-PLAN.md):

     Tile            under-menu: Square, Hex, and tile size S/M/L
     Nested worlds   options when on: Ring, Also mirror
     Fractal tree    look comes from the brush colour
     Lightning

   Existing live Paint tools and symmetry modes are NOT in this file
   and must keep their current names.

   iOS 15 Safari safe: no optional chaining, nullish coalescing,
   logical assignment, Array.at, Object.hasOwn, :has(), or 100dvh.
   No shadowBlur on strokes. Segment caps for iPod touch.
*/
(function (root) {
'use strict';

var PAPER = '#0d0f1a';
var NESTED_N = 12, NESTED_SCALE = 0.85, NESTED_ANG = 25 * Math.PI / 180;
var RING_N = 8, RING_SCALES = 6;
var TILE_DIV = {s: 5.2, m: 3.6, l: 2.55};
var TILE_FLOOR = {s: 56, m: 88, l: 120};
var UNDO_MAX = 80, PT_CAP = 180, TREE_CAP = 420, TREE_RATIO = 0.7;

var magic = 'tile';
var tileVariant = 'square';
var tileSize = 'm';
var ring = false;
var alsoMirror = false;
var color = '#ffd97a';
var size = 14;
var dpr = 1;
var showGuides = true;
var reduced = false;

var cv = null, gd = null, ink = null;
var history = [], future = [];
var live = null, base = null, baseCtx = null;
var onChange = null;

var MAGICS = [
  {id: 'tile', label: 'Tile', options: [
    {id: 'variant', kind: 'choice', label: 'Tile shape', def: 'square', values: [
      {id: 'square', label: 'Square'},
      {id: 'hex', label: 'Hex'}
    ]},
    {id: 'tileSize', kind: 'choice', label: 'Tile size', def: 'm', values: [
      {id: 's', label: 'Small'},
      {id: 'm', label: 'Medium'},
      {id: 'l', label: 'Large'}
    ]}
  ]},
  {id: 'nested', label: 'Nested worlds', options: [
    {id: 'ring', kind: 'toggle', label: 'Ring', def: false},
    {id: 'alsoMirror', kind: 'toggle', label: 'Also mirror', def: false}
  ]},
  {id: 'tree', label: 'Fractal tree', options: []},
  {id: 'lightning', label: 'Lightning', options: []}
];

function notify() { if (onChange) onChange(API.state()); }

function cellPx() {
  var div = TILE_DIV[tileSize] || 3.6;
  var fl = (TILE_FLOOR[tileSize] || 88) * dpr;
  var s = Math.max(fl, Math.round(Math.min(cv.width, cv.height) / div));
  if (s % 2) s += 1;
  return s;
}

function hexRgb(h) {
  h = h.charAt(0) === '#' ? h.slice(1) : h;
  var n = parseInt(h, 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}
function withAlpha(hex, a) {
  var c = hexRgb(hex);
  return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';
}
function mixHex(a, b, t) {
  var A = hexRgb(a), B = hexRgb(b), i, s = '#', v, x;
  for (i = 0; i < 3; i++) {
    v = Math.round(A[i] + (B[i] - A[i]) * t);
    x = v.toString(16);
    s += x.length < 2 ? '0' + x : x;
  }
  return s;
}
function hexHsl(hex) {
  var c = hexRgb(hex), r = c[0] / 255, g = c[1] / 255, b = c[2] / 255;
  var max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  var l = (max + min) / 2, s = 0, hh = 0;
  if (d) {
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) hh = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) hh = ((b - r) / d + 2) * 60;
    else hh = ((r - g) / d + 4) * 60;
  }
  return {h: hh, s: s, l: l};
}
function hue2rgb(p, q, t) {
  if (t < 0) t += 1; if (t > 1) t -= 1;
  if (t < 1 / 6) return p + (q - p) * 6 * t;
  if (t < 1 / 2) return q;
  if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
  return p;
}
function shiftColor(hex, k) {
  if (!k) return hex;
  var t = hexHsl(hex), hh = (t.h - k * 7 + 360) % 360, s = Math.min(0.92, t.s + k * 0.008);
  var l = Math.min(0.72, Math.max(0.40, t.l + (k % 5 - 2) * 0.012));
  var q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q, H = hh / 360;
  function hx(v) { var x = Math.round(v * 255).toString(16); return x.length < 2 ? '0' + x : x; }
  return '#' + hx(hue2rgb(p, q, H + 1 / 3)) + hx(hue2rgb(p, q, H)) + hx(hue2rgb(p, q, H - 1 / 3));
}

var paperDarkFlag = null;
function linChan(c) { c = c / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
function lumHex(hex) {
  var c = hexRgb(hex);
  return 0.2126 * linChan(c[0]) + 0.7152 * linChan(c[1]) + 0.0722 * linChan(c[2]);
}
function contrastHex(a, b) {
  try {
    var A = lumHex(a), B = lumHex(b), hi = Math.max(A, B), lo = Math.min(A, B);
    return (hi + 0.05) / (lo + 0.05);
  } catch (e) { return 1; }
}
function paperIsDark() {
  try {
    if (typeof PAPER === 'string' && PAPER.charAt(0) === '#') return lumHex(PAPER) < 0.45;
  } catch (e) {}
  if (typeof paperDarkFlag === 'boolean') return paperDarkFlag;
  try { if (typeof PT === 'object') return !!PT.dark; } catch (e) {}
  return false;
}
function paperHexNow() {
  try { if (typeof PAPER === 'string' && PAPER.charAt(0) === '#') return PAPER; } catch (e) {}
  return paperIsDark() ? '#0d0f1a' : '#fffdf8';
}
/* Soft darker edge on light paper so pale ink stays readable. On dark
   paper the existing look is kept, unless the ink itself would sit under
   3:1 against the night paper — then a light rim is added. No shadowBlur. */
function strokeEdgeColor(col) {
  if (!paperIsDark()) return mixHex(col, '#3d2a18', 0.62);
  if (contrastHex(col, paperHexNow()) >= 3.15) return null;
  return mixHex(col, '#f4efe6', 0.70);
}
function strokePaint(ctx, w, col, add, fade, build) {
  if (fade == null || fade > 1) fade = 1;
  if (fade < 0.06) fade = 0.06;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  function layer(op, style, width) {
    ctx.globalCompositeOperation = op;
    ctx.strokeStyle = style;
    ctx.lineWidth = width;
    ctx.beginPath();
    build();
    ctx.stroke();
  }
  var darkPaper = paperIsDark();
  var edge = strokeEdgeColor(col);
  if (edge) {
    layer('source-over', withAlpha(edge, (darkPaper ? 0.90 : 0.92) * fade), Math.max(w + 1.5 * dpr, w * 1.48));
  }
  if (darkPaper) {
    layer('source-over', withAlpha(col, (add ? 0.14 : 0.22) * fade), w * 2.1);
    layer('source-over', withAlpha(col, (add ? 0.55 : 0.92) * fade), w);
    layer(add ? 'lighter' : 'source-over', withAlpha(col, fade), Math.max(0.6, w * 0.38));
  } else {
    layer('source-over', withAlpha(col, (add ? 0.86 : 0.96) * fade), w);
    layer('source-over', withAlpha(col, 0.96 * fade), Math.max(0.6, w * 0.42));
  }
  ctx.globalCompositeOperation = 'source-over';
}

function addSmooth(ctx, pts) {
  var n = pts.length, i, mx, my;
  if (n < 1) return;
  ctx.moveTo(pts[0][0], pts[0][1]);
  if (n === 1) { ctx.lineTo(pts[0][0], pts[0][1]); return; }
  if (n === 2) { ctx.lineTo(pts[1][0], pts[1][1]); return; }
  ctx.lineTo((pts[0][0] + pts[1][0]) * 0.5, (pts[0][1] + pts[1][1]) * 0.5);
  for (i = 1; i < n - 1; i++) {
    mx = (pts[i][0] + pts[i + 1][0]) * 0.5;
    my = (pts[i][1] + pts[i + 1][1]) * 0.5;
    ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
  }
  ctx.lineTo(pts[n - 1][0], pts[n - 1][1]);
}

function addPath(ctx, pts, sharp) {
  if (!sharp) { addSmooth(ctx, pts); return; }
  var i;
  if (!pts.length) return;
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  if (pts.length === 1) ctx.lineTo(pts[0][0], pts[0][1]);
}

function mapPts(pts, a, b, c, d, cx, cy, ox, oy, flipX) {
  var out = [], i, dx, dy, x, y;
  for (i = 0; i < pts.length; i++) {
    dx = (pts[i][0] - cx) * (flipX || 1);
    dy = pts[i][1] - cy;
    x = cx + a * dx + b * dy + ox;
    y = cy + c * dx + d * dy + oy;
    out.push([x, y]);
  }
  return out;
}

function simplify(p, minD) {
  if (!p || p.length < 2) return p ? p.slice() : [];
  var out = [p[0]], i, q = p[0];
  for (i = 1; i < p.length - 1; i++) {
    if (Math.hypot(p[i][0] - q[0], p[i][1] - q[1]) >= minD) { out.push(p[i]); q = p[i]; }
  }
  out.push(p[p.length - 1]);
  if (out.length > PT_CAP) {
    var step = (out.length - 1) / (PT_CAP - 1), slim = [out[0]], k;
    for (k = 1; k < PT_CAP - 1; k++) slim.push(out[Math.round(k * step)]);
    slim.push(out[out.length - 1]);
    return slim;
  }
  return out;
}

function walkCopies(pts, st, fn) {
  var W = cv.width, H = cv.height, cx = W / 2, cy = H / 2, M = 40 * dpr;
  var mg = st.magic, i, j, k, f, n, sc, ang, c, s, ox, oy, mp;
  if (mg === 'tree' || mg === 'lightning') { fn(pts, 1, 0); return; }
  if (mg === 'nested') {
    var flips = st.alsoMirror ? [1, -1] : [1];
    for (f = 0; f < flips.length; f++) {
      if (st.ring) {
        for (k = 0; k < RING_SCALES; k++) {
          sc = Math.pow(NESTED_SCALE, k);
          for (j = 0; j < RING_N; j++) {
            ang = j * (2 * Math.PI / RING_N);
            c = Math.cos(ang) * sc; s = Math.sin(ang) * sc;
            fn(mapPts(pts, c, -s, s, c, cx, cy, 0, 0, flips[f]), sc, k);
          }
        }
      } else {
        for (k = 0; k < NESTED_N; k++) {
          sc = Math.pow(NESTED_SCALE, k);
          ang = k * NESTED_ANG;
          c = Math.cos(ang) * sc; s = Math.sin(ang) * sc;
          fn(mapPts(pts, c, -s, s, c, cx, cy, 0, 0, flips[f]), sc, k);
        }
      }
    }
    return;
  }
  var S = st.cell || cellPx();
  if (st.variant === 'hex') {
    var vx = S, wx = S / 2, wy = S * Math.sqrt(3) / 2;
    var i0 = Math.floor((-W / 2 - M) / vx) - 1, i1 = Math.ceil((W / 2 + M) / vx) + 1;
    var j0 = Math.floor((-H / 2 - M) / wy) - 1, j1 = Math.ceil((H / 2 + M) / wy) + 1;
    for (k = 0; k < 6; k++) {
      c = Math.cos(k * Math.PI / 3); s = Math.sin(k * Math.PI / 3);
      for (f = 0; f < 2; f++) {
        for (n = j0; n <= j1; n++) {
          for (i = i0 - 1; i <= i1 + 1; i++) {
            ox = i * vx + n * wx; oy = n * wy;
            mp = mapPts(pts, c, -s, f ? -s : s, f ? -c : c, cx, cy, ox, oy, 1);
            if (offscreen(mp, W, H, M)) continue;
            fn(mp, 1, 0);
          }
        }
      }
    }
    return;
  }
  var ops = [
    [1, 0, 0, 1], [0, -1, 1, 0], [-1, 0, 0, -1], [0, 1, -1, 0],
    [1, 0, 0, -1], [0, 1, 1, 0], [-1, 0, 0, 1], [0, -1, -1, 0]
  ];
  var i0s = Math.floor((-W / 2 - M) / S) - 1, i1s = Math.ceil((W / 2 + M) / S) + 1;
  var j0s = Math.floor((-H / 2 - M) / S) - 1, j1s = Math.ceil((H / 2 + M) / S) + 1;
  for (k = 0; k < 8; k++) {
    for (i = i0s; i <= i1s; i++) {
      ox = i * S;
      for (j = j0s; j <= j1s; j++) {
        oy = j * S;
        mp = mapPts(pts, ops[k][0], ops[k][1], ops[k][2], ops[k][3], cx, cy, ox, oy, 1);
        if (offscreen(mp, W, H, M)) continue;
        fn(mp, 1, 0);
      }
    }
  }
}

function offscreen(mp, W, H, M) {
  var i, x, y, any = false;
  for (i = 0; i < mp.length; i++) {
    x = mp[i][0]; y = mp[i][1];
    if (x >= -M && x <= W + M && y >= -M && y <= H + M) { any = true; break; }
  }
  return !any;
}

function paintBg(ctx) {
  ctx = ctx || ink;
  ctx.globalCompositeOperation = 'source-over';
  ctx.shadowBlur = 0;
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
}

function strokeWidth(st) {
  var base = st.size * dpr * 0.6;
  if (st.magic === 'tree' || st.magic === 'lightning') return Math.max(1.4, st.size * dpr * 0.78);
  return base;
}

function drawInkStroke(ctx, st, pts) {
  var w = strokeWidth(st), col = st.color, add = st.magic === 'nested' || st.magic === 'tree' || st.magic === 'lightning';
  var groups = [], byKey = {}, g, k, fade, ww, cc;
  walkCopies(pts, st, function (mp, sc, ki) {
    if (st.magic === 'nested') {
      fade = Math.pow(0.86, ki);
      ww = Math.max(0.8, w * sc);
      cc = shiftColor(col, ki);
      k = cc + '|' + Math.round(ww * 4) + '|' + ki;
      g = byKey[k];
      if (!g) { g = {col: cc, w: ww, fade: fade, list: []}; byKey[k] = g; groups.push(g); }
      g.list.push(mp);
    } else {
      if (!g) { g = {col: col, w: w, fade: 1, list: []}; groups.push(g); }
      g.list.push(mp);
    }
  });
  var sharp = st.magic === 'lightning';
  for (k = 0; k < groups.length; k++) {
    g = groups[k];
    strokePaint(ctx, g.w, g.col, add, g.fade, function () {
      var i;
      for (i = 0; i < g.list.length; i++) addPath(ctx, g.list[i], sharp);
    });
  }
}

function snapBase() {
  if (!base) base = document.createElement('canvas');
  if (base.width !== cv.width || base.height !== cv.height) {
    base.width = cv.width; base.height = cv.height; baseCtx = null;
  }
  if (!baseCtx) baseCtx = base.getContext('2d');
  baseCtx.drawImage(cv, 0, 0);
}

function redrawLive() {
  if (base) ink.drawImage(base, 0, 0);
  if (live && live.pts && live.pts.length) drawInkStroke(ink, live, live.pts);
}

function packState() {
  return {
    magic: magic, variant: tileVariant, tileSize: tileSize, cell: cellPx(),
    ring: ring, alsoMirror: alsoMirror, color: color, size: size
  };
}

var LEAF = {
  gold: ['#d5e07a', '#e8c76a', '#e0a45a', '#cbe080', '#ffd97a', '#f0d56a'],
  cherry: ['#ffd0da', '#ffb3c7', '#f6e6ee', '#ff8aa8', '#ffe4ec', '#e89ab0'],
  autumn: ['#e07a3a', '#e8c76a', '#c45a2a', '#f0a05a', '#d4c05a', '#b8432a'],
  leaf: ['#8fce6a', '#d5e07a', '#6aaf5a', '#cbe080', '#e8e07a'],
  frost: ['#d8eaff', '#b8d8ff', '#f4f8ff', '#c8e8f0'],
  wisteria: ['#d4b0e8', '#c4a0e0', '#f0e0f6', '#a888c8'],
  snow: ['#f6efe0', '#fff6ee', '#e8e0d4', '#ffe9a8'],
  winter: ['#c8c0b0', '#e8e0d0', '#a8c090', '#d5e07a']
};
var TIP = {gold: '#d9e07a', cherry: '#ffd0da', autumn: '#e8c76a', leaf: '#cbe080', frost: '#e8f0ff', wisteria: '#e8d0f0', snow: '#fff8f0', winter: '#e8e0d0'};
function treeLook(hex) {
  var t = hexHsl(hex);
  if (t.s < 0.16) return t.l > 0.7 ? 'snow' : 'winter';
  if (t.h < 48 || t.h >= 345) return 'autumn';
  if (t.h < 75) return 'gold';
  if (t.h < 160) return 'leaf';
  if (t.h < 255) return 'frost';
  if (t.h < 310) return 'wisteria';
  return 'cherry';
}
function rng(seed) { var s = seed >>> 0 || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function hashPts(p) {
  var h = 2166136261, i;
  for (i = 0; i < p.length; i++) {
    h ^= Math.round(p[i][0]); h = Math.imul(h, 16777619);
    h ^= Math.round(p[i][1]); h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function plen(p) { var L = 0, i; for (i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return L; }
function at(p, dist) {
  var i, d = 0, seg, w, dx, dy;
  if (!p || p.length < 2) return {x: p[0][0], y: p[0][1], ang: -Math.PI / 2};
  for (i = 1; i < p.length; i++) {
    dx = p[i][0] - p[i - 1][0]; dy = p[i][1] - p[i - 1][1]; seg = Math.hypot(dx, dy);
    if (d + seg >= dist || i === p.length - 1) {
      w = seg ? (dist - d) / seg : 0; if (w > 1) w = 1; if (w < 0) w = 0;
      return {x: p[i - 1][0] + dx * w, y: p[i - 1][1] + dy * w, ang: Math.atan2(dy, dx)};
    }
    d += seg;
  }
  return {x: p[p.length - 1][0], y: p[p.length - 1][1], ang: Math.atan2(dy, dx)};
}
function bez(x0, y0, cx, cy, x1, y1, t) { var u = 1 - t; return [u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1]; }
function wrapPi(d) { while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; }
function pull(ang, tgt, a) { return ang - wrapPi(ang - tgt) * a; }
function avail(x, y, ang, W, H) {
  var c = Math.cos(ang), s = Math.sin(ang), tx, ty, p = 14;
  tx = c > 1e-6 ? (W - p - x) / c : c < -1e-6 ? (p - x) / c : 1e9;
  ty = s > 1e-6 ? (H - p - y) / s : s < -1e-6 ? (p - y) / s : 1e9;
  var d = Math.min(tx, ty); return d > 0 ? d : 0;
}
function series(r, n) { return Math.abs(1 - r) < 1e-6 ? n : (1 - Math.pow(r, n)) / (1 - r); }
function makeBuds(x, y, ang, wid, t, rand, bolt, look) {
  var pal = LEAF[look] || LEAF.gold, n = bolt ? 1 : 1 + (rand() < 0.62 ? 1 : 0) + (rand() < 0.28 ? 1 : 0);
  var i, o = [], a, rr;
  for (i = 0; i < n; i++) {
    a = ang + (i - (n - 1) / 2) * 0.7 + (rand() - 0.5) * 0.3;
    rr = Math.max((bolt ? 1.8 : 2.7) * dpr, wid * (bolt ? 0.85 : 1.4)) * (0.85 + rand() * 0.35);
    o.push({x: x + Math.cos(a) * (2 + i * 2.2) * dpr, y: y + Math.sin(a) * (2 + i * 2.2) * dpr,
      r: rr, t: Math.min(0.99, t + 0.02 + i * 0.016), k: bolt ? 's' : 'l',
      c: bolt ? '#eef6ff' : pal[Math.floor(rand() * pal.length)], a: a});
  }
  return o;
}
function pushBuds(arr,x,y,ang,wid,t,rand,bolt,look){
  var m=makeBuds(x,y,ang,wid,t,rand,bolt,look),i;
  for(i=0;i<m.length;i++)arr.push(m[i]);
}
function drawBud(ctx,b,u){
  var r=b.r*u;if(r<0.4)return;
  var darkPaper=paperIsDark();
  ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.a||0);
  if(b.k==='s'){
    if(darkPaper)ctx.globalCompositeOperation='lighter';
    else{
      ctx.globalCompositeOperation='source-over';
      ctx.strokeStyle=withAlpha('#3d2a18',0.75*u);ctx.lineWidth=Math.max(1.2,r*0.50);ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(-r*1.8,0);ctx.lineTo(r*1.8,0);ctx.moveTo(0,-r*1.15);ctx.lineTo(0,r*1.15);ctx.stroke();
    }
    ctx.strokeStyle=withAlpha('#d8eaff',0.85*u);ctx.lineWidth=Math.max(0.8,r*0.35);ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(-r*1.8,0);ctx.lineTo(r*1.8,0);ctx.moveTo(0,-r*1.15);ctx.lineTo(0,r*1.15);ctx.stroke();
    ctx.fillStyle=withAlpha('#ffffff',0.95*u);ctx.beginPath();ctx.arc(0,0,r*0.55,0,7);ctx.fill();
  }else{
    ctx.globalCompositeOperation='source-over';
    if(!darkPaper){
      ctx.strokeStyle=withAlpha(mixHex(b.c||'#d5e07a','#3d2a18',0.62),0.88*u);
      ctx.lineWidth=Math.max(1.1,r*0.28);ctx.lineJoin='round';ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(0,0);
      ctx.bezierCurveTo(r*0.55,-r*0.70,r*1.50,-r*0.46,r*2.05,0);
      ctx.bezierCurveTo(r*1.50,r*0.46,r*0.55,r*0.70,0,0);ctx.stroke();
    }
    ctx.fillStyle=withAlpha(b.c||'#d5e07a',0.22*u);ctx.beginPath();ctx.arc(r*0.9,0,r*1.05,0,7);ctx.fill();
    ctx.fillStyle=withAlpha(b.c||'#d5e07a',0.90*u);
    ctx.beginPath();ctx.moveTo(0,0);
    ctx.bezierCurveTo(r*0.55,-r*0.70,r*1.50,-r*0.46,r*2.05,0);
    ctx.bezierCurveTo(r*1.50,r*0.46,r*0.55,r*0.70,0,0);ctx.fill();
    if(darkPaper){
      ctx.globalCompositeOperation='lighter';
      ctx.fillStyle=withAlpha('#ffe9a8',0.28*u);ctx.beginPath();ctx.arc(r*0.7,0,r*0.32,0,7);ctx.fill();
    }
  }
  ctx.restore();ctx.globalCompositeOperation='source-over';
}
/* ---- tree ---- */
var tSnap=null,tSegs=null,tBuds=null,tRaf=0,tGlow=1,tStroke=null;
function treeCap(){return Math.min(cv.width,cv.height)<=400?200:TREE_CAP}
function buildTree(pts,seed,bolt,col){
  var small=Math.min(cv.width,cv.height)<=400;
  var segs=[],buds=[],cap=treeCap(),depthMax=bolt?(small?4:5):(small?6:7);
  var rand=rng(seed||hashPts(pts)),poly=simplify(pts,3.5*dpr),look=treeLook(col);
  if(poly.length<2)return{segs:segs,buds:buds,look:look};
  var L=plen(poly);if(L<14*dpr)return{segs:segs,buds:buds,look:look};
  var W=cv.width,H=cv.height,q=[],span=depthMax+0.55;
  function enq(x,y,ang,len,wid,depth){
    if(len<3*dpr||depth>depthMax||segs.length>=cap){
      if(depth>=2)pushBuds(buds,x,y,ang,Math.max(wid,1.4*dpr),Math.min(0.98,depth/span),rand,bolt,look);
      return;
    }
    q.push({x:x,y:y,ang:ang,len:len,wid:wid,depth:depth});
  }
  function add(n){
    if(segs.length>=cap)return null;
    var bend=(rand()-0.5)*(bolt?0.05:0.30)*n.len,px=-Math.sin(n.ang),py=Math.cos(n.ang);
    if(bolt&&rand()<0.45)bend+=(rand()-0.5)*0.18*n.len;
    var x0=n.x,y0=n.y,x1=x0+n.len*Math.cos(n.ang),y1=y0+n.len*Math.sin(n.ang);
    var cx=x0+n.len*0.5*Math.cos(n.ang)+px*bend,cy=y0+n.len*0.5*Math.sin(n.ang)+py*bend;
    if(bolt&&rand()<0.5){
      var kk=0.35+rand()*0.3;
      cx=x0+n.len*kk*Math.cos(n.ang)+px*(rand()-0.5)*0.22*n.len;
      cy=y0+n.len*kk*Math.sin(n.ang)+py*(rand()-0.5)*0.22*n.len;
    }
    var t0=(n.depth-1)/span,t1=Math.min(0.96,t0+0.85/span);
    var tip=bolt?mixHex('#8ec4ff','#f7fbff',n.depth/depthMax):mixHex(col,TIP[look]||'#ffe08a',(n.depth/depthMax)*0.8);
    var ptsb=[],i,m=bolt?3:6,u;
    for(i=0;i<=m;i++){u=i/m;ptsb.push(bez(x0,y0,cx,cy,x1,y1,u))}
    segs.push({pts:ptsb,w:n.wid,col:tip,t0:t0,t1:t1,depth:n.depth});
    return{x:x1,y:y1,t1:t1};
  }
  var tip=at(poly,L),mainAng=Math.atan2(poly[poly.length-1][1]-poly[0][1],poly[poly.length-1][0]-poly[0][0]);
  var ser=series(TREE_RATIO,bolt?4:depthMax);
  var dir,first,firstW,sites,si,s,side,lang,slen,saw,nSites,frac,up,spread,trunkW,alongDepth;
  firstW=Math.max(1.2,size*dpr*(bolt?0.36:0.52));
  if(bolt){
    dir=pull(tip.ang,mainAng,0.75);
    first=Math.min(L*0.30,Math.max(20*dpr,avail(tip.x,tip.y,dir,W,H)/ser*0.90));
    enq(tip.x,tip.y,dir,first,firstW,1);
    if(L>64*dpr){
      sites=[0.40,0.66];
      for(si=0;si<sites.length;si++){
        s=at(poly,L*sites[si]);
        side=((si%2===0)?-1:1)*(14+rand()*12)*Math.PI/180;
        lang=pull(s.ang,mainAng,0.7)+side;
        slen=first*0.72*(0.82+rand()*0.22);
        saw=avail(s.x,s.y,lang,W,H);
        slen=Math.min(slen,Math.max(14*dpr,saw/series(TREE_RATIO,3)*0.80));
        enq(s.x,s.y,lang,slen,firstW*0.70,3);
      }
    }
  }else{
    /* One tree: the drawn stroke is the trunk. Branches spread from along
       it and from its top (the end of the stroke). No little trees planted
       at the ends and bends. */
    trunkW=Math.max(1.6,size*dpr*0.85);
    segs.push({pts:poly.slice(),w:trunkW,col:mixHex(col,TIP[look]||'#ffe08a',0.12),t0:0,t1:0.16,depth:0});
    up=pull(tip.ang,-Math.PI/2,0.48);
    first=Math.min(L*0.55,Math.max(22*dpr,avail(tip.x,tip.y,up,W,H)/ser*0.90));
    spread=(26+rand()*10)*Math.PI/180;
    enq(tip.x,tip.y,pull(up-spread,-Math.PI/2,0.14),first*(0.90+rand()*0.12),firstW,1);
    enq(tip.x,tip.y,pull(up+spread,-Math.PI/2,0.14),first*(0.85+rand()*0.12),firstW,1);
    if(L>40*dpr){
      nSites=L>160*dpr?4:3;
      alongDepth=3;
      for(si=0;si<nSites;si++){
        frac=0.22+0.66*(si+0.5)/nSites;
        s=at(poly,L*frac);
        side=((si%2===0)?-1:1)*(28+rand()*16)*Math.PI/180;
        lang=pull(s.ang+side,-Math.PI/2,0.28);
        slen=first*(0.16+rand()*0.10)*(0.65+0.30*frac);
        saw=avail(s.x,s.y,lang,W,H);
        slen=Math.min(slen,Math.max(10*dpr,saw/series(TREE_RATIO,depthMax-alongDepth)*0.55));
        enq(s.x,s.y,lang,slen,firstW*0.55,alongDepth);
      }
    }
  }
  while(q.length){
    var n=q.shift(),end,a1,a2,r1,r2,ls,spread,jit,w2;
    if(segs.length>=cap){pushBuds(buds,n.x,n.y,n.ang,n.wid,Math.min(0.98,n.depth/span),rand,bolt,look);continue}
    end=add(n);if(!end){pushBuds(buds,n.x,n.y,n.ang,n.wid,Math.min(0.98,n.depth/span),rand,bolt,look);continue}
    if(n.depth>=depthMax||segs.length>=cap){pushBuds(buds,end.x,end.y,n.ang,n.wid,Math.min(0.99,end.t1+0.04),rand,bolt,look);continue}
    if(!bolt&&n.depth>=4&&rand()<0.15){pushBuds(buds,end.x,end.y,n.ang,n.wid,Math.min(0.99,end.t1+0.04),rand,false,look);continue}
    spread=bolt?(14+rand()*12):(24+rand()*11);jit=(rand()-0.5)*7;w2=Math.max(0.65,n.wid*0.64);
    if(bolt&&rand()<0.38){enq(end.x,end.y,n.ang+(rand()-0.5)*16*Math.PI/180,n.len*(0.72+rand()*0.10),w2,n.depth+1);continue}
    if(!bolt&&(n.depth<=3||rand()<0.72)){
      ls=rand()<0.5?1:-1;
      a1=n.ang+ls*(9+rand()*8)*Math.PI/180;a2=n.ang-ls*(spread+jit)*Math.PI/180;
      r1=TREE_RATIO+0.05+rand()*0.07;r2=TREE_RATIO-0.08+(rand()-0.5)*0.08;
    }else{
      a1=n.ang-(spread+jit)*Math.PI/180;a2=n.ang+(spread-jit*0.5)*Math.PI/180;
      r1=TREE_RATIO+(rand()-0.5)*0.10;r2=TREE_RATIO+(rand()-0.5)*0.10;
    }
    if(!bolt){a1=pull(a1,-Math.PI/2,n.depth<=2?0.16:0.08);a2=pull(a2,-Math.PI/2,n.depth<=2?0.16:0.08)}
    enq(end.x,end.y,a1,n.len*r1,w2,n.depth+1);
    enq(end.x,end.y,a2,n.len*r2,w2,n.depth+1);
    if(!bolt&&n.depth>=2&&n.depth<=4&&rand()<0.26)
      enq(end.x,end.y,pull(n.ang+(rand()-0.5)*0.95,-Math.PI/2,0.28),n.len*(0.42+rand()*0.12),w2*0.85,n.depth+1);
  }
  return{segs:segs,buds:buds,look:look};
}
function drawTreeAt(t,glow){
  if(!tSnap||!tSegs)return;
  if(glow==null)glow=tGlow;
  ink.drawImage(tSnap,0,0);
  var bolt=tStroke&&tStroke.magic==='lightning';
  var groups={},glist=[],i,s,u,j,key,g,pts,fade,cut,n,target,m,f,a,bp,k,b;
  if(bolt&&glow>0.02&&paperIsDark()){
    ink.globalCompositeOperation='lighter';ink.lineCap='round';ink.lineJoin='round';
    ink.strokeStyle=withAlpha('#9ec8ff',0.16*glow);ink.lineWidth=Math.max(6,size*dpr*1.8);
    ink.beginPath();
    for(i=0;i<tSegs.length;i++){s=tSegs[i];if(t<=s.t0)continue;addPath(ink,s.pts,true)}
    ink.stroke();ink.globalCompositeOperation='source-over';
  }
  for(i=0;i<tSegs.length;i++){
    s=tSegs[i];if(t<=s.t0)continue;
    u=(t-s.t0)/(s.t1-s.t0||0.001);if(u>1)u=1;if(u<=0)continue;
    pts=s.pts;
    if(u<1){
      cut=[];n=pts.length-1;target=u*n;m=Math.max(1,Math.ceil(target));
      for(j=0;j<=m;j++){
        f=Math.min(target,j);k=Math.min(n-1,Math.floor(f));a=f-k;
        cut.push([pts[k][0]+(pts[k+1][0]-pts[k][0])*a,pts[k][1]+(pts[k+1][1]-pts[k][1])*a]);
      }
      pts=cut;
    }
    fade=1-s.depth*0.055;if(fade<0.40)fade=0.40;
    key=s.col+'|'+Math.round(s.w*2)+'|'+Math.round(fade*10);
    g=groups[key];
    if(!g){g={col:s.col,w:s.w,fade:fade,list:[]};groups[key]=g;glist.push(g)}
    g.list.push(pts);
  }
  for(i=0;i<glist.length;i++){
    g=glist[i];
    strokePaint(ink,g.w,g.col,true,g.fade,function(){var j,sh=tStroke&&tStroke.magic==='lightning';for(j=0;j<g.list.length;j++)addPath(ink,g.list[j],sh)});
  }
  for(i=0;i<tBuds.length;i++){b=tBuds[i];if(t<b.t)continue;drawBud(ink,b,Math.min(1,(t-b.t)/0.08))}
}
/* ---- /tree ---- */
function finishGrow(keep){
  if(tRaf){cancelAnimationFrame(tRaf);tRaf=0}
  if(tSnap&&tSegs)drawTreeAt(1,keep&&tStroke&&tStroke.magic==='lightning'?0.4:tGlow);
  if(tStroke&&keep){history.push(tStroke);if(history.length>UNDO_MAX)history.shift();future=[]}
  tSnap=null;tSegs=null;tBuds=null;tStroke=null;tGlow=1;
}
function cancelGrow(){
  if(tRaf){cancelAnimationFrame(tRaf);tRaf=0}
  tSnap=null;tSegs=null;tBuds=null;tStroke=null;tGlow=1;live=null;base=null;
}
function beginGrow(stroke,opts){
  opts=opts||{};
  finishGrow(false);
  stroke=stroke||live||tStroke;
  if(!stroke||!stroke.pts||stroke.pts.length<2)return false;
  var bolt=stroke.magic==='lightning';
  var seed=opts.seed!=null?opts.seed:(stroke.seed!=null?stroke.seed:hashPts(stroke.pts));
  var built=buildTree(stroke.pts,seed,bolt,stroke.color);
  stroke.seed=seed;stroke.look=built.look;
  tSegs=built.segs;tBuds=built.buds;tStroke=stroke;tGlow=1;
  tSnap=document.createElement('canvas');
  tSnap.width=cv.width;tSnap.height=cv.height;
  tSnap.getContext('2d').drawImage(cv,0,0);
  live=null;base=null;
  return true;
}
function setGrow(t,glow){
  if(t>1)t=1;if(t<0)t=0;
  if(glow!=null)tGlow=glow;
  drawTreeAt(t,tGlow);
  if(t>=1&&glow==null&&!(tStroke&&tStroke.magic==='lightning'))finishGrow(true);
  else if(t>=1&&glow!=null&&glow<=0.41&&tStroke&&tStroke.magic==='lightning'){tGlow=glow;finishGrow(true)}
}
function startGrowAnim(stroke){
  if(!beginGrow(stroke,null))return;
  if(reduced){
    tGlow=tStroke&&tStroke.magic==='lightning'?0.4:1;
    drawTreeAt(1,tGlow);finishGrow(true);notify();return;
  }
  var t0=performance.now(),bolt=tStroke&&tStroke.magic==='lightning';
  function tick(now){
    var u=(now-t0)/1000;
    if(u>=1){
      if(bolt){
        tGlow=1-Math.min(1,(u-1)/0.8)*0.6;
        drawTreeAt(1,tGlow);
        if(u>=1.8){finishGrow(true);tRaf=0;notify();return}
        tRaf=requestAnimationFrame(tick);return;
      }
      setGrow(1);tRaf=0;notify();return;
    }
    drawTreeAt(1-Math.pow(1-u,3),1);
    tRaf=requestAnimationFrame(tick);
  }
  tRaf=requestAnimationFrame(tick);
}


function drawStrokeFull(st, grown) {
  if (st.magic === 'tree' || st.magic === 'lightning') {
    drawInkStroke(ink, st, st.pts);
    if (grown !== 0) {
      var built = buildTree(st.pts, st.seed != null ? st.seed : hashPts(st.pts), st.magic === 'lightning', st.color);
      tSegs = built.segs; tBuds = built.buds; tStroke = st; tGlow = st.magic === 'lightning' ? 0.4 : 1;
      tSnap = document.createElement('canvas');
      tSnap.width = cv.width; tSnap.height = cv.height;
      tSnap.getContext('2d').drawImage(cv, 0, 0);
      drawTreeAt(1, tGlow);
      tSnap = null; tSegs = null; tBuds = null; tStroke = null;
    }
    return;
  }
  drawInkStroke(ink, st, st.pts);
}

function replay() {
  cancelGrow();
  paintBg(ink);
  var i;
  for (i = 0; i < history.length; i++) drawStrokeFull(history[i], 1);
  if (gd) API.drawGuides(showGuides);
}

function startLive(pt) {
  if (tSnap || tRaf) finishGrow(true);
  snapBase();
  live = {
    pts: [pt], magic: magic, variant: tileVariant, tileSize: tileSize, cell: cellPx(),
    ring: ring, alsoMirror: alsoMirror, color: color, size: size
  };
  redrawLive();
}
function addLive(pt) {
  if (!live) return;
  var p = live.pts, n = p.length;
  if (n && Math.hypot(pt[0] - p[n - 1][0], pt[1] - p[n - 1][1]) < 1.1 * dpr) p[n - 1] = pt;
  else p.push(pt);
  if (p.length > PT_CAP * 2) live.pts = simplify(p, 2.2 * dpr);
  redrawLive();
}
function endLive() {
  if (!live || live.pts.length < 1) { live = null; return; }
  live.pts = simplify(live.pts, 2.4 * dpr);
  if (live.magic === 'tree' || live.magic === 'lightning') {
    var st = live;
    live = null;
    startGrowAnim(st);
    return;
  }
  history.push(live);
  if (history.length > UNDO_MAX) history.shift();
  future = [];
  live = null; base = null;
  notify();
}

function setMagic(id) {
  if (id !== 'tile' && id !== 'nested' && id !== 'tree' && id !== 'lightning') return;
  if (tSnap || tRaf) finishGrow(true);
  if (live) endLive();
  magic = id;
  if (gd) API.drawGuides(showGuides);
  notify();
}

function hintText() {
  if (magic === 'tile') return tileVariant === 'hex' ? 'One line repeats across the honeycomb.' : 'One line repeats across the square tiling.';
  if (magic === 'nested') return ring ? 'One line is repeated in shrinking rings.' : 'One line marches inward in a spiral.';
  if (magic === 'lightning') return 'Draw a bolt. When you lift, it forks like lightning.';
  return 'Draw a trunk. Branches grow from along it and from the top.';
}

var API = {
  magics: MAGICS,
  attach: function (opts) {
    opts = opts || {};
    cv = opts.canvas;
    gd = opts.guides || opts.guidesCanvas || null;
    if (opts.paper) PAPER = opts.paper;
    onChange = opts.onChange || null;
    if (opts.reducedMotion != null) reduced = !!opts.reducedMotion;
    else {
      reduced = false;
      try { reduced = !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}
    }
    if (cv) ink = cv.getContext('2d');
  },
  setPaper: function (c) { PAPER = c; },
  setPaperDark: function (on) { paperDarkFlag = !!on; },
  setDpr: function (n) { dpr = n; },
  setColor: function (c) { color = c; },
  setSize: function (n) { size = n; },
  setMagic: setMagic,
  setTileVariant: function (v) { if (v === 'square' || v === 'hex') { tileVariant = v; if (gd) API.drawGuides(showGuides); notify(); } },
  setTileSize: function (v) { if (v === 's' || v === 'm' || v === 'l') { tileSize = v; if (gd) API.drawGuides(showGuides); notify(); } },
  setRing: function (on) { ring = !!on; if (gd) API.drawGuides(showGuides); notify(); },
  setAlsoMirror: function (on) { alsoMirror = !!on; if (gd) API.drawGuides(showGuides); notify(); },
  cellPx: cellPx,
  hint: hintText,
  treeLook: treeLook,
  state: function () {
    return {
      magic: magic, variant: tileVariant, tileSize: tileSize, ring: ring, alsoMirror: alsoMirror,
      color: color, size: size, canUndo: history.length > 0, canRedo: future.length > 0,
      look: (magic === 'tree') ? treeLook(color) : (magic === 'lightning' ? 'lightning' : null),
      hint: hintText()
    };
  },
  pointerDown: function (x, y) { startLive([x, y]); },
  pointerMove: function (x, y) { addLive([x, y]); },
  pointerUp: function () { endLive(); },
  startLiveStroke: function () { if (tSnap || tRaf) finishGrow(true); snapBase(); live = packState(); live.pts = []; },
  addLivePoint: function (pt) { if (!live) { startLive(pt); return; } if (!live.pts) live.pts = []; addLive(pt); },
  undo: function () {
    if (tSnap || tRaf) { finishGrow(true); }
    if (!history.length) return false;
    future.push(history.pop());
    replay();
    notify();
    return true;
  },
  redo: function () {
    if (tSnap || tRaf) finishGrow(true);
    if (!future.length) return false;
    history.push(future.pop());
    replay();
    notify();
    return true;
  },
  canUndo: function () { return history.length > 0; },
  canRedo: function () { return future.length > 0; },
  clear: function () {
    cancelGrow();
    history = []; future = []; live = null; base = null;
    paintBg(ink);
    if (gd) API.drawGuides(showGuides);
    notify();
  },
  replay: replay,
  resize: function (w, h, keep) {
    var oldW = cv.width, oldH = cv.height, copy = null, i, st, p, j;
    if (keep && ink && oldW > 0 && oldH > 0 && (history.length || live)) {
      var sx = w / oldW, sy = h / oldH;
      for (i = 0; i < history.length; i++) {
        st = history[i];
        for (j = 0; j < st.pts.length; j++) { p = st.pts[j]; p[0] *= sx; p[1] *= sy; }
        if (st.cell) st.cell *= (sx + sy) * 0.5;
      }
    } else if (keep && ink && oldW > 0) {
      copy = document.createElement('canvas');
      copy.width = oldW; copy.height = oldH;
      copy.getContext('2d').drawImage(cv, 0, 0);
    }
    cancelGrow();
    cv.width = w; cv.height = h;
    if (gd) { gd.width = w; gd.height = h; }
    ink = cv.getContext('2d');
    if (history.length) replay();
    else {
      paintBg(ink);
      if (copy) ink.drawImage(copy, 0, 0, w, h);
    }
    if (gd) API.drawGuides(showGuides);
    base = null;
  },
  drawGuides: function (on) {
    showGuides = on !== false;
    if (!gd) return;
    var x = gd.getContext('2d');
    x.clearRect(0, 0, gd.width, gd.height);
    if (!showGuides || magic === 'tree' || magic === 'lightning') return;
    x.globalCompositeOperation = 'source-over';
    x.strokeStyle = 'rgba(255,255,255,0.11)';
    x.fillStyle = 'rgba(255,217,122,0.4)';
    x.lineWidth = Math.max(1, dpr * 0.7);
    var cx = gd.width / 2, cy = gd.height / 2, W = gd.width, H = gd.height, i, j, ox, oy, S;
    if (magic === 'nested') {
      x.beginPath(); x.arc(cx, cy, 2.5 * dpr, 0, 7); x.fill();
      var r, k, ang, R0 = Math.min(W, H) * 0.46;
      for (k = 0; k < 6; k++) { r = R0 * Math.pow(NESTED_SCALE, k); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke(); }
      if (!ring) {
        x.strokeStyle = 'rgba(255,217,122,0.16)';
        x.beginPath();
        for (i = 0; i <= 96; i++) {
          k = i / 96 * (NESTED_N - 1);
          ang = k * NESTED_ANG - Math.PI / 2;
          r = R0 * Math.pow(NESTED_SCALE, k);
          if (i) x.lineTo(cx + r * Math.cos(ang), cy + r * Math.sin(ang));
          else x.moveTo(cx + r * Math.cos(ang), cy + r * Math.sin(ang));
        }
        x.stroke();
      }
      return;
    }
    S = cellPx();
    if (tileVariant === 'square') {
      var i0 = Math.floor(-cx / S) - 1, i1 = Math.ceil((W - cx) / S) + 1;
      var j0 = Math.floor(-cy / S) - 1, j1 = Math.ceil((H - cy) / S) + 1;
      for (i = i0; i <= i1; i++) { ox = cx + i * S + 0.5; x.beginPath(); x.moveTo(ox, 0); x.lineTo(ox, H); x.stroke(); }
      for (j = j0; j <= j1; j++) { oy = cy + j * S + 0.5; x.beginPath(); x.moveTo(0, oy); x.lineTo(W, oy); x.stroke(); }
      return;
    }
    var vx = S, wx = S / 2, wy = S * Math.sqrt(3) / 2, Rad = S / Math.sqrt(3);
    var n0 = Math.floor(-cy / wy) - 1, n1 = Math.ceil((H - cy) / wy) + 1;
    var m0 = Math.floor(-cx / vx) - 2, m1 = Math.ceil((W - cx) / vx) + 2, n, hx, hy, v, ang, px, py;
    for (n = n0; n <= n1; n++) {
      for (i = m0; i <= m1; i++) {
        hx = cx + i * vx + n * wx; hy = cy + n * wy;
        if (hx < -Rad || hx > W + Rad || hy < -Rad || hy > H + Rad) continue;
        x.beginPath();
        for (v = 0; v < 6; v++) {
          ang = (v + 0.5) * Math.PI / 3;
          px = hx + Rad * Math.cos(ang); py = hy + Rad * Math.sin(ang);
          if (v) x.lineTo(px, py); else x.moveTo(px, py);
        }
        x.closePath(); x.stroke();
      }
    }
  },
  checkSeams: function () {
    /* Gentle seam check: a mid-cell horizontal test stroke should not leave a dark gap on a vertical cell edge. */
    if (magic !== 'tile' || !cv) return {ok: false, reason: 'not-tile'};
    var S = cellPx(), cx = cv.width / 2, cy = cv.height / 2;
    var tmp = document.createElement('canvas');
    tmp.width = cv.width; tmp.height = cv.height;
    var c = tmp.getContext('2d');
    paintBg(c);
    var prev = ink; ink = c;
    var pts = [[cx - 10, cy], [cx + S + 10, cy]];
    drawInkStroke(c, packState(), pts);
    ink = prev;
    var x0 = Math.round(cx + S * 0.5);
    var y = Math.round(cy);
    function lum(x, yy) {
      var p = c.getImageData(Math.max(0, x), Math.max(0, yy), 1, 1).data;
      return (p[0] * 0.3 + p[1] * 0.59 + p[2] * 0.11);
    }
    var paperL = lum(4, 4), left = lum(x0 - 2, y), right = lum(x0 + 2, y), mid = lum(x0, y);
    var inked = Math.max(left, right, mid) > paperL + 8;
    var gap = mid + 6 < Math.min(left, right);
    return {ok: inked && !gap, vertical: {left: left, mid: mid, right: right}, cell: S, paper: paperL};
  },
  beginGrow: beginGrow,
  setGrow: setGrow,
  finishGrow: function () { finishGrow(true); },
  setLightningGlow: function (g) { tGlow = g; if (tSnap && tSegs) drawTreeAt(1, tGlow); },
  commitStroke: function (pts, opts) {
    opts = opts || {};
    if (tSnap || tRaf) finishGrow(true);
    var st = packState();
    if (opts.magic) st.magic = opts.magic;
    if (opts.variant) st.variant = opts.variant;
    if (opts.tileSize) { st.tileSize = opts.tileSize; st.cell = cellPx(); }
    if (opts.ring != null) st.ring = !!opts.ring;
    if (opts.alsoMirror != null) st.alsoMirror = !!opts.alsoMirror;
    if (opts.color) st.color = opts.color;
    if (opts.size != null) st.size = opts.size;
    st.pts = simplify(pts, 2.4 * dpr);
    if (opts.seed != null) st.seed = opts.seed;
    if (st.magic === 'tree' || st.magic === 'lightning') {
      drawInkStroke(ink, st, st.pts);
      if (opts.grow === false) { history.push(st); future = []; return st; }
      if (opts.animate) { startGrowAnim(st); return st; }
      var built = buildTree(st.pts, st.seed != null ? st.seed : hashPts(st.pts), st.magic === 'lightning', st.color);
      if (st.seed == null) st.seed = hashPts(st.pts);
      tSegs = built.segs; tBuds = built.buds; tStroke = st;
      tGlow = st.magic === 'lightning' ? (opts.glow != null ? opts.glow : 0.4) : 1;
      tSnap = document.createElement('canvas');
      tSnap.width = cv.width; tSnap.height = cv.height;
      tSnap.getContext('2d').drawImage(cv, 0, 0);
      drawTreeAt(1, tGlow);
      finishGrow(true);
      notify();
      return st;
    }
    drawInkStroke(ink, st, st.pts);
    history.push(st);
    if (history.length > UNDO_MAX) history.shift();
    future = [];
    notify();
    return st;
  },
  measureStroke: function (opts) {
    opts = opts || {};
    var loops = opts.loops || 8, i, t0, t1, st, pts = opts.pts, built, copies = 0;
    st = packState();
    if (opts.magic) st.magic = opts.magic;
    if (opts.variant) st.variant = opts.variant;
    if (opts.color) st.color = opts.color;
    if (opts.size != null) st.size = opts.size;
    if (opts.tileSize) { st.tileSize = opts.tileSize; st.cell = cellPx(); }
    if (opts.ring != null) st.ring = !!opts.ring;
    pts = simplify(pts, 2.4 * dpr);
    walkCopies(pts, st, function () { copies++; });
    /* Warm once so JIT / first-allocation is not in the average. */
    paintBg(ink);
    if (st.magic === 'tree' || st.magic === 'lightning') {
      drawInkStroke(ink, st, pts);
      built = buildTree(pts, 42, st.magic === 'lightning', st.color);
    } else {
      drawInkStroke(ink, st, pts);
    }
    t0 = performance.now();
    for (i = 0; i < loops; i++) {
      paintBg(ink);
      if (st.magic === 'tree' || st.magic === 'lightning') {
        drawInkStroke(ink, st, pts);
        tSegs = built.segs; tBuds = built.buds; tStroke = st; tGlow = st.magic === 'lightning' ? 0.4 : 1;
        if (!tSnap) { tSnap = document.createElement('canvas'); tSnap.width = cv.width; tSnap.height = cv.height; }
        tSnap.getContext('2d').drawImage(ink.canvas, 0, 0);
        drawTreeAt(1, tGlow);
        tSegs = null; tBuds = null; tStroke = null;
      } else {
        drawInkStroke(ink, st, pts);
      }
    }
    t1 = performance.now();
    tSnap = null; tSegs = null; tBuds = null; tStroke = null;
    return {
      magic: st.magic, variant: st.variant || null, tileSize: st.tileSize || null,
      ms: (t1 - t0) / loops, copies: copies, points: pts.length, loops: loops,
      treeSegs: built ? built.segs.length : 0, buds: built ? built.buds.length : 0
    };
  },
  canvas: function () { return cv; },
  historyCount: function () { return history.length; }
};

root.PAINT_BRUSHES = API;
})(typeof window !== 'undefined' ? window : this);

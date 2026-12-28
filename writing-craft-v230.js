/* writing-craft-kit.js - Calm Letter-Craft & Tactile Ink Kit for Lamplight (Writing & Cursive). CC0 1.0, original code by Curator, 2026-12-21.
  ES5, zero deps, no network, no voice, no storage, no timers. One global, window.LampWrite:
  Ink (warm ink, speed changes width, Catmull-Rom smooth) | guides (3-line zones on the live 0/6/12/18 grid, slant lines, left-handed layout)
  Lantern (glowing start dot + direction, soft warm nudge, never red) | ribbon (loops, waves, arches, figure-8s, zigzags).
  Themes: day = Warm Paper Day, glow = Bedtime Glow. Only pulse: a 0.25 Hz breath. */
(function (root) {
'use strict';
var PI = Math.PI, W = {};
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function dist(a, b) { var x = a[0] - b[0], y = a[1] - b[1]; return Math.sqrt(x * x + y * y); }
function lerp(a, b, t) { return a + (b - a) * t; }
function ease(u) { return 0.5 - 0.5 * Math.cos(PI * clamp(u, 0, 1)); }

/* palettes: Warm Paper Day / Bedtime Glow. No red anywhere; "try again" is warm amber. */
W.themes = {
 day: { paper: '#f3e0b8', ink: '#4a2f1b', guide: '#a88a5c', slant: 'rgba(168,138,92,.30)',
     sky: 'rgba(120,150,175,.14)', grass: 'rgba(106,138,90,.17)', earth: 'rgba(168,120,80,.15)', glow: '#c47a00', nudge: 'rgba(232,168,64,.55)', halo: 'rgba(0,0,0,0)', blur: 0 },
 glow: { paper: '#22180c', ink: '#f0c878', guide: '#a98a52', slant: 'rgba(232,168,64,.20)',
     sky: 'rgba(150,130,255,.10)', grass: 'rgba(120,170,110,.12)', earth: 'rgba(200,130,70,.13)', glow: '#e8a840', nudge: 'rgba(240,200,120,.50)', halo: 'rgba(232,168,64,.55)', blur: 5 }
};
W.theme = function (k) { return W.themes[k] || W.themes.day; };

/* geometry: smoothing, resampling, length */
/* Catmull-Rom through every point (seg sub-steps per span) */
function cr(a, b, c, d, t) { /* one Catmull-Rom point between b and c */
 var t2 = t * t, t3 = t2 * t;
 return [0.5 * (2 * b[0] + (c[0] - a[0]) * t + (2 * a[0] - 5 * b[0] + 4 * c[0] - d[0]) * t2 + (3 * b[0] - a[0] - 3 * c[0] + d[0]) * t3),
     0.5 * (2 * b[1] + (c[1] - a[1]) * t + (2 * a[1] - 5 * b[1] + 4 * c[1] - d[1]) * t2 + (3 * b[1] - a[1] - 3 * c[1] + d[1]) * t3)];
}
W.smooth = function (p, seg) {
 var n = p.length, out = [], i, j;
 seg = seg || 8;
 if (n < 3) return p.slice();
 for (i = 0; i < n - 1; i++) for (j = 0; j < seg; j++) out.push(cr(p[i > 0 ? i - 1 : 0], p[i], p[i + 1], p[i + 2 < n ? i + 2 : n - 1], j / seg));
 out.push(p[n - 1].slice());
 return out;
};
W.length = function (p) { var s = 0, i; for (i = 1; i < p.length; i++) s += dist(p[i - 1], p[i]); return s; };
W.resample = function (p, step) {
 var out = [p[0].slice()], need = step, i, a, b, d, t;
 for (i = 1; i < p.length; i++) {
  a = p[i - 1]; b = p[i]; d = dist(a, b);
  while (d >= need && d > 0) { t = need / d; a = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; out.push(a); d = dist(a, b); need = step; }
  need -= d;
 }
 if (dist(out[out.length - 1], p[p.length - 1]) > step * 0.3) out.push(p[p.length - 1].slice());
 return out;
};
/* 1. tactile warm ink */
/* pen speed (px/ms) -> width: fountain 0.7x..1.3x of base, felt tip 0.88x..1.12x */
W.inkWidth = function (speed, base, pen) {
 var lo = pen === 'felt' ? 0.88 : 0.7, hi = pen === 'felt' ? 1.12 : 1.3, u = clamp(speed / 2, 0, 1);
 return base * clamp(hi - (hi - lo) * u, lo, hi);
};
function Ink(ctx, o) {
 o = o || {}; this.c = ctx; this.base = o.base || 7; this.pen = o.pen || 'fountain'; this.th = W.theme(o.theme);
 this.pts = []; this.w = this.base; this.t = 0; this.widths = []; this.down_ = false;
}
Ink.prototype.setTheme = function (k) { this.th = W.theme(k); };
Ink.prototype.style = function () {
 var c = this.c; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = this.th.ink; c.fillStyle = this.th.ink;
 c.shadowColor = this.th.halo; c.shadowBlur = this.th.blur;
};
Ink.prototype.down = function (x, y, t) {
 var c = this.c; this.pts = [[x, y]]; this.t = t || 0; this.w = this.base * 1.1; this.down_ = true; this.style();
 c.beginPath(); c.arc(x, y, this.w / 2, 0, 2 * PI); c.fill();
};
Ink.prototype.move = function (x, y, t) {
 var p = this.pts, n, last, v, w0, pr, k, q, s = 5;
 if (!this.down_) return;
 last = p[p.length - 1]; if (dist(last, [x, y]) < 0.8) return;
 v = dist(last, [x, y]) / Math.max(1, (t || 0) - this.t); this.t = t || 0;
 w0 = this.w; this.w = w0 + (W.inkWidth(v, this.base, this.pen) - w0) * 0.22; /* slow easing: no sudden blobs */
 p.push([x, y]); this.widths.push(this.w); if (this.widths.length > 4000) this.widths.shift();
 n = p.length; if (n < 3) { this.seg2(p[n - 2], p[n - 1], w0, this.w); return; }
 pr = p[n - 3]; /* smooth span n-3..n-2, neighbours n-4 and n-1 */
 for (k = 1; k <= s; k++) {
  q = cr(p[n > 3 ? n - 4 : 0], p[n - 3], p[n - 2], p[n - 1], k / s);
  this.seg2(pr, q, lerp(this.pw || w0, w0, (k - 1) / s), lerp(this.pw || w0, w0, k / s)); pr = q;
 }
 this.pw = w0;
};
Ink.prototype.seg2 = function (a, b, w0, w1) {
 var c = this.c; this.style(); c.lineWidth = (w0 + w1) / 2; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
};
Ink.prototype.up = function () { var p = this.pts, n = p.length; if (this.down_ && n > 1) this.seg2(p[n - 2], p[n - 1], this.w, this.w * 0.8); this.down_ = false; this.pw = 0; this.c.shadowBlur = 0; };
Ink.prototype.attach = function (cv) {
 var s = this, id = null;
 function pos(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width / (s.scale || 1), (e.clientY - r.top) * cv.height / r.height / (s.scale || 1)]; }
 cv.style.touchAction = 'none';
 cv.onpointerdown = function (e) { var q = pos(e); id = e.pointerId; try { cv.setPointerCapture(id); } catch (x) {} s.down(q[0], q[1], e.timeStamp); if (s.onstart) s.onstart(q); };
 cv.onpointermove = function (e) { if (id !== null) { var q = pos(e); s.move(q[0], q[1], e.timeStamp); if (s.onmove) s.onmove(q); } };
 cv.onpointerup = cv.onpointercancel = function () { if (id !== null) { id = null; s.up(); if (s.onend) s.onend(); } };
};
W.Ink = Ink;

/* ---------- 2. guides: 3-line zones on the live letter grid (head 0, mid 6, base 12, desc 18) + slant lines ---------- */
W.GRID = { head: 0, mid: 6, base: 12, desc: 18 }; /* the live letter grid */
W.guides = function (box) {
 var u = box.h / 18, y = function (k) { return box.y + W.GRID[k] * u; };
 return { u: u,
  lines: [{ k: 'head', y: y('head') }, { k: 'mid', y: y('mid') }, { k: 'base', y: y('base') }, { k: 'desc', y: y('desc') }],
  zones: [{ k: 'sky', y0: y('head'), y1: y('mid') }, { k: 'grass', y0: y('mid'), y1: y('base') }, { k: 'earth', y0: y('base'), y1: y('desc') }] };
};
W.slantAngle = function (left) { return left ? 70 : 55; }; /* many left-handers are happier with a gentler slant; kid can change it */
W.clampSlant = function (a) { return clamp(+a || 55, 50, 90); };
/* parallel slant lines, angle from the baseline (55 classic cursive, 90 upright), each running head to descender */
W.slantLines = function (box, angle, spacing) {
 var a = W.clampSlant(angle) * PI / 180, dx = box.h / Math.tan(a), out = [], x;
 spacing = spacing || box.h / 3;
 for (x = box.x - dx; x <= box.x + box.w; x += spacing) out.push([x, box.y + box.h, x + dx, box.y]);
 return out;
};
/* left-handed: model column on the right so the hand never covers it; right-handed: on the left */
W.layout = function (box, left) {
 var mw = Math.round(box.w * 0.3), g = 8;
 return left ? { model: { x: box.x + box.w - mw, y: box.y, w: mw, h: box.h }, work: { x: box.x, y: box.y, w: box.w - mw - g, h: box.h } }
       : { model: { x: box.x, y: box.y, w: mw, h: box.h }, work: { x: box.x + mw + g, y: box.y, w: box.w - mw - g, h: box.h } };
};
W.drawGuides = function (c, box, themeKey, o) {
 var th = W.theme(themeKey), g = W.guides(box), i, z, s, L;
 o = o || {}; c.save(); c.globalAlpha = o.opacity == null ? 1 : clamp(o.opacity, 0, 1);
 c.fillStyle = th.paper; c.fillRect(box.x, box.y, box.w, box.h);
 if (o.zones !== false) { for (i = 0; i < 3; i++) { z = g.zones[i]; c.fillStyle = th[z.k]; c.fillRect(box.x, z.y0, box.w, z.y1 - z.y0); } }
 if (o.slant) { s = W.slantLines(box, o.slant); c.strokeStyle = th.slant; c.lineWidth = 1; c.beginPath(); for (i = 0; i < s.length; i++) { c.moveTo(s[i][0], s[i][1]); c.lineTo(s[i][2], s[i][3]); } c.stroke(); }
 c.strokeStyle = th.guide; c.lineCap = 'round';
 for (i = 0; i < 4; i++) { L = g.lines[i]; c.lineWidth = L.k === 'base' ? 2 : 1; c.setLineDash && c.setLineDash(L.k === 'base' ? [] : [2, 5]); c.beginPath(); c.moveTo(box.x + 4, L.y); c.lineTo(box.x + box.w - 4, L.y); c.stroke(); }
 c.setLineDash && c.setLineDash([]); c.restore();
};

/* ---------- 3. gentle stroke-order lantern ---------- */
W.BREATH_HZ = 0.25; /* the only pulse: one slow breath every 4 seconds (far under the 3 flashes/second limit) */
W.breath = function (tms) { return 0.5 + 0.5 * Math.sin(2 * PI * W.BREATH_HZ * tms / 1000); };
function Lantern(path, o) {
 o = o || {}; this.p = W.resample(W.smooth(path, 6), 1.5); this.speed = o.speed || 40; this.hold = o.hold || 1.6; this.len = W.length(this.p);
 this.dur = this.len / this.speed;
}
/* t in ms: glides from the start dot to the end, rests, repeats. Returns x, y, heading a (rad), progress f */
Lantern.prototype.at = function (tms) {
 var cyc = this.dur + this.hold, s = (tms / 1000) % cyc, f = clamp(ease(s / this.dur), 0, 1), d = f * this.len, acc = 0, i, seg, a, b;
 for (i = 1; i < this.p.length; i++) { seg = dist(this.p[i - 1], this.p[i]); if (acc + seg >= d) break; acc += seg; }
 i = Math.min(i, this.p.length - 1); a = this.p[i - 1]; b = this.p[i]; seg = dist(a, b) || 1; s = clamp((d - acc) / seg, 0, 1);
 return { x: lerp(a[0], b[0], s), y: lerp(a[1], b[1], s), a: Math.atan2(b[1] - a[1], b[0] - a[0]), f: f };
};
Lantern.prototype.arrows = function (n) {
 var out = [], i, k, q; n = n || 3;
 for (i = 1; i <= n; i++) { k = Math.min(this.p.length - 2, Math.max(1, Math.round(this.p.length * i / (n + 1)))); q = this.p[k]; out.push({ x: q[0], y: q[1], a: Math.atan2(this.p[k + 1][1] - this.p[k - 1][1], this.p[k + 1][0] - this.p[k - 1][0]) }); }
 return out;
};
/* never an error: distance to the line and where the warm glow waits. strength 0 (on it) .. 1 (far) */
Lantern.prototype.nudge = function (pt, r) {
 var best = 1e9, bi = 0, i, d; r = r || 14;
 for (i = 0; i < this.p.length; i++) { d = dist(this.p[i], pt); if (d < best) { best = d; bi = i; } }
 return { d: best, i: bi, x: this.p[bi][0], y: this.p[bi][1], off: best > r, strength: clamp((best - r) / (r * 2), 0, 1) };
};
W.Lantern = Lantern;
W.drawLantern = function (c, th, pt, tms, o) {
 var k = W.breath(tms || 0), rad = (o && o.r) || 9, g;
 c.save(); g = c.createRadialGradient(pt.x, pt.y, 1, pt.x, pt.y, rad * (2.2 + 0.5 * k));
 g.addColorStop(0, '#fff6d8'); g.addColorStop(0.3, th.glow); g.addColorStop(1, 'rgba(232,168,64,0)');
 c.fillStyle = g; c.beginPath(); c.arc(pt.x, pt.y, rad * 3, 0, 2 * PI); c.fill();
 c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(pt.x, pt.y, rad * 0.45, 0, 2 * PI); c.fill(); c.restore();
};
W.drawArrows = function (c, th, arr, sz) {
 var i, q; sz = sz || 7; c.save(); c.strokeStyle = th.glow; c.lineWidth = 2.4; c.lineCap = c.lineJoin = 'round';
 for (i = 0; i < arr.length; i++) { q = arr[i]; c.save(); c.translate(q.x, q.y); c.rotate(q.a); c.beginPath(); c.moveTo(-sz, -sz * 0.7); c.lineTo(sz * 0.3, 0); c.lineTo(-sz, sz * 0.7); c.stroke(); c.restore(); }
 c.restore();
};
W.drawNudge = function (c, th, n) { /* soft amber halo, no X, no red, no sound */
 var g; if (!n.off) return; c.save(); g = c.createRadialGradient(n.x, n.y, 1, n.x, n.y, 26);
 g.addColorStop(0, th.nudge); g.addColorStop(1, 'rgba(232,168,64,0)'); c.globalAlpha = 0.45 + 0.55 * n.strength; c.fillStyle = g; c.beginPath(); c.arc(n.x, n.y, 26, 0, 2 * PI); c.fill(); c.restore();
};

/* ---------- 4. warm-up rhythm ribbons ---------- */
W.RIBBONS = ['loops', 'waves', 'arches', 'eights', 'zigzag'];
/* which ribbon warms up which letters (Palmer-style oval, push-pull and arch drills) */
W.WARM_FOR = {};
(function (m) { var kd, i; for (kd in m) for (i = 0; i < m[kd].length; i++) W.WARM_FOR[m[kd].charAt(i)] = kd; })({ loops: 'lehbkf', waves: 'uwyj', arches: 'nmrp', eights: 'oacdgsq', zigzag: 'vxzit' });
function fit(p, box) { /* scale evenly (shapes keep their natural proportions) and centre in the box */
 var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, i, s, ox, oy; for (i = 0; i < p.length; i++) { if (p[i][0] < x0) x0 = p[i][0]; if (p[i][0] > x1) x1 = p[i][0]; if (p[i][1] < y0) y0 = p[i][1]; if (p[i][1] > y1) y1 = p[i][1]; }
 s = Math.min(box.w / ((x1 - x0) || 1), box.h / ((y1 - y0) || 1)); ox = box.x + (box.w - (x1 - x0) * s) / 2; oy = box.y + (box.h - (y1 - y0) * s) / 2;
 return p.map(function (q) { return [ox + (q[0] - x0) * s, oy + (q[1] - y0) * s]; });
}
/* n repeats across the box as [x,y] points; no randomness */
W.ribbon = function (kind, box, n) {
 var p = [], i, m, t, ph, f;
 n = clamp(Math.round(n) || 4, 1, 12);
 if (kind === 'waves') { m = 28 * n; for (i = 0; i <= m; i++) { t = i / m; p.push([t * n, -0.35 * Math.sin(2 * PI * n * t)]); } }
 else if (kind === 'arches') { m = 20 * n; for (i = 0; i <= m; i++) { t = i / m; f = i === m ? 1 : (t * n) % 1; p.push([t * n, -0.5 * Math.sqrt(Math.max(0, 1 - Math.pow(2 * f - 1, 2)))]); } }
 else if (kind === 'loops') { m = 36 * n; for (i = 0; i <= m; i++) { ph = 2 * PI * n * i / m + PI; p.push([ph / (2 * PI) - 0.34 * Math.sin(ph), -0.5 * Math.cos(ph)]); } }
  else if (kind === 'eights') { m = 72 * n; for (i = 0; i <= m; i++) { ph = 2 * PI * n * i / m; f = 1 - 0.6 * i / m; p.push([f * Math.cos(ph), f * Math.sin(ph) * Math.cos(ph)]); } } /* nested lazy eights */
 else for (i = 0; i <= 2 * n; i++) p.push([i / 2, i % 2 ? -0.4 : 0.4]); /* zigzag: sharp tips on purpose */
 return fit(p, box);
};
/* the first f (0..1) of a ribbon, warm ink: fuller in the middle, softer ends */
W.drawRibbon = function (c, themeKey, pts, f, base) {
 var th = W.theme(themeKey), n = Math.max(2, Math.round(pts.length * clamp(f, 0, 1))), i, u; base = base || 6;
 c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = th.ink; c.shadowColor = th.halo; c.shadowBlur = th.blur;
 for (i = 1; i < n; i++) { u = i / (pts.length - 1); c.lineWidth = base * (0.75 + 0.5 * Math.sin(PI * clamp(u, 0, 1))); c.beginPath(); c.moveTo(pts[i - 1][0], pts[i - 1][1]); c.lineTo(pts[i][0], pts[i][1]); c.stroke(); }
 c.restore();
};

/* EN strings. Spanish for these lives ONLY in es-drafts/ until the aunt reviews it (LESSONS #9). */
W.STR = { en: { warm: 'Warm-up ribbons', loops: 'Loops', waves: 'Waves', arches: 'Arches', eights: 'Figure eights', zigzag: 'Zigzags',
 start: 'Start at the glowing dot.', follow: 'Follow the glow.', nudge: 'The glow is waiting over here.', again: 'Take your time. Try again whenever you like.', lovely: 'A lovely line.' } };
root.LampWrite = W;
})(typeof window !== 'undefined' ? window : this);

/* writing-craft-v230.js integration (r114): wires Curator's Calm Letter-Craft & Tactile Ink Kit into "Trace a letter".
   The kit above is byte-for-byte Curator's writing-craft-kit.js (CC0). Everything below is the Lamplight integration.
   1 Warm-up ribbons: a "Warm-up ribbons" button on the Trace card opens loops, waves, arches, figure eights and zigzags
     (picked for the current letter through LampWrite.WARM_FOR, unless the child picks another). A glowing lantern glides
     along the ribbon; the child's finger leaves warm ink (LampWrite.Ink). "Now your letter" returns to the letter.
   2 Warm ink: on the letter canvas the child's own finger path is drawn as warm ink on a see-through layer above #trc.
     Off by default, so today's letter screen looks exactly as shipped until the child turns it on. Theme switches redraw it.
   3 Guides: "Sky, grass and earth" zones, "Slant lines" and "Left-handed" (slant 70 instead of 55, and a small model
     of the letter on the right, where the left hand does not cover it). All off by default.
   4 Soft nudge: when the finger wanders off the line, a soft amber halo waits on the nearest point of the line (cursive).
   English only (LANG === "en"): Spanish Trace stays exactly as shipped (Spanish strings are an unreviewed draft), and
   languages without full content never open Trace. cursive-hints.js and every protected file are untouched: wrap-only,
   each wrap with its own unique mark (_lpWC230*), found through the whole _lpPrev chain (LESSONS 40, 45).
   No voice, no storage, no child data, no requests. */
(function (root) {
"use strict";
var LW = root.LampWrite;
if (!LW) return;
function hasMark(f, m) { for (var i = 0; f && i < 64; i++) { if (f[m]) return true; f = f._lpPrev; } return false; }
function wrapG(obj, name, mark, make) { var prev = obj && obj[name]; if (typeof prev !== "function" || hasMark(prev, mark)) return false;
  var next = make(prev); next[mark] = 1; next._lpPrev = prev; obj[name] = next; return true; }
function $(id) { return document.getElementById(id); }
function lang() { try { if (typeof LANG === "string" && LANG) return LANG; } catch (e) {} try { return document.documentElement.lang || "en"; } catch (e2) { return "en"; } }
function allowed() { return lang() === "en"; }
function traceOpen() { var e = $("trace"); return !!(e && !e.classList.contains("hidden")); }
function reduced() { try { return !!(root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } }
function lookTheme() { try { var l = JSON.parse(localStorage.getItem("lamp_look") || "null"); return l && l.theme ? String(l.theme) : "warm"; } catch (e) { return "warm"; } }
function lum(c) { var m = /rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/.exec(c || ""); if (!m) return 255; return (+m[1] * 299 + +m[2] * 587 + +m[3] * 114) / 1000; }
/* palette key: warm paper = kit "day"; dark and high contrast = kit "glow" (gold ink); high contrast gets stronger lines */
function pal() {
  var t = lookTheme(), cv = $("trc"), dark = false;
  if (/contrast/i.test(t)) return "hc";
  if (/dark|night/i.test(t)) return "glow";
  try { if (cv) dark = lum(getComputedStyle(cv).backgroundColor) < 110; else dark = lum(getComputedStyle(document.body).backgroundColor) < 110; } catch (e) {}
  return dark ? "glow" : "day";
}
function themeOf(k) {
  if (k !== "hc") return LW.theme(k);
  var g = LW.themes.glow, o = {}, p;
  for (p in g) if (Object.prototype.hasOwnProperty.call(g, p)) o[p] = g[p];
  o.ink = "#ffe08a"; o.guide = "#ffffff"; o.slant = "rgba(255,255,255,.55)"; o.glow = "#ffd400";
  o.sky = "rgba(150,190,255,.16)"; o.grass = "rgba(140,220,140,.16)"; o.earth = "rgba(255,200,120,.16)"; o.nudge = "rgba(255,212,0,.7)";
  return o;
}

/* strings: English only */
var S = {
  warm: LW.STR.en.warm, loops: LW.STR.en.loops, waves: LW.STR.en.waves, arches: LW.STR.en.arches, eights: LW.STR.en.eights, zigzag: LW.STR.en.zigzag,
  warmHint: "Watch the glow glide along the ribbon, then follow it with your finger.",
  warmHintStill: "Follow the ribbon with your finger, starting at the glowing dot.",
  now: "Now your letter",
  tools: "Writing helpers", ink: "Warm ink", zones: "Sky, grass and earth", slant: "Slant lines", left: "Left-handed",
  clearInk: "Clear my ink"
};
var RIBBON_ART = {
  loops: "M6 40 C6 22 20 20 16 34 C13 44 26 44 26 30 C26 18 40 20 36 34 C33 44 46 44 46 30 C46 18 58 22 56 34",
  waves: "M5 34 Q12 18 20 32 T35 32 T50 32 T58 30",
  arches: "M5 40 C5 18 20 18 21 40 C22 18 37 18 38 40 C39 20 52 20 57 38",
  eights: "M32 31 C22 18 8 22 12 31 C16 40 26 40 32 31 C38 22 52 22 52 31 C52 40 42 44 32 31",
  zigzag: "M5 40 L14 20 L23 40 L32 20 L41 40 L50 20 L58 40"
};
function art(kind) { return '<svg class="wc230-art" viewBox="0 0 64 56" width="64" height="56" aria-hidden="true" focusable="false"><rect x="2" y="2" width="60" height="52" rx="10" fill="#fff2d8" stroke="#72583f" stroke-width="1.6"/><path d="M8 20H56M8 30H56" stroke="#b39a72" stroke-width="1" stroke-dasharray="2 3"/><path d="M8 40H56" stroke="#8a7350" stroke-width="1.4"/><path d="' + RIBBON_ART[kind] + '" fill="none" stroke="#8a4f1d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'; }
var WARM_SVG = '<svg class="wc230-art wc230-btnart" viewBox="0 0 64 56" width="34" height="30" aria-hidden="true" focusable="false"><path d="M4 40 C4 22 18 20 14 34 C11 44 24 44 24 30 C24 18 38 20 34 34 C31 44 44 44 44 30 C44 18 58 22 56 34" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>';

var ST = { warm: false, ribbon: null, picked: false, ink: false, zones: false, slant: false, left: false, toolsOpen: false, strokes: [], warmStrokes: [], nudge: null, letter: null };
var openedAt = 0, warmOpenedAt = 0, warmShown = false;

function css() {
  if ($("wc230css")) return;
  var s = document.createElement("style"); s.id = "wc230css";
  s.textContent =
    ".wc230-bar{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin:8px auto 2px}" +
    ".wc230-bar button,.wc230-warm button{min-height:44px}" +
    ".wc230-warmbtn{display:inline-flex;align-items:center;gap:6px}" +
    ".wc230-tools{margin:6px auto 0;max-width:560px}" +
    ".wc230-tools summary{cursor:pointer;display:inline-block;padding:8px 14px;border-radius:14px;border:2px solid var(--acc,#4e6b5c);min-height:28px;line-height:28px;font-weight:600}" +
    ".wc230-toggles{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin-top:6px}" +
    "#trace .wc230-on{outline:3px solid var(--acc,#4e6b5c);outline-offset:1px}" +
    ".trwrap199>canvas.wc230-layer{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;border-radius:20px}" +
    ".wc230-model{display:none}" +
    ".wc230-left .wc230-model{display:block;position:absolute;right:6px;top:6px;width:27%;height:27%;border-radius:12px;pointer-events:none}" +
    ".wc230-warm{margin:8px auto 0;text-align:center}" +
    ".wc230-warm h2{display:flex;align-items:center;justify-content:center;gap:8px}" +
    ".wc230-ribbons{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin:8px 0}" +
    ".wc230-rib{display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 8px;border-radius:14px;border:2px solid var(--acc,#4e6b5c);background:transparent;color:inherit;font:inherit;cursor:pointer}" +
    ".wc230-rib .wc230-art{display:block;width:64px;height:56px}" +
    ".wc230-rib[aria-pressed=true]{box-shadow:0 0 0 3px var(--acc,#4e6b5c) inset}" +
    ".wc230-stage{position:relative;display:block;margin:6px auto 0;touch-action:none}" +
    ".wc230-stage canvas{display:block;width:100%;height:100%;border-radius:20px;border:2px solid var(--acc,#4e6b5c);box-sizing:border-box;touch-action:none}" +
    ".wc230-msg{font-size:1.2rem;min-height:1.6em;margin:6px 0}" +
    ".wc230-hc .wc230-rib,.wc230-hc .wc230-tools summary{border-color:#ffd400}" +
    ".wc230-hc .wc230-rib[aria-pressed=true]{box-shadow:0 0 0 3px #ffd400 inset}" +
    "#trace.wc230-hc .wc230-on{outline-color:#ffd400}";
  document.head.appendChild(s);
}

/* ignore the tap that opened a screen (450 ms, LESSONS) */
function guarded(t0) { return Date.now() - t0 < 450; }
function guardClicks(el, getT0) {
  if (!el || el._lpWC230Guard) return; el._lpWC230Guard = 1;
  var stop = function (e) { if (guarded(getT0())) { e.stopPropagation(); e.preventDefault(); } };
  el.addEventListener("click", stop, true);
  el.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") stop(e); }, true);
}

/* ---------- letter canvas layer (warm ink, zones, slant, nudge, left-handed model) ---------- */
var layer = null, boundCv = null;
function wrapOf(cv) { var w = cv && cv.parentNode; return w && w.classList && w.classList.contains("trwrap199") ? w : null; }
function curLetter() { try { return TR.low ? String(TR.L).toLowerCase() : String(TR.L).toUpperCase(); } catch (e) { return "A"; } }
function isCursive() { try { return !!TR.cur; } catch (e) { return false; } }
function ensureLayer() {
  var cv = $("trc"), w = wrapOf(cv), L, m;
  if (!w) return null;
  L = w.querySelector("canvas.wc230-layer");
  if (!L) { L = document.createElement("canvas"); L.className = "wc230-layer"; L.setAttribute("aria-hidden", "true"); w.appendChild(L); }
  m = w.querySelector("canvas.wc230-model");
  if (!m) { m = document.createElement("canvas"); m.className = "wc230-model"; m.setAttribute("aria-hidden", "true"); w.appendChild(m); }
  layer = L;
  if (boundCv !== cv) { boundCv = cv; bindInk(cv); ST.strokes = []; ST.nudge = null; }
  return L;
}
function sizeTo(c) {
  var r = c.getBoundingClientRect(), d = Math.min(root.devicePixelRatio || 1, 2);
  var W = Math.max(1, Math.round((r.width || 300) * d)), H = Math.max(1, Math.round((r.height || 300) * d));
  if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
}
function drawStrokes(ctx, strokes, base, th) {
  var i, j, ink;
  for (i = 0; i < strokes.length; i++) {
    ink = new LW.Ink(ctx, { base: base, theme: "day" }); ink.th = th;
    var pts = strokes[i];
    if (!pts.length) continue;
    ink.down(pts[0][0], pts[0][1], pts[0][2]);
    for (j = 1; j < pts.length; j++) ink.move(pts[j][0], pts[j][1], pts[j][2]);
    ink.up();
  }
}
/* cursive guide geometry in 420 units (same as cursive-hints build(): top, x-height, baseline, descender) */
function cursiveGrid() {
  try { if (!isCursive() || !root.LAMP_CURSIVE) return null; var g = root.LAMP_CURSIVE.build(curLetter()); if (!g) return null;
    return { top: g.top, mid: g.mid, base: g.base, desc: g.desc, g: g }; } catch (e) { return null; }
}
function drawLayer() {
  var L = layer, cv = $("trc"), w = wrapOf(cv), k, th, x, d, i, G, m;
  if (!L || !cv || !w || !document.body.contains(L)) return;
  k = pal(); th = themeOf(k);
  w.classList.toggle("wc230-left", !!(ST.left && allowed()));
  sizeTo(L);
  d = L.width / 420;
  x = L.getContext("2d");
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, L.width, L.height);
  if (!allowed() || ST.warm) return;
  x.setTransform(d, 0, 0, d, 0, 0);
  G = cursiveGrid();
  if (G && (ST.zones || ST.slant)) {
    var top = Math.max(4, G.top), bot = Math.min(416, G.desc);
    x.save();
    x.beginPath(); x.rect(4, 4, 412, 412); x.clip();
    if (ST.zones) {
      x.fillStyle = th.sky; x.fillRect(6, top, 408, Math.max(0, G.mid - top));
      x.fillStyle = th.grass; x.fillRect(6, G.mid, 408, Math.max(0, G.base - G.mid));
      x.fillStyle = th.earth; x.fillRect(6, G.base, 408, Math.max(0, bot - G.base));
      if (G.desc < 414 && G.desc > G.base + 2) { x.strokeStyle = th.guide; x.globalAlpha = k === "hc" ? 0.9 : 0.7; x.lineWidth = 1.6; x.setLineDash([2, 6]); x.beginPath(); x.moveTo(26, G.desc); x.lineTo(394, G.desc); x.stroke(); x.setLineDash([]); x.globalAlpha = 1; }
    }
    if (ST.slant) {
      var box = { x: 6, y: top, w: 408, h: Math.max(20, bot - top) };
      var lines = LW.slantLines(box, LW.slantAngle(ST.left), box.h / 2.2);
      x.strokeStyle = th.slant; x.lineWidth = k === "hc" ? 2 : 1.5; x.beginPath();
      for (i = 0; i < lines.length; i++) { x.moveTo(lines[i][0], lines[i][1]); x.lineTo(lines[i][2], lines[i][3]); }
      x.stroke();
    }
    x.restore();
  }
  if (ST.ink) drawStrokes(x, ST.strokes, 8, th);
  if (ST.nudge && ST.nudge.off) { LW.drawNudge(x, th, ST.nudge); }
  m = w.querySelector("canvas.wc230-model");
  if (m && ST.left) drawModel(m, cv);
}
function drawModel(m, cv) {
  sizeTo(m);
  var d = Math.min(root.devicePixelRatio || 1, 2), W = m.width, H = m.height;
  var x = m.getContext("2d"), cs = getComputedStyle(cv);
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
  x.fillStyle = cs.backgroundColor || "#fffdf8"; x.fillRect(0, 0, W, H);
  x.drawImage(cv, 0, 0, cv.width, cv.height, 0, 0, W, H);
  x.strokeStyle = cs.borderTopColor || "#4e6b5c"; x.lineWidth = 2 * d; x.strokeRect(d, d, W - 2 * d, H - 2 * d);
}

/* the child's finger path + soft nudge, listening on #trc without changing its own handlers */
var live = null;
function p420(e, cv) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 420 / (r.width || 420), (e.clientY - r.top) * 420 / (r.height || 420), e.timeStamp || Date.now()]; }
function nudgeFor(p) {
  var G = cursiveGrid(), best = null, bd = 1e9, i, j, s, q, dd;
  if (!G) return null;
  for (i = 0; i < G.g.S.length; i++) { s = G.g.S[i]; for (j = 0; j < s.p.length; j++) { q = s.p[j]; dd = Math.hypot(q[0] - p[0], q[1] - p[1]); if (dd < bd) { bd = dd; best = q; } } }
  if (!best) return null;
  var R = 34;
  return { d: bd, x: best[0], y: best[1], off: bd > R, strength: Math.max(0, Math.min(1, (bd - R) / (R * 2))) };
}
function bindInk(cv) {
  if (cv._lpWC230Ink) return; cv._lpWC230Ink = 1;
  cv.addEventListener("pointerdown", function (e) {
    if (!allowed() || ST.warm) return;
    var p = p420(e, cv); live = [p]; ST.strokes.push(live);
    ST.nudge = nudgeFor(p); drawLayer();
  });
  cv.addEventListener("pointermove", function (e) {
    if (!live || !allowed()) return;
    var p = p420(e, cv), l = live[live.length - 1];
    if (Math.hypot(p[0] - l[0], p[1] - l[1]) >= 0.8) live.push(p);
    var n = nudgeFor(p); if (n) ST.nudge = n.off ? n : null;
    drawLayer();
  });
  var up = function () { if (!live) return; live = null; ST.nudge = null; drawLayer(); if (ST.left) setTimeout(function () { try { drawLayer(); } catch (e) {} }, 80); };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
}

/* ---------- warm-up ribbons screen ---------- */
var warmCv = null, warmRaf = 0, warmT0 = 0, warmLive = null, warmRibbon = null, warmLantern = null;
function letterKey() { try { return String(TR.L || "a").toLowerCase(); } catch (e) { return "a"; } }
function ribbonForLetter() { return LW.WARM_FOR[letterKey()] || "loops"; }
function warmBox() { return { x: 42, y: 84, w: 336, h: 252 }; }
function drawWarm(now) {
  var c = warmCv; if (!c || !document.body.contains(c)) { stopWarm(); return; }
  var k = pal(), th = themeOf(k), side = 420, d = c.width / side, x = c.getContext("2d"), i, pts;
  var box = warmBox(), gb = { y: box.y, h: box.h };
  var cardBg = "#fffdf8"; try { var t = $("trace"), card = t && t.querySelector(".card"); if (card) cardBg = getComputedStyle(card).backgroundColor; } catch (e) {}
  x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = cardBg; x.fillRect(0, 0, c.width, c.height);
  x.setTransform(d, 0, 0, d, 0, 0);
  x.save(); x.strokeStyle = th.guide; x.globalAlpha = k === "day" ? 0.75 : 0.95;
  var ys = [gb.y, gb.y + gb.h / 2, gb.y + gb.h];
  for (i = 0; i < 3; i++) { x.setLineDash(i === 2 ? [] : [2, 6]); x.lineWidth = i === 2 ? 2.2 : 1.6; x.beginPath(); x.moveTo(18, ys[i]); x.lineTo(side - 18, ys[i]); x.stroke(); }
  x.restore();
  pts = warmRibbon;
  x.save(); x.strokeStyle = th.guide; x.globalAlpha = k === "day" ? 0.55 : 0.7; x.lineWidth = 9; x.setLineDash([1, 16]); x.lineCap = "round";
  x.beginPath(); for (i = 0; i < pts.length; i++) i ? x.lineTo(pts[i][0], pts[i][1]) : x.moveTo(pts[i][0], pts[i][1]); x.stroke(); x.restore();
  drawStrokes(x, ST.warmStrokes, 8, th);
  x.save(); x.fillStyle = th.glow; x.beginPath(); x.arc(pts[0][0], pts[0][1], 7, 0, Math.PI * 2); x.fill(); x.restore();
  var at = reduced() ? { x: pts[0][0], y: pts[0][1] } : warmLantern.at(now - warmT0);
  LW.drawLantern(x, th, at, reduced() ? 0 : now - warmT0, { r: 9 });
}
function warmLoop(ts) {
  warmRaf = 0;
  if (!ST.warm || !warmCv || !document.body.contains(warmCv) || !traceOpen() || document.hidden || !allowed()) return;
  drawWarm(ts || 0);
  if (!reduced()) warmRaf = requestAnimationFrame(warmLoop);
}
function stopWarm() { if (warmRaf) cancelAnimationFrame(warmRaf); warmRaf = 0; }
function startWarm() { stopWarm(); warmT0 = root.performance ? performance.now() : Date.now(); if (warmCv) { if (reduced()) drawWarm(warmT0); else warmRaf = requestAnimationFrame(warmLoop); } }
document.addEventListener("visibilitychange", function () { try { if (!document.hidden && ST.warm) startWarm(); } catch (e) {} });

function ribbonButtons() {
  var h = "", i, r;
  for (i = 0; i < LW.RIBBONS.length; i++) { r = LW.RIBBONS[i];
    h += '<button type="button" class="wc230-rib" data-wc230-rib="' + r + '" aria-pressed="' + (ST.ribbon === r ? "true" : "false") + '">' + art(r) + "<span>" + S[r] + "</span></button>"; }
  return h;
}
function sizeWarm() {
  var st = warmCv && warmCv.parentNode; if (!st) return;
  var vw = document.documentElement.clientWidth || innerWidth, vh = innerHeight;
  var side = Math.round(Math.min(vw - 36, Math.max(240, vh - 150), 520));
  var card = st.parentNode, cs = card && getComputedStyle(card);
  if (card) { var inner = card.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); if (inner > 120) side = Math.min(side, Math.floor(inner)); }
  st.style.width = side + "px"; st.style.height = side + "px";
}
function renderWarm() {
  var t = $("trace"); if (!t) return;
  css();
  if (!ST.ribbon || !ST.picked) ST.ribbon = ribbonForLetter();
  t.innerHTML = '<div class="card big wc230-warm' + (pal() === "hc" ? " wc230-hc" : "") + '" data-wc230-warm="1" style="text-align:center">' +
    "<h2>" + WARM_SVG + " " + S.warm + '</h2><p class="soft">' + (reduced() ? S.warmHintStill : S.warmHint) + "</p>" +
    '<div class="wc230-ribbons" role="group" aria-label="' + S.warm + '">' + ribbonButtons() + "</div>" +
    '<div class="wc230-stage"><canvas id="wc230cv" width="840" height="840" aria-label="' + S[ST.ribbon] + '"></canvas></div>' +
    '<p class="wc230-msg" id="wc230msg" role="status" aria-live="polite">' + LW.STR.en.start + "</p>" +
    '<div class="wc230-bar"><button type="button" class="bigbtn" data-wc230-act="clear">' + S.clearInk + '</button> <button type="button" class="bigbtn p" data-wc230-act="back">' + S.now + " &#9654;</button></div></div>";
  if (!warmShown) { warmOpenedAt = Date.now(); warmShown = true; }
  guardClicks(t.querySelector(".wc230-warm"), function () { return warmOpenedAt; });
  warmCv = $("wc230cv");
  sizeWarm();
  warmRibbon = LW.ribbon(ST.ribbon, warmBox(), 4);
  warmLantern = new LW.Lantern(warmRibbon, { speed: 45, hold: 1.6 });
  bindWarm(warmCv);
  var ribs = t.querySelectorAll("[data-wc230-rib]"), i;
  for (i = 0; i < ribs.length; i++) ribs[i].addEventListener("click", function () { ST.ribbon = this.getAttribute("data-wc230-rib"); ST.picked = true; ST.warmStrokes = []; renderWarm(); });
  t.querySelector('[data-wc230-act="clear"]').addEventListener("click", function () { ST.warmStrokes = []; drawWarm(root.performance ? performance.now() : Date.now()); });
  t.querySelector('[data-wc230-act="back"]').addEventListener("click", function () { closeWarm(); });
  startWarm();
}
root.addEventListener("resize", function () { try { if (ST.warm) sizeWarm(); drawLayer(); } catch (e) {} });
function bindWarm(cv) {
  var id = null;
  function P(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 420 / (r.width || 420), (e.clientY - r.top) * 420 / (r.height || 420), e.timeStamp || Date.now()]; }
  cv.addEventListener("pointerdown", function (e) {
    if (guarded(warmOpenedAt)) return;
    try { cv.setPointerCapture(e.pointerId); } catch (x) {}
    id = e.pointerId; warmLive = [P(e)]; ST.warmStrokes.push(warmLive);
    var n = warmLantern.nudge(warmLive[0], 30), msg = $("wc230msg");
    if (msg) msg.textContent = n.off ? LW.STR.en.nudge : LW.STR.en.follow;
    if (reduced()) drawWarm(0);
  });
  cv.addEventListener("pointermove", function (e) {
    if (id === null || !warmLive || e.pointerId !== id) return;
    var p = P(e), l = warmLive[warmLive.length - 1];
    if (Math.hypot(p[0] - l[0], p[1] - l[1]) >= 0.8) warmLive.push(p);
    if (reduced()) drawWarm(0);
  });
  var up = function () {
    if (id === null) return; id = null;
    var msg = $("wc230msg");
    if (warmLive && warmLive.length > 6 && msg) {
      var on = 0, i;
      for (i = 0; i < warmLive.length; i++) if (!warmLantern.nudge(warmLive[i], 34).off) on++;
      msg.textContent = on / warmLive.length > 0.7 ? LW.STR.en.lovely : LW.STR.en.again;
    }
    warmLive = null; if (reduced()) drawWarm(0);
  };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
}
function openWarm() {
  if (!allowed()) return;
  ST.warm = true; warmShown = false; ST.warmStrokes = []; ST.picked = false; ST.ribbon = ribbonForLetter();
  renderWarm();
}
function closeWarm() {
  ST.warm = false; warmShown = false; stopWarm(); warmCv = null;
  try { renderTrace(); } catch (e) {}
}

/* ---------- Trace card decoration ---------- */
function dropMine() {
  var t = $("trace"); if (!t) return;
  var n = t.querySelectorAll("[data-wc230]"), i;
  for (i = 0; i < n.length; i++) n[i].remove();
  n = t.querySelectorAll("canvas.wc230-layer, canvas.wc230-model"); for (i = 0; i < n.length; i++) n[i].remove();
  var w = t.querySelector(".wc230-left"); if (w) w.classList.remove("wc230-left");
  t.classList.remove("wc230-hc");
}
function toggleBtn(key, label) {
  return '<button type="button" class="' + (ST[key] ? "p wc230-on" : "") + '" data-wc230-toggle="' + key + '" aria-pressed="' + (ST[key] ? "true" : "false") + '">' + label + "</button>";
}
function decorate() {
  var t = $("trace"), cv, w, anchor, bar, tools;
  if (!t || !traceOpen()) { if (ST.warm && t && !traceOpen()) { ST.warm = false; stopWarm(); } return; }
  if (!allowed()) { if (ST.warm) { ST.warm = false; stopWarm(); } dropMine(); return; }
  if (ST.warm) { if (!t.querySelector("[data-wc230-warm]")) renderWarm(); return; }
  cv = $("trc"); if (!cv) return;
  css();
  var L = curLetter() + (isCursive() ? "c" : "p");
  if (ST.letter !== L) { ST.letter = L; ST.strokes = []; ST.nudge = null; }
  if (!t.querySelector('[data-wc230="bar"]')) {
    bar = document.createElement("div"); bar.className = "wc230-bar"; bar.setAttribute("data-wc230", "bar");
    bar.innerHTML = '<button type="button" class="bigbtn wc230-warmbtn" data-wc230-act="warm">' + WARM_SVG + "<span>" + S.warm + "</span></button>";
    anchor = t.querySelector(".trrow");
    if (anchor) anchor.parentNode.insertBefore(bar, anchor); else cv.parentNode.insertBefore(bar, cv);
    bar.querySelector("button").addEventListener("click", function () { if (guarded(openedAt)) return; openWarm(); });
    guardClicks(bar, function () { return openedAt; });
  }
  if (!t.querySelector('[data-wc230="tools"]')) {
    tools = document.createElement("details"); tools.className = "wc230-tools"; tools.setAttribute("data-wc230", "tools");
    if (ST.toolsOpen) tools.open = true;
    var cursive = isCursive();
    tools.innerHTML = "<summary>" + S.tools + '</summary><div class="wc230-toggles">' + toggleBtn("ink", S.ink) +
      (cursive ? toggleBtn("zones", S.zones) + toggleBtn("slant", S.slant) : "") + toggleBtn("left", S.left) +
      '<button type="button" data-wc230-act="clearink">' + S.clearInk + "</button></div>";
    var fb = $("trfb"); w = wrapOf(cv) || cv;
    if (fb && fb.parentNode) fb.parentNode.insertBefore(tools, fb); else w.parentNode.appendChild(tools);
    tools.addEventListener("toggle", function () { ST.toolsOpen = tools.open; });
    var bs = tools.querySelectorAll("[data-wc230-toggle]"), i;
    for (i = 0; i < bs.length; i++) bs[i].addEventListener("click", function () {
      var key = this.getAttribute("data-wc230-toggle"); ST[key] = !ST[key];
      this.setAttribute("aria-pressed", ST[key] ? "true" : "false"); this.classList.toggle("p", !!ST[key]); this.classList.toggle("wc230-on", !!ST[key]);
      if (key === "ink" && !ST[key]) ST.strokes = [];
      drawLayer();
    });
    tools.querySelector('[data-wc230-act="clearink"]').addEventListener("click", function () { ST.strokes = []; ST.nudge = null; drawLayer(); });
  }
  if (pal() === "hc") t.classList.add("wc230-hc"); else t.classList.remove("wc230-hc");
  ensureLayer();
  drawLayer();
  if (ST.left) { setTimeout(function () { try { drawLayer(); } catch (e) {} }, 120); }
}
var pending = 0;
function later() { if (pending) return; pending = 1; setTimeout(function () { pending = 0; try { decorate(); } catch (e) { root.__wc230err = String(e); } }, 0); }

function wraps() {
  wrapG(root, "renderTrace", "_lpWC230RenderTrace", function (prev) { return function () {
    if (ST.warm && allowed() && traceOpen()) { renderWarm(); return; }
    var r = prev.apply(this, arguments); try { decorate(); } catch (e) { root.__wc230err = String(e); } return r; }; });
  if (typeof RENDER === "object" && RENDER) wrapG(RENDER, "trace", "_lpWC230RENDERTrace", function (prev) { return function () {
    if (ST.warm && allowed() && traceOpen()) { renderWarm(); return; }
    var r = prev.apply(this, arguments); try { decorate(); } catch (e) { root.__wc230err = String(e); } return r; }; });
  wrapG(root, "show", "_lpWC230Show", function (prev) { return function (id) {
    if (id === "trace") openedAt = Date.now(); else if (ST.warm) { ST.warm = false; stopWarm(); }
    var r = prev.apply(this, arguments); if (id === "trace") later(); return r; }; });
}
function install() {
  css(); wraps();
  var t = $("trace");
  if (t && !t._lpWC230Obs && typeof MutationObserver === "function") { t._lpWC230Obs = 1; new MutationObserver(function () { later(); }).observe(t, { childList: true }); }
  /* theme changes redraw the ink in the new colours (LESSONS 12: strokes are kept) */
  if (!root._lpWC230Look && typeof MutationObserver === "function") { root._lpWC230Look = 1;
    new MutationObserver(function () { later(); if (ST.warm && warmCv) drawWarm(root.performance ? performance.now() : Date.now()); }).observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "lang", "data-theme"] });
    if (document.body) new MutationObserver(function () { later(); }).observe(document.body, { attributes: true, attributeFilter: ["class", "style"] });
  }
  [500, 1500, 4000].forEach(function (ms) { setTimeout(function () { wraps(); later(); }, ms); });
  later();
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", install); else install();
root.addEventListener("load", function () { wraps(); later(); });

root.WC230 = { state: function () { return ST; }, pal: pal, allowed: allowed, open: openWarm, close: closeWarm, redraw: drawLayer,
  warmInfo: function () { return { ribbon: ST.ribbon, pts: warmRibbon, strokes: ST.warmStrokes.length }; } };
})(typeof window !== "undefined" ? window : this);

/* r150: Cursive Ñ and ñ. cursive-hints.js (protected) has no Ñ/ñ paths, so Cursive fell back to the v59 font-outline
   tracing, whose green start dot sits on the highest point: the tilde. Add cursive Ñ/ñ built from the cursive N/n body,
   traced first, with the tilde as the last stroke (left to right). Only adds keys to LAMP_CURSIVE.SPEC; cursive-hints.js is untouched. */
(function(){var C=window.LAMP_CURSIVE;if(!C||!C.SPEC)return;var S=C.SPEC;
if(S.N&&!S['\u00d1'])S['\u00d1']=S.N.concat(['2.6,-1.35 3.05,-1.62 3.5,-1.8 3.95,-1.88 4.4,-1.8 4.85,-1.62 5.3,-1.35 5.75,-1.08 6.2,-0.9 6.65,-0.82 7.1,-0.9 7.55,-1.08 8,-1.35']);
if(S.n&&!S['\u00f1'])S['\u00f1']=S.n.concat(['0.4,4.35 0.8,4.05 1.2,3.83 1.6,3.75 2,3.83 2.4,4.05 2.8,4.35 3.2,4.65 3.6,4.87 4,4.95 4.4,4.87 4.8,4.65 5.2,4.35']);
})();

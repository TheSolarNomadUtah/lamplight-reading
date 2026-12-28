/* rest-patterns-kit.js - Lamplight "Rest of Patterns" upgrade kit. CC0 1.0 (public domain dedication), original code and maths by Curator.
   ES5, zero dependencies, zero requests, no timers, no storage, no sound. Safe for iOS 15.
   window.RestPatterns = { TH, theme, Seeds, Moon, Quilt, Gears }  (also module.exports)
   Colours come from TH.day (Warm Paper Day) and TH.night (Bedtime Glow). Nothing flashes: every draw is a still picture;
   Gears.trace(ctx,pts,upto) lets the caller reveal the line slowly. English labels are in S.en; Spanish is DRAFT only (es-drafts-rest-patterns.json). */
(function (root, make) { var K = make(); if (typeof module === "object" && module.exports) module.exports = K; else root.RestPatterns = K; })(typeof self !== "undefined" ? self : this, function () {
"use strict";
var PI = Math.PI, TAU = PI * 2, GOLDEN = 360 * (1 - 2 / (1 + Math.sqrt(5)));        /* 137.5077640500378 degrees */
var TH = {
  day:   { bg: "#F6EFE0", ink: "#2F2A24", line: "#72583F", c: ["#855A00", "#A5482F", "#3F6B5A", "#4B4A8A"] },
  night: { bg: "#120E18", ink: "#F6ECD8", line: "#4A3E55", c: ["#E6B454", "#D98B6A", "#7FBF9F", "#9C9AE6"] }
};
function theme(t) { return TH[t === "night" || t === "bedtime" ? "night" : "day"]; }
function f(n) { return (Math.round(n * 100) / 100) + ""; }
function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }

/* ---------- 1. Seeds: a seed head that really fills (Vogel model, seed i at r = c*sqrt(i), turn i*angle) ---------- */
var Seeds = {
  GOLDEN: GOLDEN,
  points: function (n, angle, c) {
    var a = (angle == null ? GOLDEN : angle) * PI / 180, out = [], i, r;
    for (i = 0; i < n; i++) { r = c * Math.sqrt(i + 0.5); out.push({ i: i, r: r, x: r * Math.cos(i * a), y: r * Math.sin(i * a) }); }
    return out;
  },
  /* c that makes n seeds fill a disc of radius R (area pi*R^2 = n * pi * c^2) */
  scale: function (n, R) { return R / Math.sqrt(n); },
  /* Spiral families: index gaps between each outer seed and its nearest neighbours. Golden angle -> Fibonacci numbers. */
  families: function (n, angle) {
    var p = Seeds.points(n, angle, 1), from = Math.floor(n * 0.6), cnt = {}, i, j, d, best, k, bi, out = [];
    for (i = from; i < n; i++) {
      best = [];
      for (j = Math.max(0, i - 90); j < n; j++) {
        if (j === i) continue;
        d = Math.sqrt((p[i].x - p[j].x) * (p[i].x - p[j].x) + (p[i].y - p[j].y) * (p[i].y - p[j].y));
        best.push([d, Math.abs(i - j)]);
      }
      best.sort(function (a, b) { return a[0] - b[0]; });
      for (k = 0; k < 4; k++) cnt[best[k][1]] = (cnt[best[k][1]] || 0) + 1;
    }
    for (bi in cnt) out.push([+bi, cnt[bi]]);
    out.sort(function (a, b) { return b[1] - a[1]; });
    return out.slice(0, 3).map(function (x) { return x[0]; }).sort(function (a, b) { return a - b; });
  },
  /* Whole-turn angles make straight rays: 120 -> 3, 90 -> 4, 144 -> 5. Returns 0 when the angle is not a simple fraction of a turn. */
  rays: function (angle) {
    var q, m;
    for (q = 1; q <= 12; q++) { m = (angle * q) / 360; if (Math.abs(m - Math.round(m)) * 360 / q < 0.05 && gcd(Math.round(m), q) === 1) return q; }
    return 0;
  },
  draw: function (ctx, W, H, o) {
    var t = theme(o.theme), n = o.n || 233, R = Math.min(W, H) / 2 * 0.94, c = Seeds.scale(n, R), p = Seeds.points(n, o.angle, c), k = o.arms | 0, i, col, rad = 0.8 * c;
    ctx.fillStyle = t.bg; ctx.fillRect(0, 0, W, H);
    for (i = 0; i < p.length; i++) {
      col = k ? t.c[(i % k) & 1 ? 2 : 0] : t.c[i % 3 === 0 ? 0 : 1 + (i & 1)];
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(W / 2 + p[i].x, H / 2 + p[i].y, Math.max(1, rad), 0, TAU); ctx.fill();
    }
  }
};

/* ---------- 2. Moon: the whole month, day by day (same mean-month maths as moon.js, so the two always agree) ---------- */
var SYN = 29.530588853, EPOCH = 2451550.259722222;
var NAMES = ["New moon", "Waxing crescent", "First quarter", "Waxing gibbous", "Full moon", "Waning gibbous", "Last quarter", "Waning crescent"];
var Moon = {
  SYNODIC: SYN, NAMES: NAMES,
  fracOfDate: function (d) { var jd = d.getTime() / 86400000 + 2440587.5, x = ((jd - EPOCH) / SYN) % 1; return x < 0 ? x + 1 : x; },
  /* what the live moon.js calls "tonight": the device's calendar date at 19:00 local time */
  fracTonight: function (d) { return Moon.fracOfDate(new Date(d.getFullYear(), d.getMonth(), d.getDate(), 19, 0, 0)); },
  fracOfDay: function (day) { return Math.min(0.999, Math.max(0, day) / SYN); },     /* day 0 = new moon .. day 29 */
  illum: function (frac) { return 0.5 * (1 - Math.cos(TAU * frac)); },
  nameIndex: function (frac) { return Math.round(((frac % 1) + 1) % 1 * 8) % 8; },
  /* path of the lit part; r = radius. Northern view lights the right side while waxing, south flips it. */
  litPath: function (cx, cy, r, frac, south) {
    var p = ((frac % 1) + 1) % 1, wax, c, rx;
    if (south) p = (1 - p) % 1;
    if (p < 0.008 || p > 0.992) return "";
    if (Math.abs(p - 0.5) < 0.008) return "M" + f(cx - r) + " " + f(cy) + "a" + f(r) + " " + f(r) + " 0 1 0 " + f(2 * r) + " 0a" + f(r) + " " + f(r) + " 0 1 0 " + f(-2 * r) + " 0Z";
    wax = p < 0.5; c = Math.cos(TAU * p); rx = Math.max(0.05, Math.abs(c) * r);
    return "M" + f(cx) + " " + f(cy - r) + "A" + f(r) + " " + f(r) + " 0 0 " + (wax ? 1 : 0) + " " + f(cx) + " " + f(cy + r) +
      "A" + f(rx) + " " + f(r) + " 0 0 " + (c >= 0 ? (wax ? 0 : 1) : (wax ? 1 : 0)) + " " + f(cx) + " " + f(cy - r) + "Z";
  },
  /* one moon tile, 100x100 viewBox. The dusk sky tile stays dark in both looks (same as the live Moon-phase dusk scene). */
  svg: function (frac, o) {
    o = o || {};
    var sel = o.selected, lit = Moon.litPath(50, 50, 30, frac, o.south);
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-label="' + (o.label || NAMES[Moon.nameIndex(frac)]) + '">' +
      '<rect x="2" y="2" width="96" height="96" rx="14" fill="#1C1624" stroke="' + (sel ? "#E6B454" : "#4A3E55") + '" stroke-width="' + (sel ? 4 : 1.5) + '"/>' +
      '<circle cx="50" cy="50" r="30" fill="#2C241C" stroke="#D9C9A8" stroke-opacity=".45"/>' + (lit ? '<path d="' + lit + '" fill="#F6EFE0"/>' : "") + "</svg>";
  }
};

/* ---------- 3. Quilt: five traditional patchwork blocks, drawn from scratch on a 0..1 square. Colour roles 0 and 1 (and 2 for the log-cabin centre) ---------- */
function P(c, pts) { return { c: c, p: pts }; }
function sq(c, x, y, w, h) { return P(c, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]); }
function rot(poly, q) { var k, p = poly.p.map(function (v) { return v.slice(); }); for (k = 0; k < q; k++) p = p.map(function (v) { return [1 - v[1], v[0]]; }); return { c: poly.c, p: p, arc: poly.arc }; }
var BLOCKS = {
  ninepatch: function () { var a = [], i, j; for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) a.push(sq((i + j) % 2 ? 1 : 0, i / 3, j / 3, 1 / 3, 1 / 3)); return a; },
  pinwheel: function () {
    var a = [], i, j, x, y, s = 0.5, q;
    for (i = 0; i < 2; i++) for (j = 0; j < 2; j++) {
      x = i * s; y = j * s; q = (i === 0 && j === 0) ? 0 : (i === 1 && j === 0) ? 1 : (i === 1 && j === 1) ? 2 : 3;
      a.push(rot2({ c: 0, p: [[x, y], [x + s, y], [x + s, y + s]] }, x + s / 2, y + s / 2, q));
      a.push(rot2({ c: 1, p: [[x, y], [x + s, y + s], [x, y + s]] }, x + s / 2, y + s / 2, q));
    }
    return a;
  },
  geese: function () {
    var a = [], r;
    for (r = 0; r < 4; r++) { a.push(P(0, [[0, r / 4 + 0.25], [1, r / 4 + 0.25], [0.5, r / 4]])); a.push(P(1, [[0, r / 4], [0.5, r / 4], [0, r / 4 + 0.25]])); a.push(P(1, [[1, r / 4], [0.5, r / 4], [1, r / 4 + 0.25]])); }
    return a;
  },
  logcabin: function () {
    var w = 0.2, x0 = 0.4, y0 = 0.4, x1 = 0.6, y1 = 0.6, a = [sq(2, x0, y0, w, w)], k, c, r;
    for (k = 0; k < 8; k++) {
      c = (k >> 1) & 1;
      if (k % 4 === 0) { r = sq(c, x0, y0 - w, x1 - x0, w); y0 -= w; }
      else if (k % 4 === 1) { r = sq(c, x1, y0, w, y1 - y0); x1 += w; }
      else if (k % 4 === 2) { r = sq(c, x0, y1, x1 - x0, w); y1 += w; }
      else { r = sq(c, x0 - w, y0, w, y1 - y0); x0 -= w; }
      a.push(r);
    }
    return a;
  },
  path: function () {
    var a = [sq(1, 0, 0, 1, 1)], i, j, q;
    for (i = 0; i < 2; i++) for (j = 0; j < 2; j++) { q = j === 0 ? 0 : 2; a.push({ c: 0, arc: [i * 0.5 + 0.25, j * 0.5 + 0.25, q] }); }
    return a;
  }
};
function rot2(poly, cx, cy, q) {   /* turn a small piece q quarter turns about its own square's centre */
  var k, p = poly.p.map(function (v) { return [v[0] - cx, v[1] - cy]; });
  for (k = 0; k < q; k++) p = p.map(function (v) { return [-v[1], v[0]]; });
  return { c: poly.c, p: p.map(function (v) { return [v[0] + cx, v[1] + cy]; }) };
}
var Quilt = {
  IDS: ["ninepatch", "pinwheel", "geese", "logcabin", "path"],
  pieces: function (id, q) {   /* polygons (and one-arc cells for the path block) after q quarter turns */
    return BLOCKS[id]().map(function (s) {
      if (s.arc) { var a = s.arc, k = (a[2] + (q | 0)) & 3, c = [a[0], a[1]], i; for (i = 0; i < (q | 0); i++) c = [1 - c[1], c[0]]; return { c: s.c, arc: [c[0], c[1], k] }; }
      return rot(s, q | 0);
    });
  },
  /* quarter-disc centred on the cell corner that quadrant k points at; radius 0.25 (cell is 0.5) */
  arcPath: function (cx, cy, k) {
    var x = cx - 0.25, y = cy - 0.25, cs = [[x, y], [x + 0.5, y], [x + 0.5, y + 0.5], [x, y + 0.5]][k & 3], s = 0.5, e1 = [[x + s, y], [x + s, y + s], [x, y + s], [x, y]][k & 3], e2 = [[x, y + s], [x, y], [x + s, y], [x + s, y + s]][k & 3];
    return "M" + f(cs[0]) + " " + f(cs[1]) + "L" + f(e1[0]) + " " + f(e1[1]) + "A.5 .5 0 0 1 " + f(e2[0]) + " " + f(e2[1]) + "Z";
  },
  /* an SVG block: o.theme, o.rot (quarter turns), o.x/o.y/o.size to place several in one picture (use g()) */
  g: function (id, q, th, x, y, size) {
    var t = theme(th), cols = [t.c[0], t.bg === TH.night.bg ? "#2A2233" : "#FFF2D8", t.c[1]], out = "";
    Quilt.pieces(id, q).forEach(function (s) {
      if (s.arc) out += '<path d="' + Quilt.arcPath(s.arc[0], s.arc[1], s.arc[2]) + '" fill="' + cols[s.c] + '" stroke="' + cols[s.c] + '" stroke-width=".006"/>';
      else out += '<path d="M' + s.p.map(function (v) { return f(v[0]) + " " + f(v[1]); }).join("L") + 'Z" fill="' + cols[s.c] + '" stroke="' + cols[s.c] + '" stroke-width=".006"/>';
    });
    return '<g transform="translate(' + f(x) + " " + f(y) + ") scale(" + f(size) + ')">' + out + "</g>";
  },
  /* 2x2 repeat: turns[0..3] quarter turns for each block. Turning one block changes the big picture. */
  svg: function (id, turns, th, size) {
    var t = theme(th), i, body = "";
    size = size || 160;
    for (i = 0; i < 4; i++) body += Quilt.g(id, turns[i], th, (i % 2) * size / 2, Math.floor(i / 2) * size / 2, size / 2);
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + size + " " + size + '" role="img"><rect width="' + size + '" height="' + size + '" rx="10" fill="' + t.bg + '"/>' + body + "</svg>";
  }
};

/* ---------- 4. Gears: a pen in a gear rolling inside a ring (hypotrochoid) and rose curves ---------- */
var Gears = {
  gcd: gcd,
  turns: function (R, r) { return r / gcd(R, r); },      /* ring-laps before the line closes */
  lobes: function (R, r) { return R / gcd(R, r); },       /* points / loops around the ring */
  /* ring teeth R, gear teeth r (r < R), pen distance d (0 .. r). Scaled into the unit disc. */
  hypo: function (R, r, d, perTurn) {
    var n = Gears.turns(R, r), steps = Math.max(60, (perTurn || 180) * n), k = (R - r) / r, s = 1 / (R - r + d), out = [], i, t;
    for (i = 0; i <= steps; i++) { t = TAU * n * i / steps; out.push([s * ((R - r) * Math.cos(t) + d * Math.cos(k * t)), s * ((R - r) * Math.sin(t) - d * Math.sin(k * t))]); }
    return out;
  },
  petals: function (k) { return k % 2 ? k : 2 * k; },
  rose: function (k, steps) {
    var n = steps || 720, out = [], i, t, r, top = k % 2 ? PI : TAU;
    for (i = 0; i <= n; i++) { t = top * i / n; r = Math.cos(k * t); out.push([r * Math.cos(t), r * Math.sin(t)]); }
    return out;
  },
  trace: function (ctx, pts, upto, W, H, th) {
    var t = theme(th), i, m = Math.min(W, H) / 2 * 0.9, end = Math.min(pts.length - 1, upto == null ? pts.length - 1 : upto);
    ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.lineWidth = Math.max(1.5, m / 90);
    ctx.strokeStyle = t.c[0]; ctx.beginPath();
    for (i = 0; i <= end; i++) { if (i) ctx.lineTo(W / 2 + pts[i][0] * m, H / 2 + pts[i][1] * m); else ctx.moveTo(W / 2 + pts[0][0] * m, H / 2 + pts[0][1] * m); }
    ctx.stroke();
  }
};

/* ---------- strings: EN here, Spanish is DRAFT only (es-drafts-rest-patterns.json, for the aunt's review) ---------- */
var S = { en: {
  seedsTitle: "Seed head", seedsHint: "Turn the angle. Seeds fill the head best at the golden angle.", seedsArms: "{n} spirals one way, {m} the other.", seedsRays: "{n} straight rays",
  moonTitle: "Moon month", moonDay: "Day {n} of the moon's month", moonSouth: "Southern sky",
  quiltTitle: "Try a block", quiltHint: "Tap a block to turn it. Four turned blocks make a new picture.",
  b_ninepatch: "Nine patch", b_pinwheel: "Pinwheel", b_geese: "Flying geese", b_logcabin: "Log cabin", b_path: "Winding path",
  gearsTitle: "Gears", gearsHint: "Pick the ring and the gear. The pen draws until the line meets itself.", gearsLoop: "{n} points, closes after {m} laps", roseTitle: "Flower curve", rosePetals: "{n} petals"
} };

return { TH: TH, theme: theme, GOLDEN: GOLDEN, Seeds: Seeds, Moon: Moon, Quilt: Quilt, Gears: Gears, S: S, gcd: gcd };
});
/* rest-patterns-v226.js - Lamplight r106: Curator's Rest of Patterns upgrade pack (rest-patterns-kit.js, byte-for-byte below)
   wired into four Patterns screens. ES5, zero requests, no voices, no storage.
   1 Seed head: Grow a Fractal sunflower is redrawn with Seeds (full head, Fibonacci spiral colours); angle 90..150 with
     90 / 120 / golden 137.5 / 144 shortcuts; spirals or straight-rays sentence.
   2 Moon month: 30 tappable days under Moon-phase dusk, follows the existing Southern sky toggle.
   3 Try a block: five quilt blocks on My patterns, tap a block to turn it; works on a fresh profile.
   4 Gears + Flower curve: under Pattern Loom, draws slowly (at once with reduced motion).
   All new strings live in RP226_S (one table). Spanish: only the shipped moon phase names are used; new strings stay English. */

/* ======================= r106 app integration ======================= */
(function (root) {
"use strict";
var K = root.RestPatterns;
if (!K || root.RP226) return;

/* ---- one string table (Professor Pi wording tweaks are one-line edits here) ---- */
var RP226_S = {
  seedsTitle: "Seed head",
  seedsHint: "Turn the angle. Seeds fill the head best at the golden angle.",
  seedsArms: "{n} spirals one way, {m} the other.",
  seedsRays: "{n} straight rays",
  seedsRayOne: "1 straight ray",
  seedsAngle: "Angle",
  seedsA90: "90\u00b0", seedsA120: "120\u00b0", seedsGold: "Golden 137.5\u00b0", seedsA144: "144\u00b0",
  moonTitle: "Moon month",
  moonDay: "Day {n} of the moon's month",
  quiltTitle: "Try a block",
  quiltHint: "Tap a block to turn it. Four blocks together make a new picture.",
  quiltReset: "Start again",
  quiltSize: "Quilt size", quiltSym: "Symmetry", quiltFree: "Free", quiltMirror: "Mirror", quiltSpin: "Spin", quiltShuffle: "Shuffle",
  quiltFabric: "Fabric", quiltSwap: "Swap", quiltSwapped: "Swap the two fabrics",
  qpal_lantern: "Lantern", qpal_sage: "Sage", qpal_berry: "Berry", qpal_ocean: "Ocean",
  quiltCell: "row {r}, column {c}",
  quiltHintN: "Tap a block to turn it. {n} blocks together make a new picture.",
  quiltHintEs2: "Toca un bloque para girarlo. Cuatro bloques juntos forman una imagen nueva.",
  quiltHintEsN: "Toca un bloque para girarlo. {n} bloques juntos forman una imagen nueva.",
  b_ninepatch: "Nine patch", b_pinwheel: "Pinwheel", b_geese: "Flying geese", b_logcabin: "Log cabin", b_path: "Winding path",
  gearsTitle: "Gears",
  gearsHint: "Pick the ring and the gear. The pen draws until the line meets itself.",
  gearsLoop: "{n} points, closes after {m} laps",
  gearsLoopOne: "{n} points, closes after 1 lap",
  gearsRing: "Ring teeth", gearsGear: "Gear teeth", gearsPen: "Pen hole", gearsAgain: "Draw again",
  roseTitle: "Flower curve",
  rosePetals: "{n} petals",
  glassTitle: "Stained glass symmetry",
  glassHint: "Draw with your finger. Every line repeats around the middle like stained glass.",
  glassSym: "Symmetry",
  glassD5: "10\u00d7 star",
  glassD6: "12\u00d7 snowflake",
  glassD10: "20\u00d7 rosette",
  glassAgain: "Start again",
  glassAria: "Stained glass drawing. Each line you draw is repeated with {n}-fold mirror symmetry."
};
/* shipped moon phase names (moon.js PHASES), used unchanged */
var MOON_ES = ["Luna nueva", "Creciente", "Cuarto creciente", "Gibosa creciente", "Luna llena", "Gibosa menguante", "Cuarto menguante", "Menguante"];
var SUN = [1, 13, 21, 34, 55, 89, 144, 233, 377, 610, 987, 1597, 2584, 4181, 6765, 10946, 17711, 28657, 46368, 75025, 121393, 196418, 317811];
var AMIN = 90, AMAX = 150, GOLD = 137.5;

/* Spanish fill r132: Spanish for the r106 Rest of Patterns strings (drafts from es-drafts-rest-patterns.json, plus the later controls). */
var RP226_ES = {
  seedsTitle: "Cabeza de semillas",
  seedsHint: "Gira el \u00e1ngulo. Las semillas llenan mejor la cabeza con el \u00e1ngulo dorado.",
  seedsArms: "{n} espirales en un sentido, {m} en el otro.",
  seedsRays: "{n} rayos rectos",
  seedsRayOne: "1 rayo recto",
  seedsAngle: "\u00c1ngulo",
  seedsGold: "Dorado 137.5\u00b0",
  moonTitle: "Mes de la luna",
  moonDay: "D\u00eda {n} del mes de la luna",
  quiltTitle: "Prueba un bloque",
  quiltSize: "Tama\u00f1o de la colcha", quiltSym: "Simetr\u00eda", quiltFree: "Libre",
  quiltFabric: "Tela", quiltSwap: "Cambiar", quiltSwapped: "Cambiar las dos telas",
  qpal_berry: "Baya",
  quiltCell: "fila {r}, columna {c}",
  b_ninepatch: "Nueve cuadros", b_pinwheel: "Molinillo", b_geese: "Gansos volando", b_logcabin: "Caba\u00f1a de troncos", b_path: "Camino que serpentea",
  gearsTitle: "Engranajes",
  gearsHint: "Elige el aro y el engranaje. El l\u00e1piz dibuja hasta que la l\u00ednea se une con ella misma.",
  gearsLoop: "{n} puntas, se cierra despu\u00e9s de {m} vueltas",
  gearsLoopOne: "{n} puntas, se cierra despu\u00e9s de 1 vuelta",
  gearsRing: "Dientes del aro", gearsGear: "Dientes del engranaje", gearsPen: "Agujero del l\u00e1piz", gearsAgain: "Dibujar otra vez",
  roseTitle: "Curva de flor",
  rosePetals: "{n} p\u00e9talos",
  glassTitle: "Simetr\u00eda de vitral",
  glassHint: "Dibuja con tu dedo. Cada l\u00ednea se repite alrededor del centro como un vitral.",
  glassSym: "Simetr\u00eda",
  glassD5: "Estrella de 10\u00d7",
  glassD6: "Copo de nieve de 12\u00d7",
  glassD10: "Roset\u00f3n de 20\u00d7",
  glassAgain: "Empezar de nuevo",
  glassAria: "Dibujo de vitral. Cada l\u00ednea que dibujas se repite con simetr\u00eda de espejo de {n} partes."
};
function T(k, o) { var s = (isES() && RP226_ES[k]) || RP226_S[k] || k, p; if (o) for (p in o) s = s.split("{" + p + "}").join(String(o[p])); return s; }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function $(id) { return document.getElementById(id); }
function isES() { try { if (typeof LANG === "string" && LANG === "es") return true; } catch (e) {} try { return /^es/i.test(document.documentElement.lang || ""); } catch (e2) { return false; } }
function night() {
  try { if (typeof patNight === "function" && patNight()) return true; } catch (e) {}
  try { var b = document.body; if (b && (b.classList.contains("bedtime") || b.classList.contains("night76"))) return true; } catch (e2) {}
  return false;
}
function th() { return night() ? "night" : "day"; }
function reduced() {
  try { if (typeof patReduced === "function" && patReduced()) return true; } catch (e) {}
  try { if (typeof lampReduced73 === "function" && lampReduced73()) return true; } catch (e2) {}
  try { return !!(root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e3) { return false; }
}
function grow() { try { return (typeof PAT106 === "object" && PAT106 && PAT106.grow) || null; } catch (e) { return null; } }
function unit() { try { return typeof PAT106 === "object" && PAT106 ? PAT106.unit : null; } catch (e) { return null; } }
function redrawGrow() { try { if (typeof root.patGrowDraw106 === "function") root.patGrowDraw106(); } catch (e) {} }

/* ignore the tap that opened a screen (LESSONS): controls ignore clicks for a short moment after their screen opens */
var openedAt = { grow: 0, moon: 0, quilt: 0, loom: 0 };
function justOpened(u) { return Date.now() - openedAt[u] < 450; }

function css() {
  if ($("rp226css")) return;
  var s = document.createElement("style"); s.id = "rp226css";
  s.textContent =
    ".rp226{margin:16px auto 4px;max-width:560px;text-align:center}" +
    ".rp226 h3{margin:6px 0 4px}.rp226 p{margin:4px 0}" +
    ".rp226 .rp226-row{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;margin:8px 0}" +
    ".rp226 button,.rp226-seed button{min-width:48px;min-height:48px}" +
    ".rp226 button[aria-pressed=true],.rp226-seed button[aria-pressed=true],.rp226 .rp226-on{outline:3px solid #E6B454;outline-offset:1px}" +
    ".rp226 input[type=range],.rp226-seed input[type=range]{width:min(100%,320px);min-height:48px}" +
    ".rp226-seed{margin:10px auto 4px;max-width:560px;text-align:center}.rp226-seed p{margin:4px 0}" +
    ".rp226-stat{font-weight:600}" +
    ".rp226-mgrid{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;max-width:420px;margin:8px auto}" +
    ".rp226-mgrid button{padding:2px;min-width:0;min-height:44px;border-radius:12px;line-height:0;background:transparent;border:0}" +
    ".rp226-mgrid svg{width:100%;height:auto;display:block}" +
    ".rp226-qpick{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:8px 0}" +
    ".rp226-qpick button{width:76px;padding:4px 4px 6px;line-height:1.15;display:flex;flex-direction:column;align-items:center;gap:3px}" +
    ".rp226-qpick svg{width:100%;height:auto;display:block;border-radius:8px}" +
    ".rp226-qpick small{font-size:.78rem}" +
    ".rp226-q2{display:grid;grid-template-columns:1fr 1fr;gap:0;width:min(100%,300px);max-width:100%;margin:10px auto;border-radius:12px;overflow:hidden}" +
    ".rp226-q2 button{border:0;border-radius:0;padding:0;line-height:0;min-height:0;background:transparent}" +
    ".rp226-q2 svg{width:100%;height:auto;display:block}" +
    ".rp226-q2 button{min-width:0}" +
    ".rp226-qn3{width:min(100%,330px)}.rp226-qn4{width:min(100%,360px)}" +
    ".rp226-qtools{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center;margin:6px 0}" +
    ".rp226-qtools button{min-height:44px;padding:6px 12px;font-size:.92rem}" +
    ".rp226-sw{display:inline-flex;align-items:center;gap:6px;padding:6px 10px 6px 7px!important}" +
    ".rp226-sw i{display:inline-block;width:26px;height:26px;border-radius:50%;border:2px solid rgba(114,88,63,.55);background:linear-gradient(135deg,var(--a) 0 50%,var(--b) 50% 100%)}" +
    ".rp226-sw small{font-size:.82rem}" +
    /* r125 polish: bottom clearance under the Quilt Blocks card; on phones the control rows get equal side insets (stay centred) so the floating Home button (#fhome, x 10..54) never covers the left edge of Free / Lantern etc. at any scroll position */
    ".rp226[data-rp226-quilt]{padding-bottom:72px}" +
    "@media (max-width:700px){.rp226[data-rp226-quilt] .rp226-qtools{padding-left:44px;padding-right:44px;box-sizing:border-box}}" +
    /* r126: on 3x3 some blocks cannot make Mirror / Spin (Professor Pi audit); the button stays in place, softly dimmed */
    ".rp226-qtools button:disabled{opacity:.42;cursor:not-allowed;filter:saturate(.5)}" +
    ".rp226-twin{display:flex;flex-wrap:wrap;gap:14px;justify-content:center}" +
    ".rp226-twin>div{flex:1 1 240px;max-width:320px}" +
    ".rp226-twin canvas{width:100%;height:auto;display:block;border-radius:14px}" +
    ".rp226-ctl{display:flex;flex-direction:column;align-items:center;gap:0}" +
    "@media (min-width:900px){.rp226-mgrid{grid-template-columns:repeat(10,1fr);max-width:640px}}";
  (document.head || document.documentElement).appendChild(s);
}

/* ======================= 1. Seed head (Grow a Fractal sunflower) ======================= */
var famCache = {};
function sunN(d) { return SUN[Math.max(0, Math.min(SUN.length - 1, d | 0))]; }
function families(n, a) { var k = n + "|" + (+a).toFixed(2); if (!famCache[k]) famCache[k] = K.Seeds.families(Math.max(n, 60), a); return famCache[k]; }
function seedSentence(n, a) {
  var rays = K.Seeds.rays(a), fam;
  if (rays) return rays === 1 ? T("seedsRayOne") : T("seedsRays", { n: rays });
  fam = families(n, a);
  return T("seedsArms", { n: fam[0], m: fam[1] });
}
function seedActive(g) { return !!g && g.shape === "sunflower" && !g._rest; }
function view(g, W, H) { g = g || {}; return { vs: g._vs != null ? g._vs : 1, vx: g._vx != null ? g._vx : W / 2, vy: g._vy != null ? g._vy : H / 2 }; }
/* draw the seed head into ctx (already in canvas pixels). lit = number of first seeds to glow, or -1 */
function paintSeeds(ctx, W, H, g, n, litOnly, lit) {
  var t = K.theme(th()), a = +g.angle || GOLD, R = Math.min(W, H) / 2 * 0.94, c = K.Seeds.scale(n, R), p = K.Seeds.points(n, a, c),
      rays = K.Seeds.rays(a), k = rays ? 0 : families(n, a)[0], V = view(g, W, H), i, col, rad = Math.max(0.6, 0.8 * c), X, Y, m = Math.min(W, H);
  /* r107 (QA de92207): n = 1 (depth 0) put the single seed off-centre at r = c*sqrt(0.5) with c = R, a giant clipped circle.
     n = 1: one gentle seed at the centre. 2..12 (not reachable today, SUN starts 1, 13): spacing/size as for 13 seeds. n >= 13: unchanged. */
  if (n < 13) { c = K.Seeds.scale(13, R); p = K.Seeds.points(n, a, c); rad = Math.max(0.6, 0.8 * c); }
  var one = Math.max(4, Math.min(10, m * 0.03));
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (!litOnly) { ctx.globalAlpha = 1; ctx.fillStyle = t.bg; ctx.fillRect(0, 0, W, H); }
  ctx.setTransform(V.vs, 0, 0, V.vs, W / 2 - V.vx * V.vs, H / 2 - V.vy * V.vs);
  var count = litOnly ? Math.min(n, lit) : n;
  if (litOnly) { ctx.shadowColor = "rgba(230,180,84,0.9)"; ctx.shadowBlur = 6; }
  for (i = 0; i < count; i++) {
    if (litOnly) col = "#ffe7a6";
    else col = k ? t.c[(i % k) & 1 ? 2 : 0] : t.c[i % 3 === 0 ? 0 : 1 + (i & 1)];
    if (n <= 1) { X = W / 2; Y = H / 2; } else { X = W / 2 + p[i].x; Y = H / 2 + p[i].y; }
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(X, Y, n <= 1 ? (litOnly ? one * 1.15 : one) : litOnly ? Math.max(1, rad) * 1.15 : Math.max(1 / V.vs * 0.8, rad), 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
var painting = false;
function realCtx(cv) { return HTMLCanvasElement.prototype.getContext.call(cv, "2d"); }   /* v198 hands #patGrowCv a dummy context */
function paintGrow() {
  var g = grow(), cv = $("patGrowCv"), o, lit;
  if (painting || !cv || !seedActive(g) || unit() !== "grow") return;
  if (cv.offsetParent === null && cv.style.display === "none") return;
  painting = true;
  try {
    var n = sunN(g.depth | 0);
    paintSeeds(realCtx(cv), cv.width, cv.height, g, n, false, 0);
    cv.setAttribute("data-rp226-seeds", String(n)); cv.setAttribute("data-rp226-angle", String(+g.angle || GOLD));
    lastSig = snap(cv);
    o = $("v198lit");
    if (o) {
      lit = +o.getAttribute("data-v198-litlevel");
      var x = o.getContext("2d"); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, o.width, o.height);
      if (!isNaN(lit) && lit < (g.depth | 0)) paintSeeds(x, o.width, o.height, g, n, true, sunN(lit));
      else if (!isNaN(lit)) paintSeeds(x, o.width, o.height, g, n, true, n);
    }
  } catch (e) { root.__rp226err = String(e && e.stack || e); }
  painting = false;
}
function schedulePaint() {
  if (schedulePaint.q) return; schedulePaint.q = 1;
  var run = function () { schedulePaint.q = 0; paintGrow(); syncSeedUI(); };
  if (root.requestAnimationFrame) root.requestAnimationFrame(run); else setTimeout(run, 16);
  setTimeout(paintGrow, 60); setTimeout(paintGrow, 400);
}
function setAngle(a) {
  var g = grow(); if (!g) return;
  a = Math.max(AMIN, Math.min(AMAX, +a));
  if (Math.abs(a - GOLD) < 0.3) a = GOLD;
  g.angle = +a.toFixed(1);
  redrawGrow(); schedulePaint();
}
function seedUI() {
  var el = $("patterns"), g = grow(), cv = $("patGrowCv"), host, html, anchor;
  if (!el) return;
  host = el.querySelector("[data-rp226-seed]");
  if (!cv || !seedActive(g) || unit() !== "grow" || el.classList.contains("gm-mode-on")) { if (host) host.parentNode.removeChild(host); return; }
  if (!host) {
    host = document.createElement("section"); host.className = "rp226-seed"; host.setAttribute("data-rp226-seed", "1");
    host.setAttribute("aria-label", T("seedsTitle"));
  }
  anchor = el.querySelector("[data-v198tower]") || (cv.parentNode);
  if (host.previousElementSibling !== anchor || host.parentNode !== anchor.parentNode) anchor.parentNode.insertBefore(host, anchor.nextSibling);
  var a = +g.angle || GOLD, n = sunN(g.depth | 0);
  html = '<p class="soft">' + esc(T("seedsHint")) + "</p>" +
    '<div class="rp226-row"><label class="soft" for="rp226ang">' + esc(T("seedsAngle")) + ' <b data-rp226-angv>' + a.toFixed(1) + "\u00b0</b></label>" +
    '<input id="rp226ang" type="range" min="' + AMIN + '" max="' + AMAX + '" step="0.5" value="' + a + '"></div>' +
    '<div class="rp226-row">' + [[90, "seedsA90"], [120, "seedsA120"], [GOLD, "seedsGold"], [144, "seedsA144"]].map(function (p) {
      return '<button type="button" data-rp226-a="' + p[0] + '" aria-pressed="' + (Math.abs(a - p[0]) < 0.26 ? "true" : "false") + '">' + esc(T(p[1])) + "</button>";
    }).join("") + "</div>" +
    '<p class="rp226-stat" data-rp226-seedstat aria-live="polite">' + esc(seedSentence(n, a)) + "</p>";
  if (host._h !== html) {
    var sliding = document.activeElement && document.activeElement.id === "rp226ang" && host.contains(document.activeElement);
    if (sliding) { /* keep the slider alive while dragging: update text only */
      var av = host.querySelector("[data-rp226-angv]"), st = host.querySelector("[data-rp226-seedstat]");
      if (av) av.textContent = a.toFixed(1) + "\u00b0"; if (st) st.textContent = seedSentence(n, a);
      Array.prototype.forEach.call(host.querySelectorAll("[data-rp226-a]"), function (b) { b.setAttribute("aria-pressed", Math.abs(a - +b.getAttribute("data-rp226-a")) < 0.26 ? "true" : "false"); });
      return;
    }
    host._h = html; host.innerHTML = html;
    var rg = host.querySelector("#rp226ang");
    rg.oninput = function () { setAngle(this.value); };
    Array.prototype.forEach.call(host.querySelectorAll("[data-rp226-a]"), function (b) { b.onclick = function () { if (justOpened("grow")) return; setAngle(b.getAttribute("data-rp226-a")); }; });
  }
}
function syncSeedUI() { try { seedUI(); } catch (e) { root.__rp226err = String(e && e.stack || e); } }

/* v198 copies its finished picture onto #patGrowCv with drawImage (and redraws on pinch/zoom). Other modules
   (v203) wrap drawImage too and re-hook when their mark disappears, so wrapping drawImage here could recurse.
   Instead: while the sunflower is on screen, watch a few canvas pixels; if something else repainted, repaint ours. */
var watchRAF = 0;
function snap(cv) {
  try { var d = realCtx(cv).getImageData(0, 0, cv.width, cv.height).data, W = cv.width, H = cv.height, pts = [[2, 2], [W - 3, 3], [3, H - 3], [W - 3, H - 3], [W >> 1, 4], [4, H >> 1]], o = [], i, k;
    for (i = 0; i < pts.length; i++) { k = 4 * (pts[i][1] * W + pts[i][0]); o.push(d[k], d[k + 1], d[k + 2]); }
    var lit = $("v198lit"); o.push(lit ? lit.getAttribute("data-v198-litlevel") + ":" + lit.getAttribute("data-v198-litn") : "-");
    o.push(cv.width, cv.height); return o.join(",");
  } catch (e) { return ""; }
}
var lastSig = "";
function watch() {
  watchRAF = 0;
  var g = grow(), cv = $("patGrowCv");
  if (cv && seedActive(g) && unit() === "grow") {
    var s = snap(cv);
    if (s && s !== lastSig) { paintGrow(); lastSig = snap(cv); syncSeedUI(); }
    watchRAF = requestAnimationFrame(watch);
  }
}
function startWatch() { if (!watchRAF && root.requestAnimationFrame) watchRAF = requestAnimationFrame(watch); }

function wrapGrow() {
  ["patGrowDraw106", "patGrowDrawOn106", "patGrowTwist106", "patGrowSet106", "patGrowStep106"].forEach(function (nm) {
    var prev = root[nm];
    if (typeof prev !== "function" || prev._rp226) return;
    var f;
    if (nm === "patGrowDrawOn106") {
      f = function (cv, rec) {
        var r = prev.apply(this, arguments);
        try { if (cv && rec && cv.id !== "patGrowCv" && rec.shape === "sunflower" && !rec._rest) {
          var x = cv.getContext("2d"), W = cv.width, H = cv.height, t = K.theme(th());
          K.Seeds.draw(x, W, H, { n: 233, angle: +rec.angle || GOLD, theme: th(), arms: K.Seeds.rays(+rec.angle || GOLD) ? 0 : families(233, +rec.angle || GOLD)[0] });
        } } catch (e) {}
        return r;
      };
    } else if (nm === "patGrowTwist106") {
      f = function (d) {
        var g = grow(), before = g ? +g.angle || GOLD : GOLD, r = prev.apply(this, arguments);
        try { g = grow(); if (g && g.shape === "sunflower") { g.angle = +Math.max(AMIN, Math.min(AMAX, before - (+d) / 2)).toFixed(1); redrawGrow(); } } catch (e) {}
        schedulePaint(); startWatch(); return r;
      };
    } else {
      f = function () { var r = prev.apply(this, arguments); schedulePaint(); startWatch(); return r; };
    }
    f._rp226 = 1; f._lpPrev = prev; root[nm] = f;
  });
}

/* ======================= 2. Moon month ======================= */
var moonDay = null;
function south() { try { if (root.MoonDusk131 && typeof root.MoonDusk131.south === "function") return !!root.MoonDusk131.south(); } catch (e) {} try { return localStorage.getItem("lamp_south131") === "1"; } catch (e2) { return false; } }
function phaseName(ix) { return isES() ? MOON_ES[ix] : K.Moon.NAMES[ix]; }
function moonMonth() {
  var el = $("patterns"); if (!el || unit() !== "moon") return;
  var tog = $("moonSouth131"); if (!tog) return;
  var host = el.querySelector("[data-rp226-moon]");
  if (moonDay == null) moonDay = Math.min(29, Math.round(K.Moon.fracTonight(new Date()) * K.Moon.SYNODIC));
  if (!host) {
    host = document.createElement("section"); host.className = "rp226"; host.setAttribute("data-rp226-moon", "1");
    var h = '<h3>' + esc(T("moonTitle")) + '</h3><p class="rp226-stat" data-rp226-moonday aria-live="polite"></p><p data-rp226-moonname></p><div class="rp226-mgrid" data-rp226-mgrid></div>', i;
    host.innerHTML = h;
    var grid = host.querySelector("[data-rp226-mgrid]");
    for (i = 0; i < 30; i++) (function (d) { var b = document.createElement("button"); b.type = "button"; b.setAttribute("data-rp226-day", String(d)); b.onclick = function () { if (justOpened("moon")) return; moonDay = d; moonPaint(host); }; grid.appendChild(b); })(i);
  }
  var after = tog;
  if (host.previousElementSibling !== after) after.parentNode.insertBefore(host, after.nextSibling);
  moonPaint(host);
}
function moonPaint(host) {
  var s = south(), d, b, fr;
  host.querySelector("[data-rp226-moonday]").textContent = T("moonDay", { n: moonDay + 1 });
  fr = K.Moon.fracOfDay(moonDay);
  host.querySelector("[data-rp226-moonname]").textContent = phaseName(K.Moon.nameIndex(fr));
  host.setAttribute("data-rp226-south", s ? "1" : "0");
  var bs = host.querySelectorAll("[data-rp226-day]");
  for (d = 0; d < bs.length; d++) {
    b = bs[d]; fr = K.Moon.fracOfDay(d);
    var key = s ? "s" : "n";
    if (b.getAttribute("data-rp226-hemi") !== key) { b.innerHTML = K.Moon.svg(fr, { south: s, selected: false }); b.setAttribute("data-rp226-hemi", key); }
    b.setAttribute("aria-pressed", d === moonDay ? "true" : "false");
    b.setAttribute("aria-label", T("moonDay", { n: d + 1 }) + ", " + phaseName(K.Moon.nameIndex(fr)));
    var sv = b.querySelector("rect"); if (sv) { sv.setAttribute("stroke", d === moonDay ? "#E6B454" : "#4A3E55"); sv.setAttribute("stroke-width", d === moonDay ? "4" : "1.5"); }
  }
}

/* ======================= 3. Try a block (My patterns) =======================
   Quilt Blocks upgrade preview: grid sizes 2x2 / 3x3 / 4x4, Free / Mirror / Spin symmetry + Shuffle,
   four fabric palettes + Swap, soft Bedtime Glow tick. Each square keeps a rotation q (quarter turns clockwise)
   and a mirror flag f (1 = the block drawn flipped left-right), so mirrored copies are true reflections. */
var qid = "pinwheel", qn = 2, qturns = [0, 0, 0, 0], qflip = [0, 0, 0, 0], qsym = "free", qpal = "lantern", qswap = false;
var QPAL = {
  lantern: null,
  sage: { a: "#6E8B74", b: "#F7EFE0", c: "#D9A760" },
  berry: { a: "#9E4A5A", b: "#F6EBDC", c: "#E3B26B" },
  ocean: { a: "#2E5D6B", b: "#F2E4C8", c: "#D98C5F" }
};
var QPALS = ["lantern", "sage", "berry", "ocean"];
function quiltCols() {   /* [primary fabric, background fabric, log-cabin centre] */
  var t = K.theme(th()), p = QPAL[qpal], cols = p ? [p.a, p.b, p.c] : [t.c[0], t.bg === K.TH.night.bg ? "#2A2233" : "#FFF2D8", t.c[1]], x;
  if (qswap) { x = cols[0]; cols[0] = cols[1]; cols[1] = x; }
  return cols;
}
/* r127 (Ignacio via QA): Nine patch and Pinwheel look the same after every quarter turn, so tapping them changed nothing.
   On an odd turn q the Nine patch swaps its two fabrics (light-corner <-> dark-corner) and the Pinwheel is mirrored
   left-right (its swirl reverses). Every tap flips q by one, so every tap now visibly changes the block. */
function qOdd127(id, q) { return (id === "ninepatch" || id === "pinwheel") && ((q | 0) & 1) === 1; }
function quiltPieces(id, q, cols, flip) {
  var out = "", odd = qOdd127(id, q), swap = odd && id === "ninepatch", c;
  K.Quilt.pieces(id, q).forEach(function (pc) {
    c = swap && pc.c < 2 ? 1 - pc.c : pc.c;
    if (pc.arc) out += '<path d="' + K.Quilt.arcPath(pc.arc[0], pc.arc[1], pc.arc[2]) + '" fill="' + cols[c] + '" stroke="' + cols[c] + '" stroke-width=".006"/>';
    else out += '<path d="M' + pc.p.map(function (v) { return (Math.round(v[0] * 100) / 100) + " " + (Math.round(v[1] * 100) / 100); }).join("L") + 'Z" fill="' + cols[c] + '" stroke="' + cols[c] + '" stroke-width=".006"/>';
  });
  if (odd && id === "pinwheel") flip = !flip;   /* mirror drawn after the turn, same as the mirror flag f */
  return flip ? '<g transform="translate(1 0) scale(-1 1)">' + out + "</g>" : out;
}
function blockPic(id, q, size, flip) {
  var cols = quiltCols();
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + size + " " + size + '" aria-hidden="true"><rect width="' + size + '" height="' + size + '" rx="8" fill="' + cols[1] + '"/><g transform="scale(' + size + ')">' + quiltPieces(id, q, cols, flip) + "</g></svg>";
}
function qIdx(r, c) { return r * qn + c; }
function qSet(i, q, f) { qturns[i] = q & 3; qflip[i] = f ? 1 : 0; }
function qResetTurns() { var i; qturns = []; qflip = []; for (i = 0; i < qn * qn; i++) { qturns.push(0); qflip.push(0); } }
/* orientation maps on (q, f). Drawing = flip left-right if f, then turn q quarter turns clockwise. */
function oMh(q, f) { return [q & 3, f ? 0 : 1]; }                 /* mirror left-right: same turn, flip toggled (flip is drawn after the turn) */
function oR2(q, f) { return [(q + 2) & 3, f & 1]; }               /* half turn */
function oMv(q, f) { return [(q + 2) & 3, f ? 0 : 1]; }           /* mirror top-bottom */
function oCW(q, f) { return f ? (q + 3) & 3 : (q + 1) & 3; }      /* one visual quarter turn clockwise */
function qOrbit(k) {
  var r = Math.floor(k / qn), c = k % qn;
  return { k: k, h: qIdx(r, qn - 1 - c), v: qIdx(qn - 1 - r, c), d: qIdx(qn - 1 - r, qn - 1 - c), s1: qIdx(c, qn - 1 - r), s3: qIdx(qn - 1 - c, r) };
}
function qMirrorFrom(k) {   /* make the quilt mirror-symmetric (left-right and top-bottom) from square k */
  var o = qOrbit(k), q = qturns[k], f = qflip[k], t;
  if (o.h === k || o.v === k) {            /* square on a mirror line (odd grids): only turns; snap to a symmetric turn when the block has one */
    f = 0;
    if (o.h === k && o.v === k) f = 0;                                     /* centre square of an odd grid: turns freely (no block but Nine patch suits both mirrors) */
    else if (qid === "geese") { if (o.h === k && (q & 1)) q = (q + 1) & 3; if (o.v === k && !(q & 1)) q = (q + 1) & 3; }
    qSet(k, q, f);
  }
  q = qturns[k]; f = qflip[k];
  t = oMh(q, f); if (o.h !== k) qSet(o.h, t[0], t[1]);
  t = oMv(q, f); if (o.v !== k) qSet(o.v, t[0], t[1]);
  t = oR2(q, f); if (o.d !== k && o.d !== o.h && o.d !== o.v) qSet(o.d, t[0], t[1]);
}
function qSpinFrom(k) {   /* 4-way rotational symmetry from square k: (r,c)->t, (c,N-1-r)->t+1, (N-1-r,N-1-c)->t+2, (N-1-c,r)->t+3 */
  var o = qOrbit(k), q = qturns[k], f = qflip[k];
  if (o.s1 === k) return;   /* centre square of an odd grid stays as it is */
  /* r127: Nine patch and Pinwheel look the same after a quarter turn, but an odd q now swaps fabrics / reverses the swirl,
     so their quarter-turned copies must keep q's parity (a quarter turn keeps a nine-patch's colours and a pinwheel's swirl) */
  if (qid === "ninepatch" || qid === "pinwheel") { qSet(o.s1, q, f); qSet(o.d, q + 2, f); qSet(o.s3, q + 2, f); return; }
  qSet(o.s1, q + 1, f); qSet(o.d, q + 2, f); qSet(o.s3, q + 3, f);
}
/* r126 (Professor Pi audit of r125): on 3x3 the middle row/column sit on the mirror lines and the centre square on both,
   so Mirror only works for Nine patch, and the centre must look the same after a quarter turn, so Spin only works for
   Nine patch and Pinwheel. 2x2 and 4x4 suit every block; Free always works. */
function qCanSym(id, n, sym) {
  if (sym === "free" || n !== 3) return true;
  if (sym === "mirror") return id === "ninepatch";
  if (sym === "spin") return id === "ninepatch" || id === "pinwheel";
  return true;
}
function qFixSym() { if (!qCanSym(qid, qn, qsym)) qsym = "free"; }
function qSymBtn(sym, label) {
  return qBtn("data-rp226-qsym", sym, label, qsym === sym).replace("<button type=\"button\"", "<button type=\"button\"" + (qCanSym(qid, qn, sym) ? "" : " disabled aria-disabled=\"true\""));
}
function qSymmetrize() {
  var seen = {}, k, o, i, reps = [];
  if (qsym === "free") { for (k = 0; k < qturns.length; k++) qflip[k] = 0; return; }
  for (k = 0; k < qturns.length; k++) {
    if (seen[k]) continue;
    o = qOrbit(k);
    (qsym === "mirror" ? [o.k, o.h, o.v, o.d] : [o.k, o.s1, o.d, o.s3]).forEach(function (j) { seen[j] = 1; });
    reps.push(k);
  }
  for (i = 0; i < reps.length; i++) { qflip[reps[i]] = 0; if (qsym === "mirror") qMirrorFrom(reps[i]); else qSpinFrom(reps[i]); }
}
function qTap(k) {
  qturns[k] = oCW(qturns[k], qflip[k]);
  if (qsym === "mirror") qMirrorFrom(k); else if (qsym === "spin") qSpinFrom(k);
}
function qShuffle() {
  var k, o, seen = {}, reps = [];
  if (qsym === "free") { for (k = 0; k < qturns.length; k++) { qturns[k] = Math.floor(Math.random() * 4); qflip[k] = 0; } return; }
  for (k = 0; k < qturns.length; k++) {
    if (seen[k]) continue;
    o = qOrbit(k);
    (qsym === "mirror" ? [o.k, o.h, o.v, o.d] : [o.k, o.s1, o.d, o.s3]).forEach(function (j) { seen[j] = 1; });
    reps.push(k);
  }
  qResetTurns();
  for (k = 0; k < reps.length; k++) { qturns[reps[k]] = Math.floor(Math.random() * 4); if (qsym === "mirror") qMirrorFrom(reps[k]); else qSpinFrom(reps[k]); }
}
/* soft Bedtime Glow tick: a low-mid triangle pluck that drops in pitch, quieter at night, silent when sounds are off */
var qAC = null, qLastTick = 0;
function qSfxOn() { try { return typeof root.lampSfxOn73 === "function" ? !!root.lampSfxOn73() : true; } catch (e) { return true; } }
function qTick(soft) {
  if (!qSfxOn()) return;
  var now = Date.now(); if (now - qLastTick < 55) return; qLastTick = now;
  try {
    var C = root.AudioContext || root.webkitAudioContext, ctx = null;
    try { if (typeof root.ac === "function") ctx = root.ac(); } catch (e0) {}
    if (!ctx) { if (!C) return; if (!qAC) qAC = new C(); ctx = qAC; }
    if (ctx.state === "suspended") ctx.resume();
    var t = ctx.currentTime, nt = night(), peak = (nt ? 0.05 : 0.085) * (soft ? 0.7 : 1);
    var o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    o.type = "triangle"; o.frequency.setValueAtTime(soft ? 300 : 392, t); o.frequency.exponentialRampToValueAtTime(soft ? 220 : 262, t + 0.07);
    lp.type = "lowpass"; lp.frequency.setValueAtTime(nt ? 1100 : 1500, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
    o.connect(lp); lp.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.15);
    root.__rp226ticks = (root.__rp226ticks || 0) + 1;
  } catch (e) {}
}
function quiltBlock() {
  var el = $("patterns"); if (!el || unit() !== "quilt") return;
  var q = el.querySelector(".quilt130"); if (!q) return;
  var host = el.querySelector("[data-rp226-quilt]");
  if (!host) { host = document.createElement("section"); host.className = "rp226"; host.setAttribute("data-rp226-quilt", "1"); }
  var facts = el.querySelector(".quilt-facts138"), anchor = facts && facts.previousElementSibling === q ? facts : q;
  if (host.previousElementSibling !== anchor) anchor.parentNode.insertBefore(host, anchor.nextSibling);
  quiltPaint(host);
}
function qBtn(attr, val, label, on) { return '<button type="button" ' + attr + '="' + val + '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(label) + "</button>"; }
var QCOUNT_EN = { 4: "Four", 9: "Nine", 16: "Sixteen" }, QCOUNT_ES = { 4: "Cuatro", 9: "Nueve", 16: "Diecis\u00e9is" };
function qHint() {   /* r125 polish: the subtitle names how many blocks the chosen grid holds (2x2 four, 3x3 nine, 4x4 sixteen) */
  var n = qn * qn;
  if (isES()) return n === 4 ? T("quiltHintEs2") : T("quiltHintEsN", { n: QCOUNT_ES[n] || String(n) });
  return n === 4 ? T("quiltHint") : T("quiltHintN", { n: QCOUNT_EN[n] || String(n) });
}
function quiltPaint(host) {
  var ids = K.Quilt.IDS, j, h, cols = quiltCols(), r, c, sw, pc, t;
  qFixSym();
  h = "<h3>" + esc(T("quiltTitle")) + '</h3><p class="soft">' + esc(qHint()) + '</p><div class="rp226-qpick" role="group" aria-label="' + esc(T("quiltTitle")) + '">';
  for (j = 0; j < ids.length; j++) h += '<button type="button" data-rp226-block="' + ids[j] + '" aria-pressed="' + (ids[j] === qid ? "true" : "false") + '" aria-label="' + esc(T("b_" + ids[j])) + '">' + blockPic(ids[j], 0, 100) + "<small>" + esc(T("b_" + ids[j])) + "</small></button>";
  h += '</div><div class="rp226-qtools rp226-qsizes" role="group" aria-label="' + esc(T("quiltSize")) + '">';
  for (j = 2; j <= 4; j++) h += qBtn("data-rp226-qsize", j, j + "\u00d7" + j, qn === j);
  h += '</div><div class="rp226-q2 rp226-qn' + qn + '" data-rp226-q2 data-rp226-turns="' + qturns.join(",") + '" data-rp226-flips="' + qflip.join(",") + '" data-rp226-qid="' + qid + '" data-rp226-qn="' + qn + '" data-rp226-sym="' + qsym + '" data-rp226-pal="' + qpal + '" data-rp226-swap="' + (qswap ? 1 : 0) + '" style="grid-template-columns:repeat(' + qn + ',1fr);background:' + cols[1] + '">';
  for (j = 0; j < qn * qn; j++) {
    r = Math.floor(j / qn) + 1; c = (j % qn) + 1;
    h += '<button type="button" data-rp226-q="' + j + '" aria-label="' + esc(T("b_" + qid) + " " + (j + 1) + (qn > 2 ? ", " + T("quiltCell", { r: r, c: c }) : "")) + '">' + blockPic(qid, qturns[j], 100, qflip[j]) + "</button>";
  }
  h += '</div><div class="rp226-qtools" role="group" aria-label="' + esc(T("quiltSym")) + '">' +
    qSymBtn("free", T("quiltFree")) + qSymBtn("mirror", T("quiltMirror")) + qSymBtn("spin", T("quiltSpin")) +
    '<button type="button" data-rp226-qshuffle>' + esc(T("quiltShuffle")) + '</button><button type="button" data-rp226-qreset>' + esc(T("quiltReset")) + "</button></div>";
  h += '<div class="rp226-qtools" role="group" aria-label="' + esc(T("quiltFabric")) + '">';
  for (j = 0; j < QPALS.length; j++) {
    sw = QPALS[j]; t = K.theme(th());
    pc = QPAL[sw] ? [QPAL[sw].a, QPAL[sw].b] : [t.c[0], t.bg === K.TH.night.bg ? "#2A2233" : "#FFF2D8"];
    if (qswap) pc = [pc[1], pc[0]];
    h += '<button type="button" class="rp226-sw" data-rp226-qpal="' + sw + '" aria-pressed="' + (qpal === sw ? "true" : "false") + '" aria-label="' + esc(T("quiltFabric") + ": " + T("qpal_" + sw)) + '" style="--a:' + pc[0] + ";--b:" + pc[1] + '"><i aria-hidden="true"></i><small>' + esc(T("qpal_" + sw)) + "</small></button>";
  }
  h += '<button type="button" data-rp226-qswap aria-pressed="' + (qswap ? "true" : "false") + '" aria-label="' + esc(T("quiltSwapped")) + '">' + esc(T("quiltSwap")) + "</button></div>";
  if (host._h === h + th()) return;
  host._h = h + th(); host.innerHTML = h;
  Array.prototype.forEach.call(host.querySelectorAll("[data-rp226-block]"), function (b) { b.onclick = function () { if (justOpened("quilt")) return; qid = b.getAttribute("data-rp226-block"); qFixSym(); qSymmetrize(); qTick(true); quiltPaint(host); }; });
  Array.prototype.forEach.call(host.querySelectorAll("[data-rp226-q]"), function (b) { b.onclick = function () { if (justOpened("quilt")) return; qTap(+b.getAttribute("data-rp226-q")); qTick(false); quiltPaint(host); }; });
  Array.prototype.forEach.call(host.querySelectorAll("[data-rp226-qsize]"), function (b) { b.onclick = function () { if (justOpened("quilt")) return; var n = +b.getAttribute("data-rp226-qsize"); if (n !== qn) { qn = n; qResetTurns(); qFixSym(); qSymmetrize(); } qTick(true); quiltPaint(host); }; });
  Array.prototype.forEach.call(host.querySelectorAll("[data-rp226-qsym]"), function (b) { b.onclick = function () { if (justOpened("quilt")) return; if (b.disabled || !qCanSym(qid, qn, b.getAttribute("data-rp226-qsym"))) return; qsym = b.getAttribute("data-rp226-qsym"); qSymmetrize(); qTick(true); quiltPaint(host); }; });
  Array.prototype.forEach.call(host.querySelectorAll("[data-rp226-qpal]"), function (b) { b.onclick = function () { if (justOpened("quilt")) return; qpal = b.getAttribute("data-rp226-qpal"); qTick(true); quiltPaint(host); }; });
  host.querySelector("[data-rp226-qswap]").onclick = function () { if (justOpened("quilt")) return; qswap = !qswap; qTick(true); quiltPaint(host); };
  host.querySelector("[data-rp226-qshuffle]").onclick = function () { if (justOpened("quilt")) return; qShuffle(); qTick(false); quiltPaint(host); };
  host.querySelector("[data-rp226-qreset]").onclick = function () { if (justOpened("quilt")) return; qResetTurns(); qTick(true); quiltPaint(host); };
}

/* ======================= 4. Gears + Flower curve (Pattern Loom) ======================= */
var GS = { R: 8, r: 3, d: 80, k: 5 }, GH = {}, RH = {};
function gearsLoopText(R, r) { var m = K.Gears.turns(R, r), n = K.Gears.lobes(R, r); return m === 1 ? T("gearsLoopOne", { n: n }) : T("gearsLoop", { n: n, m: m }); }
function setupCanvas(cv) {
  var dpr = Math.min(2, root.devicePixelRatio || 1), s = 320;
  cv.width = s * dpr; cv.height = s * dpr;
  var c = cv.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { c: c, s: s };
}
function trace(hold, pts) {
  var t = K.theme(th()), n = pts.length, t0 = null, still = reduced();
  if (hold.raf) cancelAnimationFrame(hold.raf);
  function frame(now) {
    if (!hold.cv || !hold.cv.isConnected) { hold.raf = 0; return; }
    if (t0 === null) t0 = now;
    var u = still ? 1 : Math.min(1, (now - t0) / 4200), up = Math.floor(u * (n - 1));
    hold.c.fillStyle = t.bg; hold.c.fillRect(0, 0, hold.s, hold.s); K.Gears.trace(hold.c, pts, up, hold.s, hold.s, th());
    hold.cv.setAttribute("data-rp226-done", u < 1 ? "0" : "1");
    if (u < 1) hold.raf = requestAnimationFrame(frame); else hold.raf = 0;
  }
  if (still) frame(0); else hold.raf = requestAnimationFrame(frame);
}
function gearsSection() {
  var el = $("patterns"); if (!el || unit() !== "loom") return;
  var card = el.querySelector(".card") || el;
  var host = el.querySelector("[data-rp226-gears]");
  if (!host) {
    host = document.createElement("section"); host.className = "rp226"; host.setAttribute("data-rp226-gears", "1");
    host.innerHTML = "<h3>" + esc(T("gearsTitle")) + '</h3><p class="soft">' + esc(T("gearsHint")) + "</p>" +
      '<div class="rp226-twin"><div><canvas data-rp226-gear width="320" height="320" role="img" aria-label="' + esc(T("gearsTitle")) + '"></canvas><p class="rp226-stat" data-rp226-gearstat aria-live="polite"></p></div>' +
      '<div><canvas data-rp226-rose width="320" height="320" role="img" aria-label="' + esc(T("roseTitle")) + '"></canvas><p class="rp226-stat" data-rp226-rosestat aria-live="polite"></p></div></div>' +
      '<div class="rp226-row rp226-ctl"><label class="soft" for="rp226gR">' + esc(T("gearsRing")) + ' <b data-rp226-ringv></b></label><input id="rp226gR" type="range" min="4" max="12" step="1"></div>' +
      '<div class="rp226-row rp226-ctl"><label class="soft" for="rp226gr">' + esc(T("gearsGear")) + ' <b data-rp226-grv></b></label><input id="rp226gr" type="range" min="2" max="11" step="1"></div>' +
      '<div class="rp226-row rp226-ctl"><label class="soft" for="rp226gd">' + esc(T("gearsPen")) + ' <b data-rp226-gdv></b></label><input id="rp226gd" type="range" min="20" max="100" step="5"></div>' +
      '<div class="rp226-row"><button type="button" data-rp226-gagain>' + esc(T("gearsAgain")) + "</button></div>" +
      "<h3>" + esc(T("roseTitle")) + '</h3><div class="rp226-row" data-rp226-rosebtns></div>';
    var g1 = setupCanvas(host.querySelector("[data-rp226-gear]")), g2 = setupCanvas(host.querySelector("[data-rp226-rose]"));
    GH = { c: g1.c, s: g1.s, cv: host.querySelector("[data-rp226-gear]"), raf: 0 }; RH = { c: g2.c, s: g2.s, cv: host.querySelector("[data-rp226-rose]"), raf: 0 };
    ["rp226gR", "rp226gr", "rp226gd"].forEach(function (id) { host.querySelector("#" + id).oninput = function () {
      GS.R = +host.querySelector("#rp226gR").value; GS.r = +host.querySelector("#rp226gr").value; GS.d = +host.querySelector("#rp226gd").value; gearShow(host); }; });
    host.querySelector("[data-rp226-gagain]").onclick = function () { if (justOpened("loom")) return; gearShow(host); };
    host._theme = th();
    card.appendChild(host);
    gearShow(host); roseShow(host);
    return;
  }
  if (host.parentNode !== card) card.appendChild(host);
  if (host._theme !== th()) { host._theme = th(); gearShow(host); roseShow(host); quiltThemeRefresh(); }
}
function gearShow(host) {
  GS.r = Math.max(2, Math.min(GS.r, GS.R - 1));
  var d = GS.r * GS.d / 100, pts = K.Gears.hypo(GS.R, GS.r, d, 160);
  host.querySelector("#rp226gR").value = GS.R; host.querySelector("#rp226gr").max = GS.R - 1; host.querySelector("#rp226gr").value = GS.r; host.querySelector("#rp226gd").value = GS.d;
  host.querySelector("[data-rp226-ringv]").textContent = GS.R; host.querySelector("[data-rp226-grv]").textContent = GS.r; host.querySelector("[data-rp226-gdv]").textContent = GS.d + "%";
  host.querySelector("[data-rp226-gearstat]").textContent = gearsLoopText(GS.R, GS.r);
  trace(GH, pts);
}
function roseShow(host) {
  var h = "", j, box = host.querySelector("[data-rp226-rosebtns]");
  for (j = 2; j <= 7; j++) h += '<button type="button" data-rp226-k="' + j + '" aria-pressed="' + (j === GS.k ? "true" : "false") + '" aria-label="' + esc(T("rosePetals", { n: K.Gears.petals(j) })) + '">' + j + "</button>";
  box.innerHTML = h;
  Array.prototype.forEach.call(box.children, function (b) { b.onclick = function () { if (justOpened("loom")) return; GS.k = +b.getAttribute("data-rp226-k"); roseShow(host); }; });
  host.querySelector("[data-rp226-rosestat]").textContent = T("rosePetals", { n: K.Gears.petals(GS.k) });
  trace(RH, K.Gears.rose(GS.k, 720));
}
function quiltThemeRefresh() { var q = document.querySelector("#patterns [data-rp226-quilt]"); if (q) { q._h = null; quiltPaint(q); } }


/* ======================= Wave 1 polish 4.3: Stained glass symmetry painting (Pattern Loom) =======================
   Dihedral D_n stamping: n = 5 (10x star), 6 (12x snowflake), 10 (20x Penrose rosette). Strokes are kept as points in
   unit coordinates (radius 1 = the glass radius), so the picture survives resize, theme and symmetry changes. */
var GL = { n: 6, strokes: [], cur: null, drawn: false, guide: 1, fade: 0, cv: null, host: null };
var GLASS_COLS = { day: ["#855A00", "#A5482F", "#3F6B5A", "#4B4A8A"], night: ["#E6B454", "#D98B6A", "#7FBF9F", "#9C9AE6"], hc: ["#FFE14D", "#FFFFFF", "#7FDBFF", "#FF9CEE"] };
function glassHC() { try { return /contrast/i.test(document.documentElement.getAttribute("data-look-theme") || ""); } catch (e) { return false; } }
function glassTheme() { return glassHC() ? "hc" : (night() ? "night" : "day"); }
function stampDihedral(cx, cy, x, y, n, drawFn) {
  var px = x - cx, py = y - cy, k, ang, c, s;
  for (k = 0; k < n; k++) {
    ang = (Math.PI * 2 * k) / n;
    c = Math.cos(ang); s = Math.sin(ang);
    drawFn(cx + c * px - s * py, cy + s * px + c * py, k, 0); /* rotation */
    drawFn(cx + c * px + s * py, cy + s * px - c * py, k, 1); /* mirror reflection */
  }
}
function glassSize() {
  var cv = GL.cv, css = Math.round(cv.getBoundingClientRect().width) || 320, dpr = Math.min(2, root.devicePixelRatio || 1);
  if (cv.width !== Math.round(css * dpr)) { cv.width = cv.height = Math.round(css * dpr); }
  return cv.width;
}
function glassPaint() {
  var cv = GL.cv; if (!cv || !cv.isConnected) return;
  var W = glassSize(), c = cv.getContext("2d"), th = glassTheme(), bg = th === "hc" ? "#000000" : K.theme(th === "night" ? "night" : "day").bg;
  var cols = GLASS_COLS[th], cx = W / 2, cy = W / 2, R = W * 0.47, n = GL.n, k, a, all, si, pts;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = bg; c.fillRect(0, 0, W, W);
  c.lineWidth = Math.max(2, W * 0.006); c.strokeStyle = th === "day" ? "#2F2A24" : (th === "hc" ? "#FFFFFF" : "#4A3E55");
  c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.stroke();
  /* faint radial guide spokes: the n mirror lines give 2n spokes, opacity 0.14, fading once the child draws */
  if (GL.guide > 0.002) {
    c.save(); c.globalAlpha = 0.14 * GL.guide; c.strokeStyle = th === "day" ? "#2F2A24" : (th === "hc" ? "#FFFFFF" : "#F6ECD8");
    c.lineWidth = Math.max(1, W * 0.003); c.beginPath();
    for (k = 0; k < 2 * n; k++) { a = Math.PI * k / n; c.moveTo(cx, cy); c.lineTo(cx + R * Math.cos(a), cy + R * Math.sin(a)); }
    c.stroke(); c.restore();
  }
  c.save(); c.beginPath(); c.arc(cx, cy, R - c.lineWidth, 0, Math.PI * 2); c.clip();
  all = GL.strokes.concat(GL.cur ? [GL.cur] : []);
  c.lineCap = "round"; c.lineJoin = "round"; c.lineWidth = Math.max(2.5, W * 0.011);
  for (si = 0; si < all.length; si++) {
    pts = all[si].p; c.strokeStyle = cols[all[si].c % cols.length];
    for (k = 0; k < n; k++) {
      a = (Math.PI * 2 * k) / n;
      [0, 1].forEach(function (mir) {
        var cs = Math.cos(a), sn = Math.sin(a), i, x, y, qx = 0, qy = 0;
        c.beginPath();
        for (i = 0; i < pts.length; i++) {
          x = pts[i][0]; y = pts[i][1];
          if (mir) { qx = cs * x + sn * y; qy = sn * x - cs * y; } else { qx = cs * x - sn * y; qy = sn * x + cs * y; }
          qx = cx + qx * R; qy = cy + qy * R;
          if (i === 0) c.moveTo(qx, qy); else c.lineTo(qx, qy);
        }
        if (pts.length === 1) c.lineTo(qx + 0.01, qy);
        c.stroke();
      });
    }
  }
  c.restore();
}
function glassFade() {
  if (GL.fade) return;
  if (reduced()) { GL.guide = 0; glassPaint(); return; }
  var t0 = null, g0 = GL.guide;
  function f(now) {
    if (t0 === null) t0 = now;
    var u = Math.min(1, (now - t0) / 1400);
    GL.guide = g0 * (1 - u * u * (3 - 2 * u)); glassPaint();
    if (u < 1 && GL.cv && GL.cv.isConnected) GL.fade = requestAnimationFrame(f); else { GL.fade = 0; GL.guide = 0; }
  }
  GL.fade = requestAnimationFrame(f);
}
function glassPt(ev) {
  var r = GL.cv.getBoundingClientRect(), R = r.width * 0.47;
  return [(ev.clientX - r.left - r.width / 2) / R, (ev.clientY - r.top - r.height / 2) / R];
}
function glassBind(cv) {
  cv.style.touchAction = "none";
  cv.addEventListener("pointerdown", function (ev) {
    if (ev.button != null && ev.button > 0) return;
    ev.preventDefault();
    try { cv.setPointerCapture(ev.pointerId); } catch (e) {}
    GL.cur = { p: [glassPt(ev)], c: GL.strokes.length };
    if (!GL.drawn) { GL.drawn = true; glassFade(); } else glassPaint();
  });
  cv.addEventListener("pointermove", function (ev) {
    if (!GL.cur) return;
    var p = glassPt(ev), q = GL.cur.p[GL.cur.p.length - 1];
    if (Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) < 0.004) return;
    GL.cur.p.push(p); glassPaint();
  });
  function up() { if (!GL.cur) return; GL.strokes.push(GL.cur); GL.cur = null; if (GL.strokes.length > 60) GL.strokes.shift(); glassPaint(); }
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
}
function glassSyncButtons(host) {
  Array.prototype.forEach.call(host.querySelectorAll("[data-rp226-glass-n]"), function (b) {
    b.setAttribute("aria-pressed", +b.getAttribute("data-rp226-glass-n") === GL.n ? "true" : "false");
  });
  if (GL.cv) GL.cv.setAttribute("aria-label", T("glassAria", { n: 2 * GL.n }));
}
function glassSection() {
  var el = $("patterns"); if (!el || unit() !== "loom") return;
  var card = el.querySelector(".card") || el;
  var host = el.querySelector("[data-rp226-glass]");
  if (!host) {
    host = document.createElement("section"); host.className = "rp226"; host.setAttribute("data-rp226-glass", "1");
    host.innerHTML = "<h3>" + esc(T("glassTitle")) + '</h3><p class="soft">' + esc(T("glassHint")) + "</p>" +
      '<canvas data-rp226-glasscv width="640" height="640" role="img" style="display:block;width:min(100%,360px);aspect-ratio:1;height:auto;margin:8px auto;border-radius:50%;cursor:crosshair"></canvas>' +
      '<div class="rp226-row" role="group" aria-label="' + esc(T("glassSym")) + '">' +
      [[5, "glassD5"], [6, "glassD6"], [10, "glassD10"]].map(function (p) {
        return '<button type="button" data-rp226-glass-n="' + p[0] + '" title="' + esc(T(p[1])) + '">' + esc(T(p[1])) + "</button>";
      }).join("") + "</div>" +
      '<div class="rp226-row"><button type="button" data-rp226-glass-clear>' + esc(T("glassAgain")) + "</button></div>";
    card.appendChild(host);
    GL.cv = host.querySelector("[data-rp226-glasscv]"); GL.host = host;
    glassBind(GL.cv);
    Array.prototype.forEach.call(host.querySelectorAll("[data-rp226-glass-n]"), function (b) {
      b.onclick = function () { if (justOpened("loom")) return; GL.n = +b.getAttribute("data-rp226-glass-n"); glassSyncButtons(host); glassPaint(); };
    });
    host.querySelector("[data-rp226-glass-clear]").onclick = function () {
      if (justOpened("loom")) return;
      GL.strokes = []; GL.cur = null; GL.drawn = false;
      if (GL.fade) { cancelAnimationFrame(GL.fade); GL.fade = 0; }
      GL.guide = 1; glassPaint();
    };
    if (!host._rsz) { host._rsz = 1; root.addEventListener("resize", function () { glassPaint(); }); }
  }
  if (host.parentNode !== card) card.appendChild(host);
  GL.cv = host.querySelector("[data-rp226-glasscv]"); GL.host = host;
  host._theme = glassTheme();
  glassSyncButtons(host); glassPaint();
}

/* ======================= wiring ======================= */
function syncAll() {
  css(); wrapGrow();
  var u = unit();
  try { if (u === "grow") { syncSeedUI(); paintGrow(); } else { var s = document.querySelector("#patterns [data-rp226-seed]"); if (s) s.parentNode.removeChild(s); } } catch (e) {}
  try { if (u === "moon") moonMonth(); } catch (e2) { root.__rp226err = String(e2); }
  try { if (u === "quilt") quiltBlock(); } catch (e3) { root.__rp226err = String(e3); }
  try { if (u === "loom") gearsSection(); } catch (e4) { root.__rp226err = String(e4); }
  try { if (u === "loom") glassSection(); } catch (e5) { root.__rp226err = String(e5); }
  try { if (u === "loom" && GL.host && GL.host._theme !== glassTheme()) { GL.host._theme = glassTheme(); glassPaint(); } } catch (e6) {}
}
var pending = 0;
function later() { if (pending) return; pending = 1; setTimeout(function () { pending = 0; syncAll(); }, 0); }
function wrapOpen() {
  ["patOpen106", "loomOpen181", "renderMoon131"].forEach(function (nm) {
    var prev = root[nm];
    if (typeof prev !== "function" || prev._rp226open) return;
    var f = function (u) {
      var r = prev.apply(this, arguments);
      try {
        if (nm === "patOpen106") { if (u === "grow" || u === "moon" || u === "quilt") openedAt[u] = Date.now(); }
        else if (nm === "loomOpen181") openedAt.loom = Date.now();
      } catch (e) {}
      later(); setTimeout(syncAll, 120); setTimeout(syncAll, 600);
      return r;
    };
    f._rp226open = 1; f._lpPrev = prev;
    for (var k in prev) { try { if (!(k in f)) f[k] = prev[k]; } catch (e2) {} }
    root[nm] = f;
  });
}
function install() {
  css(); wrapGrow(); wrapOpen();
  var el = $("patterns");
  if (el && !el._rp226obs && typeof MutationObserver === "function") {
    el._rp226obs = new MutationObserver(function () { later(); });
    el._rp226obs.observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  }
  /* late lazy scripts (grow-modes) may wrap Grow later: re-wrap a few times */
  [500, 1500, 4000].forEach(function (ms) { setTimeout(function () { wrapGrow(); wrapOpen(); }, ms); });
  syncAll();
}
root.RP226 = { glass: GL, stampDihedral: stampDihedral, glassPaint: glassPaint, S: RP226_S, seedSentence: seedSentence, gearsLoopText: gearsLoopText, sync: syncAll, version: 226 };
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", install); else install();
root.addEventListener("load", function () { install(); });
})(typeof window !== "undefined" ? window : this);

/* ======================= Grow a Fractal: max-step zoom hint (r127) =======================
   When a seed reaches its last step, show a small friendly note under #patGrowMsg that
   points to the look-closer gestures on this canvas (pinch / drag, scroll wheel on a computer)
   and to the Zoom a Fractal card on the Patterns hub. The note is a separate element, so the
   existing cap line (and numbers-fix sunflower text) stays as it is. It follows the cap line:
   shown only on the Grow screen while #patGrowMsg shows "That is as far as this seed grows."
   (EN or ES), hidden again on Reset, shape switch, or when zooming lets the seed grow on.
   EN/ES inline only; lang/es.json untouched. */
(function (root) {
  "use strict";
  var MARK = "_lpGrowMaxHint127";
  if (root[MARK]) return;
  root[MARK] = 1;
  var CAPS = ["That is as far as this seed grows.", "Hasta aquí llega esta semilla."];
  var TXT = {
    en: "All grown for now! Pinch or drag the picture to look closer, or try Zoom a Fractal on the Patterns page.",
    es: "¡Ya creció todo por ahora! Pellizca o arrastra el dibujo para mirar más de cerca, o prueba Acercar un fractal en la página de Patrones."
  };
  function $(id) { return document.getElementById(id); }
  function isES() { try { if (typeof LANG === "string" && LANG === "es") return true; } catch (e) {} try { return /^es/i.test(document.documentElement.lang || ""); } catch (e2) { return false; } }
  function inGrow() { try { return typeof PAT106 === "object" && PAT106 && PAT106.unit === "grow"; } catch (e) { return false; } }
  function css() {
    if ($("rp226MaxHintCss")) return;
    var s = document.createElement("style"); s.id = "rp226MaxHintCss";
    s.textContent =
      "#patterns .rp226-maxhint{max-width:30rem;margin:6px auto 8px;padding:8px 14px;border-radius:16px;border:2px solid rgba(230,180,84,.75);background:var(--card,#fffdf8);color:var(--ink,#2f2a24);font-size:.92rem;line-height:1.35;text-align:center;box-sizing:border-box;overflow-wrap:anywhere}" +
      "#patterns .rp226-maxhint[hidden]{display:none!important}" +
      "html[data-look-theme=contrast] #patterns .rp226-maxhint{border-color:var(--ink,#000);border-width:3px}";
    (document.head || document.documentElement).appendChild(s);
  }
  function note() {
    var msg = $("patGrowMsg"); if (!msg || !msg.parentNode) return null;
    var el = document.getElementById("rp226MaxHint");
    if (!el) {
      el = document.createElement("p"); el.id = "rp226MaxHint"; el.className = "rp226-maxhint";
      el.setAttribute("data-rp226-maxhint", "1"); el.setAttribute("role", "status"); el.setAttribute("aria-live", "polite");
      el.hidden = true;
    }
    var anchor = msg.nextSibling;
    if (el.parentNode !== msg.parentNode || msg.nextSibling !== el) msg.parentNode.insertBefore(el, anchor === el ? el.nextSibling : anchor);
    return el;
  }
  function atMax() {
    if (!inGrow()) return false;
    var host = $("patterns"); if (!host || host.classList.contains("gm-mode-on")) return false;
    var msg = $("patGrowMsg"); if (!msg) return false;
    var tx = String(msg.textContent || ""), i;
    for (i = 0; i < CAPS.length; i++) if (tx.indexOf(CAPS[i]) >= 0) return true;
    return false;
  }
  var busy = 0;
  function sync() {
    if (busy) return; busy = 1;
    try {
      var on = atMax();
      var el = on ? note() : document.getElementById("rp226MaxHint");
      if (!el) return;
      if (on) {
        css();
        var want = isES() ? TXT.es : TXT.en;
        if (el.textContent !== want) el.textContent = want;
        if (el.hidden) el.hidden = false;
      } else if (!el.hidden) el.hidden = true;
    } catch (e) {} finally { busy = 0; }
  }
  var queued = 0;
  function later() { if (queued) return; queued = 1; setTimeout(function () { queued = 0; sync(); }, 0); }
  function install() {
    var host = $("patterns");
    if (host && !host._rp226MaxHintObs && typeof MutationObserver === "function") {
      host._rp226MaxHintObs = new MutationObserver(later);
      host._rp226MaxHintObs.observe(host, { childList: true, subtree: true, characterData: true });
    }
    sync();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", install); else install();
  root.addEventListener("load", function () { install(); setTimeout(install, 800); });
  root.RP226MaxHint = { sync: sync, text: TXT };
})(typeof window !== "undefined" ? window : this);

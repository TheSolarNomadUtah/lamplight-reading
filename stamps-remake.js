/* Lamplight Paint stamp remakes — preview wrap.
 * Bundles Art Director drop-in (Council pass v2) plus the app hook.
 * Local preview only. Do not ship until Ignacio OKs it in Builder's chat.
 * No service-worker bump. Loads after v199.js.
 */
/* Lamplight Paint stamp remakes — drop-in for STAMP101 (v101-art.js).
 * Council pass (v2). Preview only. Do not paste this into reading-app
 * until Ignacio OKs it in Builder's chat.
 *
 * Each function has the live signature (x, c, s):
 *   x = CanvasRenderingContext2D (fillStyle already set)
 *   c = [cx, cy]  — button preview uses [22, 22]
 *   s = size      — button preview uses 12; canvas uses PT.size * 2.2 * dpr
 *
 * Recommended picks (keep existing ids unless noted):
 *   STAMP101.bird     = birdA        // remake, Council fixes
 *   STAMP101.lamp     = lampA        // remake, still A, not B
 *   STAMP101.tree     = treeB        // remake as a 3-tier pine, unchanged from v1
 *   STAMP101.mushroom = mushroomB    // swap for cloud
 *     and in v101.js change PSTAMP_IDS101 'cloud' → 'mushroom'
 *
 * Spanish: the English label is "Mushroom". "Hongo" is a draft only.
 * Spanish is frozen — do not add a translation until Ignacio unfreezes it.
 *
 * Near-paper keyline
 * ------------------
 * On day paper, cream, white, and other pale tints (Sunset sand/gold,
 * Ocean foam/ice, Garden mist) sit under 2:1 contrast with #fffdf8, so
 * the stamp and any cutout nearly vanish. The live paintStamp already
 * sets fillStyle and strokeStyle to PT.col, but the stamp functions
 * only fill, so a stroke never appears.
 *
 * The app can support a thin darker keyline without changing how
 * ordinary tints look. In paintStamp (v101.js, around lines 504-513),
 * and in the 44 px button preview, before calling the stamp function:
 *
 *   var paper = (typeof paintNightSoft101 === 'function' && paintNightSoft101())
 *     ? '#0d0f1a' : '#fffdf8';
 *   x._stampKeyline = stampNearPaperKeyline(PT.col, paper); // or null
 *   fn(x, q, s);
 *   delete x._stampKeyline;
 *
 * Do not set a keyline on the button preview (white-on-dark and
 * black-on-gold already contrast). stampNearPaperKeyline and the
 * fill-then-optional-stroke helper are in this file.
 *
 * The other option is to skip those pale swatches when the Stamp tool
 * is in use, and leave brushes able to use them. Both are shown on
 * the review sheet.
 *
 * Alts included: butterflyB, lampB, cloudA, treeA.
 */
(function (root) {
  'use strict';

  function X(c, s, a) { return c[0] + a * s; }
  function Y(c, s, a) { return c[1] + a * s; }
  function ellipse(x, cx, cy, rx, ry, rot) {
    x.ellipse(cx, cy, rx, ry, rot || 0, 0, Math.PI * 2);
  }

  function _lin(c) {
    c = c / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  }
  function luminance(hex) {
    hex = String(hex).replace('#', '');
    if (hex.length === 3) hex = hex[0]+hex[0]+hex[1]+hex[1]+hex[2]+hex[2];
    if (hex.length !== 6) return 0;
    var r = parseInt(hex.slice(0, 2), 16),
        g = parseInt(hex.slice(2, 4), 16),
        b = parseInt(hex.slice(4, 6), 16);
    return 0.2126 * _lin(r) + 0.7152 * _lin(g) + 0.0722 * _lin(b);
  }
  function contrastRatio(a, b) {
    var L1 = luminance(a), L2 = luminance(b), hi = Math.max(L1, L2), lo = Math.min(L1, L2);
    return (hi + 0.05) / (lo + 0.05);
  }
  /** Return an ink (day) or cream (night) keyline, or null if the tint already contrasts. */
  function stampNearPaperKeyline(col, paper, minRatio) {
    if (contrastRatio(col, paper) >= (minRatio || 2)) return null;
    return luminance(paper) > 0.5 ? '#72583F' : '#E8D4B0';
  }

  function fillStamp(x, evenodd) {
    if (evenodd) x.fill('evenodd');
    else x.fill();
    if (x._stampKeyline) {
      var prev = x.strokeStyle, prevW = x.lineWidth;
      x.strokeStyle = x._stampKeyline;
      x.lineJoin = 'round';
      x.lineCap = 'round';
      x.lineWidth = Math.max(prevW || 1, 1.25);
      x.stroke();
      x.strokeStyle = prev;
      x.lineWidth = prevW;
    }
  }

  function birdA(x, c, s) {
    var m = X.bind(null, c, s), n = Y.bind(null, c, s);
    x.beginPath();
    x.moveTo(m(1.22), n(-0.04));
    x.lineTo(m(0.74), n(-0.30));
    x.quadraticCurveTo(m(0.58), n(-0.58), m(0.36), n(-0.60));
    x.quadraticCurveTo(m(0.20), n(-0.46), m(0.10), n(-0.22));
    x.quadraticCurveTo(m(-0.06), n(-0.78), m(-0.22), n(-0.92));
    x.quadraticCurveTo(m(-0.40), n(-0.70), m(-0.48), n(-0.28));
    x.quadraticCurveTo(m(-0.76), n(-0.46), m(-1.12), n(-0.30));
    x.lineTo(m(-0.80), n(-0.02));
    x.lineTo(m(-1.14), n(0.22));
    x.quadraticCurveTo(m(-0.70), n(0.14), m(-0.46), n(0.16));
    x.quadraticCurveTo(m(-0.18), n(0.48), m(0.16), n(0.46));
    x.quadraticCurveTo(m(0.48), n(0.36), m(0.68), n(0.12));
    x.lineTo(m(0.74), n(0.08));
    x.closePath();
    fillStamp(x);
  }

  function butterflyB(x, c, s) {
    var m = X.bind(null, c, s), n = Y.bind(null, c, s);
    x.beginPath();
    x.moveTo(m(-0.06), n(-0.08));
    x.bezierCurveTo(m(-0.18), n(-0.72), m(-0.72), n(-0.78), m(-0.92), n(-0.28));
    x.bezierCurveTo(m(-0.88), n(0.02), m(-0.42), n(0.08), m(-0.06), n(0.08));
    x.closePath();
    x.moveTo(m(0.06), n(-0.08));
    x.bezierCurveTo(m(0.18), n(-0.72), m(0.72), n(-0.78), m(0.92), n(-0.28));
    x.bezierCurveTo(m(0.88), n(0.02), m(0.42), n(0.08), m(0.06), n(0.08));
    x.closePath();
    x.moveTo(m(-0.06), n(0.06));
    x.bezierCurveTo(m(-0.22), n(0.10), m(-0.62), n(0.22), m(-0.58), n(0.62));
    x.bezierCurveTo(m(-0.40), n(0.82), m(-0.12), n(0.55), m(-0.04), n(0.28));
    x.closePath();
    x.moveTo(m(0.06), n(0.06));
    x.bezierCurveTo(m(0.22), n(0.10), m(0.62), n(0.22), m(0.58), n(0.62));
    x.bezierCurveTo(m(0.40), n(0.82), m(0.12), n(0.55), m(0.04), n(0.28));
    x.closePath();
    x.moveTo(m(0), n(-0.42));
    x.bezierCurveTo(m(0.11), n(-0.42), m(0.12), n(0.10), m(0.10), n(0.48));
    x.bezierCurveTo(m(0.04), n(0.62), m(-0.04), n(0.62), m(-0.10), n(0.48));
    x.bezierCurveTo(m(-0.12), n(0.10), m(-0.11), n(-0.42), m(0), n(-0.42));
    x.closePath();
    x.moveTo(m(-0.02), n(-0.40));
    x.quadraticCurveTo(m(-0.18), n(-0.72), m(-0.36), n(-0.88));
    x.lineTo(m(-0.30), n(-0.92));
    x.quadraticCurveTo(m(-0.10), n(-0.70), m(0.04), n(-0.40));
    x.closePath();
    x.moveTo(m(0.02), n(-0.40));
    x.quadraticCurveTo(m(0.18), n(-0.72), m(0.36), n(-0.88));
    x.lineTo(m(0.30), n(-0.92));
    x.quadraticCurveTo(m(0.10), n(-0.70), m(-0.04), n(-0.40));
    x.closePath();
    ellipse(x, m(-0.36), n(-0.90), 0.07 * s, 0.07 * s, 0);
    ellipse(x, m(0.36), n(-0.90), 0.07 * s, 0.07 * s, 0);
    fillStamp(x);
  }

  function _ring(x, cx, cy, ro, ri) {
    x.beginPath();
    x.arc(cx, cy, ro, 0, Math.PI * 2);
    x.arc(cx, cy, ri, 0, Math.PI * 2, true);
    fillStamp(x, true);
  }

  function lampA(x, c, s) {
    var m = X.bind(null, c, s), n = Y.bind(null, c, s);
    _ring(x, m(0), n(-0.86), 0.26 * s, 0.14 * s);
    x.beginPath();
    x.moveTo(m(0), n(-0.68));
    x.bezierCurveTo(m(-0.13), n(-0.54), m(-0.14), n(-0.42), m(0), n(-0.36));
    x.bezierCurveTo(m(0.14), n(-0.42), m(0.13), n(-0.54), m(0), n(-0.68));
    x.closePath();
    fillStamp(x);
    x.beginPath();
    x.moveTo(m(-0.54), n(-0.16)); x.lineTo(m(0), n(-0.42)); x.lineTo(m(0.54), n(-0.16));
    x.lineTo(m(0.42), n(-0.08)); x.lineTo(m(-0.42), n(-0.08));
    x.closePath();
    fillStamp(x);
    x.beginPath();
    x.moveTo(m(-0.34), n(-0.08)); x.lineTo(m(0.34), n(-0.08));
    x.lineTo(m(0.40), n(0.06)); x.lineTo(m(0.40), n(0.52));
    x.lineTo(m(0.32), n(0.70)); x.lineTo(m(-0.32), n(0.70));
    x.lineTo(m(-0.40), n(0.52)); x.lineTo(m(-0.40), n(0.06));
    x.closePath();
    ellipse(x, m(0), n(0.30), 0.16 * s, 0.22 * s, 0);
    fillStamp(x, true);
    x.beginPath();
    x.moveTo(m(-0.32), n(0.70)); x.lineTo(m(0.32), n(0.70));
    x.lineTo(m(0.42), n(0.88)); x.lineTo(m(-0.42), n(0.88));
    x.closePath();
    fillStamp(x);
  }

  function lampB(x, c, s) {
    var m = X.bind(null, c, s), n = Y.bind(null, c, s);
    _ring(x, m(0), n(-0.82), 0.16 * s, 0.085 * s);
    x.beginPath();
    x.moveTo(m(0), n(-0.70));
    x.bezierCurveTo(m(-0.12), n(-0.56), m(-0.13), n(-0.44), m(0), n(-0.40));
    x.bezierCurveTo(m(0.13), n(-0.44), m(0.12), n(-0.56), m(0), n(-0.70));
    x.closePath();
    fillStamp(x);
    x.beginPath();
    x.moveTo(m(-0.36), n(-0.26)); x.lineTo(m(-0.28), n(-0.40));
    x.lineTo(m(0.28), n(-0.40)); x.lineTo(m(0.36), n(-0.26));
    x.closePath();
    fillStamp(x);
    x.beginPath();
    x.moveTo(m(-0.36), n(-0.26)); x.lineTo(m(0.36), n(-0.26));
    x.lineTo(m(0.36), n(0.70)); x.lineTo(m(-0.36), n(0.70));
    x.closePath();
    x.moveTo(m(-0.16), n(-0.04)); x.lineTo(m(0.16), n(-0.04));
    x.lineTo(m(0.16), n(0.42)); x.lineTo(m(-0.16), n(0.42));
    x.closePath();
    fillStamp(x, true);
    x.beginPath();
    x.moveTo(m(-0.36), n(0.70)); x.lineTo(m(0.36), n(0.70));
    x.lineTo(m(0.44), n(0.86)); x.lineTo(m(-0.44), n(0.86));
    x.closePath();
    fillStamp(x);
  }

  function cloudA(x, c, s) {
    var m = X.bind(null, c, s), n = Y.bind(null, c, s);
    x.beginPath();
    x.moveTo(m(-0.96), n(0.28));
    x.bezierCurveTo(m(-1.00), n(0.02), m(-0.78), n(-0.22), m(-0.52), n(-0.14));
    x.bezierCurveTo(m(-0.48), n(-0.48), m(-0.18), n(-0.70), m(0.02), n(-0.52));
    x.bezierCurveTo(m(0.18), n(-0.72), m(0.52), n(-0.62), m(0.58), n(-0.28));
    x.bezierCurveTo(m(0.82), n(-0.38), m(1.02), n(-0.08), m(0.94), n(0.28));
    x.bezierCurveTo(m(0.92), n(0.42), m(0.70), n(0.46), m(0.50), n(0.40));
    x.lineTo(m(-0.50), n(0.40));
    x.bezierCurveTo(m(-0.70), n(0.46), m(-0.94), n(0.42), m(-0.96), n(0.28));
    x.closePath();
    fillStamp(x);
  }

  function mushroomB(x, c, s) {
    var m = X.bind(null, c, s), n = Y.bind(null, c, s);
    x.beginPath();
    x.moveTo(m(-0.92), n(0.08));
    x.bezierCurveTo(m(-0.90), n(-0.42), m(-0.52), n(-0.78), m(0), n(-0.82));
    x.bezierCurveTo(m(0.52), n(-0.78), m(0.90), n(-0.42), m(0.92), n(0.08));
    x.bezierCurveTo(m(0.70), n(0.22), m(0.30), n(0.16), m(0), n(0.16));
    x.bezierCurveTo(m(-0.30), n(0.16), m(-0.70), n(0.22), m(-0.92), n(0.08));
    x.closePath();
    ellipse(x, m(-0.30), n(-0.30), 0.15 * s, 0.15 * s, 0);
    ellipse(x, m(0.10), n(-0.58), 0.08 * s, 0.08 * s, 0);
    ellipse(x, m(0.36), n(-0.18), 0.11 * s, 0.11 * s, 0);
    fillStamp(x, true);
    x.beginPath();
    x.moveTo(m(-0.18), n(0.12)); x.lineTo(m(0.18), n(0.12));
    x.bezierCurveTo(m(0.22), n(0.40), m(0.24), n(0.70), m(0.26), n(0.88));
    x.lineTo(m(-0.26), n(0.88));
    x.bezierCurveTo(m(-0.24), n(0.70), m(-0.22), n(0.40), m(-0.18), n(0.12));
    x.closePath();
    fillStamp(x);
  }

  function treeA(x, c, s) {
    var m = X.bind(null, c, s), n = Y.bind(null, c, s);
    x.beginPath();
    x.moveTo(m(-0.14), n(0.18));
    x.bezierCurveTo(m(-0.42), n(0.20), m(-0.78), n(0.02), m(-0.72), n(-0.28));
    x.bezierCurveTo(m(-0.68), n(-0.46), m(-0.46), n(-0.44), m(-0.30), n(-0.28));
    x.bezierCurveTo(m(-0.26), n(-0.62), m(-0.14), n(-0.82), m(0), n(-0.84));
    x.bezierCurveTo(m(0.14), n(-0.82), m(0.26), n(-0.62), m(0.30), n(-0.28));
    x.bezierCurveTo(m(0.46), n(-0.44), m(0.68), n(-0.46), m(0.72), n(-0.28));
    x.bezierCurveTo(m(0.78), n(0.02), m(0.42), n(0.20), m(0.14), n(0.18));
    x.closePath();
    x.moveTo(m(-0.12), n(0.16)); x.lineTo(m(0.12), n(0.16));
    x.lineTo(m(0.20), n(0.94)); x.lineTo(m(-0.20), n(0.94));
    x.closePath();
    fillStamp(x);
  }

  function treeB(x, c, s) {
    var m = X.bind(null, c, s), n = Y.bind(null, c, s);
    x.beginPath();
    x.moveTo(m(0), n(-0.92)); x.lineTo(m(0.42), n(-0.42)); x.lineTo(m(-0.42), n(-0.42)); x.closePath();
    x.moveTo(m(0), n(-0.58)); x.lineTo(m(0.62), n(-0.02)); x.lineTo(m(-0.62), n(-0.02)); x.closePath();
    x.moveTo(m(0), n(-0.18)); x.lineTo(m(0.78), n(0.38)); x.lineTo(m(-0.78), n(0.38)); x.closePath();
    x.moveTo(m(-0.12), n(0.32)); x.lineTo(m(0.12), n(0.32));
    x.lineTo(m(0.16), n(0.92)); x.lineTo(m(-0.16), n(0.92));
    x.closePath();
    fillStamp(x);
  }

  var api = {
    birdA: birdA,
    butterflyB: butterflyB,
    lampA: lampA,
    lampB: lampB,
    cloudA: cloudA,
    mushroomB: mushroomB,
    treeA: treeA,
    treeB: treeB,
    stampNearPaperKeyline: stampNearPaperKeyline,
    contrastRatio: contrastRatio,
    applyPicks: function (STAMP101) {
      STAMP101.bird = birdA;
      STAMP101.lamp = lampA;
      STAMP101.tree = treeB;
      STAMP101.mushroom = mushroomB;
      STAMP101.cloudA = cloudA;
      return STAMP101;
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.STAMP_REMAKE = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);


/* ---------- stamps-remake.js wrap (loads after v199.js) ----------
   Local preview only — no SW bump, not in the precache.
   1. Remake bird (songbird). Draw functions for lamp (lantern), tree (pine) and
      mushroom are still installed but those ids are not in the Stamp row.
   2. The Stamp row hides leaf, lamp, tree and mushroom (and the old cloud id).
      Draw functions are not deleted. Saved stampId of a hidden id, including
      legacy 'cloud', falls back to the first remaining stamp (star).
      Paintings are raster (PNG / ImageData / canvas snapshot), so old pictures
      are unchanged.
   3. Near-paper keyline on the canvas only (not the 44 px button previews).
   4. Flower and Turtle draw functions are not replaced.
*/
(function (root) {
  'use strict';
  if (root.STAMP_REMAKE_WRAP) return;
  root.STAMP_REMAKE_WRAP = 1;

  var R = root.STAMP_REMAKE;
  if (!R) {
    console.warn('stamps-remake: STAMP_REMAKE missing');
    return;
  }

  function $(id) {
    return typeof root.$ === 'function' ? root.$(id) : document.getElementById(id);
  }

  /* Hidden from the Stamp row. Draw functions stay. Legacy 'cloud' is included
     because it was the mushroom slot's previous id. */
  var HIDDEN_STAMP = {leaf: 1, lamp: 1, tree: 1, mushroom: 1, cloud: 1};

  function firstKept() {
    try {
      if (typeof PSTAMP_IDS101 !== 'undefined' && PSTAMP_IDS101 && PSTAMP_IDS101.length) {
        return PSTAMP_IDS101[0];
      }
    } catch (e) {}
    return 'star';
  }

  function migrateStampId() {
    try {
      if (typeof PT === 'object' && PT && HIDDEN_STAMP[PT.stampId]) PT.stampId = firstKept();
    } catch (e) {}
  }

  function migrateSaved() {
    swapIds();
    migrateStampId();
    try {
      if (typeof localStorage === 'undefined') return;
      var fallback = firstKept();
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i), v = localStorage.getItem(k);
        /* Only rewrite a stampId field, never a bare 'lamp' (that's the friend). */
        if (!v || v.indexOf('stampId') < 0) continue;
        try {
          var o = JSON.parse(v), changed = 0;
          (function walk(x) {
            if (!x || typeof x !== 'object') return;
            if (HIDDEN_STAMP[x.stampId]) { x.stampId = fallback; changed = 1; }
            if (Array.isArray(x)) x.forEach(walk);
            else Object.keys(x).forEach(function (key) { walk(x[key]); });
          })(o);
          if (changed) localStorage.setItem(k, JSON.stringify(o));
        } catch (e) {}
      }
    } catch (e) {}
  }

  function swapIds() {
    if (typeof PSTAMP_IDS101 === 'undefined' || !PSTAMP_IDS101 || !PSTAMP_IDS101.length) return;
    var i;
    for (i = PSTAMP_IDS101.length - 1; i >= 0; i--) {
      if (HIDDEN_STAMP[PSTAMP_IDS101[i]]) PSTAMP_IDS101.splice(i, 1);
    }
  }

  function hex2rgb(h) {
    h = String(h || '').trim();
    var m = /^#?([0-9a-f]{6})$/i.exec(h);
    if (!m) {
      m = /^#?([0-9a-f]{3})$/i.exec(h);
      if (m) {
        var s = m[1];
        h = '#' + s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
        m = /^#?([0-9a-f]{6})$/i.exec(h);
      }
    }
    if (!m) return [0, 0, 0];
    var n = m[1];
    return [parseInt(n.slice(0, 2), 16), parseInt(n.slice(2, 4), 16), parseInt(n.slice(4, 6), 16)];
  }
  function mix(a, b, t) {
    var A = hex2rgb(a), B = hex2rgb(b);
    return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(A[i] + (B[i] - A[i]) * t); }).join(',') + ')';
  }
  function rgba(a, al) {
    var A = hex2rgb(a);
    return 'rgba(' + A[0] + ',' + A[1] + ',' + A[2] + ',' + al + ')';
  }

  /* Same sticker look as v199 richStamps199, so replacing the draw fn does not drop the rim. */
  function richWrap(id, fn, gloss) {
    if (typeof fn !== 'function') return;
    var w = function (x, c, s) {
      if (root.LAMP_STAMP_RICH === false) return fn.apply(this, arguments);
      var col = String(x.fillStyle || '');
      if (!/^#/.test(col)) col = /^#/.test((typeof PT === 'object' && PT && PT.col) || '') ? PT.col : '#1e88e5';
      var dark = typeof PT === 'object' && PT && PT.dark;
      x.save();
      x.shadowColor = dark ? rgba(col, .6) : 'rgba(70,45,20,.3)';
      x.shadowBlur = s * (dark ? .5 : .25);
      x.shadowOffsetY = dark ? 0 : s * .08;
      x.fillStyle = mix(col, dark ? '#ffffff' : '#000000', dark ? .35 : .3);
      x.strokeStyle = x.fillStyle;
      fn(x, c, s * 1.08);
      x.shadowColor = 'transparent';
      x.shadowBlur = 0;
      x.shadowOffsetY = 0;
      var g = x.createLinearGradient(c[0] - s, c[1] - s, c[0] + s, c[1] + s);
      g.addColorStop(0, mix(col, '#ffffff', .45));
      g.addColorStop(.55, col);
      g.addColorStop(1, mix(col, '#000000', .22));
      x.fillStyle = g;
      x.strokeStyle = mix(col, '#000000', .3);
      fn(x, c, s);
      if (gloss) {
        x.globalAlpha *= .3;
        x.fillStyle = '#ffffff';
        x.strokeStyle = '#ffffff';
        fn(x, [c[0] - s * .14, c[1] - s * .16], s * .4);
      }
      x.restore();
    };
    w._stampRemake = 1;
    w._usesFillStamp = 1;
    w._orig = fn;
    if (typeof STAMP101 === 'object') STAMP101[id] = w;
  }

  function installDrawings() {
    if (typeof STAMP101 !== 'object') return;
    richWrap('bird', R.birdA, false);
    richWrap('lamp', R.lampA, false);
    richWrap('tree', R.treeB, false);
    richWrap('mushroom', R.mushroomB, true);
    /* keepers: add a fill-hook so _stampKeyline outlines them too, without editing their bodies */
    Object.keys(STAMP101).forEach(function (id) {
      var f = STAMP101[id];
      if (typeof f !== 'function' || f._stampKeylineHook || f._usesFillStamp) return;
      var w = function (x, c, s) {
        if (!x || !x._stampKeyline) return f.apply(this, arguments);
        var prevFill = x.fill;
        x.fill = function (rule) {
          var r = rule !== undefined ? prevFill.call(this, rule) : prevFill.call(this);
          var prevS = x.strokeStyle, prevW = x.lineWidth;
          x.strokeStyle = x._stampKeyline;
          x.lineJoin = 'round';
          x.lineCap = 'round';
          x.lineWidth = Math.max(prevW || 1, 1.25);
          x.stroke();
          x.strokeStyle = prevS;
          x.lineWidth = prevW;
          return r;
        };
        try { return f.apply(this, arguments); }
        finally { x.fill = prevFill; }
      };
      w._stampKeylineHook = 1;
      w._fb199 = f._fb199;
      w._orig = f._orig || f;
      STAMP101[id] = w;
    });
  }

  function paperHex() {
    try {
      if (typeof paintNightSoft101 === 'function' && paintNightSoft101()) return '#0d0f1a';
    } catch (e) {}
    try {
      if (typeof PT === 'object' && PT && PT.dark) return '#0d0f1a';
    } catch (e) {}
    return '#fffdf8';
  }

  function wrapPaintStamp() {
    var prev = root.paintStamp;
    if (typeof prev !== 'function' || prev._stampRemake) return;
    var w = function (p) {
      migrateStampId();
      var cv = $('pcv');
      var x = cv && cv.getContext && cv.getContext('2d');
      if (x) {
        var col = (typeof PT === 'object' && PT && PT.col) || '#1e88e5';
        x._stampKeyline = R.stampNearPaperKeyline(col, paperHex());
      }
      try { return prev.apply(this, arguments); }
      finally { if (x) delete x._stampKeyline; }
    };
    w._stampRemake = 1;
    root.paintStamp = w;
    try { if (typeof paintStamp !== 'undefined') paintStamp = w; } catch (e) {}
  }

  function tagStampButtons() {
    var bar = document.querySelector('#pstudio .pstamp101');
    if (!bar) return;
    bar.querySelectorAll('button').forEach(function (btn) {
      var oc = btn.getAttribute('onclick') || '';
      var m = /PT\.stampId=['"]([^'"]+)['"]/.exec(oc);
      var id = m && m[1];
      if (HIDDEN_STAMP[id]) {
        if (btn.parentNode) btn.parentNode.removeChild(btn);
        return;
      }
      if (id) {
        btn.setAttribute('data-stamp101', id);
        var lab = id.charAt(0).toUpperCase() + id.slice(1);
        try { if (typeof gT === 'function') lab = gT(lab); } catch (e) {}
        if (btn.getAttribute('aria-label') !== lab) btn.setAttribute('aria-label', lab);
        if (btn.getAttribute('title') !== lab) btn.setAttribute('title', lab);
      }
    });
  }

  function wrapPaintBar() {
    var prev = root.paintBar101;
    if (typeof prev !== 'function' || prev._stampRemake) return;
    var w = function () {
      migrateStampId();
      swapIds();
      var r = prev.apply(this, arguments);
      try { tagStampButtons(); } catch (e) {}
      return r;
    };
    w._stampRemake = 1;
    ['_fb199', '_v193', '_v192p', '_v191', '_v181', '_v105'].forEach(function (k) {
      if (prev[k]) w[k] = prev[k];
    });
    root.paintBar101 = w;
    try { if (typeof paintBar101 !== 'undefined') paintBar101 = w; } catch (e) {}
  }

  function boot() {
    migrateSaved();
    swapIds();
    installDrawings();
    wrapPaintStamp();
    wrapPaintBar();
    try { tagStampButtons(); } catch (e) {}
  }

  boot();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 0);
  window.addEventListener('load', boot, { once: true });
})(typeof globalThis !== 'undefined' ? globalThis : this);

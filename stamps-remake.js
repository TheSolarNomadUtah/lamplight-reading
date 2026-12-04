/* Lamplight Paint stamps, round 3 — preview wrap.
 * Bundles Art Director drop-in plus the app hook. Loads after v199.js.
 * Local preview only. No service-worker bump. Do not ship until Ignacio OKs it.
 * Drop-in re-pulled after AD added turtle plates/eye/flippers, a five-petal
 * flower with a solid centre, a single-crescent moon (_selfKeyline skip),
 * and left planet geometry unchanged.
 */
/* Lamplight Paint stamps, round 3. Drop-in for STAMP101 (v101-art.js). PREVIEW ONLY.
 * Do not paste into reading-app until Ignacio OKs it in Builder's chat.
 *
 * Same signature as the live stamps:  fn(x, c, s)
 *   x = CanvasRenderingContext2D (fillStyle already set to the tint)
 *   c = [cx, cy]   button preview uses [22, 22]
 *   s = size       button preview uses 12; canvas uses PT.size * 2.2 * dpr
 *
 * New ids: snowflake, butterfly, planet, paw, lotus.   Kept: bird (v2 songbird).
 * Council tweaks after approval: butterfly antennae ~1 px thicker at 44 px; lotus centre petal taller and rounder.
 * Retired:  leaf, lamp (lantern), cloud, mushroom, tree. See README for the save remap.
 *
 * How the shapes are made
 *   Each new stamp is ONE evenodd path of integer 1/100-unit coordinates, centred on its
 *   bounding box, produced by round3.py (shapely unions of math-drawn parts). The snowflake
 *   is a depth-2 recursive arm (spine + a 60-degree pair at 62% along, each a 0.33 scale copy,
 *   and again), rotated x6. Below s = 24 (the 44 px button, s = 12) a chunkier depth-1
 *   "chip" version is used so it stays a snowflake at button size.
 *   The same strings feed the SVG sheet, so the preview cannot drift from what ships.
 *
 * Keyline (sticker outline)
 *   In paintStamp (v101.js ~504-513) and in the button preview, before calling fn:
 *     var paper = (typeof paintNightSoft101 === 'function' && paintNightSoft101()) ? '#0d0f1a' : '#fffdf8';
 *     x._stampKeyline = stampNearPaperKeyline(PT.col, paper);   // colour or null
 *     fn(x, q, s);
 *     delete x._stampKeyline;
 *   Threshold is now 3:1 (was 2:1 in v2). The outline is drawn OUTSIDE the silhouette, device px
 *   max(1.5, 0.06 * s), under the tint, so there are no seams inside overlapping parts and holes
 *   keep an edge. Moon, flower and turtle are now owned paths (self keyline) so they keep
 *   inner holes (eye, scutes, petals, the crescent cut) and are not run through a two-pass
 *   withKeyline that would also retrigger v199's rich sticker wrap. Star, heart and fish still
 *   go through withKeyline: a shadowless raw silhouette, then one rich pass. No keyline on buttons.
 *
 * Mirror tool: symPts() mirrors/rotates positions only, stamps are not flipped. butterfly, lotus
 * and snowflake are symmetric, so mirrored copies look right. planet (tilt), bird and fish just repeat.
 *
 * Spanish: every "es" below is a DRAFT. Spanish is frozen. Do not add keys to lang/es.json.
 */
(function (root) {
  'use strict';

  function X(c, s, a) { return c[0] + a * s; }
  function Y(c, s, a) { return c[1] + a * s; }

  function _lin(c) {
    c = c / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  }
  function luminance(hex) {
    hex = String(hex).replace('#', '');
    if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    if (hex.length !== 6) return 0;
    return 0.2126 * _lin(parseInt(hex.slice(0, 2), 16)) +
           0.7152 * _lin(parseInt(hex.slice(2, 4), 16)) +
           0.0722 * _lin(parseInt(hex.slice(4, 6), 16));
  }
  function contrastRatio(a, b) {
    var L1 = luminance(a), L2 = luminance(b), hi = Math.max(L1, L2), lo = Math.min(L1, L2);
    return (hi + 0.05) / (lo + 0.05);
  }
  /** Ink (day) or cream (night) keyline colour, or null when the tint already has >= minRatio (default 3) vs the paper. */
  function stampNearPaperKeyline(col, paper, minRatio) {
    if (contrastRatio(col, paper) >= (minRatio || 3)) return null;
    return luminance(paper) > 0.5 ? '#72583F' : '#E8D4B0';
  }
  /** Keyline thickness outside the silhouette, device px. Same rule as the sheet. */
  function keylineWidth(s) { return Math.max(1.5, s * 0.06); }

  /* Turn off canvas shadow for a keyline stroke so the outline does not get a second, heavier halo. */
  function withoutShadow(x, fn) {
    var sb = x.shadowBlur, sc = x.shadowColor, sx = x.shadowOffsetX, sy = x.shadowOffsetY;
    x.shadowBlur = 0; x.shadowOffsetX = 0; x.shadowOffsetY = 0; x.shadowColor = 'transparent';
    try { fn(); } finally { x.shadowBlur = sb; x.shadowColor = sc; x.shadowOffsetX = sx; x.shadowOffsetY = sy; }
  }

  /* Single-path fill with the optional outline under it. */
  function fillStamp(x, s) {
    var key = x._stampKeyline;
    if (key) {
      x.save();
      x.strokeStyle = key; x.lineJoin = 'round'; x.lineCap = 'round';
      x.lineWidth = 2 * keylineWidth(s);
      withoutShadow(x, function () { x.stroke(); });
      x.restore();
    }
    x.fill();
  }

  /* Two-pass keyline for stamps this file does not own (star, heart, fish, and any rich wrap).
   * If fn (or its _orig) already honours x._stampKeyline, just draw it once — a second pass
   * would double the outline and, on night, retrigger v199's sticker glow (the moon's heavy halo).
   * Otherwise: a shadowless raw silhouette in the key colour, then one normal/rich draw. */
  function withKeyline(x, fn, c, s, keyColour) {
    var raw = fn;
    while (raw && raw._orig) raw = raw._orig;
    if (fn && (fn._selfKeyline || (raw && raw._selfKeyline))) {
      fn(x, c, s);
      return;
    }
    if (keyColour) {
      x.save();
      withoutShadow(x, function () {
        x.fillStyle = keyColour; x.strokeStyle = keyColour;
        x.lineJoin = 'round'; x.lineCap = 'round'; x.lineWidth = 2 * keylineWidth(s);
        var f0 = x.fill, own = Object.prototype.hasOwnProperty.call(x, 'fill');
        x.fill = function () {
          f0.apply(x, arguments);
          x.stroke.apply(x, arguments.length && typeof arguments[0] === 'object' ? [arguments[0]] : []);
        };
        try { (raw || fn)(x, c, s); }
        finally { if (own) x.fill = f0; else delete x.fill; }
      });
      x.restore();
    }
    fn(x, c, s);
  }

  var PATHS = {
    snowflake: 'M-26 57l8 13 7 0 2 1 1 1 0 2 0 2 -1 1 -2 0 -3 0 1 3 1 3 -1 2 -1 1 -3 1 -2 -1 -1 -1 -2 -3 -2 3 -1 1 -2 0 -1 0 -2 -1 0 -2 0 -2 4 -6 -5 -9 -11 19 -2 2 -3 0 -3 0 -2 -2 -1 -3 1 -3 11 -19 -11 0 -3 6 -2 1 -1 1 -2 -1 -1 -1 -1 -2 1 -1 1 -3 -3 0 -2 -1 -2 -1 -1 -2 1 -3 2 -1 2 -1 3 0 -1 -3 -1 -1 1 -2 1 -1 2 -1 1 1 2 1 3 6 16 0 22 -39 -2 -3 -1 -3 -45 0 -8 13 3 7 1 1 -1 2 -1 1 -2 1 -1 -1 -2 -1 -1 -3 -2 3 -2 2 -2 0 -2 0 -2 -2 0 -2 0 -2 2 -3 -3 0 -2 -1 -1 -1 0 -2 0 -1 1 -2 2 0 7 0 5 -9 -21 0 -3 -1 -2 -2 -1 -3 1 -3 2 -2 3 -1 21 0 -5 -9 -7 0 -2 0 -1 -2 0 -1 0 -2 1 -1 2 -1 3 0 -2 -3 0 -2 0 -2 2 -2 2 0 2 0 2 2 2 3 1 -3 2 -1 1 -1 2 1 1 1 1 2 -1 1 -3 7 8 13 45 0 1 -3 2 -3 -22 -39 -16 0 -3 6 -2 1 -1 1 -2 -1 -1 -1 -1 -2 1 -1 1 -3 -3 0 -2 -1 -2 -1 -1 -3 1 -2 2 -1 2 -1 3 0 -1 -3 -1 -1 1 -2 1 -1 2 -1 1 1 2 1 3 6 11 0 -11 -19 -1 -3 1 -3 2 -2 3 0 3 0 2 2 11 19 5 -9 -4 -6 0 -2 0 -2 2 -1 1 0 2 0 1 1 2 3 2 -3 1 -1 2 -1 3 1 1 1 1 2 -1 3 -1 3 3 0 2 0 1 1 0 2 0 2 -1 1 -2 1 -7 0 -8 13 22 39 4 -1 4 1 22 -39 -8 -13 -7 0 -2 -1 -1 -1 0 -2 0 -2 1 -1 2 0 3 0 -1 -3 -1 -3 1 -2 1 -1 3 -1 2 1 1 1 2 3 2 -3 1 -1 2 0 1 0 2 1 0 2 0 2 -4 6 5 9 11 -19 2 -2 3 0 3 0 2 2 1 3 -1 3 -11 19 11 0 3 -6 2 -1 1 -1 2 1 1 1 1 2 -1 1 -1 3 3 0 2 1 2 1 1 2 -1 3 -2 1 -2 1 -3 0 1 3 1 1 -1 2 -1 1 -2 1 -1 -1 -2 -1 -3 -6 -16 0 -22 39 2 3 1 3 45 0 8 -13 -3 -7 -1 -1 1 -2 1 -1 2 -1 1 1 2 1 1 3 2 -3 2 -2 2 0 2 0 2 2 0 2 0 2 -2 3 3 0 2 1 1 1 0 2 0 1 -1 2 -2 0 -7 0 -5 9 21 0 3 1 2 2 1 3 -1 3 -2 2 -3 1 -21 0 5 9 7 0 2 0 1 2 0 1 0 2 -1 1 -2 1 -3 0 2 3 0 2 0 2 -2 2 -2 0 -2 0 -2 -2 -2 -3 -1 3 -2 1 -1 1 -2 -1 -1 -1 -1 -2 1 -1 3 -7 -8 -13 -45 0 -1 3 -2 3 22 39 16 0 3 -6 2 -1 1 -1 2 1 1 1 1 2 -1 1 -1 3 3 0 2 1 2 1 1 3 -1 2 -2 1 -2 1 -3 0 1 3 1 1 -1 2 -1 1 -2 1 -1 -1 -2 -1 -3 -6 -11 0 11 19 1 3 -1 3 -2 2 -3 0 -3 0 -2 -2 -11 -19 -5 9 4 6 0 2 0 2 -2 1 -1 0 -2 0 -1 -1 -2 -3 -2 3 -1 1 -2 1 -3 -1 -1 -1 -1 -2 1 -3 1 -3 -3 0 -2 0 -1 -1 0 -2 0 -2 1 -1 2 -1 7 0 8 -13 -22 -39 -4 1 -4 -1z',
    snowflakeChip: 'M-2 21l-19 33 13 21 1 4 -1 4 -3 2 -4 1 -3 -1 -3 -2 -8 -15 -9 15 -3 4 -5 1 -4 -1 -3 -4 -1 -4 1 -4 9 -15 -17 0 -4 -1 -3 -3 -1 -4 1 -3 3 -3 4 -1 25 0 19 -32 -2 -2 -1 -2 -37 0 -12 22 -3 2 -4 1 -3 -1 -3 -2 -1 -4 1 -4 8 -14 -17 0 -5 -1 -3 -4 -1 -4 1 -4 3 -4 5 -1 17 0 -8 -14 -1 -4 1 -4 3 -2 3 -1 4 1 3 2 12 22 37 0 1 -2 2 -2 -19 -32 -25 0 -4 -1 -3 -3 -1 -3 1 -4 3 -3 4 -1 17 0 -9 -15 -1 -4 1 -4 3 -4 4 -1 5 1 3 4 9 15 8 -15 3 -2 3 -1 4 1 3 2 1 4 -1 4 -13 21 19 33 2 -1 2 1 19 -33 -13 -21 -1 -4 1 -4 3 -2 4 -1 3 1 3 2 8 15 9 -15 3 -4 5 -1 4 1 3 4 1 4 -1 4 -9 15 17 0 4 1 3 3 1 4 -1 3 -3 3 -4 1 -25 0 -19 32 2 2 1 2 37 0 12 -22 3 -2 4 -1 3 1 3 2 1 4 -1 4 -8 14 17 0 5 1 3 4 1 4 -1 4 -3 4 -5 1 -17 0 8 14 1 4 -1 4 -3 2 -3 1 -4 -1 -3 -2 -12 -22 -37 0 -1 2 -2 2 19 32 25 0 4 1 3 3 1 3 -1 4 -3 3 -4 1 -17 0 9 15 1 4 -1 4 -3 4 -4 1 -5 -1 -3 -4 -9 -15 -8 15 -3 2 -3 1 -4 -1 -3 -2 -1 -4 1 -4 13 -21 -19 -33 -2 1z',
    butterfly: 'M-73 34l10 4 5 1 9 1 5 0 5 -1 5 0 7 -3 5 -2 3 -2 5 -4 1 2 0 -8 0 -9 -3 5 -2 2 -2 3 -3 2 -3 2 -3 1 -8 2 -7 1 -9 0 -8 -2 -4 -1 -8 -3 -8 -5 -4 -2 -6 -6 -3 -3 -5 -7 -2 -3 -3 -8 -1 -3 -1 -8 0 -3 1 -4 0 -3 2 -3 1 -3 2 -3 2 -2 3 -3 2 -2 3 -2 4 -1 3 -2 8 -1 8 -1 8 1 4 1 8 3 8 4 8 5 6 6 6 6 4 7 2 4 2 6 2 -8 1 -6 2 -3 -4 -2 -2 -3 -1 -2 -1 -3 0 -2 1 -4 0 -1 -2 -8 -2 -5 -2 -2 -2 -4 -2 -1 -3 -2 -1 0 -2 1 -4 1 -3 0 -2 0 -2 -1 -3 -2 -1 -2 -2 -3 -1 -4 0 -2 2 -3 2 -3 1 -2 4 -1 3 -1 4 1 4 1 2 3 3 1 4 2 5 3 4 3 4 6 2 4 3 6 3 -6 2 -4 2 -3 3 -3 3 -3 3 -2 3 -2 6 -2 1 -1 3 -3 4 -1 2 0 3 1 4 1 2 3 2 4 1 3 0 2 -2 4 -2 3 -3 2 -2 1 -3 0 -4 0 -2 -1 -2 -1 -1 0 -3 2 -3 3 -3 4 -1 2 -3 11 0 1 1 4 -1 3 0 2 -1 2 -2 3 -4 2 2 3 1 6 2 8 2 -6 4 -7 5 -7 6 -6 7 -6 8 -4 4 -2 8 -3 4 -1 8 -1 8 1 8 1 7 3 3 2 2 2 3 3 2 2 2 3 1 3 2 3 0 3 1 4 0 3 0 4 -2 7 -3 8 -4 7 -6 6 -3 3 -7 5 -8 5 -8 3 -4 1 -8 2 -9 0 -7 -1 -8 -2 -3 -1 -3 -2 -3 -2 -2 -3 -2 -2 -3 -5 0 9 0 8 1 -2 5 4 3 2 5 2 4 2 8 1 5 1 5 0 5 0 9 -2 5 -2 5 -2 3 5 4 6 2 6 1 3 1 6 0 6 -2 5 -1 3 -3 5 -2 2 -4 3 -6 2 -5 2 -7 0 -3 0 -6 -2 -3 -1 -7 -3 -3 -1 -3 -2 -5 -5 -3 -2 -4 -6 -2 -3 -3 -6 -1 -3 -1 -4 -2 7 -1 5 -2 4 -3 2 -1 0 -1 1 -1 -1 -1 0 -3 -2 -1 -2 -2 -7 -2 -7 -1 4 -1 3 -3 6 -2 3 -4 6 -3 2 -5 5 -3 2 -3 1 -7 3 -3 1 -6 2 -3 0 -7 0 -5 -2 -6 -2 -4 -3 -2 -2 -3 -5 -1 -3 -2 -5 0 -6 1 -6 1 -3 2 -6 2 -3 4 -6zM-77 -13l2 2 1 1 2 2 2 0 1 1 3 0 2 -1 3 -1 2 -2 1 -1 1 -1 1 -3 1 -3 -1 -1 0 -2 -1 -3 -1 -1 -2 -2 -1 -1 -3 -1 -2 0 -3 0 -3 0 -1 1 -2 2 -1 1 -2 3 0 1 -1 2 0 3 1 3zM75 -27l-2 -2 -1 -1 -3 0 -2 0 -1 0 -3 0 -2 1 -2 2 -1 1 -2 3 0 1 -1 3 1 3 0 2 1 1 2 2 2 2 2 1 3 1 1 0 2 0 3 -1 2 -2 1 -1 2 -2 1 -1 1 -3 0 -2 0 -1 -1 -3 -1 -2z',
    planet: 'M61 28l-5 8 -5 7 -3 3 -6 6 -7 5 -8 4 -4 2 -8 2 -5 1 -8 1 -5 0 -8 -1 -5 -1 -4 -1 -6 -3 9 -2 13 -5 12 -4 12 -5 12 -6 11 -6 12 -6 8 -5zM114 -42l-1 3 -2 5 -3 6 -5 6 -5 6 -7 6 -12 10 -13 9 -11 7 -10 6 -17 9 -12 5 -12 5 -12 5 -12 4 -17 5 -16 4 -11 1 -9 2 -13 0 -7 -1 -7 -1 -5 -2 -4 -3 -2 -1 -2 -4 -1 -4 0 -4 2 -5 1 -3 3 -6 5 -6 2 -3 6 -6 8 -6 11 -9 0 9 1 5 2 8 -5 5 -2 3 -1 3 -1 3 0 1 1 1 1 2 2 1 5 2 7 0 5 0 6 -1 14 -3 16 -5 16 -6 18 -7 16 -8 16 -8 14 -9 11 -8 7 -6 3 -4 3 -3 2 -3 1 -3 0 -2 -1 -1 -1 -2 -2 -1 -2 -1 -5 -1 -7 0 -5 -7 -3 -3 -7 -7 15 -2 14 -2 12 0 7 1 3 1 5 2 2 1 2 2 3 3 2 4 0 2zM58 -19l-8 6 -10 6 -19 10 -20 10 -21 8 -8 2 -12 4 -10 2 -9 2 -4 -8 -2 -8 -1 -5 -1 -8 0 -5 1 -8 1 -5 1 -4 3 -8 5 -8 2 -3 6 -7 3 -3 3 -3 7 -5 8 -4 4 -2 8 -2 5 -1 8 -1 9 1 4 0 9 2 4 2 8 3 7 5 7 6 6 6 2 3 5 8 4 8z',
    paw: 'M9 -4l4 1 9 3 8 3 4 3 7 5 3 3 3 3 2 4 2 3 2 4 1 4 1 4 0 4 0 4 -1 6 -1 2 -3 5 -4 3 -5 3 -5 1 -5 1 -6 -1 -3 0 -14 -5 -5 -1 -3 0 -3 0 -4 1 -6 1 -6 3 -6 1 -3 1 -5 0 -6 -1 -2 -1 -5 -3 -2 -1 -3 -4 -3 -5 -1 -6 0 -4 0 -4 1 -4 1 -4 2 -4 2 -3 2 -4 3 -3 3 -3 7 -5 8 -5 9 -3 8 -2 5 0 4 -1zM-64 -2l2 6 1 6 0 5 -1 3 -3 4 -1 1 -2 2 -5 1 -3 0 -3 0 -5 -3 -5 -3 -3 -3 -4 -5 -2 -6 -1 -4 -1 -5 1 -5 1 -3 2 -3 2 -2 3 -1 3 -1 3 0 5 1 4 2 3 2 4 4 3 3zM92 17l-4 4 -4 2 -3 2 -5 1 -3 0 -5 -1 -2 -2 -1 -1 -3 -4 -1 -5 0 -3 1 -6 2 -6 3 -5 4 -5 4 -2 5 -3 3 -1 4 0 4 1 2 0 2 2 2 2 2 3 1 3 0 4 0 3 -1 4 -1 4 -2 4zM-10 -36l-1 6 -1 6 -3 5 -3 2 -1 1 -3 2 -4 0 -1 1 -4 -1 -1 0 -4 -2 -4 -4 -4 -5 -3 -6 -1 -4 -1 -7 1 -4 0 -4 3 -6 3 -4 3 -3 3 -1 3 -1 3 0 4 1 3 2 4 4 3 3 2 3 2 5 1 4zM46 -29l-3 6 -3 3 -3 3 -5 3 -3 0 -2 1 -1 -1 -4 0 -3 -2 -2 -2 -2 -1 -3 -5 -1 -6 -1 -4 0 -7 2 -6 2 -5 3 -5 5 -4 4 -3 4 -1 3 0 3 1 3 1 3 3 2 2 2 4 2 4 1 6 0 4 -1 5z',
    lotus: 'M93 64l8 2 3 1 2 1 1 1 0 1 -1 1 -2 1 -7 2 -9 1 -12 2 -14 1 -17 1 -17 0 -28 1 -37 -1 -25 -1 -14 -1 -12 -2 -9 -1 -7 -2 -2 -1 -1 -1 0 -1 1 -1 5 -2 8 -2 16 -2 3 3 8 3 9 3 7 2 8 1 9 0 8 -1 7 -2 8 -4 2 -1 1 -3 3 1 3 1 4 0 4 -2 1 3 2 1 8 4 8 2 8 1 7 0 8 -1 9 -2 8 -3 8 -3 3 -3zM-97 39l-6 -7 -5 -6 -4 -7 7 -5 7 -3 8 -3 9 -2 1 4 4 8 5 7 6 8 6 6 6 6 7 5 8 4 6 2 -42 0 -4 -2 -7 -5 -6 -5zM103 32l-6 7 -6 5 -6 5 -7 5 -4 2 -42 0 6 -2 8 -4 7 -5 6 -6 6 -6 6 -8 5 -7 4 -8 1 -4 9 2 8 3 7 3 7 5 -4 7zM-64 21l-5 -7 -4 -8 -4 -8 -2 -8 -2 -9 -2 -9 0 -8 0 -9 9 0 9 2 8 2 9 3 5 2 -2 4 -2 8 -2 11 -1 8 0 10 1 9 3 10 3 9 5 8 6 7 -3 -1 -6 -3 -7 -5 -6 -5 -5 -6zM81 -19l-2 9 -2 8 -4 8 -4 8 -5 7 -5 7 -5 6 -6 5 -7 5 -6 3 -3 1 6 -7 5 -8 3 -9 3 -10 1 -9 0 -10 -1 -8 -2 -11 -2 -8 -2 -4 5 -2 9 -3 8 -2 9 -2 9 0 0 9 0 8zM-25 45l-7 -8 -4 -7 -3 -7 -2 -9 -1 -8 0 -9 0 -9 2 -9 3 -10 3 -8 4 -9 4 -7 6 -8 7 -8 6 -6 2 -1 3 -1 3 -1 2 1 2 1 2 1 7 7 6 7 6 8 4 7 5 9 2 8 3 9 2 10 0 8 0 9 -1 9 -2 7 -3 8 -4 8 -6 7 -6 5 -8 5 -6 2 -12 0 -6 -2 -7 -4z',
    moon: 'M98 30l-4 11 -5 8 -5 9 -6 7 -7 7 -7 7 -8 5 -9 5 -9 4 -9 3 -10 3 -9 1 -10 0 -10 -1 -10 -1 -9 -3 -9 -4 -9 -4 -8 -5 -8 -6 -7 -7 -6 -7 -6 -9 -5 -8 -4 -9 -3 -9 -2 -10 -1 -10 -1 -9 1 -10 2 -10 2 -9 4 -10 4 -8 6 -9 6 -7 6 -7 8 -7 8 -5 8 -5 9 -4 10 -3 9 -3 10 -1 10 0 10 1 9 1 10 3 4 2 7 3 9 4 6 4 4 3 4 3 5 5 3 4 5 5 5 6 2 5 4 6 2 4 4 11 -4 -7 -4 -6 -4 -5 -5 -5 -6 -5 -6 -4 -6 -3 -6 -3 -7 -2 -7 -1 -7 -1 -7 0 -7 1 -7 1 -7 2 -6 3 -7 3 -6 4 -5 5 -6 6 -4 6 -4 6 -3 6 -3 6 -2 7 -1 7 -1 7 1 7 0 7 2 7 2 7 3 6 5 8 3 4 3 4 4 4 4 4 7 5 4 2 5 3 8 3 6 1 5 1 5 1 5 0 6 0 5 -1 5 -1 5 -1 5 -2 5 -2 8 -4 7 -5 4 -4 4 -4 3 -4 3 -4 3 -5z',
    flower: 'M28 84l-1 2 -4 4 -4 4 -4 2 -5 2 -2 1 -5 1 -6 0 -2 0 -5 -2 -5 -2 -2 -1 -4 -3 -2 -2 -4 -4 -1 -2 -3 -4 -1 -5 -1 -3 0 -5 0 -5 2 -5 2 -5 1 -2 3 -4 3 -4 7 3 5 2 6 0 5 1 6 -1 5 -1 6 -2 4 -2 3 4 2 2 2 4 2 5 2 5 0 5 0 5 -2 5 0 3zM89 42l-4 4 -2 1 -4 3 -3 1 -2 1 -5 1 -5 1 -3 0 -5 -1 -3 -1 -4 -2 -3 -1 -4 -3 -3 -4 -3 -4 -3 -4 4 -4 3 -4 3 -5 2 -6 2 -5 0 -6 1 -5 -1 -7 4 -2 2 -1 6 -1 5 0 5 0 5 1 2 1 5 3 4 3 4 3 1 2 3 5 2 4 1 6 1 5 -1 5 -1 5 -2 5 -1 2zM-44 47l-2 2 -5 2 -5 2 -5 1 -3 0 -5 -1 -5 -1 -5 -2 -2 -1 -4 -3 -4 -4 -1 -2 -3 -4 -2 -5 -1 -3 -1 -5 0 -2 1 -5 1 -6 2 -4 1 -3 3 -4 4 -3 2 -2 4 -3 3 -1 5 -1 5 -1 5 0 5 1 5 1 4 2 -1 5 0 6 1 5 1 6 2 5 3 5 3 5 5 5 -3 4 -3 4 -1 2zM28 9l-2 4 -2 4 -2 2 -3 3 -2 2 -4 2 -2 1 -4 2 -5 0 -4 0 -3 0 -4 -1 -4 -2 -2 -1 -4 -3 -3 -3 -2 -2 -2 -4 -1 -2 -2 -4 0 -5 0 -4 0 -3 1 -4 2 -4 2 -4 2 -2 1 -2 4 -3 4 -2 4 -2 2 -1 5 0 4 0 3 0 4 1 4 2 4 2 2 2 3 3 2 2 2 4 2 4 1 2 0 5 0 4 0 3zM-59 -27l-4 -4 -3 -4 -2 -2 -2 -5 -1 -2 -1 -5 0 -3 0 -5 1 -5 0 -2 2 -5 3 -5 3 -4 4 -3 2 -1 3 -2 4 -2 5 -1 3 0 5 0 5 1 3 0 5 2 4 3 4 3 3 4 3 5 1 2 2 5 1 5 0 5 -1 5 -5 1 -6 2 -4 2 -5 3 -5 3 -4 4 -3 5 -4 6 -4 -1 -5 -2 -5 -2zM8 -64l2 -5 3 -5 1 -2 4 -3 4 -3 2 -2 5 -2 3 0 5 -1 5 0 3 0 5 1 4 2 5 3 2 2 3 3 2 2 3 5 2 5 0 2 1 5 0 3 0 5 -1 5 -2 5 -1 2 -4 4 -3 4 -4 3 -5 2 -5 2 -4 1 -3 -5 -3 -4 -4 -4 -4 -4 -5 -3 -5 -3 -5 -2 -7 -1 -1 -5 0 -5 1 -5z',
    turtle: 'M12 68l0 4 0 3 -2 4 -2 3 -4 2 -3 1 -3 1 -6 -1 -4 0 -5 -3 -4 -2 -4 -4 -4 -4 -1 -3 -1 -4 0 -4 0 -3 2 -3 3 -3 3 -2 3 -1 5 0 6 2 9 2 2 2 3 2 4 4 2 3zM10 24l0 -4 12 7 3 0 1 0 12 -7 1 5 0 2 2 1 0 11 -11 6 -12 0 -10 -6 0 -11 1 -2zM-10 8l10 -5 0 9 0 1 2 2 3 2 -1 1 0 1 0 6 -14 9 -17 -10 0 -19 5 -3 10 6 1 0zM35 17l-11 6 -11 -6 11 -7zM56 48l-6 1 -6 2 -7 1 -6 0 -7 1 -6 -1 -7 0 -6 -1 -7 -2 -6 -1 -6 -2 -5 -3 -6 -3 -4 -3 -5 -3 -4 -4 -4 -4 -3 -4 -2 -4 -2 -4 -6 4 -5 2 -5 1 -5 0 -6 0 -5 -1 -5 -2 -4 -3 -2 -1 -3 -4 -3 -4 -1 -4 -1 -2 0 -4 1 -5 1 -2 1 -2 2 -4 4 -4 2 -1 4 -3 2 -1 3 -1 5 -2 6 -1 2 0 3 0 6 1 2 1 5 2 4 2 2 2 3 -4 4 -4 4 -4 5 -3 4 -3 6 -3 5 -3 6 -2 6 -2 7 -1 6 -1 7 -1 6 0 7 0 6 1 7 1 6 1 6 2 6 2 6 3 5 3 5 3 4 3 4 4 4 4 3 4 2 4 2 4 2 5 1 4 0 5 0 5 -1 4 -2 5 -2 4 -2 4 -3 4 -4 4 -4 4 -4 3 -5 3 -5 3 -6 3zM-31 24l0 2 2 1 16 10 2 1 2 -1 13 -7 0 9 1 2 1 1 10 7 2 0 6 0 7 0 12 -7 1 -1 1 -2 0 -9 12 7 2 1 2 -1 17 -10 1 -2 0 -21 0 -1 -1 -1 -4 -2 4 -2 1 -1 0 -2 0 -19 0 -2 -1 -1 -1 -1 -16 -9 -2 -1 -2 1 -12 7 0 -9 -1 -3 -1 -1 -11 -6 -2 0 -6 0 -7 0 -12 7 -1 1 0 2 0 9 -13 -7 -1 -1 -2 1 -17 9 -1 2 -1 1 0 20 1 2 0 1 4 2 -4 2 -1 1 0 1zM-85 -20l-3 1 -3 3 -1 3 -1 4 2 3 2 3 3 2 4 0 3 -1 3 -3 2 -3 0 -4 -1 -3 -2 -3 -4 -2zM5 -17l-4 2 -1 2 0 1 0 9 -8 -5 -2 0 -2 0 -10 6 -5 -3 0 -19 17 -10 14 8 0 7 0 1zM-30 -61l0 -3 1 -3 2 -3 2 -3 2 -3 4 -3 5 -3 4 -2 5 -1 4 -1 4 0 6 1 4 2 3 2 1 3 2 2 0 3 0 2 -1 3 -1 3 -2 3 -3 3 -5 4 -10 2 -6 2 -5 2 -3 -1 -5 -1 -4 -3 -2 -3 -1 -2zM85 54l1 3 0 3 0 3 -2 4 -2 3 -3 3 -4 4 -4 2 -4 1 -6 1 -3 0 -4 0 -3 -1 -4 -3 -2 -2 -2 -2 -1 -5 0 -4 2 -5 2 -3 3 -3 8 -2 6 -2 8 -4 5 1 4 2 4 3zM43 17l4 -2 1 -2 0 -1 0 -9 9 5 2 0 2 0 9 -6 5 3 0 19 -16 10 -14 -9 0 -6 -1 -1zM43 0l-3 2 -1 2 -1 1 0 9 -12 -7 -2 -1 -2 1 -12 7 0 -9 0 -1 -1 -2 -4 -2 4 -2 1 -2 0 -1 0 -9 12 7 2 0 2 0 12 -7 0 9 1 1 1 2zM13 -17l11 -6 11 6 -11 6zM57 -8l-9 5 0 -9 0 -1 -1 -2 -4 -2 1 -1 1 -1 0 -7 14 -8 16 10 0 19 -5 3 -9 -6 -2 0zM38 -20l-12 -7 -2 0 -2 0 -12 7 0 -5 -1 -2 -1 -1 0 -11 10 -6 6 0 6 0 11 6 0 11 -2 1 0 2zM43 -73l2 -3 2 -2 5 -2 3 -1 4 0 5 0 6 1 4 2 4 2 4 2 3 3 3 4 2 3 1 3 0 3 -1 3 -1 2 -1 2 -4 3 -5 2 -6 1 -2 0 -8 -4 -6 -2 -7 -2 -2 -2 -3 -3 -2 -5 -1 -5 0 -3z'
  };
  var _p2d = {};
  function path2d(id) { return _p2d[id] || (_p2d[id] = new Path2D(PATHS[id])); }

  /* Paths are 1/100 units, bbox-centred; unit x 100 = s. */
  function drawPath(x, c, s, id) {
    var key = x._stampKeyline, p = path2d(id);
    x.save();
    x.translate(c[0], c[1]);
    x.scale(s / 100, s / 100);
    if (key) {
      x.save();
      x.strokeStyle = key; x.lineJoin = 'round';
      x.lineWidth = 2 * keylineWidth(s) * 100 / s;
      withoutShadow(x, function () { x.stroke(p); });
      x.restore();
    }
    x.fill(p, 'evenodd');
    x.restore();
  }

  function snowflake(x, c, s) { drawPath(x, c, s, s < 24 ? 'snowflakeChip' : 'snowflake'); }
  function butterfly(x, c, s) { drawPath(x, c, s, 'butterfly'); }
  function planet(x, c, s)    { drawPath(x, c, s, 'planet'); }
  function paw(x, c, s)       { drawPath(x, c, s, 'paw'); }
  function lotus(x, c, s)     { drawPath(x, c, s, 'lotus'); }
  function moon(x, c, s)      { drawPath(x, c, s, 'moon'); }
  function flower(x, c, s)    { drawPath(x, c, s, 'flower'); }
  function turtle(x, c, s)    { drawPath(x, c, s, 'turtle'); }
  [snowflake, butterfly, planet, paw, lotus, moon, flower, turtle].forEach(function (f) { f._selfKeyline = 1; });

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
    fillStamp(x, s);
  }

  /* Labels. EN is final. ES is a DRAFT (Spanish is frozen). Keys marked "existing" are already in lang/es.json. */
  var STAMP_LABELS = {
    "star": {
      "en": "Star",
      "es": "Estrella",
      "es_status": "existing"
    },
    "moon": {
      "en": "Moon",
      "es": "Luna",
      "es_status": "existing"
    },
    "butterfly": {
      "en": "Butterfly",
      "es": "Mariposa",
      "es_status": "existing key in es.json"
    },
    "flower": {
      "en": "Flower",
      "es": "Flor",
      "es_status": "existing"
    },
    "heart": {
      "en": "Heart",
      "es": "Corazón",
      "es_status": "existing"
    },
    "fish": {
      "en": "Fish",
      "es": "Pez",
      "es_status": "existing"
    },
    "bird": {
      "en": "Bird",
      "es": "Pájaro",
      "es_status": "existing"
    },
    "planet": {
      "en": "Planet",
      "es": "Planeta",
      "es_status": "existing key in es.json"
    },
    "lotus": {
      "en": "Lotus",
      "es": "Loto",
      "es_status": "DRAFT, new key, not added"
    },
    "snowflake": {
      "en": "Snowflake",
      "es": "Copo de nieve",
      "es_status": "existing key in es.json"
    },
    "paw": {
      "en": "Paw",
      "es": "Huella",
      "es_status": "existing key in es.json"
    },
    "turtle": {
      "en": "Turtle",
      "es": "Tortuga",
      "es_status": "existing"
    }
  };

  var PSTAMP_IDS_R3 = ['star', 'moon', 'butterfly', 'flower', 'heart', 'fish', 'bird', 'planet', 'lotus', 'snowflake', 'paw', 'turtle'];

  /* Old save id -> new id. Apply once at load to PT.stampId and to any saved stamp lists. */
  var STAMP_REMAP = { leaf: 'butterfly', lamp: 'planet', lantern: 'planet', cloud: 'lotus', mushroom: 'lotus', tree: 'snowflake' };
  function remapStampId(id) { return STAMP_REMAP[id] || id; }

  var api = {
    snowflake: snowflake, butterfly: butterfly, planet: planet, paw: paw, lotus: lotus,
    moon: moon, flower: flower, turtle: turtle, birdA: birdA,
    stampNearPaperKeyline: stampNearPaperKeyline, contrastRatio: contrastRatio, keylineWidth: keylineWidth,
    withKeyline: withKeyline,
    STAMP_LABELS: STAMP_LABELS, PSTAMP_IDS_R3: PSTAMP_IDS_R3, STAMP_REMAP: STAMP_REMAP, remapStampId: remapStampId,
    applyPicks: function (STAMP101) {
      STAMP101.snowflake = snowflake; STAMP101.butterfly = butterfly; STAMP101.planet = planet;
      STAMP101.paw = paw; STAMP101.lotus = lotus; STAMP101.bird = birdA;
      STAMP101.moon = moon; STAMP101.flower = flower; STAMP101.turtle = turtle;
      return STAMP101;
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.STAMP_REMAKE = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* ---------- stamps-remake.js wrap (loads after v199.js) ----------
   1. Row: star, moon, butterfly, flower, heart, fish, bird, planet, lotus,
      snowflake, paw, turtle. Draw functions for retired stamps stay.
   2. Old-save remap (replaces fallback-to-star): leaf→butterfly, lamp and
      lantern→planet, mushroom and cloud→lotus, tree→snowflake.
      Paintings are raster (PNG / ImageData / canvas snapshot) and unchanged.
   3. Keyline threshold is 3:1, outline outside the shape and under the tint,
      on day and night paper. New stamps, bird, and the remade moon, flower
      and turtle honour x._stampKeyline and are marked _selfKeyline.
      withKeyline skips a second pass for those, so the moon is not given a
      doubled night halo. Star, heart and fish still go through the two-pass
      withKeyline. v199's boot-on-load calls richStamps199 again, which would
      re-wrap the remade stamps (the moon's leftover circular sticker glow
      plus a white gloss pass). applyPicks is re-run after that, and just
      before each paintStamp, so self-keylined stamps stay a single path
      like Butterfly and Paw. v105's night turtle glow (lighter, alpha 0.62,
      10 px shadow) is skipped when the tint is dark enough for a night
      keyline, so the plates and eye are not bloomed into a white blob;
      mid and bright night tints still get the soft glow. No keyline on
      44 px button previews.
   4. Labels: gT of the capitalised id (Paw reuses es "Huella"). Lotus is a
      new key; "Loto" lives only in audit-stamps/es-drafts-stamps.json.
   5. Button icons are redrawn on a device-pixel canvas so they stay sharp
      at 390 and 1280, day and night.
*/
(function (root) {
  'use strict';
  if (root.STAMP_REMAKE_WRAP === 4) return;
  root.STAMP_REMAKE_WRAP = 4;

  var R = root.STAMP_REMAKE;
  if (!R) { console.warn('stamps-remake: STAMP_REMAKE missing'); return; }

  var OWNED = {snowflake:1, butterfly:1, planet:1, paw:1, lotus:1, bird:1, moon:1, flower:1, turtle:1};
  var RETIRED = {leaf:1, lamp:1, lantern:1, tree:1, mushroom:1, cloud:1};

  function $(id) {
    return typeof root.$ === 'function' ? root.$(id) : document.getElementById(id);
  }

  function firstKept() {
    try {
      if (typeof PSTAMP_IDS101 !== 'undefined' && PSTAMP_IDS101 && PSTAMP_IDS101.length) return PSTAMP_IDS101[0];
    } catch (e) {}
    return 'star';
  }

  function migrateStampId() {
    try {
      if (typeof PT === 'object' && PT && PT.stampId) {
        PT.stampId = R.remapStampId(PT.stampId);
        if (typeof PSTAMP_IDS101 !== 'undefined' && PSTAMP_IDS101 && PSTAMP_IDS101.indexOf(PT.stampId) < 0) {
          PT.stampId = firstKept();
        }
      }
    } catch (e) {}
  }

  function migrateSaved() {
    swapIds();
    migrateStampId();
    try {
      if (typeof localStorage === 'undefined') return;
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i), v = localStorage.getItem(k);
        if (!v || v.indexOf('stampId') < 0) continue;
        try {
          var o = JSON.parse(v), changed = 0;
          (function walk(x) {
            if (!x || typeof x !== 'object') return;
            if (x.stampId) {
              var n = R.remapStampId(x.stampId);
              if (n !== x.stampId) { x.stampId = n; changed = 1; }
            }
            if (Array.isArray(x)) x.forEach(walk);
            else Object.keys(x).forEach(function (key) { walk(x[key]); });
          })(o);
          if (changed) localStorage.setItem(k, JSON.stringify(o));
        } catch (e) {}
      }
    } catch (e) {}
  }

  function swapIds() {
    if (typeof PSTAMP_IDS101 === 'undefined' || !PSTAMP_IDS101) return;
    var want = (R.PSTAMP_IDS_R3 || []).slice();
    if (!want.length) return;
    PSTAMP_IDS101.length = 0;
    want.forEach(function (id) { PSTAMP_IDS101.push(id); });
  }

  function stampLabel(id) {
    var lab = id ? id.charAt(0).toUpperCase() + id.slice(1) : '';
    try { if (typeof gT === 'function') lab = gT(lab); } catch (e) {}
    return lab;
  }

  function rawStamp(id) {
    if (!id) return null;
    if (id === 'bird' && R.birdA) return R.birdA;
    if (typeof R[id] === 'function') return R[id];
    var f = typeof STAMP101 === 'object' && STAMP101[id];
    while (f && f._orig) f = f._orig;
    return typeof f === 'function' ? f : null;
  }

  /* v199's load handler runs boot199 / richStamps199 again and re-wraps any
   * stamp that does not already have _fb199. Re-apply the remade drawings
   * after that (and immediately before each paintStamp / button preview). */
  function installDrawings() {
    if (typeof STAMP101 !== 'object') return;
    R.applyPicks(STAMP101);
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

  /* Neutralise v105's night turtle glow for one paintStamp call: keep
   * source-over, full alpha, and no 10 px 'lighter' bloom. */
  function muteTurtleGlow(x) {
    if (!x) return function () {};
    var proto = Object.getPrototypeOf(x);
    function hook(prop, filter) {
      var d = Object.getOwnPropertyDescriptor(proto, prop);
      if (!d || !d.get || !d.set) return function () {};
      Object.defineProperty(x, prop, {
        configurable: true,
        get: function () { return d.get.call(this); },
        set: function (v) { d.set.call(this, filter(v)); }
      });
      return function () { try { delete x[prop]; } catch (e) {} };
    }
    var undo = [
      hook('globalCompositeOperation', function (v) { return v === 'lighter' ? 'source-over' : v; }),
      hook('globalAlpha', function () { return 1; }),
      hook('shadowBlur', function () { return 0; })
    ];
    return function () { for (var i = 0; i < undo.length; i++) undo[i](); };
  }

  function wrapPaintStamp() {
    var prev = root.paintStamp;
    if (typeof prev !== 'function' || prev._stampRemake) return;
    var w = function (p) {
      migrateStampId();
      try { installDrawings(); } catch (e) {}
      var cv = $('pcv');
      var x = cv && cv.getContext && cv.getContext('2d');
      var id = (typeof PT === 'object' && PT && PT.stampId) || 'star';
      var fn = typeof STAMP101 === 'object' && STAMP101[id];
      var col = (typeof PT === 'object' && PT && PT.col) || '#1e88e5';
      var night = paperHex() === '#0d0f1a';
      var key = x ? R.stampNearPaperKeyline(col, paperHex()) : null;
      var tmp = null;
      if (fn && !OWNED[id] && !(fn._selfKeyline || (fn._orig && fn._orig._selfKeyline))) {
        tmp = STAMP101[id];
        STAMP101[id] = function (ctx, c, s) {
          R.withKeyline(ctx, tmp, c, s, (ctx && ctx._stampKeyline) || key);
        };
        STAMP101[id]._stampRemakeTmp = 1;
      }
      if (x) x._stampKeyline = key;
      /* Dark night tints get a cream keyline; v105's lighter glow would
       * bloom that keyline and hide the new turtle's plates and eye. */
      var unmute = (night && id === 'turtle' && key) ? muteTurtleGlow(x) : function () {};
      try { return prev.apply(this, arguments); }
      finally {
        try { unmute(); } catch (e) {}
        if (tmp && STAMP101[id] && STAMP101[id]._stampRemakeTmp) STAMP101[id] = tmp;
        if (x) delete x._stampKeyline;
      }
    };
    w._stampRemake = 1;
    root.paintStamp = w;
    try { if (typeof paintStamp !== 'undefined') paintStamp = w; } catch (e) {}
  }

  function liftPreviewCol(col) {
    col = String(col || '#1e88e5');
    var m = /^#?([0-9a-f]{6})$/i.exec(col);
    if (!m) return col;
    var n = m[1], r = parseInt(n.slice(0, 2), 16), g = parseInt(n.slice(2, 4), 16), b = parseInt(n.slice(4, 6), 16);
    var lum = (r * 299 + g * 587 + b * 114) / 1000;
    if (lum > 215) return '#c98b52';
    return '#' + n;
  }

  /* Hi-dpi, no keyline, no rich wrap, slightly larger glyph so Flower and Turtle read at 44 px. */
  function crispPreviews() {
    try { installDrawings(); } catch (e) {}
    var bar = document.querySelector('#pstudio .pbar101 .pstamp101');
    if (!bar || typeof STAMP101 !== 'object') return;
    var dpr = Math.min(window.devicePixelRatio || 1, 3);
    var CSS = 44, S = 16.5;
    bar.querySelectorAll('button').forEach(function (btn) {
      var oc = btn.getAttribute('onclick') || '';
      var m = /PT\.stampId=['"]([^'"]+)['"]/.exec(oc);
      var id = btn.getAttribute('data-stamp101') || (m && m[1]);
      if (RETIRED[id]) {
        if (btn.parentNode) btn.parentNode.removeChild(btn);
        return;
      }
      if (!id) return;
      btn.setAttribute('data-stamp101', id);
      var lab = stampLabel(id);
      if (btn.getAttribute('aria-label') !== lab) btn.setAttribute('aria-label', lab);
      if (btn.getAttribute('title') !== lab) btn.setAttribute('title', lab);
      var cv = btn.querySelector('canvas');
      if (!cv) {
        cv = document.createElement('canvas');
        btn.innerHTML = '';
        btn.appendChild(cv);
      }
      var W = Math.round(CSS * dpr), H = W;
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      cv.style.width = CSS + 'px';
      cv.style.height = CSS + 'px';
      cv.style.display = 'block';
      var x = cv.getContext('2d');
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      x.clearRect(0, 0, CSS, CSS);
      x.beginPath();
      x.arc(22, 22, 20, 0, Math.PI * 2);
      x.fillStyle = '#fff2d8';
      x.fill();
      x.lineWidth = 2;
      x.strokeStyle = '#72583f';
      x.stroke();
      var col = liftPreviewCol((typeof PT === 'object' && PT && PT.col) || '#1e88e5');
      x.fillStyle = col;
      x.strokeStyle = col;
      x.lineWidth = 1;
      var fn = rawStamp(id);
      if (fn) {
        try { fn(x, [22, 22], S); } catch (e) {}
      }
      cv.dataset.r3 = id + '|' + col + '|' + dpr + '|' + ((typeof PT === 'object' && PT && PT.stampId === id) ? 1 : 0);
    });
  }

  function tagStampButtons() {
    var bar = document.querySelector('#pstudio .pstamp101');
    if (!bar) return;
    bar.querySelectorAll('button').forEach(function (btn) {
      var oc = btn.getAttribute('onclick') || '';
      var m = /PT\.stampId=['"]([^'"]+)['"]/.exec(oc);
      var id = m && m[1];
      if (RETIRED[id]) {
        if (btn.parentNode) btn.parentNode.removeChild(btn);
        return;
      }
      if (id) {
        btn.setAttribute('data-stamp101', id);
        var lab = stampLabel(id);
        if (btn.getAttribute('aria-label') !== lab) btn.setAttribute('aria-label', lab);
        if (btn.getAttribute('title') !== lab) btn.setAttribute('title', lab);
      }
    });
    crispPreviews();
  }

  var prevTimer = 0;
  function schedulePreviews() {
    if (prevTimer) return;
    prevTimer = 1;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        prevTimer = 0;
        try { tagStampButtons(); } catch (e) {}
      });
    });
  }

  function watchPreviews() {
    if (watchPreviews.on || typeof MutationObserver !== 'function') return;
    var a = $('paint');
    if (!a) return;
    watchPreviews.on = 1;
    var obs = new MutationObserver(schedulePreviews);
    obs.observe(a, {childList: true, subtree: true});
  }

  function wrapPreviews199() {
    var prev = root.stampPreviews199;
    if (typeof prev !== 'function' || prev._stampRemake) return;
    var w = function () {
      var r = prev.apply(this, arguments);
      try { crispPreviews(); } catch (e) {}
      return r;
    };
    w._stampRemake = 1;
    root.stampPreviews199 = w;
    try { if (typeof stampPreviews199 !== 'undefined') stampPreviews199 = w; } catch (e) {}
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
    wrapPreviews199();
    watchPreviews();
    try { tagStampButtons(); } catch (e) {}
  }

  boot();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 0);
  window.addEventListener('load', function () {
    boot();
    /* After v199's own load setTimeout(boot199, 0), which re-runs richStamps199. */
    setTimeout(function () {
      try { installDrawings(); } catch (e) {}
      schedulePreviews();
    }, 0);
  }, {once: true});
})(typeof globalThis !== 'undefined' ? globalThis : this);

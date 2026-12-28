/* water-bowl-v7.js - Lamplight "Sound Water Bowl" v7.
   Pure ES5. Zero outside requests. Zero external audio/image assets.
   WebGL2 (primary) + WebGL1 + dt-scaled Canvas2D fallback.
   Upgrades over v6:
   - See-through concave bronze basin floor, 4 river pebbles, exact 3D Snell refraction & 9-sample Jacobian floor caustics (Professor Pi + Art Director)
   - Swirling golden pollen with Chladni standing-wave nodal gathering & Lamb-Oseen finger-wake vortices (gl.POINTS pass)
   - Subtle 16-deg 3D bowl tilt with curved inner bronze back wall, outer front belly, exact screen<->bowl unprojection, & Schlick Fresnel paper-lantern reflection
   - Studio Raindrop Plinks (Minnaert air-bubble chirp + sympathetic vessel bloom, organic Poisson spacing, 1-tap toggle)
   - Fixes: zero circular outline inside Hexagon bowl + softer luminous ripple contrast. */
(function () {
  'use strict';

  var TAU = Math.PI * 2;
  var D3 = 146.83;

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function wrapPi(a) { return Math.atan2(Math.sin(a), Math.cos(a)); }
  function hexToRgb01(hex) {
    var v = parseInt(hex.slice(1), 16);
    return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
  }

  /* ---------- Verified Neumann roots j'_(m,n) for free-rim dish modes (m=0..12, n=1..6) ---------- */
  var NEU_ROOTS = [
    [3.8317, 7.0156, 10.1735, 13.3237, 16.4706, 19.6159],
    [1.8412, 5.3314, 8.5363, 11.7060, 14.8636, 18.0155],
    [3.0542, 6.7061, 9.9695, 13.1704, 16.3475, 19.5129],
    [4.2012, 8.0152, 11.3459, 14.5858, 17.7887, 20.9725],
    [5.3176, 9.2824, 12.6819, 15.9641, 19.1960, 22.4010],
    [6.4156, 10.5199, 13.9872, 17.3128, 20.5755, 23.8036],
    [7.5013, 11.7349, 15.2682, 18.6374, 21.9317, 25.1839],
    [8.5778, 12.9324, 16.5294, 19.9419, 23.2681, 26.5450],
    [9.6474, 14.1155, 17.7740, 21.2291, 24.5872, 27.8893],
    [10.7114, 15.2867, 19.0046, 22.5014, 25.8913, 29.2186],
    [11.7709, 16.4479, 20.2230, 23.7607, 27.1820, 30.5345],
    [12.8265, 17.6003, 21.4309, 25.0085, 28.4609, 31.8384],
    [13.8788, 18.7451, 22.6293, 25.2460, 29.7290, 33.1314]
  ];
  function neuRoot(m, n) {
    m = Math.max(0, Math.min(12, m | 0));
    n = Math.max(1, Math.min(6, n | 0));
    return NEU_ROOTS[m][n - 1];
  }
  function besselJ(m, x) {
    m = Math.abs(m);
    var N = 64, s = 0.5 * (1 + (m % 2 ? -1 : 1)), k, t;
    for (k = 1; k < N; k++) {
      t = Math.PI * k / N;
      s += Math.cos(m * t - x * Math.sin(t));
    }
    return s / N;
  }

  /* ---------- Precomputed 128-sample Bessel LUT for 60 fps CPU pollen nodal drift ---------- */
  var BESSEL_LUT_N = 128;
  var BESSEL_LUT_MAX = 35.0;
  var BESSEL_LUT = [];
  (function buildBesselLUT() {
    var m, i, x;
    for (m = 0; m <= 12; m++) {
      var arr = new Float32Array(BESSEL_LUT_N + 1);
      for (i = 0; i <= BESSEL_LUT_N; i++) {
        x = (i / BESSEL_LUT_N) * BESSEL_LUT_MAX;
        arr[i] = besselJ(m, x);
      }
      BESSEL_LUT.push(arr);
    }
  })();

  function besselJFast(m, x) {
    m = Math.max(0, Math.min(12, Math.abs(m | 0)));
    var ax = x < 0 ? -x : x;
    var f = (ax / BESSEL_LUT_MAX) * BESSEL_LUT_N;
    if (f >= BESSEL_LUT_N) return BESSEL_LUT[m][BESSEL_LUT_N];
    var i0 = f | 0;
    var frac = f - i0;
    var arr = BESSEL_LUT[m];
    return arr[i0] + (arr[i0 + 1] - arr[i0]) * frac;
  }

  /* ---------- Curated Bedtime Glow Liquids + Beer-Lambert absorption (Professor Pi §1.4) ---------- */
  var LIQUIDS = {
    gold: {
      id: 'gold', name: 'Lantern Gold', swatch: '#D6A44E',
      hint: 'Warm lantern amber on deep nocturnal water — sunlit jade-gold on Warm Paper.',
      nightRamp: ['#0B0E18', '#192938', '#385852', '#AF7E3A', '#D6B87A'],
      warmRamp:  ['#243E38', '#416358', '#6B8C79', '#BE934E', '#D8BC7A'],
      causticNight: '#D8A64C', causticWarm: '#D6A03E',
      specNight: '#D6C296', specWarm: '#D8C494',
      spec2: '#6F9A7A', fresNight: '#84A096', fresWarm: '#96B29E',
      sigmaNight: [1.85, 1.25, 1.65], sigmaWarm: [1.35, 0.95, 1.25],
      film: 0.06, tmax: 0.82
    },
    mercury: {
      id: 'mercury', name: 'Moonlit Mercury', swatch: '#B8C2CC',
      hint: 'Soft silver-champagne liquid metal that catches crisp geometric reflections.',
      nightRamp: ['#0D1017', '#222A36', '#4E5C6E', '#8F9CA8', '#C8CFD4'],
      warmRamp:  ['#2B323C', '#4B5562', '#768290', '#AAB2B8', '#CFCBC0'],
      causticNight: '#CBD2D6', causticWarm: '#C4BCAA',
      specNight: '#D4D6D4', specWarm: '#D6D0C2',
      spec2: '#8EA8B8', fresNight: '#9AB0C2', fresWarm: '#9EA8B0',
      sigmaNight: [1.45, 1.35, 1.25], sigmaWarm: [1.15, 1.08, 1.02],
      film: 0.14, tmax: 0.83
    },
    seafoam: {
      id: 'seafoam', name: 'Seafoam Abyss', swatch: '#5E9886',
      hint: 'Deep nocturnal teal-jade tide with warm pearl-foam light filaments.',
      nightRamp: ['#071418', '#14383B', '#2F6A60', '#6F9A7A', '#C4D2B6'],
      warmRamp:  ['#183638', '#2C5C56', '#4E8272', '#8BB092', '#CCD0B2'],
      causticNight: '#96C8AC', causticWarm: '#B8C894',
      specNight: '#C8D6C6', specWarm: '#D4D2B6',
      spec2: '#6FA89A', fresNight: '#5E968E', fresWarm: '#6EA092',
      sigmaNight: [2.20, 0.85, 1.05], sigmaWarm: [1.65, 0.72, 0.88],
      film: 0.18, tmax: 0.82
    },
    opal: {
      id: 'opal', name: 'Opal Honey', swatch: '#C9966E',
      hint: 'Warm hearth honey with a soft rose-pearl sheen.',
      nightRamp: ['#140E16', '#32202A', '#6E4C3E', '#B8844A', '#D4BEA0'],
      warmRamp:  ['#34221C', '#5C3D2E', '#8F6444', '#C49256', '#D8C29C'],
      causticNight: '#D4AA72', causticWarm: '#D2A258',
      specNight: '#D6C6B4', specWarm: '#D8C8AE',
      spec2: '#A88E96', fresNight: '#B0949E', fresWarm: '#B49A88',
      sigmaNight: [1.10, 1.45, 1.85], sigmaWarm: [0.92, 1.18, 1.50],
      film: 0.28, tmax: 0.83
    }
  };
  var LIQUID_ORDER = ['gold', 'mercury', 'seafoam', 'opal'];

  /* ---------- Bowl Shapes ---------- */
  var SHAPES = [
    { id: 'round', idx: 0, name: 'Round', hint: 'Classic circular singing bowl with concentric rings and radial petals.' },
    { id: 'hex',   idx: 2, name: 'Hexagon', hint: 'Six-sided bronze basin that reflects ripples into 6-fold crystal symmetry.' },
    { id: 'square',idx: 1, name: 'Square', hint: 'Four-walled basin that weaves crisp Chladni lattice squares.' }
  ];

  /* ---------- Vessel Timbre Voices (Studio partial ratios) ---------- */
  var VOICES = {
    bronze:  { id: 'bronze',  name: 'Bronze Bowl', ratios: [1, 2.756, 5.404], gain: [1.0, 0.34, 0.10], decay: 2.6, hint: 'Hand-hammered singing bronze with rich warm overtones.' },
    crystal: { id: 'crystal', name: 'Crystal',     ratios: [1, 2.0, 3.0],     gain: [1.0, 0.26, 0.08], decay: 3.1, hint: 'Pure quartz crystal harmonics that ring clear and long.' },
    handpan: { id: 'handpan', name: 'Handpan',     ratios: [1, 2.0, 2.98],    gain: [1.0, 0.40, 0.12], decay: 1.9, hint: 'Soft woody-steel handpan resonance with gentle bloom.' }
  };
  var VOICE_ORDER = ['bronze', 'crystal', 'handpan'];

  /* ---------- Water Depth (real physical pitch + LP warmth + wave speed + basin H0 + raindrop params) ---------- */
  var DEPTHS = {
    shallow: { id: 'shallow', name: 'Shallow', pitchMul: 1.06, lpHz: 2000, speedMul: 0.90, kScale: 1.24, H0: 0.22,
               rainSweepMul: 1.22, rainSweepMs: 24, rainLpHz: 1650, rainTailMul: 0.75,
               hint: 'Shallow water (H0=0.22) rings +6% higher with crisp caustics and bright plinks.' },
    medium:  { id: 'medium',  name: 'Medium',  pitchMul: 1.00, lpHz: 1750, speedMul: 1.00, kScale: 1.00, H0: 0.30,
               rainSweepMul: 1.18, rainSweepMs: 32, rainLpHz: 1450, rainTailMul: 1.00,
               hint: 'Balanced bowl depth (H0=0.30) — true refraction, warm caustics, and liquid chimes.' },
    deep:    { id: 'deep',    name: 'Deep',    pitchMul: 0.92, lpHz: 1450, speedMul: 1.10, kScale: 0.80, H0: 0.38,
               rainSweepMul: 1.12, rainSweepMs: 44, rainLpHz: 1150, rainTailMul: 1.25,
               hint: 'Deep water (H0=0.38) lowers pitch -8% with deeper refraction and rounder bloops.' }
  };
  var DEPTH_ORDER = ['shallow', 'medium', 'deep'];

  /* ---------- Ambient World Beds ---------- */
  var BEDS = {
    off:     { id: 'off',     name: 'Off',              base: 146.83, beat: 0,    breathe: 0.12, modes: [[5, 2, 0.52, 0.2], [0, 3, 0.34, 0]], hint: 'Quiet water — every sound comes directly from your touch.' },
    sun:     { id: 'sun',     name: "Sun's Heartbeat",  base: 128.1,  beat: 0,    breathe: 0.1887, modes: [[0, 3, 0.85, 0], [5, 2, 0.55, 0], [2, 2, 0.25, 0.6]], hint: 'Real SOHO solar oscillation (128.1 Hz) pulsing softly in the water.' },
    earth:   { id: 'earth',   name: 'Earth Schumann',   base: 156.6,  beat: 7.83, breathe: 0.10, modes: [[0, 2, 0.86, 0], [0, 4, 0.34, 0], [3, 2, 0.28, 0.4]], hint: 'Earth ionosphere hum (156.6 Hz with gentle 7.83 Hz shimmer).' },
    saturn:  { id: 'saturn',  name: 'Saturn Rings',     base: 196.0,  beat: 0,    breathe: 0.09, modes: [[0, 3, 0.72, 0], [0, 5, 0.42, 0], [8, 2, 0.32, 0.2]], hint: 'Slow bandpass-swept harmonic rings (196–392 Hz).' },
    rain:    { id: 'rain',    name: 'Soft Rain',        base: 220.0,  beat: 0,    breathe: 0.08, modes: [[2, 2, 0.48, 0], [0, 2, 0.36, 0]], hint: 'Filtered warm rain bed (300–2200 Hz) with gentle droplets.' },
    bedtime: { id: 'bedtime', name: 'Bedtime Glow',     base: 174.61, beat: 4.0,  breathe: 0.08, modes: [[6, 1, 0.85, 0], [0, 2, 0.30, 0]], hint: 'Warm 520 Hz Bedtime Glow lullaby pad for winding down.' }
  };
  var BED_ORDER = ['off', 'sun', 'earth', 'saturn', 'rain', 'bedtime'];

  /* ---------- Scales ---------- */
  var SCALES = {
    pent:    { id: 'pent',    name: 'Pentatonic', ratios: [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2], hint: 'Every tap and duet blooms in open, consonant pentatonic notes.' },
    just:    { id: 'just',    name: 'Just Fifths', ratios: [1, 9 / 8, 6 / 5, 4 / 3, 3 / 2, 2], hint: 'Pure just-intonation fifths and fourths with zero harsh beating.' },
    healing: { id: 'healing', name: 'Healing',    ratios: [1, 1.125, 1.25, 1.5, 1.75, 2],     hint: 'Soft harmonic seventh tuning for deep, unhurried resonance.' }
  };
  var SCALE_ORDER = ['pent', 'just', 'healing'];

  var HARMONIES = [
    { id: 'off',    name: 'Off',   ratio: 0 },
    { id: 'fifth',  name: '3:2',   ratio: 1.5 },
    { id: 'fourth', name: '4:3',   ratio: 4 / 3 },
    { id: 'octave', name: '2:1',   ratio: 2.0 }
  ];

  var LADDER = [[0, 1], [2, 1], [3, 1], [4, 1], [5, 1], [0, 2], [6, 1], [3, 2], [7, 1], [4, 2], [8, 1], [0, 3], [9, 1], [6, 2], [10, 2], [8, 3]];

  /* ---------- ES5 YIN Pitch Detector (whisper-sensitive for soft hums) ---------- */
  function detectHumPitch(buf, sr) {
    var N = buf.length, W = N >> 1, i, tau, sum = 0;
    for (i = 0; i < N; i++) sum += buf[i] * buf[i];
    var rms = Math.sqrt(sum / N);
    if (rms < 0.007) return { hz: 0, rms: rms, clarity: 0, harm2: 0 };
    var tauMin = Math.max(2, Math.floor(sr / 640));
    var tauMax = Math.min(W - 2, Math.ceil(sr / 75));
    var running = 0, best = -1;
    var cmnd = new Float32Array(tauMax + 2);
    cmnd[0] = 1;
    for (tau = 1; tau <= tauMax + 1; tau++) {
      var d = 0;
      for (i = 0; i < W; i++) {
        var df = buf[i] - buf[i + tau];
        d += df * df;
      }
      running += d;
      cmnd[tau] = running > 1e-9 ? d * tau / running : 1;
      if (tau >= tauMin && tau <= tauMax && best < 0 && cmnd[tau] < 0.24 && cmnd[tau] < cmnd[tau - 1]) {
        best = tau;
      }
    }
    if (best < 0) {
      var minV = 1;
      for (tau = tauMin; tau <= tauMax; tau++) {
        if (cmnd[tau] < minV) { minV = cmnd[tau]; best = tau; }
      }
      if (minV > 0.36) return { hz: 0, rms: rms, clarity: 0, harm2: 0 };
    }
    var s0 = cmnd[best - 1] || 1, s1 = cmnd[best], s2 = cmnd[best + 1] || 1;
    var denom = 2 * (2 * s1 - s2 - s0);
    var shift = Math.abs(denom) > 1e-6 ? clamp((s2 - s0) / denom, -0.5, 0.5) : 0;
    var hz = sr / (best + shift);
    var halfTau = Math.round((best + shift) * 0.5);
    var harm2 = (halfTau >= tauMin && halfTau <= tauMax) ? clamp(1 - cmnd[halfTau], 0, 1) : 0;
    return { hz: hz, rms: rms, clarity: clamp(1 - s1, 0, 1), harm2: harm2 };
  }

  /* ---------- Shape Perimeter Helper (for true wall reflection in Round, Hexagon, Square) ---------- */
  function rimRadiusAt(theta, shapeIdx) {
    if (shapeIdx === 2) {
      /* Regular hexagon with inradius 0.90 */
      var a = ((theta % (Math.PI / 3)) + (Math.PI / 3)) % (Math.PI / 3) - Math.PI / 6;
      return 0.90 / Math.cos(a);
    }
    if (shapeIdx === 1) {
      /* Rounded square half-size 0.78 */
      var c = Math.abs(Math.cos(theta)), s = Math.abs(Math.sin(theta));
      var m = c > s ? c : s;
      return Math.min(0.78 / (m > 1e-4 ? m : 1e-4), 1.02);
    }
    return 1.0;
  }

  function makeRimPoints(shapeIdx, count) {
    var pts = [], j, ang, r;
    for (j = 0; j < count; j++) {
      ang = (j / count) * TAU;
      r = rimRadiusAt(ang, shapeIdx);
      pts.push([r * Math.cos(ang), r * Math.sin(ang)]);
    }
    return pts;
  }

  function isInsideShape(x, y, shapeIdx) {
    if (shapeIdx === 2) {
      var ax = Math.abs(x), ay = Math.abs(y);
      return ay <= 0.90 && (0.8660254 * ax + 0.5 * ay) <= 0.90;
    }
    if (shapeIdx === 1) {
      var qx = Math.max(Math.abs(x) - 0.62, 0), qy = Math.max(Math.abs(y) - 0.62, 0);
      return (Math.sqrt(qx * qx + qy * qy) - 0.16) <= 0;
    }
    return (x * x + y * y) <= 1.0;
  }

  function wallDistOf(x, y, shapeIdx) {
    var r = Math.sqrt(x * x + y * y);
    if (shapeIdx === 0) return Math.max(0.02, 1.0 - r);
    var ang = Math.atan2(y, x);
    return Math.max(0.02, rimRadiusAt(ang, shapeIdx) - r);
  }

  /* ======================= Unified Bedtime Glow Audio Engine (Studio) ======================= */
  function BowlAudio() {
    this.ctx = null;
    this.master = null;
    this.hp = null;
    this.lp = null;
    this.comp = null;
    this.touchBus = null;
    this.bedBus = null;
    this.muted = false;
    this.voiceId = 'bronze';
    this.depthId = 'medium';
    this.bedId = 'off';
    this.scaleId = 'pent';
    this.harmonyRatio = 0;
    this.noiseBuf = null;
    this.taps = [];
    this.bow = null;
    this.drag = null;
    this.bedNodes = null;
    this.sympLast = 0;
    this.holdOn = false;
    this.holdR = 0.5;
    this.duckUntil = 0;
  }

  BowlAudio.prototype.ensure = function () {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') { try { this.ctx.resume(); } catch (e) {} }
      return this.ctx;
    }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    var ctx;
    try { ctx = new AC(); } catch (e) { return null; }
    this.ctx = ctx;

    /* Shared Bedtime Glow master bus: 38 Hz HP -> Depth LP (1450-2000 Hz) -> Compressor -> Master <= 0.28 */
    this.hp = ctx.createBiquadFilter();
    this.hp.type = 'highpass';
    this.hp.frequency.value = 38;

    this.lp = ctx.createBiquadFilter();
    this.lp.type = 'lowpass';
    this.lp.frequency.value = DEPTHS[this.depthId].lpHz;
    this.lp.Q.value = 0.65;

    this.comp = ctx.createDynamicsCompressor();
    this.comp.threshold.value = -16;
    this.comp.knee.value = 18;
    this.comp.ratio.value = 3.5;
    this.comp.attack.value = 0.012;
    this.comp.release.value = 0.22;

    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.26;

    this.touchBus = ctx.createGain();
    this.touchBus.gain.value = 0.84; /* effective ceiling <= 0.22 */

    this.bedBus = ctx.createGain();
    this.bedBus.gain.value = 0.42;

    this.touchBus.connect(this.hp);
    this.bedBus.connect(this.hp);
    this.hp.connect(this.lp);
    this.lp.connect(this.comp);
    this.comp.connect(this.master);
    this.master.connect(ctx.destination);

    /* Brown noise buffer for water-displacement swish & soft rain */
    var len = ctx.sampleRate * 2;
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var ch = buf.getChannelData(0), last = 0, i;
    for (i = 0; i < len; i++) {
      var w = Math.random() * 2 - 1;
      last = (last + 0.02 * w) / 1.02;
      ch[i] = last * 3.2;
    }
    this.noiseBuf = buf;

    if (this.bedId !== 'off') this.startBed(this.bedId);
    return ctx;
  };

  BowlAudio.prototype.soundingBase = function () {
    var b = (BEDS[this.bedId] || BEDS.off).base;
    var d = (DEPTHS[this.depthId] || DEPTHS.medium).pitchMul;
    return b * d;
  };

  BowlAudio.prototype.noteFreq = function (rNorm) {
    var sc = SCALES[this.scaleId] || SCALES.pent;
    var idx = clamp(Math.floor(rNorm * sc.ratios.length), 0, sc.ratios.length - 1);
    return this.soundingBase() * sc.ratios[idx];
  };

  BowlAudio.prototype.duckBed = function () {
    if (!this.ctx || !this.bedBus) return;
    var now = this.ctx.currentTime;
    this.duckUntil = now + 0.45;
    /* -3.5 dB ducking (0.42 -> 0.28) with tau=0.15s down */
    this.bedBus.gain.setTargetAtTime(0.28, now, 0.15);
  };

  BowlAudio.prototype.tick = function () {
    if (!this.ctx || !this.bedBus) return;
    var now = this.ctx.currentTime;
    if (this.duckUntil > 0 && now > this.duckUntil) {
      this.duckUntil = 0;
      /* smooth 0.9s recovery */
      this.bedBus.gain.setTargetAtTime(0.42, now, 0.90);
    }
  };

  BowlAudio.prototype.makePan = function (panVal) {
    if (!this.ctx) return null;
    if (this.ctx.createStereoPanner) {
      var p = this.ctx.createStereoPanner();
      p.pan.value = clamp(panVal || 0, -0.85, 0.85);
      return p;
    }
    return this.ctx.createGain();
  };

  BowlAudio.prototype.setMuted = function (m) {
    this.muted = !!m;
    if (this.ctx && this.master) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.26, this.ctx.currentTime, 0.04);
    }
  };

  BowlAudio.prototype.setVoice = function (id) {
    if (!VOICES[id]) return;
    this.voiceId = id;
    if (this.bow && this.ctx) this.tuneBow(this.soundingBase());
  };

  BowlAudio.prototype.setDepth = function (id) {
    if (!DEPTHS[id]) return;
    this.depthId = id;
    if (this.ctx && this.lp) {
      this.lp.frequency.setTargetAtTime(DEPTHS[id].lpHz, this.ctx.currentTime, 0.12);
    }
    if (this.bow && this.ctx) this.tuneBow(this.soundingBase());
  };

  BowlAudio.prototype.setScale = function (id) {
    if (SCALES[id]) this.scaleId = id;
  };

  BowlAudio.prototype.setHarmony = function (ratio) {
    this.harmonyRatio = ratio || 0;
  };

  BowlAudio.prototype.playTap = function (rNorm, theta, strength, overrideFreq) {
    if (this.muted) return;
    var ctx = this.ensure();
    if (!ctx) return;
    this.duckBed();
    var now = ctx.currentTime;
    var V = VOICES[this.voiceId] || VOICES.bronze;
    var f0 = overrideFreq || this.noteFreq(rNorm);
    var amp = clamp(strength || 0.75, 0.15, 1.0) * 0.24;
    var pan = this.makePan(Math.cos(theta || 0) * clamp(rNorm || 0, 0, 0.85));
    var dampLP = ctx.createBiquadFilter();
    dampLP.type = 'lowpass';
    dampLP.frequency.value = DEPTHS[this.depthId].lpHz;
    pan.connect(dampLP);
    dampLP.connect(this.touchBus);

    var oscs = [], i;
    var decay = V.decay * (0.85 + 0.3 * (1 - clamp(rNorm, 0, 1)));
    for (i = 0; i < V.ratios.length; i++) {
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = 'sine';
      var fi = f0 * V.ratios[i];
      if (fi > 3200) continue;
      o.frequency.setValueAtTime(fi, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(amp * V.gain[i], now + 0.012 + i * 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, now + decay / (1 + i * 0.55));
      o.connect(g);
      g.connect(pan);
      o.start(now);
      o.stop(now + decay + 0.08);
      oscs.push(o);
    }

    /* Two-note harmony companion if enabled */
    if (this.harmonyRatio > 0 && !overrideFreq) {
      var ho = ctx.createOscillator(), hg = ctx.createGain();
      ho.type = 'sine';
      ho.frequency.setValueAtTime(f0 * this.harmonyRatio, now);
      hg.gain.setValueAtTime(0.0001, now);
      hg.gain.linearRampToValueAtTime(amp * 0.42, now + 0.025);
      hg.gain.exponentialRampToValueAtTime(0.0001, now + decay * 0.95);
      ho.connect(hg); hg.connect(pan);
      ho.start(now); ho.stop(now + decay + 0.08);
      oscs.push(ho);
    }

    /* Watery droplet plip (600-1400 Hz) */
    var plip = ctx.createOscillator(), pg = ctx.createGain();
    plip.type = 'sine';
    var pf = 620 + 680 * clamp(1 - rNorm, 0, 1);
    plip.frequency.setValueAtTime(pf * 0.72, now);
    plip.frequency.exponentialRampToValueAtTime(pf * 1.18, now + 0.055);
    pg.gain.setValueAtTime(0.0001, now);
    pg.gain.linearRampToValueAtTime(amp * 0.22, now + 0.007);
    pg.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);
    plip.connect(pg); pg.connect(pan);
    plip.start(now); plip.stop(now + 0.1);

    var voice = { oscs: oscs, dampLP: dampLP, end: now + decay + 0.1 };
    this.taps.push(voice);
    if (this.taps.length > 8) this.taps.shift();
    if (this.holdOn) this.applyHold(voice);
  };

  BowlAudio.prototype.applyHold = function (v) {
    if (!this.ctx || !v || !v.dampLP) return;
    var now = this.ctx.currentTime;
    var targetLP = 650 + 300 * clamp(this.holdR / 0.80, 0, 1);
    var cents = -(6 + 12 * (1 - clamp(this.holdR / 0.80, 0, 1)));
    v.dampLP.frequency.setTargetAtTime(targetLP, now, 0.08);
    for (var i = 0; i < v.oscs.length; i++) {
      try { v.oscs[i].detune.setTargetAtTime(cents, now, 0.08); } catch (e) {}
    }
  };

  BowlAudio.prototype.setHold = function (on, rNorm) {
    this.holdOn = !!on;
    this.holdR = clamp(rNorm || 0.5, 0, 0.80);
    if (!this.ctx) return;
    var now = this.ctx.currentTime;
    for (var i = 0; i < this.taps.length; i++) {
      var v = this.taps[i];
      if (v.end < now) continue;
      if (this.holdOn) this.applyHold(v);
      else {
        v.dampLP.frequency.setTargetAtTime(DEPTHS[this.depthId].lpHz, now, 0.15);
        for (var j = 0; j < v.oscs.length; j++) {
          try { v.oscs[j].detune.setTargetAtTime(0, now, 0.15); } catch (e) {}
        }
      }
    }
  };

  /* Drag voice: vessel-timbre wake shimmer + whisper-quiet water-displacement swish (<= 0.012) */
  BowlAudio.prototype.updateDrag = function (rNorm, theta, speed) {
    if (this.muted) return;
    var ctx = this.ensure();
    if (!ctx) return;
    this.duckBed();
    var now = ctx.currentTime;
    var V = VOICES[this.voiceId] || VOICES.bronze;
    if (!this.drag) {
      var o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
      var g1 = ctx.createGain(), g2 = ctx.createGain(), gOut = ctx.createGain();
      var pan = this.makePan(0);
      o1.type = 'sine'; o2.type = 'sine';
      g1.gain.value = 0.72; g2.gain.value = 0.24;
      gOut.gain.value = 0.0001;
      o1.connect(g1); o2.connect(g2);
      g1.connect(gOut); g2.connect(gOut);
      gOut.connect(pan); pan.connect(this.touchBus);
      o1.start(now); o2.start(now);

      /* Water-displacement swish: filtered brown noise 250-900 Hz, gain <= 0.012 */
      var nSrc = ctx.createBufferSource();
      nSrc.buffer = this.noiseBuf;
      nSrc.loop = true;
      var nBp = ctx.createBiquadFilter();
      nBp.type = 'bandpass';
      nBp.frequency.value = 480;
      nBp.Q.value = 1.4;
      var nG = ctx.createGain();
      nG.gain.value = 0.0001;
      nSrc.connect(nBp); nBp.connect(nG); nG.connect(pan);
      nSrc.start(now);

      this.drag = { o1: o1, o2: o2, gOut: gOut, pan: pan, nBp: nBp, nG: nG };
    }
    var f = this.noteFreq(rNorm);
    this.drag.o1.frequency.setTargetAtTime(f, now, 0.06);
    this.drag.o2.frequency.setTargetAtTime(f * V.ratios[1], now, 0.06);
    var sNorm = clamp(speed * 0.45, 0, 1);
    this.drag.gOut.gain.setTargetAtTime(0.012 + 0.055 * sNorm, now, 0.07);
    this.drag.nBp.frequency.setTargetAtTime(260 + 620 * sNorm, now, 0.08);
    this.drag.nG.gain.setTargetAtTime(0.011 * sNorm, now, 0.06);
    if (this.drag.pan.pan) this.drag.pan.pan.setTargetAtTime(Math.cos(theta) * clamp(rNorm, 0, 0.8), now, 0.06);
  };

  BowlAudio.prototype.releaseDrag = function () {
    if (!this.drag || !this.ctx) return;
    var now = this.ctx.currentTime;
    this.drag.gOut.gain.setTargetAtTime(0.0001, now, 0.16);
    this.drag.nG.gain.setTargetAtTime(0.0001, now, 0.10);
  };

  /* Rim bowing voice (vessel timbre + Resonance Lock harmonic shimmer) */
  BowlAudio.prototype.ensureBow = function () {
    var ctx = this.ensure();
    if (!ctx) return null;
    if (this.bow) return this.bow;
    var now = ctx.currentTime;
    var o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), o3 = ctx.createOscillator();
    var g1 = ctx.createGain(), g2 = ctx.createGain(), g3 = ctx.createGain(), gOut = ctx.createGain();
    o1.type = 'sine'; o2.type = 'sine'; o3.type = 'sine';
    g1.gain.value = 0.72; g2.gain.value = 0.24; g3.gain.value = 0.08;
    gOut.gain.value = 0.0001;
    o1.connect(g1); o2.connect(g2); o3.connect(g3);
    g1.connect(gOut); g2.connect(gOut); g3.connect(gOut);
    gOut.connect(this.touchBus);
    o1.start(now); o2.start(now); o3.start(now);
    this.bow = { o1: o1, o2: o2, o3: o3, g3: g3, gOut: gOut };
    this.tuneBow(this.soundingBase());
    return this.bow;
  };

  BowlAudio.prototype.tuneBow = function (fB) {
    if (!this.bow || !this.ctx) return;
    var now = this.ctx.currentTime;
    var V = VOICES[this.voiceId] || VOICES.bronze;
    this.bow.o1.frequency.setTargetAtTime(fB, now, 0.08);
    this.bow.o2.frequency.setTargetAtTime(fB * V.ratios[1] + 0.9, now, 0.08);
    this.bow.o3.frequency.setTargetAtTime(Math.min(2400, fB * V.ratios[2]), now, 0.08);
  };

  BowlAudio.prototype.updateBow = function (omega, lockLevel) {
    if (this.muted) return;
    var b = this.ensureBow();
    if (!b || !this.ctx) return;
    this.duckBed();
    var now = this.ctx.currentTime;
    var drive = clamp(Math.abs(omega) / 2.4, 0, 1);
    var amp = 0.14 * Math.pow(drive, 0.85) * (1 + 0.18 * clamp(lockLevel || 0, 0, 1));
    b.gOut.gain.setTargetAtTime(amp, now, 0.10);
    b.g3.gain.setTargetAtTime(0.06 + 0.10 * clamp(lockLevel || 0, 0, 1), now, 0.14);
  };

  BowlAudio.prototype.releaseBow = function () {
    if (!this.bow || !this.ctx) return;
    this.bow.gOut.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.55);
  };

  /* Wall-bounce bloom panned by wallBal */
  BowlAudio.prototype.playBounce = function (energy, panVal) {
    if (this.muted || !this.ctx) return;
    var now = this.ctx.currentTime;
    var V = VOICES[this.voiceId] || VOICES.bronze;
    var f = this.soundingBase() * V.ratios[1];
    var o = this.ctx.createOscillator(), g = this.ctx.createGain();
    var pan = this.makePan(clamp(panVal || 0, -0.8, 0.8));
    o.type = 'sine';
    o.frequency.setValueAtTime(Math.min(1800, f), now);
    var amp = clamp(energy * 0.08, 0.005, 0.055);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(amp, now + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    o.connect(g); g.connect(pan); pan.connect(this.touchBus);
    o.start(now); o.stop(now + 0.5);
  };

  /* Sympathetic bowl hum (feedback-safe <= 0.035, 1.2s soft tail blooming as hum fades) */
  BowlAudio.prototype.playSympathetic = function (hz) {
    if (this.muted || !hz || hz < 75 || hz > 640) return;
    var ctx = this.ensure();
    if (!ctx) return;
    var now = ctx.currentTime;
    if (now - this.sympLast < 1.1) return;
    this.sympLast = now;
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(hz, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.032, now + 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);
    o.connect(g); g.connect(this.touchBus);
    o.start(now); o.stop(now + 1.5);
  };

  /* Ambient World Beds */
  BowlAudio.prototype.stopBed = function () {
    if (!this.bedNodes || !this.ctx) return;
    var now = this.ctx.currentTime, bn = this.bedNodes;
    this.bedNodes = null;
    try {
      bn.gain.gain.setTargetAtTime(0.0001, now, 0.18);
      setTimeout(function () {
        for (var i = 0; i < bn.stops.length; i++) { try { bn.stops[i].stop(); } catch (e) {} }
      }, 650);
    } catch (e) {}
  };

  BowlAudio.prototype.startBed = function (id) {
    this.bedId = BEDS[id] ? id : 'off';
    this.stopBed();
    if (this.bedId === 'off') return;
    var ctx = this.ensure();
    if (!ctx) return;
    var now = ctx.currentTime;
    var B = BEDS[this.bedId];
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.setTargetAtTime(0.16, now, 0.45);
    g.connect(this.bedBus);
    var stops = [];

    if (this.bedId === 'rain') {
      var n = ctx.createBufferSource();
      n.buffer = this.noiseBuf; n.loop = true;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 0.65;
      n.connect(bp); bp.connect(g);
      n.start(now); stops.push(n);
    } else if (this.bedId === 'saturn') {
      var s1 = ctx.createOscillator(), s2 = ctx.createOscillator(), lfo = ctx.createOscillator(), lfoG = ctx.createGain();
      var f = ctx.createBiquadFilter();
      f.type = 'bandpass'; f.frequency.value = 294; f.Q.value = 2.2;
      s1.type = 'triangle'; s2.type = 'sine';
      s1.frequency.value = 196; s2.frequency.value = 392;
      lfo.frequency.value = 0.09; lfoG.gain.value = 98;
      lfo.connect(lfoG); lfoG.connect(f.frequency);
      s1.connect(f); s2.connect(f); f.connect(g);
      s1.start(now); s2.start(now); lfo.start(now);
      stops.push(s1, s2, lfo);
    } else {
      var oL = ctx.createOscillator(), oR = ctx.createOscillator();
      var pL = this.makePan(-0.45), pR = this.makePan(0.45);
      oL.type = 'sine'; oR.type = 'sine';
      var half = (B.beat || 0) * 0.5;
      oL.frequency.value = B.base - half;
      oR.frequency.value = B.base + half;
      oL.connect(pL); pL.connect(g);
      oR.connect(pR); pR.connect(g);
      oL.start(now); oR.start(now);
      stops.push(oL, oR);
      if (this.bedId === 'bedtime') {
        var pad = ctx.createOscillator(), padG = ctx.createGain();
        pad.type = 'sine'; pad.frequency.value = 520;
        padG.gain.value = 0.18;
        pad.connect(padG); padG.connect(g);
        pad.start(now); stops.push(pad);
      }
    }
    this.bedNodes = { gain: g, stops: stops };
    if (this.bow) this.tuneBow(this.soundingBase());
  };


  /* ---------- Studio Raindrop Plinks Synth (Layer A Minnaert bubble chirp + Layer B vessel bloom) ---------- */
  BowlAudio.prototype.playRaindrop = function (rNorm, theta, size, overrideFreq) {
    if (this.muted) return;
    if (!this.ctx) return; /* only sound after user has unlocked AudioContext or enabled rain */
    var MAX_RAIN_VOICES = 3;
    if (!this.rainVoices) this.rainVoices = 0;
    if (this.rainVoices >= MAX_RAIN_VOICES) return;
    var ctx = this.ctx;
    if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }

    var now = ctx.currentTime;
    var D = DEPTHS[this.depthId] || DEPTHS.medium;
    var V = VOICES[this.voiceId] || VOICES.bronze;
    var sz = clamp(size || 0.7, 0.35, 1.0);
    var touchDuck = this.touchActive ? 0.55 : 1.0;

    /* Pitch & scale coupling (never duckBed!) */
    var fNote = overrideFreq || (this.noteFreq(rNorm) * (sz < 0.55 ? 2.0 : 1.0));
    if (fNote > 1320) fNote *= 0.5;
    var fDrop = clamp(fNote * 2.0, 420, 1450);

    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = D.rainLpHz;
    lp.Q.value = 0.6;

    var pan = this.makePan(Math.cos(theta) * rNorm * 0.7);
    lp.connect(pan);
    pan.connect(this.touchBus);

    /* Layer A — Minnaert Air-Bubble upward sine chirp */
    var oscA = ctx.createOscillator();
    var gA = ctx.createGain();
    oscA.type = 'sine';
    oscA.frequency.setValueAtTime(fDrop, now);
    var fEnd = Math.min(1450, fDrop * D.rainSweepMul);
    oscA.frequency.exponentialRampToValueAtTime(Math.max(fDrop + 1, fEnd), now + D.rainSweepMs / 1000);
    var peakA = (0.022 + 0.033 * ((sz - 0.35) / 0.65)) * sz * touchDuck;
    var decA = 0.075 + 0.055 * sz;
    gA.gain.setValueAtTime(0.0001, now);
    gA.gain.linearRampToValueAtTime(peakA, now + 0.003);
    gA.gain.exponentialRampToValueAtTime(0.0001, now + 0.003 + decA);
    oscA.connect(gA);
    gA.connect(lp);
    oscA.start(now);
    oscA.stop(now + 0.015 + decA);

    /* Layer B — Sympathetic Vessel Bloom (fundamental + 2nd partial <= 1650 Hz) */
    var decB = clamp(V.decay * 0.35 * D.rainTailMul, 0.55, 1.15);
    var peakB = (0.018 + 0.024 * ((sz - 0.35) / 0.65)) * sz * touchDuck;

    var oscB1 = ctx.createOscillator();
    var gB1 = ctx.createGain();
    oscB1.type = 'sine';
    oscB1.frequency.setValueAtTime(fNote, now);
    gB1.gain.setValueAtTime(0.0001, now);
    gB1.gain.linearRampToValueAtTime(peakB, now + 0.016);
    gB1.gain.exponentialRampToValueAtTime(0.0001, now + 0.016 + decB);
    oscB1.connect(gB1);
    gB1.connect(lp);
    oscB1.start(now);
    oscB1.stop(now + 0.03 + decB);

    var f2 = fNote * V.ratios[1];
    if (f2 <= 1650) {
      var oscB2 = ctx.createOscillator();
      var gB2 = ctx.createGain();
      oscB2.type = 'sine';
      oscB2.frequency.setValueAtTime(f2, now);
      var peakB2 = peakB * 0.18 * V.gain[1];
      gB2.gain.setValueAtTime(0.0001, now);
      gB2.gain.linearRampToValueAtTime(peakB2, now + 0.016);
      gB2.gain.exponentialRampToValueAtTime(0.0001, now + 0.016 + decB * 0.72);
      oscB2.connect(gB2);
      gB2.connect(lp);
      oscB2.start(now);
      oscB2.stop(now + 0.03 + decB * 0.72);
    }

    this.rainVoices++;
    var self = this;
    oscB1.onended = function () {
      self.rainVoices = Math.max(0, self.rainVoices - 1);
      try { lp.disconnect(); pan.disconnect(); } catch (e) {}
    };
  };


  /* ======================= WebGL2/WebGL1 Liquid + Depth + Refraction + Caustics Shader ======================= */
  var VS_SRC = 'attribute vec2 a_pos; void main(){ gl_Position = vec4(a_pos, 0.0, 1.0); }';

  var FS_SRC = [
    'precision highp float;',
    'uniform float u_res;',
    'uniform float u_R;',
    'uniform float u_rimOut;',
    'uniform float u_time;',
    'uniform float u_shape;',
    'uniform float u_kscale;',
    'uniform float u_wallE;',
    'uniform float u_lock;',
    'uniform float u_two;',
    'uniform float u_warm;',
    'uniform vec2  u_coA;',
    'uniform vec2  u_coB;',
    'uniform float u_coAmp;',
    'uniform int   u_count;',
    'uniform float u_m[6];',
    'uniform float u_k[6];',
    'uniform float u_a[6];',
    'uniform float u_ph[6];',
    'uniform vec4  u_rip[10];',
    'uniform vec4  u_ripk[10];',
    'uniform vec3  u_ramp[5];',
    'uniform vec3  u_caus;',
    'uniform vec3  u_spec;',
    'uniform vec3  u_spec2;',
    'uniform vec3  u_fres;',
    'uniform vec3  u_bg;',
    'uniform float u_film;',
    'uniform float u_tmax;',
    'uniform float u_ring;',
    'uniform float u_ringR;',
    'uniform float u_ringW;',
    'uniform float u_ringA;',
    /* v7 optical depth, caustics & 3D tilt camera uniforms */
    'uniform float u_depthH0;',
    'uniform float u_alphaB;',
    'uniform vec3  u_sigmaA;',
    'uniform float u_disp;',
    'uniform float u_caustMix;',
    'uniform vec3  u_camPos;',
    'uniform vec3  u_camR;',
    'uniform vec3  u_camU;',
    'uniform vec3  u_camF;',
    'uniform float u_camFoc;',
    'uniform float u_tiltOn;',

    'float besselJ(int m, float x) {',
    '  float ax = abs(x);',
    '  if (ax < 0.0001) return m == 0 ? 1.0 : 0.0;',
    '  float s = 0.0;',
    '  const float PI = 3.14159265;',
    '  for (int i = 0; i < 24; i++) {',
    '    float t = (float(i) + 0.5) * PI / 24.0;',
    '    s += cos(float(m) * t - ax * sin(t));',
    '  }',
    '  return s / 24.0;',
    '}',

    'float angCos(int m, float c, float s, float ph) {',
    '  if (m == 0) return cos(ph);',
    '  float c0 = 1.0; float c1 = c; float s0 = 0.0; float s1 = s;',
    '  for (int k = 2; k <= 12; k++) {',
    '    if (k <= m) {',
    '      float c2 = 2.0 * c * c1 - c0; c0 = c1; c1 = c2;',
    '      float s2 = 2.0 * c * s1 - s0; s0 = s1; s1 = s2;',
    '    }',
    '  }',
    '  return c1 * cos(ph) - s1 * sin(ph);',
    '}',

    'float sdRoundBox(vec2 p, vec2 b, float rad) {',
    '  vec2 q = abs(p) - b + rad;',
    '  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - rad;',
    '}',

    'float sdHex(vec2 p, float rad) {',
    '  vec3 k = vec3(-0.8660254, 0.5, 0.5773503);',
    '  p = abs(p);',
    '  p -= 2.0 * min(dot(k.xy, p), 0.0) * k.xy;',
    '  p -= vec2(clamp(p.x, -k.z * rad, k.z * rad), rad);',
    '  return length(p) * sign(p.y);',
    '}',

    'float shapeSD(vec2 p) {',
    '  if (u_shape > 1.5) return sdHex(p, 0.90);',
    '  if (u_shape > 0.5) return sdRoundBox(p, vec2(0.78), 0.16);',
    '  return length(p) - 1.0;',
    '}',

    'float rimRadDir(vec2 d) {',
    '  float l = length(d);',
    '  vec2 u = l > 1e-6 ? d / l : vec2(1.0, 0.0);',
    '  if (u_shape > 1.5) {',
    '    float n0 = abs(0.8660254 * u.x + 0.5 * u.y);',
    '    float n1 = abs(u.y);',
    '    float n2 = abs(-0.8660254 * u.x + 0.5 * u.y);',
    '    return 0.90 / max(max(n0, n1), max(n2, 0.001));',
    '  }',
    '  if (u_shape > 0.5) {',
    '    float m = max(abs(u.x), abs(u.y));',
    '    return min(0.78 / max(m, 0.001), 1.02);',
    '  }',
    '  return 1.0;',
    '}',
    'float rimRad(float ang) { return rimRadDir(vec2(cos(ang), sin(ang))); }',

    'float height(vec2 p) {',
    '  float r = length(p);',
    '  float sd = shapeSD(p);',
    '  float h = 0.0;',
    '  if (sd < 0.04) {',
    '    float invR = 1.0 / max(r, 1e-6);',
    '    float c = p.x * invR; float s = p.y * invR;',
    '    float rEff = (u_shape < 0.5 && abs(u_kscale - 1.0) > 0.01) ? pow(clamp(r, 0.0, 1.0), u_kscale > 1.1 ? 0.78 : 1.28) : r;',
    '    for (int j = 0; j < 6; j++) {',
    '      if (j < u_count) {',
    '        int m = int(u_m[j] + 0.5);',
    '        h += u_a[j] * besselJ(m, u_k[j] * rEff) * angCos(m, c, s, u_ph[j]);',
    '      }',
    '    }',
    '    float edge = clamp(-sd / 0.06, 0.0, 1.0);',
    '    h *= 0.88 + 0.12 * edge;',
    '    if (u_shape > 1.5) {',
    '      float fk = 10.5 * u_kscale;',
    '      float hexH = 0.0;',
    '      for (int j = 0; j < 3; j++) {',
    '        float aj = float(j) * 1.04719755;',
    '        hexH += cos(fk * (p.x * cos(aj) + p.y * sin(aj)) + u_time * 0.45);',
    '      }',
    '      h = h * 0.65 + hexH * (0.16 + 0.24 * u_lock);',
    '    } else if (u_shape > 0.5) {',
    '      float sq = cos(3.0 * 3.14159 * p.x * 0.92 * u_kscale) * cos(5.0 * 3.14159 * p.y * 0.92 * u_kscale) - cos(5.0 * 3.14159 * p.x * 0.92 * u_kscale) * cos(3.0 * 3.14159 * p.y * 0.92 * u_kscale);',
    '      h = h * 0.65 + sq * (0.16 + 0.26 * u_lock) * (0.85 + 0.15 * cos(u_time * 0.7));',
    '    }',
    '    if (u_lock > 0.02) {',
    '      float sym = u_shape > 1.5 ? 6.0 : (u_shape > 0.5 ? 4.0 : 8.0);',
    '      float mand = besselJ(int(sym), 13.5 * r) * angCos(int(sym), c, s, u_time * 0.35) + 0.65 * besselJ(0, 16.47 * r);',
    '      h += u_lock * 0.55 * mand;',
    '    }',
    '    if (u_coAmp > 0.01) {',
    '      float dA = length(p - u_coA);',
    '      float dB = length(p - u_coB);',
    '      float midD = length(p - 0.5 * (u_coA + u_coB));',
    '      float span = max(0.18, length(u_coA - u_coB));',
    '      float envC = exp(-midD * midD / (span * span * 0.65 + 0.08));',
    '      float flower = cos(28.0 * dA - u_time * 3.4) + cos(28.0 * dB - u_time * 3.4);',
    '      float bridge = cos(22.0 * (dA - dB)) * cos(18.0 * (dA + dB) - u_time * 2.8);',
    '      h += u_coAmp * envC * (0.32 * flower + 0.38 * bridge);',
    '    }',
    '  }',
    '  for (int q = 0; q < 10; q++) {',
    '    vec4 rp = u_rip[q];',
    '    if (rp.w > 0.0005 && rp.z >= 0.0 && rp.z < 4.5 && sd < 0.02) {',
    '      vec4 rk = u_ripk[q];',
    '      float age = rp.z;',
    '      float cg = rk.x; float w0 = rk.y; float kw = rk.z; float cp = rk.w;',
    '      float w2 = w0 * w0 + 0.0004 * age * age;',
    '      float d = distance(p, rp.xy);',
    '      float envDist = d - age * cg;',
    '      float phDist  = d - age * cp;',
    '      float env = exp(-age * 1.05) * exp(-envDist * envDist / w2);',
    '      h += rp.w * env * cos(phDist * kw);',
    '      float rc = length(rp.xy);',
    '      float dWall = max(0.02, rimRadDir(rp.xy) - rc);',
    '      if (cg * age >= dWall) {',
    '        float minL = 10.0;',
    '        for (int j = 0; j < 32; j++) {',
    '          float ang = float(j) * 0.19634954;',
    '          float rrj = rimRad(ang);',
    '          vec2 W = vec2(rrj * cos(ang), rrj * sin(ang));',
    '          float L = distance(rp.xy, W) + distance(W, p);',
    '          if (L < minL) minL = L;',
    '        }',
    '        float rEnv = minL - age * cg;',
    '        float rPh  = minL - age * cp;',
    '        float refl = 0.45 * rp.w * exp(-age * 1.05) * exp(-rEnv * rEnv / w2) * cos(rPh * kw);',
    '        h += refl * smoothstep(dWall - 0.02, dWall + 0.05, cg * age);',
    '      }',
    '    }',
    '  }',
    '  return h;',
    '}',

    'vec3 sampleSmoothRamp(float t) {',
    '  float f = clamp(t, 0.0, 1.0) * 4.0;',
    '  vec3 c = u_ramp[0];',
    '  c = mix(c, u_ramp[1], smoothstep(0.0, 1.0, f));',
    '  c = mix(c, u_ramp[2], smoothstep(1.0, 2.0, f));',
    '  c = mix(c, u_ramp[3], smoothstep(2.0, 3.0, f));',
    '  c = mix(c, u_ramp[4], smoothstep(3.0, 4.0, f));',
    '  return c;',
    '}',

    /* Closed-form Citardauq ray-paraboloid floor intersection (Professor Pi §1.3) */
    'float intersectBasinFloor(vec2 p0, float z0, vec3 T, float H0, float alphaB) {',
    '  float ha = H0 * alphaB;',
    '  float A = ha * dot(T.xy, T.xy);',
    '  float B = 2.0 * ha * dot(p0, T.xy) - T.z;',
    '  float C = ha * dot(p0, p0) - H0 - z0;',
    '  float disc = max(B * B - 4.0 * A * C, 0.0);',
    '  return (-2.0 * C) / max(B + sqrt(disc), 1e-5);',
    '}',

    'vec2 floorLightHit(vec2 p0, float z0, vec3 N, vec3 L, float eta) {',
    '  vec3 TL = refract(-L, N, eta);',
    '  float sL = intersectBasinFloor(p0, z0, TL, u_depthH0, u_alphaB);',
    '  return p0 + sL * TL.xy;',
    '}',

    'vec3 softNormalFromGrad(float gx, float gy) {',
    '  float sx = gx / (1.0 + 0.10 * abs(gx));',
    '  float sy = gy / (1.0 + 0.10 * abs(gy));',
    '  return normalize(vec3(-sx * 0.20, -sy * 0.20, 1.0));',
    '}',

    /* Procedural smooth river pebble with soft bottom contact shadow */
    'vec3 addPebble(vec3 col, vec2 q, vec2 ctr, vec2 rad, float ang, vec3 stoneCol, vec2 Lxy) {',
    '  float ca = cos(ang), sa = sin(ang);',
    '  vec2 d = q - ctr;',
    '  vec2 rot = vec2(ca * d.x + sa * d.y, -sa * d.x + ca * d.y);',
    '  vec2 shD = d + Lxy * 0.026;',
    '  vec2 shRot = vec2(ca * shD.x + sa * shD.y, -sa * shD.x + ca * shD.y);',
    '  float shDist = length(shRot / (rad * 1.16));',
    '  float shadow = 1.0 - 0.34 * (1.0 - smoothstep(0.65, 1.25, shDist));',
    '  col *= shadow;',
    '  vec2 u = rot / rad;',
    '  float dist = length(u);',
    '  if (dist < 1.04) {',
    '    float m = 1.0 - smoothstep(0.86, 1.02, dist);',
    '    float dome = sqrt(max(0.0, 1.0 - min(dist * dist, 1.0)));',
    '    vec3 pn = normalize(vec3(u.x * 0.72, u.y * 0.72, dome + 0.25));',
    '    float ndl = max(dot(pn, normalize(vec3(-0.38, 0.46, 0.80))), 0.0);',
    '    float spec = pow(max(dot(pn, normalize(vec3(-0.22, 0.26, 0.94))), 0.0), 18.0) * 0.14;',
    '    vec3 lit = stoneCol * (0.58 + 0.56 * ndl) + vec3(spec);',
    '    col = mix(col, lit, m);',
    '  }',
    '  return col;',
    '}',

    /* Engraved Bronze Basin Floor + 12-petal Seed-of-Life Lotus + 4 Smooth River Pebbles (Art Director §1 + Pi §1.5) */
    'vec3 basinFloorAlbedo(vec2 q) {',
    '  float rf = length(q);',
    '  float invR = 1.0 / max(rf, 1e-6);',
    '  float cf = q.x * invR; float sf = q.y * invR;',
    '  float sdQ = shapeSD(q);',

    /* Bronze patina radial gradient (Night vs Warm Paper) */
    '  vec3 cWall = mix(vec3(0.102, 0.078, 0.063), vec3(0.420, 0.329, 0.235), u_warm);',
    '  vec3 cMid  = mix(vec3(0.173, 0.129, 0.090), vec3(0.557, 0.451, 0.329), u_warm);',
    '  vec3 cCtr  = mix(vec3(0.231, 0.173, 0.118), vec3(0.663, 0.557, 0.424), u_warm);',
    '  vec3 base = mix(cCtr, cMid, smoothstep(0.0, 0.62, rf));',
    '  base = mix(base, cWall, smoothstep(0.55, 0.98, rf));',

    /* Subtle radial lathe sheen + low-contrast hammered grain */
    '  float lathe = 0.032 * sin(rf * 115.0);',
    '  float grain = 0.020 * sin(q.x * 34.0 + q.y * 21.0) * cos(q.x * 19.0 - q.y * 31.0);',
    '  base *= (1.0 + lathe + grain);',

    /* Recessed 12-petal Seed-of-Life lotus rosette inside r < 0.42 */
    '  float petOuter = 0.29 + 0.085 * abs(angCos(6, cf, sf, 0.0));',
    '  float petInner = 0.16 + 0.052 * angCos(12, cf, sf, 0.0);',
    '  float lotus = exp(-pow((rf - petOuter) / 0.018, 2.0)) * (1.0 - smoothstep(0.36, 0.44, rf))',
    '              + 0.90 * exp(-pow((rf - petInner) / 0.016, 2.0)) * (1.0 - smoothstep(0.22, 0.28, rf))',
    '              + 0.70 * exp(-pow((rf - 0.075) / 0.014, 2.0));',

    /* Two delicate concentric rings (r=0.56, r=0.74) cleanly clipped inside active polygon so ZERO circular ring ever touches Hexagon/Square wall */
    '  float polyClip = 1.0 - smoothstep(-0.10, -0.04, sdQ);',
    '  float ring1 = exp(-pow((rf - 0.56) / 0.011, 2.0)) * polyClip;',
    '  float ring2 = (u_shape < 0.5 ? exp(-pow((rf - 0.76) / 0.012, 2.0)) : 0.0) * polyClip;',
    '  float tickBand = smoothstep(0.46, 0.50, rf) * (1.0 - smoothstep(0.54, 0.58, rf)) * polyClip;',
    '  float ticks12 = pow(max(0.0, angCos(12, cf, sf, 0.0)), 14.0) * tickBand;',

    '  float motif = clamp(0.65 * lotus + 0.50 * ring1 + 0.45 * ring2 + 0.48 * ticks12, 0.0, 1.0);',
    /* Recessed engraving: 18% darkened groove + warm bronze bevel catchlight */
    '  vec3 bevelCol = mix(vec3(0.62, 0.46, 0.25), vec3(0.90, 0.76, 0.52), u_warm);',
    '  float bevelMask = clamp(motif * (0.55 + 0.45 * clamp(-q.x + q.y, 0.0, 1.0)), 0.0, 1.0);',
    '  vec3 col = base * (1.0 - 0.20 * motif) + bevelCol * bevelMask * 0.42;',

    /* 4 smooth river pebbles (0.58 < r < 0.74) */
    '  vec2 Lxy = vec2(-0.38, 0.46);',
    '  vec3 pSlate = mix(vec3(0.239, 0.220, 0.200), vec3(0.431, 0.396, 0.357), u_warm);',
    '  vec3 pWarm  = mix(vec3(0.333, 0.310, 0.278), vec3(0.541, 0.502, 0.447), u_warm);',
    '  vec3 pJade  = mix(vec3(0.290, 0.353, 0.322), vec3(0.424, 0.510, 0.463), u_warm);',
    '  vec3 pBrz   = mix(vec3(0.306, 0.267, 0.231), vec3(0.498, 0.443, 0.384), u_warm);',
    '  col = addPebble(col, q, vec2(-0.46, -0.38), vec2(0.092, 0.066),  0.42, pSlate, Lxy);',
    '  col = addPebble(col, q, vec2( 0.50, -0.34), vec2(0.082, 0.060), -0.55, pWarm,  Lxy);',
    '  col = addPebble(col, q, vec2( 0.44,  0.44), vec2(0.088, 0.064),  0.78, pJade,  Lxy);',
    '  col = addPebble(col, q, vec2(-0.52,  0.34), vec2(0.074, 0.055), -0.30, pBrz,   Lxy);',

    /* Subtle rim ambient occlusion */
    '  float ao = 1.0 - 0.24 * smoothstep(-0.22, 0.0, sdQ);',
    '  return col * ao;',
    '}',

    'void main() {',
    '  vec2 uv = gl_FragCoord.xy / u_res;',
    '  vec2 s = (uv * 2.0 - 1.0) / (2.0 * u_R);',
    '  vec3 D = normalize(u_camFoc * u_camF + s.x * u_camR + s.y * u_camU);',
    '  float tw = -u_camPos.z / min(D.z, -1e-4);',
    '  vec2 p = u_camPos.xy + tw * D.xy;',
    '  float sd = shapeSD(p);',

    /* 3D Curved Inner Bronze Wall (visible on tilted back arc between z=0 and z_rim=0.16) */
    '  if (sd > 0.008) {',
    '    if (u_tiltOn > 0.5) {',
    '      float zRim = 0.16;',
    '      float tTop = (zRim - u_camPos.z) / min(D.z, -1e-4);',
    '      vec2 pTop = u_camPos.xy + tTop * D.xy;',
    '      float sdTop = shapeSD(pTop / (1.0 + 0.18 * zRim));',
    '      if (sdTop <= 0.008) {',
    '        /* Binary search exact hit on flared inner wall z in [0, zRim] */',
    '        float lo = tTop, hi = tw;',
    '        for (int k = 0; k < 7; k++) {',
    '          float mid = 0.5 * (lo + hi);',
    '          vec3 Pm = u_camPos + mid * D;',
    '          float sdm = shapeSD(Pm.xy / (1.0 + 0.18 * max(Pm.z, 0.0)));',
    '          if (sdm < 0.0) lo = mid; else hi = mid;',
    '        }',
    '        vec3 Ph = u_camPos + 0.5 * (lo + hi) * D;',
    '        float zNorm = clamp(Ph.z / zRim, 0.0, 1.0);',
    '        vec2 wDir = normalize(Ph.xy + vec2(1e-5));',
    '        vec3 wN = normalize(vec3(-wDir.x, -wDir.y, 0.18));',
    '        vec3 L = normalize(vec3(-0.38, 0.46, 0.80));',
    '        float ndl = max(dot(wN, L), 0.0);',
    '        vec3 wBase = mix(vec3(0.26, 0.17, 0.09), vec3(0.62, 0.44, 0.24), u_warm);',
    '        vec3 wHi   = mix(vec3(0.76, 0.55, 0.28), vec3(0.88, 0.70, 0.42), u_warm);',
    '        float brush = 0.05 * sin(zNorm * 42.0 + Ph.x * 18.0);',
    '        /* Wet darkened capillary band just above waterline */',
    '        float wet = 1.0 - 0.32 * (1.0 - smoothstep(0.0, 0.22, zNorm));',
    '        vec3 wCol = mix(wBase, wHi, 0.28 + 0.62 * ndl) * (1.0 + brush) * wet;',
    '        wCol += u_spec * 0.14 * (1.0 - smoothstep(0.0, 0.14, zNorm)) * (0.4 + 0.6 * ndl);',
    '        wCol = min(wCol, vec3(u_tmax));',
    '        float wAlpha = 1.0 - smoothstep(-0.006, 0.008, sdTop);',
    '        gl_FragColor = vec4(wCol * wAlpha, wAlpha);',
    '        return;',
    '      }',
    '    }',
    '    /* Mic Halo follows active shape SDF (ZERO circular ring inside/around Hexagon!) */',
    '    if (u_ring > 0.5) {',
    '      float dR = abs(sd - (u_ringR - 1.0));',
    '      float halo = exp(-pow(dR / max(u_ringW, 0.002), 2.0)) * u_ringA;',
    '      gl_FragColor = vec4(u_caus * halo, halo);',
    '      return;',
    '    }',
    '    gl_FragColor = vec4(0.0, 0.0, 0.0, 0.0);',
    '    return;',
    '  }',

    /* 9-sample stencil for smooth normal + analytic 2nd derivatives -> exact Jacobian floor caustics */
    '  float e = 4.2 / (u_res * u_R);',
    '  float h   = height(p);',
    '  float hxp = height(p + vec2( e,  0.0));',
    '  float hxm = height(p + vec2(-e,  0.0));',
    '  float hyp = height(p + vec2( 0.0,  e));',
    '  float hym = height(p + vec2( 0.0, -e));',
    '  float hpp = height(p + vec2( e,  e));',
    '  float hpm = height(p + vec2( e, -e));',
    '  float hmp = height(p + vec2(-e,  e));',
    '  float hmm = height(p + vec2(-e, -e));',

    '  float gx = (hxp - hxm) / (2.0 * e);',
    '  float gy = (hyp - hym) / (2.0 * e);',
    '  float hxx = (hxp - 2.0 * h + hxm) / (e * e);',
    '  float hyy = (hyp - 2.0 * h + hym) / (e * e);',
    '  float hxy = (hpp - hpm - hmp + hmm) / (4.0 * e * e);',
    '  float lap = hxx + hyy;',
    '  vec3 n = softNormalFromGrad(gx, gy);',

    '  vec3 V = normalize(-D);',
    '  vec3 L = normalize(vec3(-0.38, 0.46, 0.80));',
    '  vec3 H = normalize(L + V);',
    '  vec3 L2 = normalize(vec3(0.60, 0.28, 0.75));',
    '  vec3 H2 = normalize(L2 + V);',
    '  float ndl = max(dot(n, L), 0.0);',
    '  float ndv = clamp(dot(n, V), 0.0, 1.0);',

    '  float hSoft = h / (1.0 + abs(h));',
    '  float z0 = 0.018 * hSoft;',
    '  float eta = 0.7501875;', /* 1.0 / 1.333 */

    /* Exact 3D Snell refraction of view ray to concave paraboloid floor */
    '  vec3 TV = refract(-V, n, eta);',
    '  float sV = intersectBasinFloor(p, z0, TV, u_depthH0, u_alphaB);',
    '  vec2 q = p + sV * TV.xy;',
    '  float rLim = rimRadDir(q) * 0.992;',
    '  float rq = length(q);',
    '  if (rq > rLim) q *= rLim / rq;',
    '  vec3 floorAlb = basinFloorAlbedo(q);',

    /* Real-time 2x2 Jacobian floor caustics via 9-sample stencil (zero dFdx/dFdy quad artifacts) */
    '  float ec = 1.5 * e;',
    '  vec3 nXp = softNormalFromGrad(gx + hxx * ec, gy + hxy * ec);',
    '  vec3 nXm = softNormalFromGrad(gx - hxx * ec, gy - hxy * ec);',
    '  vec3 nYp = softNormalFromGrad(gx + hxy * ec, gy + hyy * ec);',
    '  vec3 nYm = softNormalFromGrad(gx - hxy * ec, gy - hyy * ec);',
    '  vec2 FXp = floorLightHit(p + vec2( ec, 0.0), z0, nXp, L, eta);',
    '  vec2 FXm = floorLightHit(p + vec2(-ec, 0.0), z0, nXm, L, eta);',
    '  vec2 FYp = floorLightHit(p + vec2(0.0,  ec), z0, nYp, L, eta);',
    '  vec2 FYm = floorLightHit(p + vec2(0.0, -ec), z0, nYm, L, eta);',
    '  vec2 dFx = (FXp - FXm) / (2.0 * ec);',
    '  vec2 dFy = (FYp - FYm) / (2.0 * ec);',
    '  float J = dFx.x * dFy.y - dFx.y * dFy.x;',
    '  float Icaust = clamp(1.0 / max(abs(J), 0.26), 0.30, 2.5);',

    /* Optional subtle chromatic dispersion on desktop crests (u_disp = 0.35, phone 0.0) */
    '  vec3 IcaustRGB = vec3(Icaust);',
    '  if (u_disp > 0.01 && Icaust > 1.25) {',
    '    float dispAmt = u_disp * smoothstep(1.25, 2.4, Icaust);',
    '    vec3 tint = mix(vec3(1.06, 1.00, 0.92), vec3(0.93, 1.00, 1.07), 0.5 + 0.5 * clamp(n.x * 4.0, -1.0, 1.0));',
    '    IcaustRGB *= mix(vec3(1.0), tint, dispAmt);',
    '  }',

    /* Illuminate engraved bronze floor & pebbles with Jacobian caustics */
    '  vec3 causCol = mix(u_caus, u_spec, 0.22);',
    '  if (u_coAmp > 0.05 || u_two > 0.5) {',
    '    causCol = mix(causCol, u_spec2, (0.5 + 0.5 * hSoft) * 0.28);',
    '  }',
    '  vec3 CfloorLit = floorAlb * (0.52 + 0.48 * IcaustRGB) + causCol * max(Icaust - 1.0, 0.0) * 0.15;',

    /* Beer-Lambert water absorption + deep jewel scatter */
    '  vec3 deepCol = sampleSmoothRamp(0.28);',
    '  vec3 tau = exp(-u_sigmaA * (sV * 0.88));',
    '  vec3 Cunder = CfloorLit * tau + deepCol * (vec3(1.0) - tau);',

    /* Exact Schlick Fresnel (F0 = 0.02037) + Curved Warm Paper-Lantern Reflection (Art Director §3 + Pi §3.2) */
    '  float F0 = 0.02037;',
    '  float F = F0 + (1.0 - F0) * pow(1.0 - ndv, 5.0);',
    '  vec3 Rrefl = reflect(-V, n);',
    '  vec3 domeDark = mix(vec3(0.06, 0.08, 0.14), vec3(0.68, 0.62, 0.50), u_warm);',
    '  vec3 domeLit  = mix(vec3(0.22, 0.26, 0.34), vec3(0.92, 0.84, 0.68), u_warm);',
    '  vec3 Crefl = mix(domeDark, domeLit, clamp(Rrefl.z * 0.8 + 0.2, 0.0, 1.0));',
    /* Soft curved paper-lantern reflection on upper-left slope distorted by n.xy * 0.28 */
    '  vec2 lpPos = p + n.xy * 0.28 - vec2(-0.32, 0.34);',
    '  float lanternArc = exp(-dot(lpPos * vec2(1.15, 1.75), lpPos * vec2(1.15, 1.75)) / 0.16);',
    '  vec3 lanternCol = mix(vec3(0.96, 0.72, 0.26), vec3(1.00, 0.95, 0.85), clamp(lanternArc, 0.0, 1.0));',
    '  Crefl += lanternCol * lanternArc * (0.48 - 0.12 * u_warm);',
    '  Crefl += pow(max(dot(Rrefl, L), 0.0), 14.0) * u_spec * 0.38;',
    '  if (Rrefl.z < 0.28) {',
    '    vec3 bronzeRefl = mix(vec3(0.32, 0.22, 0.12), vec3(0.66, 0.48, 0.28), u_warm);',
    '    Crefl = mix(Crefl, bronzeRefl, (1.0 - Rrefl.z / 0.28) * 0.35);',
    '  }',

    /* Physical underwater + Fresnel reflection composite */
    '  vec3 col = (1.0 - F) * Cunder + F * Crefl;',
    /* Subtle lantern surface sheen even at low angle so the curved paper-lantern reads gently */
    '  col += lanternCol * lanternArc * (0.065 + 0.16 * F);',

    /* Softened v6 surface filament sheen (15% blend, Art Director §4: wider ramp 0.04..0.72, cap 0.46, trough 0.10) */
    '  float lapSoft = (lap * 0.015) / (1.0 + abs(lap * 0.015));',
    '  float focus = smoothstep(0.04, 0.72, max(0.0, -lapSoft));',
    '  float caustSurf = pow(focus, 1.45) * (1.0 - smoothstep(-0.07, 0.0, sd) * 0.45);',
    '  col = mix(col, mix(col, causCol, 0.55), clamp(caustSurf * (1.0 - u_caustMix) * 2.2, 0.0, 0.46));',
    '  float trough = smoothstep(0.08, 0.60, max(0.0, lapSoft));',
    '  col = mix(col, deepCol * 0.92, 0.10 * trough);',

    /* Soft two-lobe candle specular */
    '  float ndh = max(dot(n, H), 0.0);',
    '  col += 0.34 * pow(ndh, 110.0) * u_spec;',
    '  col += 0.08 * pow(ndh, 20.0) * u_spec;',
    '  col += 0.10 * pow(max(dot(n, H2), 0.0), 56.0) * u_spec2;',

    /* Gentle iridescence for Opal Honey / Seafoam */
    '  if (u_film > 0.05) {',
    '    float slopeLen = length(n.xy);',
    '    float slopeHi = slopeLen / (1.0 + slopeLen);',
    '    vec3 iri = 0.5 + 0.5 * cos(vec3(0.0, 2.094, 4.188) + 4.5 * (1.0 - ndv) + hSoft * 2.5);',
    '    col = mix(col, col * 0.76 + iri * 0.38, u_film * (0.14 + 0.28 * slopeHi));',
    '  }',

    /* Live wave-displaced capillary meniscus highlight along waterline */
    '  float sdWave = sd - hSoft * 0.012;',
    '  float rimGlow = exp(-pow((sdWave + 0.022) / 0.020, 2.0));',
    '  float lampSide = 0.55 + 0.45 * clamp(-(p.x - p.y) / 1.2, -1.0, 1.0);',
    '  col += rimGlow * lampSide * (0.24 + 0.22 * u_lock) * u_spec;',

    /* Strict Bedtime Glow luminance shoulder <= u_tmax (0.82-0.84) */
    '  vec3 knee = vec3(u_tmax * 0.78);',
    '  vec3 over = max(col - knee, 0.0);',
    '  col = min(col, knee) + (u_tmax - knee.x) * (over / (over + (u_tmax - knee.x)));',
    '  col = min(col, vec3(u_tmax));',
    '  float alpha = 1.0 - smoothstep(-0.012, 0.008, sd);',
    '  gl_FragColor = vec4(col * alpha, alpha);',
    '}'
  ].join('\n');

  /* ======================= Golden Pollen Point-Sprite Shader (Professor Pi §2.4 + Art Director §2) ======================= */
  var POLLEN_VS = [
    'attribute vec4 a_pollen;', /* xy=bowl pos, z=sizePx, w=seed */
    'uniform float u_R;',
    'uniform float u_dpr;',
    'uniform vec3  u_camPos;',
    'uniform vec3  u_camR;',
    'uniform vec3  u_camU;',
    'uniform vec3  u_camF;',
    'uniform float u_camFoc;',
    'varying float v_seed;',
    'varying vec2  v_p;',
    'void main() {',
    '  vec3 P = vec3(a_pollen.xy, 0.010);',
    '  vec3 d = P - u_camPos;',
    '  float dz = max(dot(d, u_camF), 0.1);',
    '  float sx = u_camFoc * dot(d, u_camR) / dz;',
    '  float sy = u_camFoc * dot(d, u_camU) / dz;',
    '  gl_Position = vec4(sx * 2.0 * u_R, sy * 2.0 * u_R, 0.0, 1.0);',
    '  gl_PointSize = a_pollen.z * u_dpr * (u_camFoc / dz);',
    '  v_seed = a_pollen.w;',
    '  v_p = a_pollen.xy;',
    '}'
  ].join('\n');

  var POLLEN_FS = [
    'precision mediump float;',
    'uniform float u_warm;',
    'uniform float u_duet;',
    'uniform float u_tmax;',
    'varying float v_seed;',
    'varying vec2  v_p;',
    'void main() {',
    '  vec2 c = gl_PointCoord * 2.0 - 1.0;',
    '  float r2 = dot(c, c);',
    '  if (r2 > 1.0) discard;',
    '  float core = exp(-r2 * 6.5);',
    '  float halo = exp(-r2 * 2.2) * 0.45;',
    '  float lamp = 0.78 + 0.22 * clamp((-v_p.x + v_p.y) * 0.6 + 0.5, 0.0, 1.0);',
    '  vec3 col;',
    '  float alpha;',
    '  if (u_warm > 0.5) {',
    '    /* Warm Paper: #CF7E19 amber-gold + #FFF2D8 sunlit glint + faint #72583F micro-ring */',
    '    vec3 amber = vec3(0.812, 0.494, 0.098);',
    '    vec3 glint = vec3(1.000, 0.949, 0.847);',
    '    vec3 ringC = vec3(0.447, 0.345, 0.247);',
    '    float ringM = smoothstep(0.42, 0.68, r2) * (1.0 - smoothstep(0.75, 1.0, r2));',
    '    col = mix(amber, glint, core * 0.65) * lamp;',
    '    col = mix(col, ringC, ringM * 0.45);',
    '    alpha = clamp((core * 0.72 + halo * 0.32 + ringM * 0.22) * (0.72 + 0.28 * v_seed), 0.0, 0.76);',
    '  } else {',
    '    /* Night: #F5B742 core + #E8D4A2 halo (+ ~20% seafoam #6F9A7A during two-note / Co-Play duet) */',
    '    vec3 goldCore = vec3(0.961, 0.718, 0.259);',
    '    vec3 goldHalo = vec3(0.910, 0.831, 0.635);',
    '    vec3 seafoam  = vec3(0.435, 0.604, 0.478);',
    '    float isSea = (u_duet > 0.5 && v_seed > 0.80) ? 1.0 : 0.0;',
    '    vec3 baseC = mix(mix(goldHalo, goldCore, core), seafoam, isSea * 0.85);',
    '    col = baseC * lamp;',
    '    alpha = clamp((core * 0.68 + halo * 0.36) * (0.68 + 0.32 * v_seed), 0.0, 0.68);',
    '  }',
    '  col = min(col, vec3(u_tmax));',
    '  gl_FragColor = vec4(col, alpha);',
    '}'
  ].join('\n');

  /* ======================= Styles (Zero overlap, >= 18px air, calm gallery framing) ======================= */
  var CSS = [
    '.wb7-root{position:relative;width:100%;height:100vh;height:100dvh;overflow:hidden;user-select:none;-webkit-user-select:none;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;transition:background .15s ease}',
    '.wb7-root.wb7-night{background:radial-gradient(circle at 50% 44%,#171324 0%,#0B0913 72%);color:#F6E7C8}',
    '.wb7-root.wb7-warm{background:radial-gradient(circle at 50% 44%,#F9EBD0 0%,#EED7AC 76%);color:#3A2A1B}',
    '.wb7-stage{position:absolute;left:50%;transform:translateX(-50%);touch-action:none}',
    '.wb7-cv,.wb7-ov{position:absolute;inset:0;width:100%;height:100%;display:block}',
    '.wb7-ov{pointer-events:none}',

    /* Top hint pill */
    '.wb7-hint{position:absolute;top:14px;left:50%;transform:translateX(-50%);padding:6px 16px;border-radius:999px;font-size:13px;font-weight:500;letter-spacing:.03em;white-space:nowrap;transition:opacity .45s ease;pointer-events:none;z-index:5}',
    '.wb7-night .wb7-hint{color:rgba(255,242,216,.88);background:rgba(20,16,30,.64);border:1px solid rgba(245,183,66,.34)}',
    '.wb7-warm .wb7-hint{color:#5A4430;background:rgba(250,240,216,.80);border:1px solid rgba(212,152,52,.44)}',
    '.wb7-hint.wb7-gone{opacity:0}',

    /* Top-right minimal icon cluster (Sound · Theme · Shape) */
    '.wb7-top{position:absolute;top:12px;right:14px;display:flex;gap:8px;z-index:10}',
    '.wb7-ibtn{width:38px;height:38px;border-radius:999px;border:1px solid transparent;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;font-size:16px;transition:transform .12s;padding:0}',
    '.wb7-ibtn:active{transform:scale(.94)}',
    '.wb7-night .wb7-ibtn{background:rgba(28,22,40,.78);color:#F3DFB6;border-color:rgba(245,183,66,.26)}',
    '.wb7-night .wb7-ibtn:hover{background:rgba(46,36,64,.92);border-color:rgba(245,183,66,.55)}',
    '.wb7-warm .wb7-ibtn{background:rgba(250,240,216,.85);color:#4E3A26;border-color:rgba(160,118,58,.32)}',
    '.wb7-warm .wb7-ibtn:hover{background:#FFF6E0;border-color:rgba(160,118,58,.65)}',

    /* Single slim floating bottom pill */
    '.wb7-pill{position:absolute;bottom:18px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:6px;padding:5px 8px;border-radius:999px;z-index:12;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}',
    '.wb7-night .wb7-pill{background:rgba(24,19,35,.84);color:#F6E7C8;border:1px solid rgba(245,183,66,.28);box-shadow:0 8px 26px rgba(0,0,0,.42)}',
    '.wb7-warm .wb7-pill{background:rgba(250,240,218,.92);color:#3A2A1B;border:1px solid rgba(164,122,62,.42);box-shadow:0 6px 20px rgba(92,68,42,.16)}',
    '.wb7-pbtn{height:34px;padding:0 12px;border-radius:999px;border:none;background:transparent;color:inherit;font-size:13px;font-weight:500;cursor:pointer;display:inline-flex;align-items:center;gap:6px;white-space:nowrap;transition:none}',
    '.wb7-night .wb7-pbtn{color:#F6E7C8}',
    '.wb7-warm .wb7-pbtn{color:#3A2A1B}',
    '.wb7-night .wb7-pbtn:hover{background:rgba(245,183,66,.14)}',
    '.wb7-warm .wb7-pbtn:hover{background:rgba(164,122,62,.14)}',
    '.wb7-pbtn.wb7-on{background:#D8A24A!important;color:#1E1408!important}',
    '.wb7-sep{width:1px;height:18px;opacity:.22;background:currentColor}',

    /* Options (Bowl Studio) sliders icon: inherits button text colour -> cream on dark dock, deep bronze on gold */
    '.wb7-opts-btn{width:34px;height:34px;padding:0;justify-content:center}',
    '.wb7-opts-ico{width:20px;height:20px;display:block;color:inherit;pointer-events:none}',
    '.wb7-pbtn.wb7-on .wb7-opts-ico{color:#1D140A}',

    /* Visible hover / focus tooltips for the icon-only dock buttons */
    '.wb7-tip{position:absolute;z-index:30;font-size:13px;line-height:1.3;font-weight:500;padding:7px 12px;border-radius:11px;pointer-events:none;white-space:nowrap;opacity:0;transition:opacity .15s ease;box-shadow:0 4px 14px rgba(0,0,0,.30)}',
    '.wb7-tip.wb7-tip-show{opacity:1}',
    '.wb7-tip .wb7-tip-caret{position:absolute;width:9px;height:9px;transform:rotate(45deg);background:inherit;bottom:-4px;margin-left:-4.5px}',
    '.wb7-night .wb7-tip{background:#FFF4DC;color:#2A1C0C}',
    '.wb7-warm .wb7-tip{background:#2A1C0C;color:#FFF4DC}',
    '@media (prefers-reduced-motion: reduce){.wb7-tip{transition:none}}',

    /* Glowing Liquid Look Jewel */
    '.wb7-jewel-btn{width:34px;height:34px;padding:0;justify-content:center}',
    '.wb7-jewel{width:18px;height:18px;border-radius:50%;display:block;box-shadow:inset -3px -3px 5px rgba(0,0,0,.35),inset 2px 2px 4px rgba(255,255,255,.55),0 0 8px rgba(245,183,66,.45);border:1.5px solid rgba(255,244,218,.75);transition:background .25s ease}',

    /* For grown-ups link */
    '.wb7-info{position:absolute;bottom:14px;right:18px;font-size:12px;opacity:.78;background:none;border:none;color:inherit;cursor:pointer;text-decoration:underline;text-underline-offset:3px;z-index:10;padding:4px 6px}',
    '.wb7-warm .wb7-info{color:#4E3A26}',
    '.wb7-night .wb7-info{color:#E8D5B0}',
    '.wb7-info:hover{opacity:1}',

    /* Resonance Lock subtle badge (only appears when locked) */
    '.wb7-lock-badge{position:absolute;top:54px;left:50%;transform:translateX(-50%);font-size:11.5px;letter-spacing:.05em;padding:3px 11px;border-radius:999px;opacity:0;transition:opacity .35s ease;pointer-events:none;z-index:6}',
    '.wb7-night .wb7-lock-badge{background:rgba(216,162,74,.20);color:#F3D89A;border:1px solid rgba(245,183,66,.42)}',
    '.wb7-warm .wb7-lock-badge{background:rgba(182,126,38,.18);color:#5A3E18;border:1px solid rgba(182,126,38,.42)}',
    '.wb7-lock-badge.wb7-show{opacity:1}',

    /* Collapsible Studio Drawer (closed by default) */
    '.wb7-drawer{position:absolute;bottom:74px;left:50%;transform:translateX(-50%) translateY(14px);width:min(460px,calc(100vw - 24px));max-height:calc(100vh - 130px);overflow-y:auto;border-radius:18px;padding:14px 16px;z-index:20;opacity:0;pointer-events:none;transition:opacity .24s ease,transform .24s ease;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}',
    '.wb7-drawer.wb7-open{opacity:1;pointer-events:auto;transform:translateX(-50%) translateY(0)}',
    '@media (min-width:1020px){.wb7-drawer{left:auto;right:18px;bottom:72px;transform:translateY(14px);width:320px}.wb7-drawer.wb7-open{transform:translateY(0)}}',
    '.wb7-night .wb7-drawer{background:rgba(21,17,32,.92);border:1px solid rgba(245,183,66,.30);box-shadow:0 14px 36px rgba(0,0,0,.55)}',
    '.wb7-warm .wb7-drawer{background:rgba(251,242,222,.95);border:1px solid rgba(164,122,62,.38);box-shadow:0 12px 30px rgba(92,68,42,.22)}',
    '.wb7-dhdr{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px}',
    '.wb7-dtitle{font-size:13px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;opacity:.85}',
    '.wb7-dclose{background:none;border:none;color:inherit;font-size:18px;cursor:pointer;opacity:.7;padding:2px 6px}',
    '.wb7-dclose:hover{opacity:1}',
    '.wb7-dhint{font-size:12px;line-height:1.4;opacity:.82;margin:0 0 11px;min-height:17px;padding:6px 9px;border-radius:10px}',
    '.wb7-night .wb7-dhint{background:rgba(245,183,66,.09)}',
    '.wb7-warm .wb7-dhint{background:rgba(164,122,62,.10)}',
    '.wb7-dsec{margin-bottom:10px}',
    '.wb7-dsec:last-child{margin-bottom:0}',
    '.wb7-dlbl{font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.06em;opacity:.68;margin-bottom:5px}',
    '.wb7-drow{display:flex;flex-wrap:wrap;gap:6px}',
    '.wb7-chip{padding:5px 10px;border-radius:999px;font-size:12px;font-weight:500;cursor:pointer;border:1px solid transparent;display:inline-flex;align-items:center;gap:6px;transition:none}',
    '.wb7-night .wb7-chip{background:rgba(255,244,220,.07);color:#EFE0BE;border-color:rgba(245,183,66,.18)}',
    '.wb7-warm .wb7-chip{background:rgba(92,68,42,.07);color:#42301E;border-color:rgba(140,100,48,.22)}',
    '.wb7-chip.wb7-on{background:#D8A24A!important;color:#1D1307!important;border-color:#E8BE6E!important}',
    '.wb7-sw{width:11px;height:11px;border-radius:50%;display:inline-block;border:1px solid rgba(255,255,255,.5)}',

    /* Modal for Physics / Print Mandala */
    '.wb7-modal-bg{position:fixed;inset:0;background:rgba(8,6,14,.72);display:none;align-items:center;justify-content:center;z-index:40;padding:16px}',
    '.wb7-modal-bg.wb7-show{display:flex}',
    '.wb7-modal{width:min(500px,100%);max-height:90vh;overflow-y:auto;border-radius:18px;padding:18px 20px;line-height:1.5;font-size:13.5px}',
    '.wb7-night .wb7-modal{background:#181326;color:#F4E5C4;border:1px solid rgba(245,183,66,.35)}',
    '.wb7-warm .wb7-modal{background:#FAF0D8;color:#382818;border:1px solid rgba(164,122,62,.42)}',
    '.wb7-modal h3{margin:0 0 8px;font-size:16px}',
    '.wb7-modal p{margin:0 0 10px;opacity:.9}',
    '.wb7-print-cv{width:100%;max-width:340px;aspect-ratio:1/1;display:block;margin:10px auto;border-radius:12px;border:1px solid rgba(0,0,0,.18);background:#fff}',
    '.wb7-macts{display:flex;justify-content:flex-end;gap:8px;margin-top:12px}',

    /* Phone layout: tuck grown-ups link cleanly BELOW the bottom pill */
    '@media (max-width:640px){.wb7-hint{top:58px}.wb7-pill{bottom:36px;padding:4px 6px;gap:4px}.wb7-pbtn{padding:0 9px;font-size:12.5px}.wb7-info{bottom:7px;right:50%;transform:translateX(50%);font-size:11px;white-space:nowrap}}'
  ].join('\n');


  /* ======================= Main V7 Class ======================= */
  function WaterBowlV7(host, opts) {
    opts = opts || {};
    this.host = typeof host === 'string' ? document.querySelector(host) : host;
    if (!this.host) throw new Error('WaterBowlV7: host element not found');

    this.theme = opts.theme === 'warm' ? 'warm' : 'night';
    this.lang = opts.lang === 'es' ? 'es' : 'en';
    this.liquidId = LIQUIDS[opts.liquid] ? opts.liquid : 'gold';
    this.shapeIdx = 0; /* 0=round, 1=square, 2=hex */
    this.voiceId = 'bronze';
    this.depthId = 'medium';
    this.bedId = 'off';
    this.scaleId = 'pent';
    this.harmonyIdx = 0;
    this.rainMode = false;
    this.drawerOpen = false;
    this.hintDismissed = false;
    this.reducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    this.t = 0;
    this.ripples = [];
    this.glints = [];
    this.rainCrowns = [];
    this.rainNext = 0.8;
    this.rainTwins = [];
    this.wallE = 0;
    this.wallBal = 0;
    this.resonanceLock = 0;
    this.touchGlow = 0;
    this.touchX = 0;
    this.touchY = 0;

    /* 3D Tilt Camera state (Professor Pi §3.1) */
    this.camDist = 4.2;
    this.camFoc = 4.2;
    this.tiltDeg = this.reducedMotion ? 0 : (window.innerWidth <= 640 ? 14 : 16);
    this.parX = 0; this.parY = 0;
    this.parTgtX = 0; this.parTgtY = 0;
    this.camPos = [0, 0, 4.2];
    this.camR = [1, 0, 0];
    this.camU = [0, 1, 0];
    this.camF = [0, 0, -1];
    this._updateCamera();

    /* Touch modes (Professor Pi bank) */
    this.modes = [
      { m: 0, n: 1, a: 0, b: 0, phi: 0, df: 0.9, doublet: false, M: 1.0 },
      { m: 0, n: 2, a: 0, b: 0, phi: 0, df: 0.9, doublet: false, M: 1.0 },
      { m: 0, n: 3, a: 0, b: 0, phi: 0, df: 0.9, doublet: false, M: 1.0 },
      { m: 2, n: 1, a: 0, b: 0, phi: 0, df: 0.9, doublet: true,  M: 0.4865 },
      { m: 3, n: 1, a: 0, b: 0, phi: 0, df: 1.0, doublet: true,  M: 0.4344 },
      { m: 4, n: 1, a: 0, b: 0, phi: 0, df: 1.1, doublet: true,  M: 0.3997 },
      { m: 5, n: 1, a: 0, b: 0, phi: 0, df: 1.2, doublet: true,  M: 0.3741 }
    ];

    /* Golden Pollen + Lamb-Oseen Vortex Dipole Ring Buffer (Professor Pi §2) */
    this.pollenCount = this.reducedMotion ? 0 : (window.innerWidth <= 640 ? 280 : 520);
    this.pollenX = new Float32Array(this.pollenCount);
    this.pollenY = new Float32Array(this.pollenCount);
    this.pollenVX = new Float32Array(this.pollenCount);
    this.pollenVY = new Float32Array(this.pollenCount);
    this.pollenSz = new Float32Array(this.pollenCount);
    this.pollenSd = new Float32Array(this.pollenCount);
    this.pollenBuf = new Float32Array(this.pollenCount * 4);
    this.vortices = [];
    this._initPollen();

    /* Active pointers (multi-touch Co-Play + Shift+click second touch) */
    this.pointers = {};
    this.pinnedSecond = null;
    this.coA = [0, 0];
    this.coB = [0, 0];
    this.coAmp = 0;

    /* Rim bowing state */
    this.rim = { active: false, theta: 0.7, omega: 0, energy: 0, holdTime: 0 };
    this.hold = { on: false, r: 0, th: 0, dur: 0 };

    /* Mic state */
    this.listening = false;
    this.micStream = null;
    this.micNode = null;
    this.micBuf = null;
    this.micRms = 0;
    this.micHz = 0;
    this.micHadHum = false;
    this.micLastHz = 0;
    this.micPrevRms = 0;

    /* Canvas2D fallback wave grid (dt-scaled) */
    this.gridN = 96;
    this.g0 = new Float32Array(this.gridN * this.gridN);
    this.g1 = new Float32Array(this.gridN * this.gridN);
    this.g2 = new Float32Array(this.gridN * this.gridN);
    this.gridAccum = 0;
    this.rimPts2D = makeRimPoints(0, 32);

    this.audio = new BowlAudio();
    this.renderer = 'webgl2';
    this.gl = null;
    this.prog = null;
    this.quadBuf = null;
    this.U = null;
    this.pollenProg = null;
    this.pollenVbo = null;
    this.PU = null;
    this.ctx2d = null;
    this.rimCache = null;
    this.rimCacheKey = '';
    this.lastPrintCanvas = null;
    this._disposed = false;

    this._injectCSS();
    this._buildDOM();
    this._initRenderer();
    this._layout();
    this._bindEvents();

    /* Alive on load: gentle breathing standing wave shimmering in the water */
    this.modes[4].a = 0.28;
    this.modes[1].a = 0.22;

    this._lastTs = 0;
    this._raf = 0;
    var self = this;
    function loop(ts) {
      if (self._disposed) return;
      self._raf = requestAnimationFrame(loop);
      var dt = self._lastTs ? (ts - self._lastTs) / 1000 : 1 / 60;
      self._lastTs = ts;
      if (dt > 0.08) dt = 0.08;
      if (dt < 0.001) dt = 1 / 60;
      self.step(dt);
      self.render();
    }
    this._raf = requestAnimationFrame(loop);
  }

  /* ======================= 3D Tilt Camera & Exact Screen<->Bowl Projection ======================= */
  WaterBowlV7.prototype._updateCamera = function () {
    var deg = this.reducedMotion ? 0 : this.tiltDeg;
    var psiX = this.reducedMotion ? 0 : this.parX;
    var psiY = (deg * Math.PI / 180) + (this.reducedMotion ? 0 : this.parY);
    var D = this.camDist;
    var cx = D * Math.sin(psiX) * Math.cos(psiY);
    var cy = -D * Math.sin(psiY);
    var cz = D * Math.cos(psiX) * Math.cos(psiY);
    this.camPos = [cx, cy, cz];

    var fl = Math.sqrt(cx * cx + cy * cy + cz * cz) || 1;
    var fx = -cx / fl, fy = -cy / fl, fz = -cz / fl;
    this.camF = [fx, fy, fz];

    var rx, ry, rz;
    if (Math.abs(psiX) < 1e-5 && Math.abs(psiY) < 1e-5) {
      rx = 1; ry = 0; rz = 0;
    } else {
      /* F x (0, 1, 0) = (-fz, 0, fx) */
      rx = -fz; ry = 0; rz = fx;
      var rl = Math.sqrt(rx * rx + ry * ry + rz * rz) || 1;
      rx /= rl; ry /= rl; rz /= rl;
    }
    this.camR = [rx, ry, rz];
    /* U = R x F */
    this.camU = [
      ry * fz - rz * fy,
      rz * fx - rx * fz,
      rx * fy - ry * fx
    ];
  };

  WaterBowlV7.prototype._screenToBowl = function (sx, sy) {
    var F = this.camF, R = this.camR, U = this.camU, C = this.camPos, f = this.camFoc;
    var dx = f * F[0] + sx * R[0] + sy * U[0];
    var dy = f * F[1] + sx * R[1] + sy * U[1];
    var dz = f * F[2] + sx * R[2] + sy * U[2];
    var dl = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
    dx /= dl; dy /= dl; dz /= dl;
    var tw = -C[2] / Math.min(dz, -1e-4);
    var x = C[0] + tw * dx;
    var y = C[1] + tw * dy;
    return { x: x, y: y, r: Math.sqrt(x * x + y * y), th: Math.atan2(y, x) };
  };

  WaterBowlV7.prototype._bowlToPx = function (x, y, z, W) {
    var C = this.camPos, F = this.camF, R = this.camR, U = this.camU, f = this.camFoc;
    var dx = x - C[0], dy = y - C[1], dz = (z || 0) - C[2];
    var denom = Math.max(dx * F[0] + dy * F[1] + dz * F[2], 0.1);
    var sx = f * (dx * R[0] + dy * R[1] + dz * R[2]) / denom;
    var sy = f * (dx * U[0] + dy * U[1] + dz * U[2]) / denom;
    return [W * (0.5 + sx * this.waterR), W * (0.5 - sy * this.waterR)];
  };

  /* ======================= Golden Pollen Physics (Chladni Nodal Drift + Lamb-Oseen Vortices) ======================= */
  WaterBowlV7.prototype._initPollen = function () {
    var s = 4242;
    function rnd() { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }
    for (var i = 0; i < this.pollenCount; i++) {
      var th = rnd() * TAU;
      var rMax = rimRadiusAt(th, this.shapeIdx) * 0.92;
      var r = Math.sqrt(rnd()) * rMax;
      this.pollenX[i] = r * Math.cos(th);
      this.pollenY[i] = r * Math.sin(th);
      this.pollenVX[i] = 0;
      this.pollenVY[i] = 0;
      this.pollenSz[i] = 2.6 + rnd() * 2.8;
      this.pollenSd[i] = rnd();
    }
  };

  WaterBowlV7.prototype._addVortexDipole = function (x0, y0, x1, y1, dt) {
    var dx = x1 - x0, dy = y1 - y0;
    var dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 0.015) return;
    var vx = dx / Math.max(dt, 0.008), vy = dy / Math.max(dt, 0.008);
    var spd = Math.sqrt(vx * vx + vy * vy);
    var nx = -dy / dist, ny = dx / dist;
    var mx = 0.5 * (x0 + x1), my = 0.5 * (y0 + y1);
    var dPerp = 0.045;
    var gamma = clamp(0.22 * spd, 0.05, 0.35);
    this.vortices.push({ x: mx + dPerp * nx, y: my + dPerp * ny, g0:  gamma, age: 0 });
    this.vortices.push({ x: mx - dPerp * nx, y: my - dPerp * ny, g0: -gamma, age: 0 });
    while (this.vortices.length > 16) this.vortices.shift();
  };

  WaterBowlV7.prototype._evalStandingE = function (x, y, slots) {
    var r = Math.sqrt(x * x + y * y);
    var th = Math.atan2(y, x);
    var kScale = (DEPTHS[this.depthId] || DEPTHS.medium).kScale;
    var rEff = (this.shapeIdx === 0 && Math.abs(kScale - 1.0) > 0.01)
      ? Math.pow(clamp(r, 0, 1), kScale > 1.1 ? 0.78 : 1.28) : r;
    var E = 0, j, sl, val;
    for (j = 0; j < 6; j++) {
      sl = slots[j];
      if (sl.a > 0.004) {
        val = sl.a * besselJFast(sl.m, sl.k * rEff) * Math.cos(sl.m * th + sl.ph);
        E += 0.5 * val * val;
      }
    }
    if (this.resonanceLock > 0.05) {
      var sym = this.shapeIdx === 2 ? 6 : (this.shapeIdx === 1 ? 4 : 8);
      var mand = besselJFast(sym, 13.5 * r) * Math.cos(sym * th + this.t * 0.35) + 0.65 * besselJFast(0, 16.47 * r);
      var mv = this.resonanceLock * 0.72 * mand;
      E += 0.5 * mv * mv;
    }
    return E;
  };

  WaterBowlV7.prototype._stepPollen = function (dt, slots) {
    var N = this.pollenCount;
    if (N <= 0) return;
    var i, k, v, q, rp;
    for (k = this.vortices.length - 1; k >= 0; k--) {
      this.vortices[k].age += dt;
      if (this.vortices[k].age > 3.2) this.vortices.splice(k, 1);
    }
    var alpha = 1.0 - Math.exp(-6.0 * dt);
    var sqDt = Math.sqrt(dt);
    var delta = 0.012;
    var inv2d = 1.0 / (2.0 * delta);
    var muNodal = 0.72;
    var sigmaB = 0.065;
    var eFloor = 0.0015;
    var vLen = this.vortices.length;
    var rLen = this.ripples.length;

    for (i = 0; i < N; i++) {
      var x = this.pollenX[i], y = this.pollenY[i];
      var vx = this.pollenVX[i], vy = this.pollenVY[i];

      /* 1. Acoustic / Chladni nodal drift v_nodal = -mu * grad(E_stand) */
      var E0 = this._evalStandingE(x, y, slots);
      var gx = (this._evalStandingE(x + delta, y, slots) - this._evalStandingE(x - delta, y, slots)) * inv2d;
      var gy = (this._evalStandingE(x, y + delta, slots) - this._evalStandingE(x, y - delta, slots)) * inv2d;
      var vtx = -muNodal * gx;
      var vty = -muNodal * gy;

      /* 2. Finger-wake Lamb-Oseen vortex dipoles (non-singular, div-free) */
      for (k = 0; k < vLen; k++) {
        v = this.vortices[k];
        var dxv = x - v.x, dyv = y - v.y;
        var r2 = dxv * dxv + dyv * dyv;
        if (r2 > 1e-8 && r2 < 0.64) {
          var rc2 = 0.065 * 0.065 + 4.0 * 0.008 * v.age;
          var gCur = v.g0 * Math.exp(-1.15 * v.age);
          var fac = (gCur / TAU) * (1.0 - Math.exp(-r2 / rc2)) / r2;
          vtx += -dyv * fac;
          vty +=  dxv * fac;
        }
      }

      /* 3. Capillary-gravity Stokes drift from travelling ripples */
      for (q = 0; q < rLen; q++) {
        rp = this.ripples[q];
        if (rp.amp > 0.01 && rp.age < 3.5) {
          var dxr = x - rp.x, dyr = y - rp.y;
          var dr = Math.sqrt(dxr * dxr + dyr * dyr);
          if (dr > 0.01) {
            var envD = dr - rp.age * rp.cg;
            var w2 = rp.w * rp.w + 0.0004 * rp.age * rp.age;
            var env = Math.exp(-rp.age * 1.05) * Math.exp(-(envD * envD) / w2);
            var stokes = 0.24 * rp.amp * rp.amp * env * env;
            vtx += (dxr / dr) * stokes;
            vty += (dyr / dr) * stokes;
          }
        }
      }

      /* Damped velocity update + speed cap */
      vx += (vtx - vx) * alpha;
      vy += (vty - vy) * alpha;
      var spd = Math.sqrt(vx * vx + vy * vy);
      if (spd > 0.65) { vx *= 0.65 / spd; vy *= 0.65 / spd; }

      /* 4. Antinode-scaled Brownian jitter (fast Irwin-Hall zero-mean) */
      var jAmp = sigmaB * Math.sqrt(E0 + eFloor) * sqDt;
      var jx = (Math.random() + Math.random() - 1.0) * 1.732 * jAmp;
      var jy = (Math.random() + Math.random() - 1.0) * 1.732 * jAmp;

      x += vx * dt + jx;
      y += vy * dt + jy;

      /* Soft shape-aware boundary containment inside r <= 0.94 * rimRadius */
      var th = Math.atan2(y, x);
      var rMax = rimRadiusAt(th, this.shapeIdx) * 0.94;
      var r = Math.sqrt(x * x + y * y);
      if (r > rMax) {
        var nx = x / r, ny = y / r;
        x = nx * (2 * rMax - r);
        y = ny * (2 * rMax - r);
        var vn = vx * nx + vy * ny;
        if (vn > 0) { vx -= 1.5 * vn * nx; vy -= 1.5 * vn * ny; }
        r = Math.sqrt(x * x + y * y);
        if (r > rMax) { x = (x / r) * rMax; y = (y / r) * rMax; }
      }

      this.pollenX[i] = x;
      this.pollenY[i] = y;
      this.pollenVX[i] = vx;
      this.pollenVY[i] = vy;
      var bIdx = i * 4;
      this.pollenBuf[bIdx]     = x;
      this.pollenBuf[bIdx + 1] = y;
      this.pollenBuf[bIdx + 2] = this.pollenSz[i];
      this.pollenBuf[bIdx + 3] = this.pollenSd[i];
    }
  };

  /* ======================= Raindrop Plinks Scheduler (Studio + Pi §3.3) ======================= */
  WaterBowlV7.prototype._nextRainInterval = function () {
    var meanMs = this.reducedMotion ? 2300 : 1150;
    var u = Math.min(0.9999, Math.random());
    return clamp(-Math.log(1 - u) * meanMs, 340, 2600) / 1000;
  };

  WaterBowlV7.prototype._spawnRaindrop = function (size, overrideFreq) {
    var th = Math.random() * TAU;
    var rMax = rimRadiusAt(th, this.shapeIdx) * 0.88;
    var r = Math.sqrt(Math.random()) * rMax;
    var x = r * Math.cos(th), y = r * Math.sin(th);
    var rNorm = clamp(r / Math.max(rimRadiusAt(th, this.shapeIdx), 0.1), 0, 1);
    var sz = size || (0.42 + Math.random() * (this.reducedMotion ? 0.28 : 0.56));
    var amp = 0.18 + 0.17 * sz;
    this.addRipple(x, y, amp);
    this.exciteTapModes(rNorm, th, amp * 0.35);
    this.rainCrowns.push({ x: x, y: y, age: 0, dur: 0.35 });
    if (this.rainCrowns.length > 14) this.rainCrowns.shift();
    this.audio.playRaindrop(rNorm, th, sz, overrideFreq);

    /* 15% chance of soft twin drip 160-240 ms later at 0.55*size on fifth up */
    if (!overrideFreq && Math.random() < 0.15) {
      var fTwin = Math.min(1320, this.audio.noteFreq(rNorm) * 1.5);
      this.rainTwins.push({ delay: 0.16 + Math.random() * 0.08, size: clamp(sz * 0.55, 0.35, 0.8), freq: fTwin });
    }
  };

  WaterBowlV7.prototype.setRain = function (on) {
    this.rainMode = !!on;
    if (this.rainMode) {
      this.audio.ensure();
      this.rainNext = 0.18;
    } else {
      this.rainTwins = [];
    }
    this._syncUI();
  };

  WaterBowlV7.prototype.dispose = function () {
    this._disposed = true;
    if (this._raf) cancelAnimationFrame(this._raf);
    this.rainMode = false;
    this.rainTwins = [];
    this.stopMic();
    if (this.audio) this.audio.stopBed();
  };

  WaterBowlV7.prototype._injectCSS = function () {
    if (document.getElementById('wb7-style')) return;
    var st = document.createElement('style');
    st.id = 'wb7-style';
    st.textContent = CSS;
    document.head.appendChild(st);
  };

  WaterBowlV7.prototype._buildDOM = function () {
    var root = document.createElement('div');
    root.className = 'wb7-root wb7-' + this.theme;
    this.root = root;

    var hint = document.createElement('div');
    hint.className = 'wb7-hint';
    hint.textContent = 'Touch water · Rub rim';
    this.elHint = hint;
    root.appendChild(hint);

    var lockBadge = document.createElement('div');
    lockBadge.className = 'wb7-lock-badge';
    lockBadge.textContent = '✦ Resonance Lock';
    this.elLock = lockBadge;
    root.appendChild(lockBadge);

    var top = document.createElement('div');
    top.className = 'wb7-top';
    top.innerHTML =
      '<button type="button" class="wb7-ibtn" data-act="sound" title="Sound on / off" aria-label="Sound on or off">🔊</button>' +
      '<button type="button" class="wb7-ibtn" data-act="theme" title="Switch Night / Warm Paper" aria-label="Switch theme">☀️</button>' +
      '<button type="button" class="wb7-ibtn" data-act="shape" title="Bowl shape: Round → Hexagon → Square" aria-label="Switch bowl shape">◯</button>';
    this.elTop = top;
    root.appendChild(top);

    var stage = document.createElement('div');
    stage.className = 'wb7-stage';
    var cv = document.createElement('canvas');
    cv.className = 'wb7-cv';
    var ov = document.createElement('canvas');
    ov.className = 'wb7-ov';
    stage.appendChild(cv);
    stage.appendChild(ov);
    this.elStage = stage;
    this.canvas = cv;
    this.overlay = ov;
    this.ovCtx = ov.getContext('2d');
    root.appendChild(stage);

    /* Single slim floating bottom pill with 1-tap Rain toggle */
    var pill = document.createElement('div');
    pill.className = 'wb7-pill';
    pill.innerHTML =
      '<button type="button" class="wb7-pbtn" data-act="scale" title="Cycle musical scale">Pentatonic ▾</button>' +
      '<span class="wb7-sep"></span>' +
      '<button type="button" class="wb7-pbtn wb7-jewel-btn" data-act="liquid" data-tip="Liquid Look: Lantern Gold" title="Liquid Look: Lantern Gold" aria-label="Cycle liquid look"><span class="wb7-jewel"></span></button>' +
      '<span class="wb7-sep"></span>' +
      '<button type="button" class="wb7-pbtn" data-act="rain" title="Gentle raindrop plinks (on / off)" aria-pressed="false">Rain</button>' +
      '<span class="wb7-sep"></span>' +
      '<button type="button" class="wb7-pbtn" data-act="mic" title="Hum or clap softly (stays on your device)">Mic</button>' +
      '<span class="wb7-sep"></span>' +
      '<button type="button" class="wb7-pbtn wb7-opts-btn" data-act="drawer" data-tip="' + this._optLabel() + '" title="' + this._optLabel() + '" aria-label="' + this._optLabel() + '" aria-expanded="false">' +
      '<svg class="wb7-opts-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      '<g fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round">' +
      '<path d="M3 5H6.1M12.1 5H21"/><path d="M3 12H12.4M18.4 12H21"/><path d="M3 19H8.1M14.1 19H21"/></g>' +
      '<g fill="none" stroke="currentColor" stroke-width="2.1"><circle cx="9.1" cy="5" r="2"/><circle cx="15.4" cy="12" r="2"/><circle cx="11.1" cy="19" r="2"/></g>' +
      '</svg></button>';
    this.elPill = pill;
    root.appendChild(pill);

    var tip = document.createElement('div');
    tip.className = 'wb7-tip';
    tip.setAttribute('role', 'tooltip');
    tip.setAttribute('aria-hidden', 'true');
    var tipText = document.createElement('span');
    var caret = document.createElement('span');
    caret.className = 'wb7-tip-caret';
    tip.appendChild(tipText);
    tip.appendChild(caret);
    root.appendChild(tip);
    this.elTip = tip;
    this.elTipText = tipText;
    this.elTipCaret = caret;

    var info = document.createElement('button');
    info.type = 'button';
    info.className = 'wb7-info';
    info.textContent = 'For grown-ups: the real physics';
    this.elInfo = info;
    root.appendChild(info);

    var dr = document.createElement('div');
    dr.className = 'wb7-drawer';
    dr.setAttribute('aria-hidden', 'true');
    dr.innerHTML = this._drawerHTML();
    this.elDrawer = dr;
    root.appendChild(dr);

    var mbg = document.createElement('div');
    mbg.className = 'wb7-modal-bg';
    mbg.innerHTML = '<div class="wb7-modal" role="dialog" aria-modal="true"></div>';
    this.elModalBg = mbg;
    this.elModal = mbg.firstChild;
    root.appendChild(mbg);

    this.host.innerHTML = '';
    this.host.appendChild(root);
    this._syncUI();
  };

  WaterBowlV7.prototype._optLabel = function () {
    return this.lang === 'es' ? 'Opciones' : 'Options';
  };

  WaterBowlV7.prototype._showTip = function (b) {
    var text = b.getAttribute('data-tip') || '';
    if (!text) return;
    var tip = this.elTip;
    this.elTipText.textContent = text;
    tip.classList.add('wb7-tip-show');
    var rr = this.root.getBoundingClientRect();
    var br = b.getBoundingClientRect();
    var tw = tip.offsetWidth, th = tip.offsetHeight;
    var cx = br.left + br.width / 2 - rr.left;
    var left = Math.max(8, Math.min(rr.width - tw - 8, cx - tw / 2));
    tip.style.left = left + 'px';
    tip.style.top = (br.top - rr.top - th - 11) + 'px';
    this.elTipCaret.style.left = (cx - left) + 'px';
  };

  WaterBowlV7.prototype._hideTip = function () {
    this.elTip.classList.remove('wb7-tip-show');
  };

  WaterBowlV7.prototype._bindTips = function () {
    var self = this;
    var btns = this.elPill.querySelectorAll('[data-tip]'), i;
    for (i = 0; i < btns.length; i++) {
      (function (b) {
        b.addEventListener('mouseenter', function () { self._showTip(b); });
        b.addEventListener('mouseleave', function () { self._hideTip(); });
        b.addEventListener('focus', function () { self._showTip(b); });
        b.addEventListener('blur', function () { self._hideTip(); });
        b.addEventListener('click', function () { self._hideTip(); });
      })(btns[i]);
    }
  };

  WaterBowlV7.prototype._drawerHTML = function () {
    var i, s = '<div class="wb7-dhdr"><span class="wb7-dtitle">Bowl Studio</span><button type="button" class="wb7-dclose" data-act="close-drawer" aria-label="Close Studio">×</button></div>';
    s += '<p class="wb7-dhint" data-dhint="1">Shape the vessel, liquid, optical depth, raindrop plinks, and acoustic world. Hold Shift + tap for Co-Play.</p>';

    s += '<div class="wb7-dsec"><div class="wb7-dlbl">Bowl Shape</div><div class="wb7-drow">';
    for (i = 0; i < SHAPES.length; i++) {
      s += '<button type="button" class="wb7-chip" data-shape="' + SHAPES[i].idx + '" data-hint="' + SHAPES[i].hint + '">' + SHAPES[i].name + '</button>';
    }
    s += '</div></div>';

    s += '<div class="wb7-dsec"><div class="wb7-dlbl">Liquid Look</div><div class="wb7-drow">';
    for (i = 0; i < LIQUID_ORDER.length; i++) {
      var L = LIQUIDS[LIQUID_ORDER[i]];
      s += '<button type="button" class="wb7-chip" data-liquid="' + L.id + '" data-hint="' + L.hint + '"><span class="wb7-sw" style="background:' + L.swatch + '"></span>' + L.name + '</button>';
    }
    s += '</div></div>';

    s += '<div class="wb7-dsec"><div class="wb7-dlbl">Vessel Voice</div><div class="wb7-drow">';
    for (i = 0; i < VOICE_ORDER.length; i++) {
      var V = VOICES[VOICE_ORDER[i]];
      s += '<button type="button" class="wb7-chip" data-voice="' + V.id + '" data-hint="' + V.hint + '">' + V.name + '</button>';
    }
    s += '</div></div>';

    s += '<div class="wb7-dsec"><div class="wb7-dlbl">Water Depth</div><div class="wb7-drow">';
    for (i = 0; i < DEPTH_ORDER.length; i++) {
      var D = DEPTHS[DEPTH_ORDER[i]];
      s += '<button type="button" class="wb7-chip" data-depth="' + D.id + '" data-hint="' + D.hint + '">' + D.name + '</button>';
    }
    s += '</div></div>';

    s += '<div class="wb7-dsec"><div class="wb7-dlbl">Ambient World Bed</div><div class="wb7-drow">';
    for (i = 0; i < BED_ORDER.length; i++) {
      var B = BEDS[BED_ORDER[i]];
      s += '<button type="button" class="wb7-chip" data-bed="' + B.id + '" data-hint="' + B.hint + '">' + B.name + '</button>';
    }
    s += '</div></div>';

    s += '<div class="wb7-dsec"><div class="wb7-dlbl">Rain, Harmony &amp; Tools</div><div class="wb7-drow">';
    s += '<button type="button" class="wb7-chip" data-act="rain" data-hint="Organic Poisson raindrop plinks with Minnaert bubble chirps and soft ripples.">Raindrops: Off</button>';
    s += '<button type="button" class="wb7-chip" data-act="harmony" data-hint="Pair every touch with a consonant harmonic interval (3:2, 4:3, or 2:1).">Two-Note: Off</button>';
    s += '<button type="button" class="wb7-chip" data-act="still" data-hint="Calm the water smoothly back to gentle breathing stillness.">Still Water</button>';
    s += '<button type="button" class="wb7-chip" data-act="print" data-hint="Freeze the current standing wave into a crisp black-on-white coloring sheet.">Print Mandala</button>';
    s += '</div></div>';
    return s;
  };

  WaterBowlV7.prototype._compileProg = function (gl, vsSrc, fsSrc) {
    var vs = gl.createShader(gl.VERTEX_SHADER);
    gl.shaderSource(vs, vsSrc); gl.compileShader(vs);
    var fs = gl.createShader(gl.FRAGMENT_SHADER);
    gl.shaderSource(fs, fsSrc); gl.compileShader(fs);
    if (!gl.getShaderParameter(vs, gl.COMPILE_STATUS) || !gl.getShaderParameter(fs, gl.COMPILE_STATUS)) {
      return null;
    }
    var prog = gl.createProgram();
    gl.attachShader(prog, vs); gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    return prog;
  };

  WaterBowlV7.prototype._initRenderer = function () {
    var gl = null, tier = 'webgl2';
    try {
      gl = this.canvas.getContext('webgl2', { alpha: true, antialias: true, preserveDrawingBuffer: true });
      if (!gl) {
        tier = 'webgl1';
        gl = this.canvas.getContext('webgl', { alpha: true, antialias: true, preserveDrawingBuffer: true }) ||
             this.canvas.getContext('experimental-webgl', { alpha: true, antialias: true, preserveDrawingBuffer: true });
      }
    } catch (e) { gl = null; }

    if (gl) {
      var prog = this._compileProg(gl, VS_SRC, FS_SRC);
      var pProg = this._compileProg(gl, POLLEN_VS, POLLEN_FS);
      if (prog) {
        var quadBuf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

        var names = ['u_res', 'u_R', 'u_rimOut', 'u_time', 'u_shape', 'u_kscale', 'u_wallE', 'u_lock', 'u_two', 'u_warm',
          'u_coA', 'u_coB', 'u_coAmp', 'u_count', 'u_m[0]', 'u_k[0]', 'u_a[0]', 'u_ph[0]', 'u_rip[0]', 'u_ripk[0]',
          'u_ramp[0]', 'u_caus', 'u_spec', 'u_spec2', 'u_fres', 'u_bg', 'u_film', 'u_tmax',
          'u_ring', 'u_ringR', 'u_ringW', 'u_ringA',
          'u_depthH0', 'u_alphaB', 'u_sigmaA', 'u_disp', 'u_caustMix',
          'u_camPos', 'u_camR', 'u_camU', 'u_camF', 'u_camFoc', 'u_tiltOn'];
        var U = {}, i;
        for (i = 0; i < names.length; i++) U[names[i]] = gl.getUniformLocation(prog, names[i]);
        this.gl = gl;
        this.prog = prog;
        this.quadBuf = quadBuf;
        this.aPosLoc = gl.getAttribLocation(prog, 'a_pos');
        this.U = U;
        this.renderer = tier;

        if (pProg) {
          this.pollenProg = pProg;
          this.pollenVbo = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, this.pollenVbo);
          gl.bufferData(gl.ARRAY_BUFFER, this.pollenBuf, gl.DYNAMIC_DRAW);
          this.aPollenLoc = gl.getAttribLocation(pProg, 'a_pollen');
          var pNames = ['u_R', 'u_dpr', 'u_camPos', 'u_camR', 'u_camU', 'u_camF', 'u_camFoc', 'u_warm', 'u_duet', 'u_tmax'];
          var PU = {};
          for (i = 0; i < pNames.length; i++) PU[pNames[i]] = gl.getUniformLocation(pProg, pNames[i]);
          this.PU = PU;
        }

        var self = this;
        this.canvas.addEventListener('webglcontextlost', function (ev) {
          ev.preventDefault();
          self._fallback2D();
        });
        return;
      }
    }
    this._fallback2D();
  };

  WaterBowlV7.prototype._fallback2D = function () {
    this.gl = null;
    this.renderer = 'canvas2d';
    this.ctx2d = this.canvas.getContext('2d');
  };

  /* ======================= Layout (76-78% vh desktop, >= 18px clean air, 3D tilt headroom) ======================= */
  WaterBowlV7.prototype._layout = function () {
    var vw = window.innerWidth || 1280, vh = window.innerHeight || 800;
    var isPhone = vw <= 640;
    this.isPhone = isPhone;
    this.tiltDeg = this.reducedMotion ? 0 : (isPhone ? 14 : 16);
    var topClear = isPhone ? 68 : 66;
    var botClear = isPhone ? 110 : 108;
    var availH = Math.max(240, vh - topClear - botClear);
    var availW = Math.max(240, vw - (isPhone ? 20 : 48));
    var size = Math.floor(Math.min(availH, availW, isPhone ? vw * 0.94 : vh * 0.78));
    var topY = Math.round(topClear + (availH - size) * 0.46);

    this.elStage.style.width = size + 'px';
    this.elStage.style.height = size + 'px';
    this.elStage.style.top = topY + 'px';

    var dpr = Math.min(window.devicePixelRatio || 1, isPhone ? 1.5 : 2.0);
    var px = Math.round(size * dpr);
    this.canvas.width = px; this.canvas.height = px;
    this.overlay.width = px; this.overlay.height = px;
    this.stageCss = size;
    this.dpr = dpr;
    /* Slightly tighter waterR so 3D tilted rim + outer front belly + tabletop shadow fit with zero clip */
    this.waterR = 0.375;
    this.rimOutR = 0.432;
    this.rimCacheKey = '';
    this._updateCamera();
  };

  WaterBowlV7.prototype.addRipple = function (x, y, amp) {
    var D = DEPTHS[this.depthId] || DEPTHS.medium;
    var cg = 0.62 * D.speedMul;
    /* Capillary-gravity dispersion: group speed c_g ≈ 1.48 * phase speed c_p */
    var cp = cg / 1.48;
    var dWall = wallDistOf(x, y, this.shapeIdx);
    var rip = {
      x: x, y: y, age: 0, amp: clamp(amp || 0.65, 0.08, 1.15),
      cg: cg, cp: cp, w: 0.075, k: 46 * D.kScale,
      tHit: dWall / cg, bounced: false, th: Math.atan2(y, x)
    };
    this.ripples.push(rip);
    if (this.ripples.length > 10) this.ripples.shift();

    /* Canvas2D grid impulse (ONLY when in Canvas2D, avoiding double-drawing!) */
    if (this.renderer !== 'webgl1') {
      var N = this.gridN;
      var gx = Math.round((x * 0.44 + 0.5) * N);
      var gy = Math.round((y * 0.44 + 0.5) * N);
      for (var dy = -3; dy <= 3; dy++) {
        for (var dx = -3; dx <= 3; dx++) {
          var ix = gx + dx, iy = gy + dy;
          if (ix > 1 && ix < N - 2 && iy > 1 && iy < N - 2) {
            var d2 = dx * dx + dy * dy;
            this.g1[iy * N + ix] += rip.amp * 0.55 * Math.exp(-d2 / 3.5);
          }
        }
      }
    }
  };

  WaterBowlV7.prototype.exciteTapModes = function (r, th, strength) {
    var j, q;
    for (j = 0; j < this.modes.length; j++) {
      q = this.modes[j];
      var k = neuRoot(q.m, q.n);
      var val = Math.abs(besselJ(q.m, k * clamp(r, 0, 1))) / q.M;
      var gain = 0.34 * (strength || 1) * val;
      if (q.m === 0) gain *= (1.15 - 0.55 * r);
      else gain *= (0.45 + 0.75 * r);
      q.a = clamp(q.a + gain, 0, 1.1);
      if (q.m > 0) q.phi = th;
      if (q.doublet) q.b = clamp(q.b + gain * 0.35, 0, 0.7);
    }
  };


  WaterBowlV7.prototype.step = function (dt) {
    var speed = this.reducedMotion ? 0.40 : 1.0;
    this.t += dt * speed;
    this.audio.tick();

    /* Smooth 3D tilt parallax (tau = 0.25s, +-3 deg max) */
    var pAlpha = 1.0 - Math.exp(-dt / 0.25);
    this.parX += (this.parTgtX - this.parX) * pAlpha;
    this.parY += (this.parTgtY - this.parY) * pAlpha;
    this._updateCamera();

    /* Mic hum analysis */
    if (this.listening && this.micNode && this.micBuf) {
      this.micNode.getFloatTimeDomainData(this.micBuf);
      var res = detectHumPitch(this.micBuf, this.audio.ctx ? this.audio.ctx.sampleRate : 48000);
      this.micRms += (clamp(res.rms * 6.5, 0, 1) - this.micRms) * (1 - Math.exp(-dt / 0.14));
      if (res.rms > 0.08 && res.rms > this.micPrevRms * 2.8) {
        this.addRipple((Math.random() - 0.5) * 0.35, (Math.random() - 0.5) * 0.35, 0.75);
        this.exciteTapModes(0.25, Math.random() * TAU, 0.75);
      }
      this.micPrevRms = res.rms;
      if (res.hz > 0 && res.clarity > 0.62) {
        this.micHz = res.hz; this.micLastHz = res.hz; this.micHadHum = true;
        var idx = clamp(Math.floor((Math.log(res.hz / 80) / Math.log(600 / 80)) * LADDER.length), 0, LADDER.length - 1);
        var pair = LADDER[idx];
        var mIdx = clamp(pair[0] === 0 ? (pair[1] - 1) : (pair[0] + 1), 0, this.modes.length - 1);
        this.modes[mIdx].a = clamp(this.modes[mIdx].a + dt * 1.4 * this.micRms, 0, 1.0);
        this.resonanceLock = clamp(this.resonanceLock + dt * 0.38, 0, 1);
      } else if (this.micHadHum && res.rms < 0.012) {
        this.micHadHum = false;
        this.audio.playSympathetic(this.micLastHz);
      }
    }

    /* Raindrop Plinks organic Poisson scheduler (pauses on hidden tab or muted) */
    var activePts = this._activePointers();
    this.audio.touchActive = activePts.length > 0 || this.rim.active;
    if (this.rainMode && !document.hidden) {
      this.rainNext -= dt;
      if (this.rainNext <= 0) {
        this._spawnRaindrop();
        this.rainNext = this._nextRainInterval();
      }
      for (var ti = this.rainTwins.length - 1; ti >= 0; ti--) {
        this.rainTwins[ti].delay -= dt;
        if (this.rainTwins[ti].delay <= 0) {
          var tw = this.rainTwins.splice(ti, 1)[0];
          this._spawnRaindrop(tw.size, tw.freq);
        }
      }
    }

    /* Decay raindrop crown glints */
    var i;
    for (i = this.rainCrowns.length - 1; i >= 0; i--) {
      this.rainCrowns[i].age += dt;
      if (this.rainCrowns[i].age >= this.rainCrowns[i].dur) this.rainCrowns.splice(i, 1);
    }

    /* Update ripples + wall-bounce glints */
    var wallE = 0, wallBal = 0;
    var sigT = 0.075 / 0.62;
    for (i = this.ripples.length - 1; i >= 0; i--) {
      var rp = this.ripples[i];
      rp.age += dt;
      if (rp.age >= 4.5 || rp.amp * Math.exp(-rp.age * 1.05) < 0.002) {
        this.ripples.splice(i, 1);
        continue;
      }
      var u = (rp.age - rp.tHit) / sigT;
      var pE = rp.amp * Math.exp(-0.5 * u * u) * Math.exp(-rp.age * 0.85);
      wallE += pE;
      wallBal += pE * Math.cos(rp.th);

      if (!rp.bounced && rp.age >= rp.tHit) {
        rp.bounced = true;
        var glintE = clamp(rp.amp * Math.exp(-rp.age * 0.7), 0.12, 1.0);
        this.glints.push({ th: rp.th, e: glintE, age: 0 });
        if (this.glints.length > 16) this.glints.shift();
        this.audio.playBounce(glintE, clamp(Math.cos(rp.th), -0.8, 0.8));
      }
    }
    this.wallE = clamp(wallE, 0, 1.2);
    this.wallBal = clamp(wallBal / Math.max(wallE, 0.01), -1, 1);

    for (i = this.glints.length - 1; i >= 0; i--) {
      this.glints[i].age += dt;
      if (this.glints[i].age > 0.75) this.glints.splice(i, 1);
    }

    /* Rim bowing & Resonance Lock */
    if (this.rim.active && Math.abs(this.rim.omega) > 0.35) {
      var drive = clamp(Math.abs(this.rim.omega) / 2.2, 0, 1);
      this.rim.energy = clamp(this.rim.energy + dt * 1.15 * drive, 0, 1);
      this.rim.holdTime += dt;
      this.modes[3].a = clamp(this.modes[3].a + dt * 0.75 * drive, 0, 1.0);
      this.modes[3].b = clamp(this.modes[3].b + dt * 0.45 * drive, 0, 0.85);
      this.modes[5].a = clamp(this.modes[5].a + dt * 0.55 * drive, 0, 0.95);
      this.modes[3].phi = this.rim.theta;
      this.resonanceLock = clamp(this.resonanceLock + dt * (0.45 * drive), 0, 1);
      this.audio.updateBow(this.rim.omega, this.resonanceLock);
    } else {
      this.rim.omega *= Math.exp(-dt * 4.5);
      this.rim.energy *= Math.exp(-dt * 0.9);
      this.rim.holdTime = Math.max(0, this.rim.holdTime - dt * 1.5);
      if (!this.hold.on && !this.listening) {
        this.resonanceLock = Math.max(0, this.resonanceLock - dt * 0.24);
      }
    }

    if (this.hold.on) {
      this.hold.dur += dt;
      if (this.hold.dur > 0.45) {
        this.resonanceLock = clamp(this.resonanceLock + dt * 0.26, 0, 1);
      }
    }

    for (i = 0; i < this.modes.length; i++) {
      var q = this.modes[i];
      var damp = 0.28;
      if (this.hold.on && this.hold.r < 0.80) {
        var Lm = Math.abs(besselJFast(q.m, neuRoot(q.m, q.n) * this.hold.r)) / q.M;
        damp += 5.5 * Lm * Lm;
      }
      var decay = Math.exp(-damp * dt);
      q.a *= decay;
      q.b *= decay;
    }

    if (activePts.length >= 2) {
      this.coA[0] = activePts[0].x; this.coA[1] = activePts[0].y;
      this.coB[0] = activePts[1].x; this.coB[1] = activePts[1].y;
      this.coAmp = clamp(this.coAmp + dt * 2.8, 0, 1);
    } else {
      this.coAmp = Math.max(0, this.coAmp - dt * 1.3);
    }

    if (this.resonanceLock > 0.55) this.elLock.classList.add('wb7-show');
    else this.elLock.classList.remove('wb7-show');

    /* Step swirling golden pollen with current standing-wave slots */
    var slots = this._buildSlots();
    this._lastSlots = slots;
    this._stepPollen(dt, slots);

    if (this.renderer === 'canvas2d') {
      this.gridAccum += dt;
      var stepDt = 1 / 60, sub = 0;
      while (this.gridAccum >= stepDt && sub < 4) {
        this.gridAccum -= stepDt;
        this._stepGrid2D();
        sub++;
      }
    }
  };

  /* ======================= Render (WebGL2/1 Water + Golden Pollen + 3D Projected Rim Overlay) ======================= */
  WaterBowlV7.prototype.render = function () {
    if (this.gl && (this.renderer === 'webgl2' || this.renderer === 'webgl1')) this._renderGL();
    else this._render2D();
    this._renderOverlay();
  };

  WaterBowlV7.prototype._renderGL = function () {
    var gl = this.gl, U = this.U;
    var px = this.canvas.width;
    gl.viewport(0, 0, px, px);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.disable(gl.BLEND);

    gl.useProgram(this.prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuf);
    gl.enableVertexAttribArray(this.aPosLoc);
    gl.vertexAttribPointer(this.aPosLoc, 2, gl.FLOAT, false, 0, 0);

    var L = LIQUIDS[this.liquidId] || LIQUIDS.gold;
    var D = DEPTHS[this.depthId] || DEPTHS.medium;
    var isWarm = this.theme === 'warm';
    var rampHex = isWarm ? L.warmRamp : L.nightRamp;
    var rampFlat = [];
    for (var i = 0; i < 5; i++) {
      var c = hexToRgb01(rampHex[i]);
      rampFlat.push(c[0], c[1], c[2]);
    }
    var caus = hexToRgb01(isWarm ? L.causticWarm : L.causticNight);
    var spec = hexToRgb01(isWarm ? L.specWarm : L.specNight);
    var spec2 = hexToRgb01(L.spec2);
    var fres = hexToRgb01(isWarm ? L.fresWarm : L.fresNight);
    var bg = hexToRgb01(isWarm ? '#F3E0B8' : '#0B0913');
    var sigma = isWarm ? L.sigmaWarm : L.sigmaNight;

    var slots = this._lastSlots || this._buildSlots();
    var ms = new Float32Array(6), ks = new Float32Array(6), as = new Float32Array(6), phs = new Float32Array(6);
    for (i = 0; i < 6; i++) { ms[i] = slots[i].m; ks[i] = slots[i].k; as[i] = slots[i].a; phs[i] = slots[i].ph; }

    var ripA = new Float32Array(40), ripK = new Float32Array(40);
    for (i = 0; i < 10; i++) {
      if (i < this.ripples.length) {
        var r = this.ripples[i];
        ripA[i * 4] = r.x; ripA[i * 4 + 1] = r.y; ripA[i * 4 + 2] = r.age; ripA[i * 4 + 3] = r.amp;
        ripK[i * 4] = r.cg; ripK[i * 4 + 1] = r.w; ripK[i * 4 + 2] = r.k; ripK[i * 4 + 3] = r.cp;
      }
    }

    gl.uniform1f(U.u_res, px);
    gl.uniform1f(U.u_R, this.waterR);
    gl.uniform1f(U.u_rimOut, this.rimOutR);
    gl.uniform1f(U.u_time, this.t);
    gl.uniform1f(U.u_shape, this.shapeIdx);
    gl.uniform1f(U.u_kscale, D.kScale);
    gl.uniform1f(U.u_wallE, this.wallE);
    gl.uniform1f(U.u_lock, this.resonanceLock);
    gl.uniform1f(U.u_two, this.harmonyIdx > 0 ? 1.0 : 0.0);
    gl.uniform1f(U.u_warm, isWarm ? 1.0 : 0.0);
    gl.uniform2f(U.u_coA, this.coA[0], this.coA[1]);
    gl.uniform2f(U.u_coB, this.coB[0], this.coB[1]);
    gl.uniform1f(U.u_coAmp, this.coAmp);
    gl.uniform1i(U.u_count, 6);
    gl.uniform1fv(U['u_m[0]'], ms);
    gl.uniform1fv(U['u_k[0]'], ks);
    gl.uniform1fv(U['u_a[0]'], as);
    gl.uniform1fv(U['u_ph[0]'], phs);
    gl.uniform4fv(U['u_rip[0]'], ripA);
    gl.uniform4fv(U['u_ripk[0]'], ripK);
    gl.uniform3fv(U['u_ramp[0]'], new Float32Array(rampFlat));
    gl.uniform3fv(U.u_caus, new Float32Array(caus));
    gl.uniform3fv(U.u_spec, new Float32Array(spec));
    gl.uniform3fv(U.u_spec2, new Float32Array(spec2));
    gl.uniform3fv(U.u_fres, new Float32Array(fres));
    gl.uniform3fv(U.u_bg, new Float32Array(bg));
    gl.uniform1f(U.u_film, L.film);
    gl.uniform1f(U.u_tmax, L.tmax);
    gl.uniform1f(U.u_ring, this.listening ? 1.0 : 0.0);
    gl.uniform1f(U.u_ringR, 1.18 + 0.04 * this.micRms);
    gl.uniform1f(U.u_ringW, 0.028);
    gl.uniform1f(U.u_ringA, 0.25 + 0.45 * this.micRms);

    /* v7 uniforms */
    gl.uniform1f(U.u_depthH0, D.H0);
    gl.uniform1f(U.u_alphaB, 0.55);
    gl.uniform3f(U.u_sigmaA, sigma[0], sigma[1], sigma[2]);
    gl.uniform1f(U.u_disp, (this.isPhone || this.reducedMotion) ? 0.0 : (this.renderer === 'webgl2' ? 0.35 : 0.20));
    gl.uniform1f(U.u_caustMix, 0.85);
    gl.uniform3f(U.u_camPos, this.camPos[0], this.camPos[1], this.camPos[2]);
    gl.uniform3f(U.u_camR, this.camR[0], this.camR[1], this.camR[2]);
    gl.uniform3f(U.u_camU, this.camU[0], this.camU[1], this.camU[2]);
    gl.uniform3f(U.u_camF, this.camF[0], this.camF[1], this.camF[2]);
    gl.uniform1f(U.u_camFoc, this.camFoc);
    gl.uniform1f(U.u_tiltOn, this.tiltDeg > 0.5 ? 1.0 : 0.0);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    /* Pass 2: Swirling Golden Pollen sprites (gl.POINTS) */
    if (this.pollenProg && this.pollenCount > 0) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(this.pollenProg);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.pollenVbo);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.pollenBuf);
      gl.enableVertexAttribArray(this.aPollenLoc);
      gl.vertexAttribPointer(this.aPollenLoc, 4, gl.FLOAT, false, 0, 0);

      var PU = this.PU;
      gl.uniform1f(PU.u_R, this.waterR);
      gl.uniform1f(PU.u_dpr, this.dpr || 1);
      gl.uniform3f(PU.u_camPos, this.camPos[0], this.camPos[1], this.camPos[2]);
      gl.uniform3f(PU.u_camR, this.camR[0], this.camR[1], this.camR[2]);
      gl.uniform3f(PU.u_camU, this.camU[0], this.camU[1], this.camU[2]);
      gl.uniform3f(PU.u_camF, this.camF[0], this.camF[1], this.camF[2]);
      gl.uniform1f(PU.u_camFoc, this.camFoc);
      gl.uniform1f(PU.u_warm, isWarm ? 1.0 : 0.0);
      gl.uniform1f(PU.u_duet, (this.harmonyIdx > 0 || this.coAmp > 0.05) ? 1.0 : 0.0);
      gl.uniform1f(PU.u_tmax, L.tmax);

      gl.drawArrays(gl.POINTS, 0, this.pollenCount);
      gl.disable(gl.BLEND);
    }
  };

  /* Canvas2D Fallback Renderer */
  WaterBowlV7.prototype._render2D = function () {
    var ctx = this.ctx2d;
    if (!ctx) return;
    var W = this.canvas.width, N = this.gridN;
    var L = LIQUIDS[this.liquidId] || LIQUIDS.gold;
    var ramp = (this.theme === 'warm' ? L.warmRamp : L.nightRamp).map(hexToRgb01);
    var img = ctx.createImageData(N, N);
    var data = img.data;
    var slots = this._lastSlots || this._buildSlots();
    for (var y = 0; y < N; y++) {
      for (var x = 0; x < N; x++) {
        var idx = (y * N + x) * 4;
        var px = (x / N - 0.5) / this.waterR;
        var py = -(y / N - 0.5) / this.waterR;
        if (!isInsideShape(px, py, this.shapeIdx)) { data[idx + 3] = 0; continue; }
        var r = Math.sqrt(px * px + py * py), th = Math.atan2(py, px);
        var h = this.g1[y * N + x] * 1.4;
        for (var j = 0; j < 4; j++) h += slots[j].a * besselJFast(slots[j].m, slots[j].k * r) * Math.cos(slots[j].m * th + slots[j].ph) * 0.65;
        var t = clamp(0.32 + 0.25 * r + 0.22 * (h / (1 + Math.abs(h))), 0.12, 0.84);
        var f = t * 4, i0 = Math.min(3, Math.floor(f)), fr = f - i0;
        var c0 = ramp[i0], c1 = ramp[i0 + 1];
        data[idx]     = Math.round((c0[0] + (c1[0] - c0[0]) * fr) * 255);
        data[idx + 1] = Math.round((c0[1] + (c1[1] - c0[1]) * fr) * 255);
        data[idx + 2] = Math.round((c0[2] + (c1[2] - c0[2]) * fr) * 255);
        data[idx + 3] = 255;
      }
    }
    var tmp = this._tmp2d || (this._tmp2d = document.createElement('canvas'));
    tmp.width = N; tmp.height = N;
    tmp.getContext('2d').putImageData(img, 0, 0);
    ctx.clearRect(0, 0, W, W);
    ctx.drawImage(tmp, 0, 0, W, W);
    /* Draw up to 120 2D pollen motes */
    var mN = Math.min(120, this.pollenCount);
    ctx.fillStyle = this.theme === 'warm' ? 'rgba(207,126,25,0.62)' : 'rgba(245,183,66,0.62)';
    for (var k = 0; k < mN; k++) {
      var pt = this._bowlToPx(this.pollenX[k], this.pollenY[k], 0, W);
      ctx.beginPath(); ctx.arc(pt[0], pt[1], 1.8 * (this.dpr || 1), 0, TAU); ctx.fill();
    }
  };

  /* ======================= 3D Projected Hammered Bronze Rim + Outer Belly + Raindrop Crowns ======================= */
  WaterBowlV7.prototype._shapeOutlinePts = function (scale, z, shapeIdx) {
    var pts = [], i, a, x, y;
    if (shapeIdx === 2) {
      /* Flat-top Hexagon with inradius 0.90 * scale (matches sdHex exactly!) */
      var R = (0.90 * scale) / Math.cos(Math.PI / 6);
      for (i = 0; i < 6; i++) {
        a = i * Math.PI / 3;
        pts.push([R * Math.cos(a), R * Math.sin(a), z]);
      }
    } else if (shapeIdx === 1) {
      /* Rounded square half-size 0.78*scale, corner radius 0.16*scale */
      var half = 0.78 * scale, cr = 0.16 * scale, inner = half - cr;
      var corners = [[inner, inner, 0], [-inner, inner, Math.PI * 0.5], [-inner, -inner, Math.PI], [inner, -inner, Math.PI * 1.5]];
      for (i = 0; i < 4; i++) {
        var c = corners[i];
        for (var s = 0; s <= 6; s++) {
          a = c[2] + (s / 6) * (Math.PI * 0.5);
          pts.push([c[0] + cr * Math.cos(a), c[1] + cr * Math.sin(a), z]);
        }
      }
    } else {
      for (i = 0; i < 96; i++) {
        a = (i / 96) * TAU;
        pts.push([scale * Math.cos(a), scale * Math.sin(a), z]);
      }
    }
    return pts;
  };

  WaterBowlV7.prototype._traceProjectedShape = function (ctx, W, scale, z, shapeIdx, keepPath) {
    var pts = this._shapeOutlinePts(scale, z, shapeIdx);
    if (!keepPath) ctx.beginPath();
    for (var i = 0; i < pts.length; i++) {
      var p2 = this._bowlToPx(pts[i][0], pts[i][1], pts[i][2], W);
      if (i === 0) ctx.moveTo(p2[0], p2[1]); else ctx.lineTo(p2[0], p2[1]);
    }
    ctx.closePath();
  };

  WaterBowlV7.prototype._renderOverlay = function () {
    var ctx = this.ovCtx, W = this.overlay.width, dpr = this.dpr || 1;
    var isWarm = this.theme === 'warm';
    var zRim = this.tiltDeg > 0.5 ? 0.16 : 0.0;
    var flare = 1.0 + 0.18 * zRim;
    var outScale = (this.rimOutR / this.waterR) * flare;
    var inScale = flare * 0.996;
    ctx.clearRect(0, 0, W, W);

    /* 1. Tabletop contact drop shadow beneath the 3D tilted bowl */
    ctx.save();
    ctx.shadowColor = isWarm ? 'rgba(92, 68, 42, 0.28)' : 'rgba(0, 0, 0, 0.56)';
    ctx.shadowBlur = W * 0.045;
    ctx.shadowOffsetX = W * 0.008;
    ctx.shadowOffsetY = W * (this.tiltDeg > 0.5 ? 0.032 : 0.016);
    this._traceProjectedShape(ctx, W, outScale * 0.94, this.tiltDeg > 0.5 ? -0.18 : 0.0, this.shapeIdx, false);
    ctx.fillStyle = isWarm ? 'rgba(92, 68, 42, 0.18)' : 'rgba(0, 0, 0, 0.34)';
    ctx.fill();
    /* Punch out water interior so shadow stays outside/under the bowl */
    ctx.globalCompositeOperation = 'destination-out';
    ctx.shadowColor = 'transparent';
    this._traceProjectedShape(ctx, W, inScale, zRim, this.shapeIdx, false);
    ctx.fillStyle = '#000';
    ctx.fill();
    ctx.restore();

    /* 2. Hammered-bronze outer front belly skirt (visible when 3D tilted) */
    if (this.tiltDeg > 0.5) {
      ctx.save();
      ctx.beginPath();
      this._traceProjectedShape(ctx, W, outScale * 0.94, -0.28, this.shapeIdx, true);
      this._traceProjectedShape(ctx, W, outScale, zRim, this.shapeIdx, true);
      ctx.clip('evenodd');
      var bGrad = ctx.createLinearGradient(0, W * 0.55, 0, W * 0.96);
      if (isWarm) {
        bGrad.addColorStop(0.0, '#A87638');
        bGrad.addColorStop(0.5, '#7A5124');
        bGrad.addColorStop(1.0, '#4E3114');
      } else {
        bGrad.addColorStop(0.0, '#8A5B28');
        bGrad.addColorStop(0.5, '#543516');
        bGrad.addColorStop(1.0, '#261608');
      }
      ctx.fillStyle = bGrad;
      ctx.fillRect(0, 0, W, W);
      /* Erase anything inside the top rim lip so only the outer exterior belly shows */
      ctx.globalCompositeOperation = 'destination-out';
      this._traceProjectedShape(ctx, W, inScale, zRim, this.shapeIdx, false);
      ctx.fillStyle = '#000';
      ctx.fill();
      ctx.restore();
    }

    /* 3. Hammered-bronze top lip ring (3D projected at z = zRim) */
    ctx.save();
    ctx.beginPath();
    this._traceProjectedShape(ctx, W, outScale, zRim, this.shapeIdx, true);
    this._traceProjectedShape(ctx, W, inScale, zRim, this.shapeIdx, true);
    ctx.clip('evenodd');

    var grad = ctx.createLinearGradient(W * 0.1, W * 0.1, W * 0.9, W * 0.9);
    if (isWarm) {
      grad.addColorStop(0.00, '#DFB468');
      grad.addColorStop(0.28, '#B8843E');
      grad.addColorStop(0.55, '#E4BC74');
      grad.addColorStop(0.82, '#8E5E2C');
      grad.addColorStop(1.00, '#5E3D1E');
    } else {
      grad.addColorStop(0.00, '#CFA058');
      grad.addColorStop(0.30, '#9B6B32');
      grad.addColorStop(0.56, '#D8AC64');
      grad.addColorStop(0.84, '#6F4820');
      grad.addColorStop(1.00, '#3C2612');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, W);

    /* Hand-hammered peen dimples (deterministic LCG, 3D projected) */
    var seed = 1337 + this.shapeIdx * 97;
    function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
    var rimThick = (outScale - inScale);
    for (var i = 0; i < 160; i++) {
      var ang = rnd() * TAU;
      var rMul = rimRadiusAt(ang, this.shapeIdx);
      var rad = (inScale + rimThick * (0.14 + 0.72 * rnd())) * rMul;
      var dp = this._bowlToPx(rad * Math.cos(ang), rad * Math.sin(ang), zRim, W);
      var pr = W * this.waterR * rimThick * (0.12 + 0.15 * rnd());
      var dg = ctx.createRadialGradient(dp[0] - pr * 0.3, dp[1] - pr * 0.3, 0, dp[0], dp[1], pr);
      dg.addColorStop(0, 'rgba(255,232,182,0.22)');
      dg.addColorStop(0.65, 'rgba(72,44,18,0.16)');
      dg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = dg;
      ctx.beginPath(); ctx.arc(dp[0], dp[1], pr, 0, TAU); ctx.fill();
    }

    /* Inner lip bevel & outer bronze edge stroke */
    this._traceProjectedShape(ctx, W, inScale * 1.003, zRim, this.shapeIdx, false);
    ctx.lineWidth = Math.max(2, W * 0.004);
    ctx.strokeStyle = isWarm ? 'rgba(255,236,192,0.58)' : 'rgba(245,214,154,0.48)';
    ctx.stroke();

    this._traceProjectedShape(ctx, W, outScale * 0.996, zRim, this.shapeIdx, false);
    ctx.lineWidth = Math.max(1.5, W * 0.003);
    ctx.strokeStyle = isWarm ? 'rgba(92,62,32,0.55)' : 'rgba(138,104,68,0.55)';
    ctx.stroke();
    ctx.restore();

    /* 4. Wall-bounce specular rim glints */
    var midScale = 0.5 * (inScale + outScale);
    for (i = 0; i < this.glints.length; i++) {
      var g = this.glints[i];
      var a = (1 - g.age / 0.75);
      var rMulG = rimRadiusAt(g.th, this.shapeIdx) * midScale;
      var gp = this._bowlToPx(rMulG * Math.cos(g.th), rMulG * Math.sin(g.th), zRim, W);
      var gr = W * (this.rimOutR - this.waterR) * (0.9 + 0.6 * g.e);
      var gg = ctx.createRadialGradient(gp[0], gp[1], 0, gp[0], gp[1], gr);
      gg.addColorStop(0, 'rgba(255,238,196,' + (0.72 * a * g.e).toFixed(3) + ')');
      gg.addColorStop(1, 'rgba(255,212,126,0)');
      ctx.fillStyle = gg;
      ctx.beginPath(); ctx.arc(gp[0], gp[1], gr, 0, TAU); ctx.fill();
    }

    /* 5. Raindrop delicate crown glints (6 -> 18 px, 0.35s fade) */
    for (i = 0; i < this.rainCrowns.length; i++) {
      var rc = this.rainCrowns[i];
      var prog = clamp(rc.age / rc.dur, 0, 1);
      var cp = this._bowlToPx(rc.x, rc.y, 0.008, W);
      var cRad = (6 + 12 * prog) * dpr;
      var cAlpha = (1 - prog) * (1 - prog) * 0.55;
      ctx.save();
      ctx.strokeStyle = isWarm ? ('rgba(255,244,218,' + cAlpha.toFixed(3) + ')') : ('rgba(245,208,128,' + cAlpha.toFixed(3) + ')');
      ctx.lineWidth = Math.max(1.2, 1.8 * dpr * (1 - prog * 0.5));
      ctx.beginPath();
      ctx.ellipse(cp[0], cp[1], cRad, cRad * Math.cos(this.tiltDeg * Math.PI / 180), 0, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }

    /* 6. Resonance Lock golden rim shimmer */
    if (this.resonanceLock > 0.2) {
      ctx.save();
      this._traceProjectedShape(ctx, W, midScale, zRim, this.shapeIdx, false);
      ctx.strokeStyle = 'rgba(245,198,102,' + (0.38 * this.resonanceLock).toFixed(3) + ')';
      ctx.lineWidth = W * (this.rimOutR - this.waterR) * 0.28;
      ctx.stroke();
      ctx.restore();
    }

    /* 7. Gliding rim-bow bead (3D projected at z = zRim) */
    var rMulB = rimRadiusAt(this.rim.theta, this.shapeIdx) * midScale;
    var bp = this._bowlToPx(rMulB * Math.cos(this.rim.theta), rMulB * Math.sin(this.rim.theta), zRim, W);
    var br = Math.max(5 * dpr, W * (this.rimOutR - this.waterR) * 0.26);
    var bg = ctx.createRadialGradient(bp[0] - br * 0.3, bp[1] - br * 0.3, 0, bp[0], bp[1], br * 1.8);
    bg.addColorStop(0, 'rgba(255,244,214,0.92)');
    bg.addColorStop(0.55, 'rgba(228,176,84,0.72)');
    bg.addColorStop(1, 'rgba(228,176,84,0)');
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.arc(bp[0], bp[1], br * 1.8, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(bp[0], bp[1], br * 0.72, 0, TAU);
    ctx.fillStyle = '#FFECC0'; ctx.fill();
    ctx.lineWidth = 1.2 * dpr; ctx.strokeStyle = '#6E4A24'; ctx.stroke();

    /* 8. Touch glow & Co-Play bridge halos (3D projected) */
    var pts = this._activePointers();
    for (i = 0; i < pts.length; i++) {
      var tp = this._bowlToPx(pts[i].x, pts[i].y, 0.005, W);
      var tg = ctx.createRadialGradient(tp[0], tp[1], 0, tp[0], tp[1], 28 * dpr);
      tg.addColorStop(0, i === 0 ? 'rgba(255,228,164,0.52)' : 'rgba(148,214,184,0.52)');
      tg.addColorStop(1, 'rgba(255,228,164,0)');
      ctx.fillStyle = tg;
      ctx.beginPath(); ctx.arc(tp[0], tp[1], 28 * dpr, 0, TAU); ctx.fill();
    }
    if (this.coAmp > 0.1) {
      var ap = this._bowlToPx(this.coA[0], this.coA[1], 0.005, W);
      var b2p = this._bowlToPx(this.coB[0], this.coB[1], 0.005, W);
      ctx.save();
      ctx.strokeStyle = 'rgba(245,212,138,' + (0.28 * this.coAmp).toFixed(3) + ')';
      ctx.lineWidth = 1.8 * dpr;
      ctx.setLineDash([5 * dpr, 5 * dpr]);
      ctx.beginPath(); ctx.moveTo(ap[0], ap[1]); ctx.lineTo(b2p[0], b2p[1]); ctx.stroke();
      ctx.restore();
    }
  };

  /* ======================= Pointer Gestures (Exact 3D Ray-Plane Unprojection + Lamb-Oseen Wake) ======================= */
  WaterBowlV7.prototype._toNorm = function (e) {
    var rect = this.elStage.getBoundingClientRect();
    var sx = ((e.clientX - rect.left) / rect.width - 0.5) / this.waterR;
    var sy = -((e.clientY - rect.top) / rect.height - 0.5) / this.waterR;
    return this._screenToBowl(sx, sy);
  };

  WaterBowlV7.prototype._activePointers = function () {
    var out = [], k;
    for (k in this.pointers) {
      if (this.pointers.hasOwnProperty(k)) out.push(this.pointers[k]);
    }
    if (this.pinnedSecond) out.push(this.pinnedSecond);
    return out;
  };

  WaterBowlV7.prototype._dismissHint = function () {
    if (!this.hintDismissed) {
      this.hintDismissed = true;
      this.elHint.classList.add('wb7-gone');
    }
  };

  WaterBowlV7.prototype._onDown = function (e) {
    if (e.button !== undefined && e.button !== 0) return;
    this.elStage.setPointerCapture && this.elStage.setPointerCapture(e.pointerId);
    this._dismissHint();
    this.audio.ensure();
    var p = this._toNorm(e);
    var rRim = rimRadiusAt(p.th, this.shapeIdx);
    var rimOuter = rRim * (this.rimOutR / this.waterR) * 1.12;
    var isRim = p.r >= rRim * 0.94 && p.r <= rimOuter;
    var inside = isInsideShape(p.x, p.y, this.shapeIdx);
    if (!inside && !isRim) return;

    if (e.shiftKey && inside) {
      this.pinnedSecond = { x: p.x, y: p.y, r: p.r, th: p.th };
      this.addRipple(p.x, p.y, 0.78);
      this.exciteTapModes(p.r, p.th, 0.85);
      this.audio.playTap(p.r, p.th, 0.8, this.audio.noteFreq(p.r) * 1.5);
      return;
    }

    var rec = { id: e.pointerId, x: p.x, y: p.y, r: p.r, th: p.th, zone: isRim ? 'rim' : 'water', lastX: p.x, lastY: p.y, lastT: performance.now(), moved: false };
    this.pointers[e.pointerId] = rec;

    if (isRim) {
      this.rim.active = true;
      this.rim.theta = p.th;
      this.audio.ensureBow();
    } else {
      var activeCount = this._activePointers().length;
      var overrideF = activeCount >= 2 ? this.audio.noteFreq(p.r) * 1.5 : 0;
      this.addRipple(p.x, p.y, 0.82);
      this.exciteTapModes(p.r, p.th, 0.85);
      this.audio.playTap(p.r, p.th, 0.82, overrideF);
      this.hold = { on: true, r: p.r, th: p.th, dur: 0 };
      this.audio.setHold(true, p.r);
    }
  };

  WaterBowlV7.prototype._onMove = function (e) {
    /* Gentle 3D tilt parallax on pointer hover (+-3 deg max) */
    if (!this.reducedMotion && this.tiltDeg > 0.5) {
      var rect = this.elStage.getBoundingClientRect();
      var nx = clamp(((e.clientX - rect.left) / rect.width - 0.5) * 2, -1, 1);
      var ny = clamp(((e.clientY - rect.top) / rect.height - 0.5) * 2, -1, 1);
      var maxRad = 3.0 * Math.PI / 180;
      this.parTgtX = nx * maxRad;
      this.parTgtY = -ny * maxRad;
    }

    var rec = this.pointers[e.pointerId];
    if (!rec) return;
    var p = this._toNorm(e);
    var now = performance.now();
    var dt = Math.max(0.008, (now - rec.lastT) / 1000);
    var dx = p.x - rec.lastX, dy = p.y - rec.lastY;
    var dist = Math.sqrt(dx * dx + dy * dy);
    var speed = dist / dt;

    if (rec.zone === 'rim') {
      var dTh = wrapPi(p.th - rec.th);
      this.rim.theta = p.th;
      this.rim.omega = this.rim.omega * 0.55 + (dTh / dt) * 0.45;
      this.rim.active = true;
    } else if (isInsideShape(p.x, p.y, this.shapeIdx)) {
      /* Inject Lamb-Oseen finger-wake vortex dipole for swirling golden pollen */
      if (dist >= 0.015) this._addVortexDipole(rec.lastX, rec.lastY, p.x, p.y, dt);
      if (dist > 0.035) {
        rec.moved = true;
        this.hold.on = false;
        this.audio.setHold(false, p.r);
        var dragAmp = clamp(0.25 + 0.20 * clamp(speed * 0.35, 0, 1), 0.25, 0.45);
        this.addRipple(p.x, p.y, dragAmp);
        this.exciteTapModes(p.r, p.th, dragAmp * 0.6);
        this.audio.updateDrag(p.r, p.th, speed);
      } else {
        this.hold.r = p.r; this.hold.th = p.th;
      }
    }
    rec.x = p.x; rec.y = p.y; rec.r = p.r; rec.th = p.th;
    rec.lastX = p.x; rec.lastY = p.y; rec.lastT = now;
  };

  WaterBowlV7.prototype._onUp = function (e) {
    var rec = this.pointers[e.pointerId];
    if (!rec) return;
    delete this.pointers[e.pointerId];
    if (rec.zone === 'rim') {
      this.rim.active = false;
      this.audio.releaseBow();
    } else {
      this.hold.on = false;
      this.audio.setHold(false, 0);
      this.audio.releaseDrag();
    }
  };

  WaterBowlV7.prototype._stepGrid2D = function () {
    var N = this.gridN, g0 = this.g0, g1 = this.g1, g2 = this.g2;
    var x, y, i, c2 = 0.22;
    for (y = 1; y < N - 1; y++) {
      for (x = 1; x < N - 1; x++) {
        i = y * N + x;
        var nx = (x / N - 0.5) / 0.44, ny = (y / N - 0.5) / 0.44;
        if (!isInsideShape(nx, ny, this.shapeIdx)) { g2[i] = 0; continue; }
        var lap = g1[i - 1] + g1[i + 1] + g1[i - N] + g1[i + N] - 4 * g1[i];
        g2[i] = (2 * g1[i] - g0[i] + c2 * lap) * 0.985;
      }
    }
    this.g0 = g1; this.g1 = g2; this.g2 = g0;
  };

  /* ======================= Mode Slot Builder (Full-strength idle presets + wallE breath) ======================= */
  WaterBowlV7.prototype._buildSlots = function () {
    var touchEnergy = 0, i;
    for (i = 0; i < this.modes.length; i++) touchEnergy += this.modes[i].a + this.modes[i].b;
    /* Fix #2: Full-strength idle presets (1.0 idle -> 0.5 while touching) instead of v5's 0.22 */
    var presetScale = 1.0 - 0.5 * Math.min(1.0, touchEnergy);
    var bed = BEDS[this.bedId] || BEDS.off;
    var slots = [];

    for (i = 0; i < bed.modes.length && slots.length < 6; i++) {
      var bm = bed.modes[i];
      var breathe = 0.84 + 0.16 * Math.cos(TAU * bed.breathe * this.t + i * 1.1);
      /* Upgrade #3: sub-0.5 Hz half-frequency breath modulated by wallE */
      var wallBreath = 1.0 + 0.15 * this.wallE * Math.cos(Math.PI * 0.36 * this.t + i);
      slots.push({ m: bm[0], k: neuRoot(bm[0], bm[1]), a: bm[2] * 0.44 * presetScale * breathe * wallBreath, ph: bm[3] + this.t * 0.12 });
    }

    var tEntries = [];
    for (i = 0; i < this.modes.length; i++) {
      var q = this.modes[i];
      if (q.a > 0.004) {
        var wb = 1.0 + 0.15 * this.wallE * Math.cos(Math.PI * 0.42 * this.t);
        tEntries.push({ m: q.m, k: neuRoot(q.m, q.n), a: (q.a * 0.55 * wb) / q.M, ph: q.m > 0 ? -q.m * q.phi : 0 });
      }
      if (q.doublet && q.b > 0.004) {
        var sh = Math.cos(TAU * q.df * this.t);
        tEntries.push({ m: q.m, k: neuRoot(q.m, q.n), a: (q.b * 0.45 * sh) / q.M, ph: -q.m * (q.phi + Math.PI / (2 * q.m)) });
      }
    }
    tEntries.sort(function (a, b) { return Math.abs(b.a) - Math.abs(a.a); });

    for (i = 0; i < tEntries.length && slots.length < 6; i++) slots.push(tEntries[i]);
    while (slots.length < 6) slots.push({ m: 0, k: 3.8317, a: 0, ph: 0 });
    return slots;
  };

  WaterBowlV7.prototype.toggleMic = function () {
    if (this.listening) { this.stopMic(); return; }
    var self = this;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: true } })
      .then(function (stream) {
        var ctx = self.audio.ensure();
        if (!ctx) return;
        var src = ctx.createMediaStreamSource(stream);
        var an = ctx.createAnalyser();
        an.fftSize = 2048;
        src.connect(an);
        self.micStream = stream;
        self.micNode = an;
        self.micBuf = new Float32Array(an.fftSize);
        self.listening = true;
        self._syncUI();
      })
      .catch(function () { self.listening = false; self._syncUI(); });
  };

  WaterBowlV7.prototype.stopMic = function () {
    this.listening = false;
    if (this.micStream) {
      var tr = this.micStream.getTracks();
      for (var i = 0; i < tr.length; i++) tr[i].stop();
      this.micStream = null;
    }
    this.micNode = null;
    this._syncUI();
  };

  /* Flat top-down outline for the printable sheet (round, rounded square, flat-top hexagon),
     using the same perimeter as _shapeOutlinePts. R is the pixel radius of bowl radius 1. */
  WaterBowlV7.prototype._traceShapePath = function (ctx, C, R, shapeIdx) {
    var pts = this._shapeOutlinePts(1, 0, shapeIdx);
    ctx.beginPath();
    for (var i = 0; i < pts.length; i++) {
      var x = C + pts[i][0] * R, y = C + pts[i][1] * R;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
  };

  /* ======================= Print Mandala Coloring Sheet (The Council) ======================= */
  WaterBowlV7.prototype.generateMandalaSheet = function () {
    var size = 768, C = size / 2, Rw = size * 0.42;
    var cv = document.createElement('canvas');
    cv.width = size; cv.height = size;
    var ctx = cv.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, size, size);

    /* Evaluate current standing-wave field on a 256x256 grid and contour zero/crest lines in crisp black ink */
    var G = 256, field = new Float32Array(G * G);
    var slots = this._buildSlots();
    var x, y, i, j;
    for (y = 0; y < G; y++) {
      for (x = 0; x < G; x++) {
        var px = (x / G - 0.5) / 0.42, py = (y / G - 0.5) / 0.42;
        if (!isInsideShape(px, py, this.shapeIdx)) { field[y * G + x] = 999; continue; }
        var r = Math.sqrt(px * px + py * py), th = Math.atan2(py, px), h = 0;
        for (j = 0; j < 6; j++) {
          if (Math.abs(slots[j].a) > 0.005) h += slots[j].a * besselJ(slots[j].m, slots[j].k * r) * Math.cos(slots[j].m * th + slots[j].ph);
        }
        if (this.resonanceLock > 0.05) {
          var sym = this.shapeIdx === 2 ? 6 : (this.shapeIdx === 1 ? 4 : 8);
          h += this.resonanceLock * 0.55 * besselJ(sym, 13.5 * r) * Math.cos(sym * th);
        }
        field[y * G + x] = h;
      }
    }

    var img = ctx.createImageData(size, size), d = img.data;
    for (i = 0; i < d.length; i += 4) { d[i] = 255; d[i + 1] = 255; d[i + 2] = 255; d[i + 3] = 255; }
    var levels = [-0.22, 0.0, 0.22];
    for (y = 1; y < G - 1; y++) {
      for (x = 1; x < G - 1; x++) {
        var v = field[y * G + x];
        if (v > 100) continue;
        var vr = field[y * G + x + 1], vd = field[(y + 1) * G + x];
        if (vr > 100 || vd > 100) continue;
        var hit = false;
        for (j = 0; j < levels.length; j++) {
          var lv = levels[j];
          if ((v - lv) * (vr - lv) <= 0 || (v - lv) * (vd - lv) <= 0) { hit = true; break; }
        }
        if (hit) {
          var sx = Math.round(x * size / G), sy = Math.round(y * size / G);
          for (var oy = -1; oy <= 1; oy++) {
            for (var ox = -1; ox <= 1; ox++) {
              var px2 = sx + ox, py2 = sy + oy;
              if (px2 >= 0 && px2 < size && py2 >= 0 && py2 < size) {
                var pIdx = (py2 * size + px2) * 4;
                d[pIdx] = 24; d[pIdx + 1] = 20; d[pIdx + 2] = 16; d[pIdx + 3] = 255;
              }
            }
          }
        }
      }
    }
    ctx.putImageData(img, 0, 0);

    /* Crisp bowl outline */
    this._traceShapePath(ctx, C, Rw, this.shapeIdx);
    ctx.lineWidth = 4; ctx.strokeStyle = '#181410'; ctx.stroke();
    this._traceShapePath(ctx, C, Rw * 1.055, this.shapeIdx);
    ctx.lineWidth = 2; ctx.strokeStyle = '#554A3E'; ctx.stroke();

    ctx.fillStyle = '#4A3E32';
    ctx.font = '600 16px system-ui,sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(this.lang === 'es' ? 'Cuenco de agua sonoro de Lamplight — Mandala de onda estacionaria' : 'Lamplight Sound Water Bowl — Standing-Wave Mandala', C, size - 20);
    this.lastPrintCanvas = cv;
    return cv;
  };

  WaterBowlV7.prototype.openPrintModal = function () {
    var cv = this.generateMandalaSheet();
    var self = this;
    this.elModal.innerHTML =
      '<h3>Print Standing-Wave Mandala</h3>' +
      '<p>Your live water resonance, frozen into a crisp black-on-white coloring sheet.</p>' +
      '<div class="wb7-pwrap"></div>' +
      '<div class="wb7-macts">' +
      '<button type="button" class="wb7-chip" data-act="save-png">Save PNG</button>' +
      '<button type="button" class="wb7-chip wb7-on" data-act="do-print">Print</button>' +
      '<button type="button" class="wb7-chip" data-act="close-modal">Close</button>' +
      '</div>';
    cv.className = 'wb7-print-cv';
    this.elModal.querySelector('.wb7-pwrap').appendChild(cv);
    this.elModalBg.classList.add('wb7-show');
    this.elModal.querySelector('[data-act="save-png"]').onclick = function () {
      var a = document.createElement('a');
      a.download = 'lamplight-water-mandala.png';
      a.href = cv.toDataURL('image/png');
      a.click();
    };
    this.elModal.querySelector('[data-act="do-print"]').onclick = function () { window.print(); };
    this.elModal.querySelector('[data-act="close-modal"]').onclick = function () { self.elModalBg.classList.remove('wb7-show'); };
  };


  WaterBowlV7.prototype.openPhysicsModal = function () {
    this.elModal.innerHTML =
      '<h3>The Real Physics Inside This Bowl</h3>' +
      '<p>Every ripple, floor caustic, golden pollen mandala, and musical overtone is computed live on your device — zero recordings, zero network requests.</p>' +
      '<ul>' +
      '<li><strong>See-Through Snell Refraction &amp; Floor Caustics:</strong> Rays bend at the water surface (<em>n</em> = 1.333) onto a concave bronze paraboloid floor; wave crests act as converging lenses whose 2×2 Jacobian focuses dancing golden light across the engraved lotus and pebbles.</li>' +
      '<li><strong>Chladni Pollen Mandalas &amp; Finger Wakes:</strong> Floating golden pollen drifts downhill into the quiet nodal lines of Neumann Bessel standing waves, while drags inject curl-free Lamb-Oseen vortex dipoles.</li>' +
      '<li><strong>3D Tilt &amp; Schlick Fresnel:</strong> A gentle 16° view reveals the curved bronze wall, live meniscus, and paper-lantern reflections governed by Fresnel optics (<em>F</em><sub>0</sub> = 0.0204).</li>' +
      '<li><strong>Minnaert Raindrop Plinks:</strong> Optional organic raindrops pair an upward air-bubble chirp with sympathetic bronze, crystal, or handpan vessel overtones.</li>' +
      '</ul>' +
      '<div class="wb7-macts"><button type="button" class="wb7-chip wb7-on" data-m="close">Back to the bowl</button></div>';
    this.elModalBg.classList.add('wb7-show');
    var self = this;
    this.elModal.querySelector('[data-m="close"]').onclick = function () { self.elModalBg.classList.remove('wb7-show'); };
  };

  /* ======================= UI Sync & Controls ======================= */
  WaterBowlV7.prototype.setTheme = function (th) {
    this.theme = th === 'warm' ? 'warm' : 'night';
    this.root.className = 'wb7-root wb7-' + this.theme;
    this.rimCacheKey = '';
    this._syncUI();
  };

  WaterBowlV7.prototype.setLiquid = function (id) {
    if (!LIQUIDS[id]) return;
    this.liquidId = id;
    this._syncUI();
  };

  WaterBowlV7.prototype.setShape = function (idx) {
    this.shapeIdx = idx;
    this.rimPts2D = makeRimPoints(idx, 32);
    this.rimCacheKey = '';
    this._syncUI();
  };

  WaterBowlV7.prototype.setDrawer = function (open) {
    this.drawerOpen = !!open;
    this.elDrawer.classList.toggle('wb7-open', this.drawerOpen);
    this.elDrawer.setAttribute('aria-hidden', this.drawerOpen ? 'false' : 'true');
    var b = this.elPill.querySelector('[data-act="drawer"]');
    if (b) b.setAttribute('aria-expanded', this.drawerOpen ? 'true' : 'false');
    this._syncUI();
  };

  WaterBowlV7.prototype.stillWater = function () {
    this.ripples = [];
    this.glints = [];
    this.vortices = [];
    this.rainCrowns = [];
    this.pinnedSecond = null;
    this.resonanceLock = 0;
    for (var i = 0; i < this.modes.length; i++) { this.modes[i].a *= 0.15; this.modes[i].b = 0; }
    this.g0.fill(0); this.g1.fill(0); this.g2.fill(0);
    this.audio.releaseBow();
    this.audio.releaseDrag();
  };

  WaterBowlV7.prototype._syncUI = function () {
    var sBtn = this.elTop.querySelector('[data-act="sound"]');
    if (sBtn) sBtn.textContent = this.audio.muted ? '🔇' : '🔊';
    var tBtn = this.elTop.querySelector('[data-act="theme"]');
    if (tBtn) tBtn.textContent = this.theme === 'warm' ? '🌙' : '☀️';
    var shBtn = this.elTop.querySelector('[data-act="shape"]');
    if (shBtn) shBtn.textContent = this.shapeIdx === 2 ? '⬡' : (this.shapeIdx === 1 ? '▢' : '◯');

    var scBtn = this.elPill.querySelector('[data-act="scale"]');
    if (scBtn) scBtn.textContent = (SCALES[this.scaleId] || SCALES.pent).name + ' ▾';
    var L = LIQUIDS[this.liquidId] || LIQUIDS.gold;
    var jBtn = this.elPill.querySelector('[data-act="liquid"]');
    if (jBtn) {
      jBtn.title = 'Liquid Look: ' + L.name;
      jBtn.setAttribute('data-tip', jBtn.title);
      var dot = jBtn.querySelector('.wb7-jewel');
      if (dot) dot.style.background = L.swatch;
    }
    var rBtn = this.elPill.querySelector('[data-act="rain"]');
    if (rBtn) {
      rBtn.classList.toggle('wb7-on', this.rainMode);
      rBtn.setAttribute('aria-pressed', this.rainMode ? 'true' : 'false');
    }
    var mBtn = this.elPill.querySelector('[data-act="mic"]');
    if (mBtn) mBtn.classList.toggle('wb7-on', this.listening);
    var dBtn = this.elPill.querySelector('[data-act="drawer"]');
    if (dBtn) dBtn.classList.toggle('wb7-on', this.drawerOpen);

    var chips = this.elDrawer.querySelectorAll('.wb7-chip'), i;
    for (i = 0; i < chips.length; i++) {
      var c = chips[i];
      if (c.hasAttribute('data-shape')) c.classList.toggle('wb7-on', parseInt(c.getAttribute('data-shape'), 10) === this.shapeIdx);
      else if (c.hasAttribute('data-liquid')) c.classList.toggle('wb7-on', c.getAttribute('data-liquid') === this.liquidId);
      else if (c.hasAttribute('data-voice')) c.classList.toggle('wb7-on', c.getAttribute('data-voice') === this.voiceId);
      else if (c.hasAttribute('data-depth')) c.classList.toggle('wb7-on', c.getAttribute('data-depth') === this.depthId);
      else if (c.hasAttribute('data-bed')) c.classList.toggle('wb7-on', c.getAttribute('data-bed') === this.bedId);
      else if (c.getAttribute('data-act') === 'rain') {
        c.textContent = 'Raindrops: ' + (this.rainMode ? 'On' : 'Off');
        c.classList.toggle('wb7-on', this.rainMode);
      } else if (c.getAttribute('data-act') === 'harmony') {
        var H = HARMONIES[this.harmonyIdx];
        c.textContent = 'Two-Note: ' + H.name;
        c.classList.toggle('wb7-on', this.harmonyIdx > 0);
      }
    }
  };

  WaterBowlV7.prototype._bindEvents = function () {
    var self = this;
    this.elStage.addEventListener('pointerdown', function (e) { self._onDown(e); });
    this.elStage.addEventListener('pointermove', function (e) { self._onMove(e); });
    this.elStage.addEventListener('pointerup', function (e) { self._onUp(e); });
    this.elStage.addEventListener('pointercancel', function (e) { self._onUp(e); });
    this.elStage.addEventListener('pointerleave', function () { self.parTgtX = 0; self.parTgtY = 0; });

    this.elTop.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var act = b.getAttribute('data-act');
      if (act === 'sound') { self.audio.setMuted(!self.audio.muted); self._syncUI(); }
      else if (act === 'theme') self.setTheme(self.theme === 'warm' ? 'night' : 'warm');
      else if (act === 'shape') {
        var order = [0, 2, 1];
        var next = order[(order.indexOf(self.shapeIdx) + 1) % order.length];
        self.setShape(next);
      }
    });

    this.elPill.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var act = b.getAttribute('data-act');
      if (act === 'scale') {
        var idx = (SCALE_ORDER.indexOf(self.scaleId) + 1) % SCALE_ORDER.length;
        self.scaleId = SCALE_ORDER[idx];
        self.audio.setScale(self.scaleId);
        self._syncUI();
      } else if (act === 'liquid') {
        var lIdx = (LIQUID_ORDER.indexOf(self.liquidId) + 1) % LIQUID_ORDER.length;
        self.setLiquid(LIQUID_ORDER[lIdx]);
      } else if (act === 'rain') {
        self.setRain(!self.rainMode);
      } else if (act === 'mic') {
        self.toggleMic();
      } else if (act === 'drawer') {
        self.setDrawer(!self.drawerOpen);
      }
    });

    this._bindTips();
    this.elInfo.addEventListener('click', function () { self.openPhysicsModal(); });
    this.elModalBg.addEventListener('click', function (e) {
      if (e.target === self.elModalBg) self.elModalBg.classList.remove('wb7-show');
    });

    var dHint = this.elDrawer.querySelector('[data-dhint]');
    this.elDrawer.addEventListener('mouseover', function (e) {
      var b = e.target.closest('[data-hint]');
      if (b && dHint) dHint.textContent = b.getAttribute('data-hint');
    });
    this.elDrawer.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-hint') && dHint) dHint.textContent = b.getAttribute('data-hint');
      if (b.hasAttribute('data-shape'))  { self.setShape(parseInt(b.getAttribute('data-shape'), 10)); return; }
      if (b.hasAttribute('data-liquid')) { self.setLiquid(b.getAttribute('data-liquid')); return; }
      if (b.hasAttribute('data-voice'))  { self.voiceId = b.getAttribute('data-voice'); self.audio.setVoice(self.voiceId); self._syncUI(); return; }
      if (b.hasAttribute('data-depth'))  { self.depthId = b.getAttribute('data-depth'); self.audio.setDepth(self.depthId); self._syncUI(); return; }
      if (b.hasAttribute('data-bed'))    { self.bedId = b.getAttribute('data-bed'); self.audio.startBed(self.bedId); self._syncUI(); return; }
      var act = b.getAttribute('data-act');
      if (act === 'close-drawer') self.setDrawer(false);
      else if (act === 'rain') self.setRain(!self.rainMode);
      else if (act === 'harmony') {
        self.harmonyIdx = (self.harmonyIdx + 1) % HARMONIES.length;
        self.audio.setHarmony(HARMONIES[self.harmonyIdx].ratio);
        self._syncUI();
      } else if (act === 'still') self.stillWater();
      else if (act === 'print') self.openPrintModal();
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) self.rainTwins = [];
    });
    window.addEventListener('resize', function () { self._layout(); });
    window.addEventListener('orientationchange', function () { self._layout(); });
    window.addEventListener('pagehide', function () { self.dispose(); });
  };

  window.WaterBowlV7 = WaterBowlV7;
  window.WaterBowlV7DetectHum = detectHumPitch;
})();

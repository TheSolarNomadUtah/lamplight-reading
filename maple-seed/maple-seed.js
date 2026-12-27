/* Endless-Sky Seeds v3 - Signature Edition (Lamplight).
   Pure ES5, offline-first, zero external requests, zero saved data.
   Combines Professor Pi's 50/50 verified 4-flyer & paintable-air physics,
   Art Director's 4-band endless sky & botanical Canvas 2D art,
   Studio's Bedtime Glow Web Audio chimes, and Curator's Soul wildcards. */
(function () {
  'use strict';

  var TAU = Math.PI * 2;
  var D = Math.PI / 180;
  var RHO = 1.225;
  var G0 = 9.80665;
  var DEF = { L: 8, th: 20, n: 1, grav: 1, wind: 0 };
  var MAX_SEEDS = 24;
  var GA = Math.PI * (3 - Math.sqrt(5));
  var N_BLOOM = 13;
  var VOGEL_R0 = 0.06;
  var AUTO_GAP = 2.8;
  var FADE_T = 0.6;
  var TIP_N = 32;
  var ALL_KINDS = ['maple', 'dandelion', 'alsomitra', 'leaf', 'lotus_shuttle', 'lotus_petal', 'star_lotus'];
  var CYCLE_M = 160; /* 4-band endless sky cycle in metres */

  function clamp(x, a, b) { return x < a ? a : (x > b ? b : x); }
  function mod(a, m) { return ((a % m) + m) % m; }
  function rnd(seed) { var x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function smoothstep(a, b, x) {
    var t = (x - a) / (b - a);
    if (t < 0) t = 0;
    if (t > 1) t = 1;
    return t * t * (3 - 2 * t);
  }
  function wrapPi(a) {
    while (a > Math.PI) a -= TAU;
    while (a < -Math.PI) a += TAU;
    return a;
  }

  /* ---------- Legacy MapleSeedPhysics (preserved for print sheet & compatibility) ---------- */
  function massG(Lcm, n) { var L = Lcm / 100; return 125 * L * L + 0.5 * n; }
  function stable(th, n) { return n >= 1 && th >= 5 && th <= 45; }
  function termV(Lcm, th, n, g) {
    var L = Lcm / 100, m = massG(Lcm, n) / 1000, gg = (g === undefined ? G0 : g);
    if (stable(th, n)) { return Math.sqrt(2 * m * gg / (RHO * 0.88 * Math.PI * L * L)); }
    return Math.sqrt(2 * m * gg / (RHO * 1.1 * 0.25 * 1.5625 * L * L));
  }
  function torque(phi, th) {
    var a = phi - th, sa = Math.sin(a);
    return (3.6 * sa * Math.cos(a)) * Math.sin(phi) - (0.06 + 1.4 * sa * sa) * Math.cos(phi);
  }
  var lamCache = {};
  function tipRatio(thDeg) {
    var key = String(thDeg);
    if (lamCache[key] !== undefined) return lamCache[key];
    var th = thDeg * D, lo = th + 0.2 * D, hi = 85 * D, i, mid;
    for (i = 0; i < 60; i++) {
      mid = (lo + hi) / 2;
      if (torque(lo, th) * torque(mid, th) <= 0) hi = mid; else lo = mid;
    }
    mid = (lo + hi) / 2;
    lamCache[key] = (Math.cos(mid) / Math.sin(mid)) / 0.72;
    return lamCache[key];
  }
  function termSpin(Lcm, th, n, g) {
    if (!stable(th, n)) return 0;
    return tipRatio(th) * termV(Lcm, th, n, g) / (Lcm / 100);
  }
  function artanh(x) { return 0.5 * Math.log((1 + x) / (1 - x)); }
  function solve(Lcm, th, n, gMul) {
    var g = G0 * (gMul === undefined ? 1 : gMul);
    return { mass: massG(Lcm, n), vt: termV(Lcm, th, n, g), spin: termSpin(Lcm, th, n, g) / TAU,
      lambda: tipRatio(th), stable: stable(th, n), g: g };
  }
  function legacyStep(s, dt, g) {
    if (g === undefined) g = G0;
    var r = clamp(s.v / s.vt, 0, 0.999999);
    s.v = s.vt * Math.tanh(artanh(r) + g * dt / s.vt);
    var ws = s.wt * s.v / (s.v + 0.08 * s.vt);
    s.om = ws + (s.om - ws) * Math.exp(-dt / 0.22);
    s.h += s.v * dt; s.psi += s.om * dt; s.t += dt;
  }
  function cone(om, R, v) { var a = om * R, b = 1.2 * v; return 22 * D * a * a / (a * a + b * b || 1); }
  window.MapleSeedPhysics = { solve: solve, step: legacyStep, massG: massG, stable: stable, cone: cone, endless: true };

  /* ---------- Studio's Bedtime Glow Pure ES5 Web Audio Engine ---------- */
  var EndlessSkyAudio = (function () {
    var SCALE = [293.66, 329.63, 369.99, 440.00, 493.88, 587.33, 659.25, 739.99, 880.00, 987.77];
    var MAX_VOICES = 6;
    var ctx = null, master = null, voiceBus = null, breezeGain = null, breezeFilter = null, noiseBuf = null;
    var enabled = false, activeVoices = 0, lastGlobalMs = 0, reducedAudio = false;

    function initAudio() {
      if (ctx) {
        if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
        return;
      }
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try { ctx = new AC(); } catch (e) { return; }

      var hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 55; hp.Q.value = 0.5;
      var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200; lp.Q.value = 0.5;
      var comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -20; comp.knee.value = 24; comp.ratio.value = 4;
      comp.attack.value = 0.025; comp.release.value = 0.25;

      master = ctx.createGain(); master.gain.value = 0.0001;
      voiceBus = ctx.createGain(); voiceBus.gain.value = 1.0;

      voiceBus.connect(hp); hp.connect(lp); lp.connect(comp); comp.connect(master); master.connect(ctx.destination);
      initBreezeBed();
    }

    function initBreezeBed() {
      if (!ctx) return;
      var len = Math.floor(ctx.sampleRate * 2);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      var d = noiseBuf.getChannelData(0), b0 = 0, b1 = 0, b2 = 0, i, w;
      for (i = 0; i < len; i++) {
        w = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + w * 0.029;
        b1 = 0.985 * b1 + w * 0.032;
        b2 = 0.950 * b2 + w * 0.048;
        d[i] = (b0 + b1 + b2 + w * 0.018) * 0.6;
      }
      var src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
      breezeFilter = ctx.createBiquadFilter(); breezeFilter.type = 'bandpass';
      breezeFilter.frequency.value = 260; breezeFilter.Q.value = 0.9;
      breezeGain = ctx.createGain(); breezeGain.gain.value = 0.0001;
      src.connect(breezeFilter); breezeFilter.connect(breezeGain); breezeGain.connect(voiceBus);
      src.start(ctx.currentTime);
    }

    function setReduced(r) { reducedAudio = !!r; }

    function setEnabled(on) {
      enabled = !!on;
      if (enabled) initAudio();
      if (!ctx || !master) return;
      var now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setTargetAtTime(enabled ? 0.24 : 0.0001, now, enabled ? 0.25 : 0.08);
      if (breezeGain) breezeGain.gain.setTargetAtTime(enabled ? 0.006 : 0.0001, now, 0.35);
    }

    function isEnabled() { return enabled; }
    function isReady() { return !!ctx; }

    function playChime(species, altNorm, revPerSec, speed, activeSeeds, dewShift) {
      if (!enabled || !ctx || activeVoices >= MAX_VOICES) return;
      var nowMs = Date.now();
      var gap = reducedAudio ? 380 : 190;
      if (nowMs - lastGlobalMs < gap) return;
      lastGlobalMs = nowMs;

      var idx = Math.max(0, Math.min(9, Math.floor(clamp(altNorm || 0.5, 0, 0.999) * 10)));
      var f = SCALE[idx] * (dewShift ? 0.8909 : 1.0);
      var density = 1 / Math.sqrt(Math.max(1, (activeSeeds || 1) / 3));
      var peak = Math.min(0.085, (0.025 + Math.min((speed || 0.8) / 3, 1) * 0.055) * density);

      var cfgs = {
        maple:             { t1: 'triangle', g1: 0.82, t2: 'sine',     r2: 2.0,   g2: 0.18, lp: 1450, q: 0.60, atk: 0.012, dec: 0.95, det: 0 },
        dandelion:         { t1: 'sine',     g1: 0.84, t2: 'sine',     r2: 1.5,   g2: 0.16, lp: 1800, q: 0.60, atk: 0.085, dec: 1.75, det: 4 },
        alsomitra:         { t1: 'triangle', g1: 0.74, t2: 'sine',     r2: 0.5,   g2: 0.26, lp: 1200, q: 0.60, atk: 0.140, dec: 1.50, det: -3 },
        leaf:              { t1: 'sine',     g1: 0.84, t2: 'triangle', r2: 1.333, g2: 0.16, lp: 1350, q: 0.60, atk: 0.025, dec: 0.75, det: 0 },
        lotus_shuttlecock: { t1: 'triangle', g1: 0.74, t2: 'sine',     r2: 2.0,   g2: 0.18, t3: 'sine',     r3: 2.5,  g3: 0.08, d3: 0.08, lp: 1500, q: 0.60, atk: 0.018, dec: 1.15, det: 0 },
        lotus_shuttle:     { t1: 'triangle', g1: 0.74, t2: 'sine',     r2: 2.0,   g2: 0.18, t3: 'sine',     r3: 2.5,  g3: 0.08, d3: 0.08, lp: 1500, q: 0.60, atk: 0.018, dec: 1.15, det: 0 },
        lotus_petal:       { t1: 'sine',     g1: 0.80, t2: 'sine',     r2: 1.5,   g2: 0.14, t3: 'triangle', r3: 0.5,  g3: 0.06, lp: 1350, q: 0.55, atk: 0.110, dec: 1.65, det: 3 },
        star_lotus:        { t1: 'sine',     g1: 0.68, t2: 'sine',     r2: 2.0,   g2: 0.18, t3: 'sine',     r3: 1.25, g3: 0.14, det3: 4, lp: 1750, q: 0.55, atk: 0.065, dec: 1.95, det: -4 }
      };
      var cfg = cfgs[species] || cfgs.maple;

      var now = ctx.currentTime;
      var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = cfg.q || 0.6;
      lp.frequency.value = Math.min(1900, cfg.lp + Math.min(revPerSec || 0, 8) * 110);

      var env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(peak, now + cfg.atk);
      env.gain.exponentialRampToValueAtTime(0.0001, now + cfg.atk + cfg.dec);

      var o1 = ctx.createOscillator(), g1 = ctx.createGain();
      var o2 = ctx.createOscillator(), g2 = ctx.createGain();
      o1.type = cfg.t1; o1.frequency.value = f; g1.gain.value = cfg.g1 || 1.0;
      o2.type = cfg.t2; o2.frequency.value = f * cfg.r2; g2.gain.value = cfg.g2;
      if (cfg.det) { o2.detune.value = cfg.det; }
      o1.connect(g1); g1.connect(lp);
      o2.connect(g2); g2.connect(lp);

      var endAt = now + cfg.atk + cfg.dec + 0.05;
      if (cfg.t3) {
        var o3 = ctx.createOscillator(), g3 = ctx.createGain();
        o3.type = cfg.t3; o3.frequency.value = f * cfg.r3;
        if (cfg.det3) { o3.detune.value = cfg.det3; }
        if (cfg.d3) {
          g3.gain.setValueAtTime(cfg.g3, now);
          g3.gain.exponentialRampToValueAtTime(0.0001, now + cfg.d3);
        } else {
          g3.gain.value = cfg.g3;
        }
        o3.connect(g3); g3.connect(lp);
        o3.start(now); o3.stop(cfg.d3 ? (now + cfg.d3 + 0.03) : endAt);
      }

      lp.connect(env); env.connect(voiceBus);

      activeVoices++;
      o1.start(now); o2.start(now); o1.stop(endAt); o2.stop(endAt);
      o1.onended = function () { activeVoices = Math.max(0, activeVoices - 1); };
    }

    function onThermalCross(altNorm, activeSeeds) {
      if (!enabled || !ctx || activeVoices >= MAX_VOICES) return;
      var idx = Math.max(0, Math.min(8, Math.floor(clamp(altNorm || 0.5, 0, 0.999) * 9)));
      var f = SCALE[idx];
      var density = 1 / Math.sqrt(Math.max(1, (activeSeeds || 1) / 3));
      var peak = Math.min(0.06, 0.048 * density);
      var now = ctx.currentTime;
      var notes = [f, f * 1.5], i;
      for (i = 0; i < 2; i++) {
        var t0 = now + i * 0.095;
        var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1600; lp.Q.value = 0.55;
        var env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, t0);
        env.gain.linearRampToValueAtTime(peak, t0 + 0.06);
        env.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.66);
        var o = ctx.createOscillator(); o.type = i === 0 ? 'sine' : 'triangle'; o.frequency.value = notes[i];
        o.connect(lp); lp.connect(env); env.connect(voiceBus);
        activeVoices++;
        o.start(t0); o.stop(t0 + 1.72);
        o.onended = function () { activeVoices = Math.max(0, activeVoices - 1); };
      }
    }

    function onSwirlCross(altNorm, activeSeeds) {
      if (!enabled || !ctx || activeVoices >= MAX_VOICES - 1) return;
      var idx = Math.max(0, Math.min(7, Math.floor(clamp(altNorm || 0.5, 0, 0.999) * 8)));
      var f = SCALE[idx];
      var density = 1 / Math.sqrt(Math.max(1, (activeSeeds || 1) / 3));
      var peak = Math.min(0.05, 0.036 * density);
      var now = ctx.currentTime;
      var ratios = [1.0, 1.25, 1.5], dets = [-5, 0, 5], i;
      for (i = 0; i < 3; i++) {
        var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500; lp.Q.value = 0.5;
        var env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(peak * 0.65, now + 0.20);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 2.10);
        var o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f * ratios[i]; o.detune.value = dets[i];
        o.connect(lp); lp.connect(env); env.connect(voiceBus);
        activeVoices++;
        o.start(now); o.stop(now + 2.15);
        o.onended = function () { activeVoices = Math.max(0, activeVoices - 1); };
      }
    }

    function updateWind(windNorm) {
      if (!enabled || !ctx || !breezeFilter || !breezeGain) return;
      var w = reducedAudio ? 0.1 : clamp(windNorm || 0, 0, 1);
      var now = ctx.currentTime;
      breezeFilter.frequency.setTargetAtTime(260 + w * 200, now, 0.45);
      breezeGain.gain.setTargetAtTime(0.005 + w * 0.013, now, 0.45);
    }

    var lastBloomMs = 0, lastLotusOpenMs = 0, lastAutoMs = 0;

    var RATIO_RECIPES = {
      '2:1': [
        { t: 'sine',     r: 0.5,  g: 0.34, d: 0 },
        { t: 'sine',     r: 1.0,  g: 0.48, d: 0 },
        { t: 'sine',     r: 2.0,  g: 0.18, d: 3 }
      ],
      '3:2': [
        { t: 'triangle', r: 1.0,  g: 0.48, d: 0 },
        { t: 'sine',     r: 1.5,  g: 0.38, d: 3 },
        { t: 'sine',     r: 0.5,  g: 0.14, d: 0 }
      ],
      '5:4': [
        { t: 'sine',     r: 1.0,  g: 0.46, d: 0 },
        { t: 'sine',     r: 1.25, g: 0.36, d: -3 },
        { t: 'sine',     r: 1.5,  g: 0.18, d: 4 }
      ]
    };

    function playRatioBloom(ratioKey, altNorm, activeSeeds) {
      if (!enabled || !ctx || activeVoices >= MAX_VOICES) return;
      var nowMs = Date.now();
      if (nowMs - lastBloomMs < 2400) return;
      var recipe = RATIO_RECIPES[ratioKey] || RATIO_RECIPES['3:2'];
      lastBloomMs = nowMs;

      var idx = Math.max(0, Math.min(5, Math.floor((altNorm || 0.4) * 6)));
      var f = SCALE[idx];
      var density = 1 / Math.sqrt(Math.max(1, (activeSeeds || 1) / 3));
      var peak = Math.min(0.048, 0.048 * density);

      var now = ctx.currentTime;
      var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1450; lp.Q.value = 0.55;
      var env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(peak, now + 0.24);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 2.34);
      lp.connect(env); env.connect(voiceBus);

      activeVoices++;
      var i, part, osc, og, lastOsc = null, endAt = now + 2.40;
      for (i = 0; i < recipe.length; i++) {
        part = recipe[i];
        osc = ctx.createOscillator(); og = ctx.createGain();
        osc.type = part.t; osc.frequency.value = f * part.r; osc.detune.value = part.d;
        og.gain.value = part.g;
        osc.connect(og); og.connect(lp);
        osc.start(now); osc.stop(endAt);
        lastOsc = osc;
      }
      if (lastOsc) lastOsc.onended = function () { activeVoices = Math.max(0, activeVoices - 1); };
    }

    function playLotusOpen(altNorm, activeSeeds) {
      if (!enabled || !ctx || activeVoices >= MAX_VOICES) return;
      var nowMs = Date.now();
      if (nowMs - lastLotusOpenMs < 900) return;
      lastLotusOpenMs = nowMs;

      var idx = Math.max(0, Math.min(6, Math.floor((altNorm || 0.5) * 7)));
      var f = SCALE[idx];
      var density = 1 / Math.sqrt(Math.max(1, (activeSeeds || 1) / 3));
      var peak = Math.min(0.042, 0.042 * density);
      var ratios = [1.0, 1.25, 1.5], now = ctx.currentTime, i, t0, lp, env, osc, lastOsc = null;

      activeVoices++;
      for (i = 0; i < ratios.length; i++) {
        t0 = now + i * 0.075;
        lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1550; lp.Q.value = 0.55;
        env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, t0);
        env.gain.linearRampToValueAtTime(peak * (i === 2 ? 0.85 : 1.0), t0 + 0.035);
        env.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.385);
        osc = ctx.createOscillator(); osc.type = 'sine'; osc.frequency.value = f * ratios[i];
        osc.connect(lp); lp.connect(env); env.connect(voiceBus);
        osc.start(t0); osc.stop(t0 + 1.44);
        lastOsc = osc;
      }
      if (lastOsc) lastOsc.onended = function () { activeVoices = Math.max(0, activeVoices - 1); };
    }

    function playAutoRelease(releaseIndex, activeSeeds) {
      if (!enabled || !ctx || activeVoices >= MAX_VOICES) return;
      var nowMs = Date.now();
      if (nowMs - lastAutoMs < 450) return;
      lastAutoMs = nowMs;

      var f = SCALE[((releaseIndex || 0) * 3) % 7];
      var density = 1 / Math.sqrt(Math.max(1, (activeSeeds || 1) / 3));
      var peak = Math.min(0.028, 0.028 * density);
      var now = ctx.currentTime;

      var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1300; lp.Q.value = 0.55;
      var env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(peak, now + 0.015);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.665);

      var o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), g2 = ctx.createGain();
      o1.type = 'sine'; o1.frequency.value = f;
      o2.type = 'triangle'; o2.frequency.value = f * 2.0; g2.gain.value = 0.15;
      o1.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(env); env.connect(voiceBus);

      activeVoices++;
      o1.start(now); o2.start(now); o1.stop(now + 0.72); o2.stop(now + 0.72);
      o1.onended = function () { activeVoices = Math.max(0, activeVoices - 1); };
    }

    return {
      setEnabled: setEnabled,
      isEnabled: isEnabled,
      isReady: isReady,
      setReduced: setReduced,
      playChime: playChime,
      onThermalCross: onThermalCross,
      onSwirlCross: onSwirlCross,
      updateWind: updateWind,
      playRatioBloom: playRatioBloom,
      playLotusOpen: playLotusOpen,
      playAutoRelease: playAutoRelease
    };
  }());
  window.EndlessSkyAudio = EndlessSkyAudio;

  /* ---------- Professor Pi's Paintable Air Primitives (zero per-frame allocations) ---------- */
  var AIR = { ux: 0, uy: 0, omega: 0 };
  var airPrims = [];

  function lifeEnv(age, life, fin, fout) {
    if (age < 0 || age > life) return 0;
    return smoothstep(0, fin, age) * (1 - smoothstep(life - fout, life, age));
  }

  function sampleAir(x, y, t, prims, out, wind) {
    var i, p, age, env, q, z, E, Ep, Epp, Gs, rc2, dx, dy, r2, Gam, vor, d2, cx, cy, f, decay, abx, aby, L2, tt, inv2s2;
    out.ux = wind || 0; out.uy = 0; out.omega = 0;
    for (i = 0; i < prims.length; i++) {
      p = prims[i];
      age = t - p.t0;
      if (p.kind === 'thermal') {
        env = p.holding ? smoothstep(0, 0.35, age) : lifeEnv(age, p.life, 0.8, 3.0);
        if (env <= 0) continue;
        q = x - p.x;
        z = (p.yb - (p.rise || 0) * age - y) / p.Hp;
        if (z <= 0 || z >= 1) continue;
        E = 16 * z * z * (1 - z) * (1 - z);
        Ep = 32 * z * (1 - z) * (1 - 2 * z);
        Epp = 32 * (1 - 6 * z + 6 * z * z);
        Gs = Math.exp(-q * q / (2 * p.sig * p.sig));
        out.ux += -p.K * q * Gs * Ep * env;
        out.uy += -(p.W0 * Gs * E * env);
        out.omega += p.K * q * Gs * env * Epp / p.Hp - p.W0 * (q / (p.sig * p.sig)) * Gs * E * env;
      } else if (p.kind === 'swirl') {
        env = lifeEnv(age, p.life, 0.4, 3.0);
        if (env <= 0) continue;
        rc2 = p.rc * p.rc + 4 * p.nu * (age > 0 ? age : 0);
        dx = x - p.x; dy = y - p.y; r2 = dx * dx + dy * dy;
        Gam = p.Gam * env;
        if (r2 < 1e-4 * rc2) vor = Gam / (TAU * rc2);
        else vor = Gam / (TAU * r2) * (1 - Math.exp(-r2 / rc2));
        out.ux += vor * dy;
        out.uy += -vor * dx;
        out.omega += Gam / (Math.PI * rc2) * Math.exp(-r2 / rc2);
      } else if (p.kind === 'gust') {
        if (age < 0) continue;
        decay = Math.exp(-age / p.tau);
        if (decay < 0.01) continue;
        abx = p.x2 - p.x1; aby = p.y2 - p.y1;
        L2 = abx * abx + aby * aby;
        if (L2 < 1e-16) { cx = p.x1; cy = p.y1; }
        else {
          tt = ((x - p.x1) * abx + (y - p.y1) * aby) / L2;
          if (tt < 0) tt = 0;
          if (tt > 1) tt = 1;
          cx = p.x1 + tt * abx; cy = p.y1 + tt * aby;
        }
        dx = x - cx; dy = y - cy; d2 = dx * dx + dy * dy;
        if (d2 > 16 * p.sig * p.sig) continue;
        inv2s2 = 1 / (2 * p.sig * p.sig);
        f = p.U * Math.exp(-d2 * inv2s2) * decay;
        out.ux += f * p.tx;
        out.uy += f * p.ty;
        out.omega += p.tx * (f * (-inv2s2) * 2 * dy) - p.ty * (f * (-inv2s2) * 2 * dx);
      }
    }
    if (out.ux > 8) out.ux = 8; else if (out.ux < -8) out.ux = -8;
    if (out.uy > 8) out.uy = 8; else if (out.uy < -8) out.uy = -8;
    if (out.omega > 40) out.omega = 40; else if (out.omega < -40) out.omega = -40;
    return out;
  }

  function addThermal(x, yb, W0, sig, Hp, holding) {
    var p = {
      kind: 'thermal', x: x, yb: yb,
      W0: W0 || 1.75, sig: sig || 1.15, Hp: Hp || 3.4,
      K: 0.20, rise: 0.08, t0: simT, life: 20, holding: !!holding
    };
    airPrims.push(p);
    trimPrims();
    return p;
  }

  function addSwirl(x, y, Gam, rc) {
    var p = {
      kind: 'swirl', x: x, y: y,
      Gam: (Gam !== undefined ? Gam : 2.5), rc: rc || 0.38,
      nu: 0.002, t0: simT, life: 22
    };
    airPrims.push(p);
    trimPrims();
    return p;
  }

  function addGustSeg(x1, y1, x2, y2, U) {
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy);
    if (len < 0.02) return null;
    var p = {
      kind: 'gust', x1: x1, y1: y1, x2: x2, y2: y2,
      tx: dx / len, ty: dy / len,
      U: clamp(U, -3.2, 3.2), sig: 0.34, t0: simT, tau: 1.15
    };
    airPrims.push(p);
    trimPrims();
    return p;
  }

  function trimPrims() {
    var maxGust = 64, maxOther = 24, gCount = 0, oCount = 0, i;
    for (i = airPrims.length - 1; i >= 0; i--) {
      if (airPrims[i].kind === 'gust') {
        gCount++;
        if (gCount > maxGust) airPrims.splice(i, 1);
      } else {
        oCount++;
        if (oCount > maxOther) airPrims.splice(i, 1);
      }
    }
  }

  function pruneAir(gm) {
    var i, p, age, maxDistY = gm.viewHm * 2.5 + 8;
    for (i = airPrims.length - 1; i >= 0; i--) {
      p = airPrims[i];
      if (p.holding) continue;
      age = simT - p.t0;
      if (p.kind === 'gust') {
        if (age > p.tau * 4.6) { airPrims.splice(i, 1); }
      } else if (p.kind === 'thermal') {
        if (age > p.life || Math.abs((p.yb - p.Hp * 0.5) - cam.y) > maxDistY) { airPrims.splice(i, 1); }
      } else if (p.kind === 'swirl') {
        if (age > p.life || Math.abs(p.y - cam.y) > maxDistY) { airPrims.splice(i, 1); }
      }
    }
  }

  /* ---------- Four Verified Flyer Steppers (Professor Pi spec §1) ---------- */
  var MAPLE_L = 0.035, MAPLE_M = 0.00015, MAPLE_A = Math.PI * MAPLE_L * MAPLE_L;
  var MAPLE_CSPIN = 0.691, MAPLE_VT = 0.95, MAPLE_OMT = 78, MAPLE_TAU = 0.28, MAPLE_KV = 0.35;

  var DAND_DP = 0.013, DAND_CD = 4.6, DAND_A = Math.PI * DAND_DP * DAND_DP / 4;
  var DAND_M = 4.94e-6, DAND_VT = 0.36, DAND_ELL = 0.006, DAND_ZETA = 0.35;

  var ALSO_M = 0.0006, ALSO_S = 0.008, ALSO_CL0 = 0.55, ALSO_CLA = 4.2;
  var ALSO_CD0 = 0.10, ALSO_K = 0.08, ALSO_I = 2.0e-8, ALSO_MA = 0.9, ALSO_MQ = 1.6, ALSO_C = 0.035;

  var LEAF_ISTAR = 1.00, LEAF_BETA = 0.10, LEAF_A = 0.025;
  var LEAF_CT = 1.2, LEAF_CR = Math.PI, LEAF_CA = 1.4, LEAF_CB = 1.0, LEAF_MU1 = 0.2, LEAF_MU2 = 0.2;
  var LEAF_INERTIA = 0.25 * LEAF_ISTAR * (1 + LEAF_BETA * LEAF_BETA) + 0.125 * (1 - LEAF_BETA * LEAF_BETA) * (1 - LEAF_BETA * LEAF_BETA);

  function stepMaple(s, dt, g, air) {
    var mEff = MAPLE_M * (1 + 0.15 * s.dew);
    var vrx = s.vx - air.ux, vry = s.vy - air.uy;
    var V = Math.sqrt(vrx * vrx + vry * vry);
    var sf = s.om / MAPLE_OMT;
    var lev = (sf * sf) / (sf * sf + 0.18);
    var C = MAPLE_CSPIN * (0.28 + 0.72 * lev);
    var k = 0.5 * RHO * C * MAPLE_A;
    s.vx += (-k * V * vrx / mEff) * dt;
    s.vy += (g - k * V * vry / mEff) * dt;
    s.vx = clamp(s.vx, -12, 12);
    s.vy = clamp(s.vy, -12, 12);
    s.x += s.vx * dt;
    s.y += s.vy * dt;

    var inflow = vry > 0 ? vry : 0;
    var target = MAPLE_OMT * inflow / (inflow + 0.08 * MAPLE_VT) + MAPLE_KV * air.omega;
    target = clamp(target, 0, 140);
    s.om += (target - s.om) * (1 - Math.exp(-dt / MAPLE_TAU));
    s.psi += s.om * dt;
    s.beta = cone(s.om, MAPLE_L, Math.abs(vry) + 0.01);
  }

  function stepDandelion(s, dt, g, air) {
    var mEff = DAND_M * (1 + 0.16 * s.dew);
    var vrx = s.vx - air.ux, vry = s.vy - air.uy;
    var V = Math.sqrt(vrx * vrx + vry * vry);
    var k = 0.5 * RHO * DAND_CD * DAND_A / mEff;
    s.vx += (-k * V * vrx) * dt;
    s.vy += (g - k * V * vry) * dt;
    s.vx = clamp(s.vx, -12, 12);
    s.vy = clamp(s.vy, -12, 12);
    s.x += s.vx * dt;
    s.y += s.vy * dt;

    var w0 = Math.sqrt(Math.max(0.5, g) / DAND_ELL);
    var drive = 1.8 * (air.ux - s.vx) / DAND_VT * w0 * w0 * 0.15 + 0.55 * air.omega * w0;
    var phiDdot = -w0 * w0 * Math.sin(s.phi) - 2 * DAND_ZETA * w0 * s.phiDot + drive;
    s.phiDot = clamp(s.phiDot + phiDdot * dt, -30, 30);
    s.phi = clamp(s.phi + s.phiDot * dt, -1.2, 1.2);
  }

  function stepAlsomitra(s, dt, g, air) {
    /* Pitch sub-step MUST be <= 1/480 s (Professor Pi spec §0 & §1.3) */
    var nSub = Math.max(8, Math.ceil(dt * 480));
    var hdt = dt / nSub;
    var mEff = ALSO_M * (1 + 0.14 * s.dew);
    var i, vrx, vry, V, h, chi, alpha, CL, CD, qdyn, lift, drag, nx, ny, dx, dy, M;
    for (i = 0; i < nSub; i++) {
      vrx = s.vx - air.ux;
      vry = s.vy - air.uy;
      V = Math.sqrt(vrx * vrx + vry * vry);
      h = Math.cos(s.psi) >= 0 ? 1 : -1;
      if (V > 1e-4) {
        chi = Math.atan2(vry, vrx);
        alpha = wrapPi(h * (chi - s.psi));
        CL = clamp(ALSO_CL0 + ALSO_CLA * alpha, -1.2, 1.6);
        CD = ALSO_CD0 + ALSO_K * CL * CL;
        qdyn = 0.5 * RHO * V * V * ALSO_S;
        lift = CL * qdyn;
        drag = CD * qdyn;
        nx = Math.sin(s.psi) * h;
        ny = -Math.cos(s.psi) * h;
        dx = -vrx / V;
        dy = -vry / V;
        s.vx += ((lift * nx + drag * dx) / mEff) * hdt;
        s.vy += (g + (lift * ny + drag * dy) / mEff) * hdt;
        s.vx += (-0.15 * air.omega * vry) * hdt;
        s.vy += (0.15 * air.omega * vrx) * hdt;
        M = (-ALSO_MA * alpha - ALSO_MQ * s.q * ALSO_C / Math.max(V, 0.2)) * qdyn * ALSO_C;
        s.q = clamp(s.q + (M / ALSO_I) * hdt, -40, 40);
      } else {
        s.vy += g * hdt;
        s.q *= Math.exp(-4 * hdt);
      }
      s.vx = clamp(s.vx, -12, 12);
      s.vy = clamp(s.vy, -12, 12);
      s.psi = wrapPi(s.psi - h * s.q * hdt);
      s.x += s.vx * hdt;
      s.y += s.vy * hdt;
    }
  }

  /* Andersen-Pesavento-Wang (2005) RK4 for Birch / Paper Leaf */
  var leafDerivOut = [0, 0, 0, 0, 0, 0];
  function leafDeriv(st, uxNd, uyUpNd, omAirNd, out) {
    var th = st[2], vxb = st[3], vyb = st[4], om = st[5];
    var c = Math.cos(th), sn = Math.sin(th);
    var vxl = vxb * c - vyb * sn;
    var vyl = vxb * sn + vyb * c;
    var rvxl = vxl - uxNd, rvyl = vyl - uyUpNd;
    var rvxb = rvxl * c + rvyl * sn;
    var rvyb = -rvxl * sn + rvyl * c;
    var V = Math.sqrt(rvxb * rvxb + rvyb * rvyb);
    var omr = om - 0.5 * omAirNd;
    var Gam = 0, dragc = 0;
    if (V > 1e-6) {
      Gam = (2 / Math.PI) * (-LEAF_CT * rvxb * rvyb / V + LEAF_CR * omr);
      dragc = (1 / Math.PI) * (LEAF_CA - LEAF_CB * (rvxb * rvxb - rvyb * rvyb) / (V * V));
    } else {
      Gam = (2 / Math.PI) * (LEAF_CR * omr);
    }
    var tau = (LEAF_MU1 + LEAF_MU2 * Math.abs(omr)) * omr;
    var b2 = LEAF_BETA * LEAF_BETA;
    out[0] = vxl;
    out[1] = vyl;
    out[2] = om;
    out[3] = ((LEAF_ISTAR + 1) * om * rvyb - Gam * rvyb - sn - dragc * V * rvxb) / (LEAF_ISTAR + b2);
    out[4] = (-(LEAF_ISTAR + b2) * om * rvxb + Gam * rvxb - c - dragc * V * rvyb) / (LEAF_ISTAR + 1);
    out[5] = ((b2 - 1) * rvxb * rvyb - tau) / LEAF_INERTIA;
  }

  var lk1 = [0, 0, 0, 0, 0, 0], lk2 = [0, 0, 0, 0, 0, 0], lk3 = [0, 0, 0, 0, 0, 0], lk4 = [0, 0, 0, 0, 0, 0], ltmp = [0, 0, 0, 0, 0, 0];
  function stepLeaf(s, dt, g, air) {
    var gEff = Math.max(0.2, g * (1 + 0.14 * s.dew));
    var U = Math.sqrt((LEAF_ISTAR / LEAF_BETA - 1) * gEff * LEAF_BETA * LEAF_A);
    var T = LEAF_A / U;
    var nSub = Math.max(1, Math.ceil(dt / (0.04 * T)));
    var h = (dt / T) / nSub;
    var uxNd = air.ux / U;
    var uyUpNd = -air.uy / U;
    var omAirNd = air.omega * T; /* lab y-up reverses screen-CW sign */
    var st = s.nd;
    st[0] = s.x / LEAF_A;
    st[1] = -s.y / LEAF_A;
    var i, j;
    for (i = 0; i < nSub; i++) {
      leafDeriv(st, uxNd, uyUpNd, omAirNd, lk1);
      for (j = 0; j < 6; j++) ltmp[j] = st[j] + 0.5 * h * lk1[j];
      leafDeriv(ltmp, uxNd, uyUpNd, omAirNd, lk2);
      for (j = 0; j < 6; j++) ltmp[j] = st[j] + 0.5 * h * lk2[j];
      leafDeriv(ltmp, uxNd, uyUpNd, omAirNd, lk3);
      for (j = 0; j < 6; j++) ltmp[j] = st[j] + h * lk3[j];
      leafDeriv(ltmp, uxNd, uyUpNd, omAirNd, lk4);
      for (j = 0; j < 6; j++) st[j] += (h / 6) * (lk1[j] + 2 * lk2[j] + 2 * lk3[j] + lk4[j]);
      st[3] = clamp(st[3], -12 / U, 12 / U);
      st[4] = clamp(st[4], -12 / U, 12 / U);
      st[5] = clamp(st[5], -40 * T, 40 * T);
    }
    var c = Math.cos(st[2]), sn = Math.sin(st[2]);
    var vxl = st[3] * c - st[4] * sn;
    var vyl = st[3] * sn + st[4] * c;
    s.x = st[0] * LEAF_A;
    s.y = -st[1] * LEAF_A;
    s.vx = clamp(vxl * U, -12, 12);
    s.vy = clamp(-vyl * U, -12, 12);
    s.psi = -st[2];
    s.om = -st[5] / T;
  }

  /* ---------- Core State, Camera & Curator's Fireflies / Mist Puffs ---------- */
  var lang = 'en', theme = 'warm', activeFlyer = 'maple', activeBrush = null, fromPatterns = false;
  /* ---------- Professor Pi v4 Lotus Physics & Awakening Math (54/54 verified) ---------- */
  var SHUT_VT = 1.21, SHUT_OMT = 30, SHUT_TAU = 0.40, SHUT_KV = 0.35;
  var SHUT_TAUB = 0.35, SHUT_GB = 0.45, SHUT_R = 0.045;
  var PET_VT = 0.48, PET_US = 0.55, PET_TAUH = 0.25, PET_WP = 5.0;
  var PET_MU = 1.0, PET_A2 = 0.09, PET_KROLL = 0.35;
  var PET_ROLL_IN = 4.0, PET_ROLL_OUT = 1.5, PET_DROLL = 1.2;
  var STAR_DP = 0.046, STAR_CD = 5.2, STAR_VT = 0.28, STAR_ELL = 0.028, STAR_ZETA = 0.30;

  function dragGravityImplicit(s, dt, g, air, k) {
    var ux = s.vx, uy = s.vy + g * dt;
    var rx = ux - air.ux, ry = uy - air.uy;
    var U = Math.sqrt(rx * rx + ry * ry), c = k * dt, f = 1;
    if (U > 1e-12) f = ((-1 + Math.sqrt(1 + 4 * c * U)) / (2 * c)) / U;
    s.vx = clamp(air.ux + rx * f, -12, 12);
    s.vy = clamp(air.uy + ry * f, -12, 12);
  }

  function stepLotusShuttlecock(s, dt, g, air) {
    var up = air.uy < 0 ? -air.uy : 0;
    var bloomT = smoothstep(0.15, 1.40, up);
    s.bloom += (bloomT - s.bloom) * (1 - Math.exp(-dt / SHUT_TAUB));

    var sf = s.om / SHUT_OMT;
    var lev = sf * sf / (sf * sf + 0.02);
    var spin = (0.30 + 0.70 * lev) / 0.9862;
    var k = (g / (SHUT_VT * SHUT_VT)) * spin * (1 + SHUT_GB * s.bloom);
    dragGravityImplicit(s, dt, g, air, k);
    s.x += s.vx * dt;
    s.y += s.vy * dt;

    var vry = s.vy - air.uy;
    var inflow = vry > 0 ? vry : 0;
    var target = s.spinDir * SHUT_OMT * inflow / (inflow + 0.015 * SHUT_VT) + SHUT_KV * air.omega;
    target = clamp(target, -60, 60);
    s.om += (target - s.om) * (1 - Math.exp(-dt / SHUT_TAU));
    s.psi += s.om * dt;

    var tip = s.om * SHUT_R, vv = Math.abs(vry) + 0.01;
    s.coning = 20 * D * tip * tip / (tip * tip + 1.2 * 1.2 * vv * vv) * (1 - 0.35 * s.bloom);
  }

  function stepLotusPetal(s, dt, g, air) {
    dragGravityImplicit(s, dt, g, air, g / (PET_VT * PET_VT));
    var tgt = air.ux + PET_US * Math.sin(s.th);
    s.vx += (tgt - s.vx) * (1 - Math.exp(-dt / PET_TAUH));
    s.vx = clamp(s.vx, -12, 12);
    s.x += s.vx * dt;
    s.y += s.vy * dt;

    var vrx = s.vx - air.ux, vry = s.vy - air.uy;
    var V = Math.sqrt(vrx * vrx + vry * vry);
    var q = clamp(V * V / (PET_VT * PET_VT), 0, 1.5);
    var aw = Math.abs(air.omega), WP = PET_WP, acc, thw;

    if (s.mode === 0) {
      if (aw > PET_ROLL_IN) { s.mode = 1; s.rollDir = air.omega > 0 ? 1 : -1; }
    } else if (s.mode === 1) {
      if (aw < PET_ROLL_OUT) s.mode = 2;
    } else {
      if (aw > PET_ROLL_IN) { s.mode = 1; s.rollDir = air.omega > 0 ? 1 : -1; }
      else if (Math.abs(Math.sin(s.th)) < 0.25 && Math.abs(s.om) < 2.5) s.mode = 0;
    }

    if (s.mode === 0) {
      thw = Math.atan2(Math.sin(s.th), Math.cos(s.th));
      acc = -WP * WP * Math.sin(s.th) + PET_MU * WP * (PET_A2 - thw * thw) * s.om * q;
    } else if (s.mode === 1) {
      acc = PET_KROLL * s.rollDir * WP * WP * q - 0.15 * WP * s.om;
    } else {
      acc = -WP * WP * Math.sin(s.th) - PET_DROLL * WP * s.om;
    }
    s.om = clamp(s.om + acc * dt, -25, 25);
    s.th += s.om * dt;
    s.psi = s.th;
  }

  function stepStarCrown(s, dt, g, air) {
    dragGravityImplicit(s, dt, g, air, g / (STAR_VT * STAR_VT));
    s.x += s.vx * dt;
    s.y += s.vy * dt;

    var w0 = Math.sqrt(Math.max(0.5, g) / STAR_ELL);
    var drive = 1.2 * (air.ux - s.vx) / STAR_VT * w0 * w0 * 0.15 + 0.45 * air.omega * w0;
    var acc = -w0 * w0 * Math.sin(s.phi) - 2 * STAR_ZETA * w0 * s.phiDot + drive;
    s.phiDot = clamp(s.phiDot + acc * dt, -30, 30);
    s.phi = clamp(s.phi + s.phiDot * dt, -1.0, 1.0);
    s.om = 1.25 * s.spinDir + 0.22 * air.omega;
    s.psi += s.om * dt;
  }

  var VOGEL_PT = { x: 0, y: 0 };
  function vogelPoint(n, cx, cy, out) {
    var k = n % N_BLOOM;
    var th = k * GA;
    var r = VOGEL_R0 * Math.sqrt(k);
    out.x = cx + r * Math.cos(th);
    out.y = cy + r * Math.sin(th);
    return out;
  }

  var RIB_A = { ux: 0, uy: 0, omega: 0 }, RIB_B = { ux: 0, uy: 0, omega: 0 };
  function ribbonStep(x, y, t, prims, wind, ds, out) {
    var sp, hx, hy, sp2;
    sampleAir(x, y, t, prims, RIB_A, wind);
    sp = Math.sqrt(RIB_A.ux * RIB_A.ux + RIB_A.uy * RIB_A.uy);
    if (sp < 1e-4) { out.x = x; out.y = y; return false; }
    hx = RIB_A.ux / sp; hy = RIB_A.uy / sp;
    sampleAir(x + 0.5 * ds * hx, y + 0.5 * ds * hy, t, prims, RIB_B, wind);
    sp2 = Math.sqrt(RIB_B.ux * RIB_B.ux + RIB_B.uy * RIB_B.uy);
    if (sp2 < 1e-4) { out.x = x + ds * hx; out.y = y + ds * hy; return true; }
    out.x = x + ds * RIB_B.ux / sp2;
    out.y = y + ds * RIB_B.uy / sp2;
    return true;
  }

  var VORTEX_OUT = { x: 0, y: 0, r: 0, glow: 0 };
  function vortexRingAbove(s, R, vt, out) {
    var h = 0.70 * R;
    var vrx = s.vx, vry = s.vy;
    var V = Math.sqrt(vrx * vrx + vry * vry);
    var tilt = s.kind === 'lotus_shuttle' ? 0 : s.phi;
    out.x = s.x + h * Math.sin(tilt);
    out.y = s.y - h * Math.cos(tilt);
    out.r = 0.85 * R;
    out.glow = clamp(V / vt, 0, 1.5);
    return out;
  }

  var TIP_PT = { x: 0, y: 0 };
  function mapleTip(s, out) {
    out.x = s.x + MAPLE_L * Math.cos(s.psi);
    out.y = s.y + MAPLE_L * Math.sin(s.psi);
    return out;
  }
  function shuttleTip(s, k, out) {
    var a = s.psi + TAU * k / 5;
    var R = SHUT_R * (1 + 0.22 * s.bloom);
    out.x = s.x + R * Math.cos(a);
    out.y = s.y + R * Math.sin(a) * Math.cos(s.coning);
    return out;
  }
  function starTip(s, out) {
    var R = 0.040;
    out.x = s.x + R * Math.cos(s.psi);
    out.y = s.y + R * Math.sin(s.psi);
    return out;
  }

  var HARM = [2.0, 1.5, 1.25], HARM_TOL = 0.04, HARM_FMIN = 0.15;
  var PAIR_R = 1.8, PAIR_COOL = 3.5;
  var HARM_COOL = [], _hi;
  for (_hi = 0; _hi < 276; _hi++) HARM_COOL.push(-1e9);

  function harmonicRatio(fi, fj) {
    if (fi < HARM_FMIN || fj < HARM_FMIN) return 0;
    var r = Math.max(fi, fj) / Math.min(fi, fj), i;
    for (i = 0; i < 3; i++) if (Math.abs(r - HARM[i]) <= HARM_TOL * HARM[i]) return HARM[i];
    return 0;
  }
  function pairIndex(i, j) { if (i > j) { var t = i; i = j; j = t; } return j * (j - 1) / 2 + i; }
  function ratioLabel(r) { return r === 2.0 ? '2:1' : (r === 1.5 ? '3:2' : '5:4'); }

  /* v4 toggles & awakening state */
  var autoOn = false, seeAirOn = false, roseTrailsOn = false;
  var autoTimer = 0, autoSpawnIdx = 0;
  var pollenMotes = [], MAX_POLLEN = 40;
  var harmLinks = [], harmCheckT = 0;
  var AIR_MID = { ux: 0, uy: 0, omega: 0 };

  function spawnPollen(x, y, count) {
    var n = count || 4, i;
    for (i = 0; i < n; i++) {
      if (pollenMotes.length >= MAX_POLLEN) pollenMotes.shift();
      var ang = Math.random() * TAU, sp = 0.04 + Math.random() * 0.08;
      pollenMotes.push({
        x: x + (Math.random() - 0.5) * 0.08,
        y: y + (Math.random() - 0.5) * 0.08,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp - 0.03,
        r: 1.2 + Math.random() * 1.0,
        age: 0,
        life: 3.5 + Math.random() * 1.0
      });
    }
  }

  function stepPollen(dt) {
    var i, m, a = { ux: 0, uy: 0, omega: 0 };
    for (i = pollenMotes.length - 1; i >= 0; i--) {
      m = pollenMotes[i];
      m.age += dt;
      if (m.age >= m.life) { pollenMotes.splice(i, 1); continue; }
      if (!reduced) {
        sampleAir(m.x, m.y, simT, airPrims, a, P.wind);
        m.vx += (a.ux - m.vx) * Math.min(1, dt * 3);
        m.vy += (a.uy - 0.04 - m.vy) * Math.min(1, dt * 3);
        m.x += m.vx * dt;
        m.y += m.vy * dt;
      }
    }
  }

  var P = { L: DEF.L, th: DEF.th, n: DEF.n, grav: DEF.grav, wind: DEF.wind };
  var seeds = [], mistPuffs = [], fireflies = [];
  var raf = 0, last = 0, simT = 0, nextId = 1;
  var cam = { x: 0, y: 0, vx: 0, vy: 0 };
  var reduced = false;
  try { reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  EndlessSkyAudio.setReduced(reduced);

  function initFireflies() {
    var primes = [5.3, 6.1, 7.1, 8.3, 9.7], i;
    fireflies = [];
    for (i = 0; i < 16; i++) {
      fireflies.push({
        x: (rnd(i * 5.7 + 1) - 0.5) * 6.5,
        y: (rnd(i * 9.3 + 2) - 0.5) * 4.5,
        vx: 0, vy: 0,
        per: primes[i % primes.length],
        phase: rnd(i * 3.1 + 7) * TAU,
        r: 2.2 + rnd(i * 2.3 + 4) * 2.0
      });
    }
  }

  function stepFireflies(dt, gm) {
    var i, f, halfW = gm.viewWm * 0.65, halfH = gm.viewHm * 0.65;
    for (i = 0; i < fireflies.length; i++) {
      f = fireflies[i];
      sampleAir(f.x, f.y, simT, airPrims, AIR, P.wind);
      /* gentle ambient wander + rides exact painted sampleAir field */
      var wx = Math.sin(simT * 0.7 + f.phase) * 0.12;
      var wy = Math.cos(simT * 0.55 + f.phase * 1.3) * 0.08 - 0.04;
      f.vx += ((AIR.ux + wx) - f.vx) * Math.min(1, dt * 3.0);
      f.vy += ((AIR.uy + wy) - f.vy) * Math.min(1, dt * 3.0);
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      if (f.x < cam.x - halfW) f.x += halfW * 2;
      else if (f.x > cam.x + halfW) f.x -= halfW * 2;
      if (f.y < cam.y - halfH) f.y += halfH * 2;
      else if (f.y > cam.y + halfH) f.y -= halfH * 2;
    }
  }

  function spawnMistPuff(x, y) {
    var i;
    for (i = 0; i < 4; i++) {
      mistPuffs.push({
        x: x + (Math.random() - 0.5) * 0.08,
        y: y + (Math.random() - 0.5) * 0.06,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -0.18 - Math.random() * 0.22,
        age: 0, life: 1.1
      });
    }
    if (mistPuffs.length > 40) mistPuffs.splice(0, mistPuffs.length - 40);
  }

  function stepMistPuffs(dt) {
    var i, m;
    for (i = mistPuffs.length - 1; i >= 0; i--) {
      m = mistPuffs[i];
      m.age += dt;
      if (m.age >= m.life) { mistPuffs.splice(i, 1); continue; }
      m.x += m.vx * dt;
      m.y += m.vy * dt;
    }
  }

  function getSkyDepth(alt) {
    /* alt = 300 - cam.y. At start (y=0, alt=300), d = 0.08 (Golden-Hour Canopy).
       Falling decreases alt -> increases d cleanly through all 4 bands! */
    return mod((300 - alt) + 12.8, CYCLE_M) / CYCLE_M;
  }

  function getBandWeights(d) {
    /* 4 bands centered at 0.125, 0.375, 0.625, 0.875 */
    function bandW(center) {
      var dist = Math.abs(d - center);
      if (dist > 0.5) dist = 1 - dist;
      return 1 - smoothstep(0.11, 0.24, dist);
    }
    var w0 = bandW(0.125), w1 = bandW(0.375), w2 = bandW(0.625), w3 = bandW(0.875);
    var sum = w0 + w1 + w2 + w3 || 1;
    return [w0 / sum, w1 / sum, w2 / sum, w3 / sum];
  }

  function makeSeed(kind, x, y) {
    var dir = (nextId % 2 === 0) ? -1 : 1;
    var k = kind || 'maple';
    var s = {
      id: nextId++,
      kind: k,
      x: x, y: y,
      vx: k === 'alsomitra' ? dir * 0.45 : (k === 'lotus_shuttle' ? 0 : (Math.random() - 0.5) * 0.08),
      vy: 0.05,
      psi: k === 'alsomitra' ? (dir > 0 ? -0.05 : Math.PI + 0.05) : (k === 'lotus_petal' ? 0.12 * dir : (Math.random() * TAU)),
      om: k === 'maple' ? 8 : (k === 'lotus_shuttle' ? dir * 10 : 0),
      beta: 0,
      phi: 0, phiDot: 0,
      q: 0,
      bloom: 0, coning: 0, spinDir: dir,
      th: 0.12 * dir, mode: 0, rollDir: dir,
      fHz: k === 'alsomitra' ? 1.5 : 0,
      active: 1, fading: 0, fadeT: 0, alpha: 1, bornT: simT,
      prevBloom: 0,
      nd: [x / LEAF_A, -y / LEAF_A, 0.35 * dir, 0.1 * dir, 0, 0],
      trail: [], trailT: 0,
      tipX: new Float32Array(TIP_N), tipY: new Float32Array(TIP_N), tipHead: 0, tipCount: 0, tipT: 0,
      dew: 0, inThermal: 0,
      chimePhase: Math.random() * 0.6,
      lastChimeMs: 0, lastThermMs: 0, lastSwirlMs: 0,
      prevVxSign: dir, prevVySign: 1,
      driftTimer: 0.8 + (nextId % 5) * 0.35,
      phase: Math.random() * TAU
    };
    return s;
  }

  function addFlyer(kind, x, y) {
    var gm = geom();
    var rx = (x === undefined) ? cam.x + (Math.random() - 0.5) * gm.viewWm * 0.46 : x;
    var ry = (y === undefined) ? cam.y - gm.viewHm * 0.22 + (Math.random() - 0.5) * gm.viewHm * 0.14 : y;
    var s = makeSeed(kind || activeFlyer, rx, ry);
    seeds.push(s);
    if (seeds.length > MAX_SEEDS) seeds.shift();
    return s;
  }

  function followCamera(dt) {
    var n = seeds.length, i, sx = 0, sy = 0, svx = 0, svy = 0;
    if (!n) return;
    for (i = 0; i < n; i++) {
      sx += seeds[i].x; sy += seeds[i].y;
      svx += seeds[i].vx; svy += seeds[i].vy;
    }
    var fx = sx / n, fy = sy / n, fvx = svx / n, fvy = svy / n;
    var targetY = fy + 0.35 * fvy;
    var targetX = fx + 0.35 * fvx;

    /* Critically damped spring, zeta = 1, wc = 3.2 rad/s (vertical), wcX = 1.8 rad/s */
    var wc = 3.2, dy = cam.y - targetY, tmpY = cam.vy + wc * dy, eY = Math.exp(-wc * dt);
    cam.y = targetY + (dy + tmpY * dt) * eY;
    cam.vy = (cam.vy - wc * tmpY * dt) * eY;

    var wcX = 1.8, dx = cam.x - targetX, tmpX = cam.vx + wcX * dx, eX = Math.exp(-wcX * dt);
    cam.x = targetX + (dx + tmpX * dt) * eX;
    cam.vx = (cam.vx - wcX * tmpX * dt) * eX;
  }

  function stepPhysics(rawDt) {
    var g = G0 * P.grav;
    var dt = Math.min(rawDt, 0.25);
    var nSteps = Math.max(1, Math.ceil(dt * 60));
    var hdt = dt / nSteps;
    var gm = geom();
    var stepIdx, i, s, nowMs = Date.now();
    var alt = 300 - cam.y;
    var depth = getSkyDepth(alt);
    var bw = getBandWeights(depth);
    var inMistBand = bw[1] > 0.42;

    for (stepIdx = 0; stepIdx < nSteps; stepIdx++) {
      simT += hdt;
      for (i = 0; i < seeds.length; i++) {
        s = seeds[i];
        sampleAir(s.x, s.y, simT, airPrims, AIR, P.wind);

        /* Thermal presence & dewdrop evaporation / mist condensation (Curator wildcards) */
        var liftMag = AIR.uy < -0.25 ? clamp((-AIR.uy - 0.25) / 1.2, 0, 1) : 0;
        s.inThermal += (liftMag - s.inThermal) * Math.min(1, hdt * 6);
        if (inMistBand && liftMag < 0.2) {
          s.dew = Math.min(1, s.dew + hdt * 0.12);
        } else if (liftMag > 0.35 && s.dew > 0.05) {
          s.dew = Math.max(0, s.dew - hdt * 0.9);
          if (s.dew <= 0.05) spawnMistPuff(s.x, s.y);
        } else {
          s.dew = Math.max(0, s.dew - hdt * 0.02);
        }

        if (s.kind === 'maple') stepMaple(s, hdt, g, AIR);
        else if (s.kind === 'dandelion') stepDandelion(s, hdt, g, AIR);
        else if (s.kind === 'alsomitra') stepAlsomitra(s, hdt, g, AIR);
        else if (s.kind === 'lotus_shuttle') stepLotusShuttlecock(s, hdt, g, AIR);
        else if (s.kind === 'lotus_petal') stepLotusPetal(s, hdt, g, AIR);
        else if (s.kind === 'star_lotus') stepStarCrown(s, hdt, g, AIR);
        else stepLeaf(s, hdt, g, AIR);

        /* Characteristic frequency fHz for harmonic-ratio resonance (Professor Pi §5.4) */
        if (s.kind === 'maple' || s.kind === 'lotus_shuttle') {
          s.fHz = Math.abs(s.om) / TAU;
        } else if (s.kind === 'lotus_petal' || s.kind === 'leaf') {
          s.fHz += (Math.abs(s.om) / TAU - s.fHz) * (1 - Math.exp(-hdt / 0.4));
        } else if (s.kind === 'alsomitra') {
          s.fHz = 1.5;
        } else if (s.kind === 'dandelion') {
          s.fHz = (1 / TAU) * Math.sqrt(Math.max(0.5, g) / 0.006);
        } else if (s.kind === 'star_lotus') {
          s.fHz = (1 / TAU) * Math.sqrt(Math.max(0.5, g) / 0.028);
        }

        /* Thermal bloom pollen + lotus open chime on 5-Petal Lotus Shuttlecock */
        if (s.kind === 'lotus_shuttle') {
          if (s.bloom > 0.45 && s.prevBloom <= 0.45) {
            spawnPollen(s.x, s.y, 4);
            if (EndlessSkyAudio.isEnabled()) {
              var bAlt = clamp(0.5 + (cam.y - s.y) / (gm.viewHm * 1.1) + (0.5 - depth) * 0.3, 0, 0.99);
              EndlessSkyAudio.playLotusOpen(bAlt, seeds.length);
            }
          }
          s.prevBloom = s.bloom;
        }
        /* Shed golden pollen on strong swirl turns */
        if (Math.abs(AIR.omega) > 3.2 && (nowMs - s.lastSwirlMs > 1200)) {
          spawnPollen(s.x, s.y, 3);
        }

        /* Soft horizontal wrap relative to camera (shift tip buffers too so rose trails never streak) */
        var wrapShift = 0;
        if (s.x < cam.x - gm.viewWm * 0.62) wrapShift = gm.viewWm * 1.24;
        else if (s.x > cam.x + gm.viewWm * 0.62) wrapShift = -gm.viewWm * 1.24;
        if (wrapShift !== 0) {
          s.x += wrapShift;
          s.nd[0] = s.x / LEAF_A;
          s.trail = [];
          s.tipCount = 0;
          s.tipHead = 0;
        }

        /* Centre trail sampling */
        s.trailT += hdt;
        if (s.trailT >= 0.05) {
          s.trailT = 0;
          s.trail.push([s.x, s.y]);
          if (s.trail.length > 26) s.trail.shift();
        }

        /* Wingtip Rose-Curve ring buffer sampling (~30 Hz, bounded radius) */
        s.tipT += hdt;
        if (s.tipT >= 0.032) {
          s.tipT = 0;
          if (s.kind === 'maple') mapleTip(s, TIP_PT);
          else if (s.kind === 'lotus_shuttle') shuttleTip(s, 0, TIP_PT);
          else if (s.kind === 'star_lotus') starTip(s, TIP_PT);
          else { TIP_PT.x = s.x; TIP_PT.y = s.y; }
          s.tipX[s.tipHead] = TIP_PT.x;
          s.tipY[s.tipHead] = TIP_PT.y;
          s.tipHead = (s.tipHead + 1) % TIP_N;
          if (s.tipCount < TIP_N) s.tipCount++;
        }

        /* Studio Audio triggers (physics-driven pentatonic chimes + thermal/swirl blooms) */
        if (EndlessSkyAudio.isEnabled()) {
          var altNorm = clamp(0.5 + (cam.y - s.y) / (gm.viewHm * 1.1) + (0.5 - depth) * 0.3, 0, 0.99);
          var spd = Math.sqrt(s.vx * s.vx + s.vy * s.vy);
          var seedGap = seeds.length >= 10 ? 1100 : 550;
          var dewShift = s.dew > 0.5;

          if (AIR.uy < -0.65 && (nowMs - s.lastThermMs > 900)) {
            s.lastThermMs = nowMs;
            EndlessSkyAudio.onThermalCross(altNorm, seeds.length);
          } else if (Math.abs(AIR.omega) > 2.8 && (nowMs - s.lastSwirlMs > 1100)) {
            s.lastSwirlMs = nowMs;
            EndlessSkyAudio.onSwirlCross(altNorm, seeds.length);
          }

          if (s.kind === 'maple') {
            var rps = Math.abs(s.om) / TAU;
            s.chimePhase += rps * hdt * 0.16;
            if (s.chimePhase >= 1 && (nowMs - s.lastChimeMs > seedGap)) {
              s.chimePhase -= 1; s.lastChimeMs = nowMs;
              EndlessSkyAudio.playChime('maple', altNorm, rps, spd, seeds.length, dewShift);
            }
          } else if (s.kind === 'dandelion') {
            s.driftTimer -= hdt;
            if (s.driftTimer <= 0 && (nowMs - s.lastChimeMs > seedGap)) {
              s.driftTimer = 1.6 + (s.id % 4) * 0.28; s.lastChimeMs = nowMs;
              EndlessSkyAudio.playChime('dandelion', altNorm, 0.5, spd, seeds.length, dewShift);
            }
          } else if (s.kind === 'alsomitra') {
            var vySign = s.vy >= 0 ? 1 : -1;
            if (vySign !== s.prevVySign && (nowMs - s.lastChimeMs > seedGap)) {
              s.lastChimeMs = nowMs;
              EndlessSkyAudio.playChime('alsomitra', altNorm, 1.2, spd, seeds.length, dewShift);
            }
            s.prevVySign = vySign;
          } else if (s.kind === 'lotus_shuttle') {
            var rpsS = Math.abs(s.om) / TAU;
            s.chimePhase += rpsS * hdt * 0.14;
            if (s.chimePhase >= 1 && (nowMs - s.lastChimeMs > seedGap)) {
              s.chimePhase -= 1; s.lastChimeMs = nowMs;
              EndlessSkyAudio.playChime('lotus_shuttlecock', altNorm, rpsS, spd, seeds.length, dewShift);
            }
          } else if (s.kind === 'lotus_petal') {
            var vxP = s.vx >= 0 ? 1 : -1;
            if (vxP !== s.prevVxSign && (nowMs - s.lastChimeMs > seedGap)) {
              s.lastChimeMs = nowMs;
              EndlessSkyAudio.playChime('lotus_petal', altNorm, Math.abs(s.om) / TAU, spd, seeds.length, dewShift);
            }
            s.prevVxSign = vxP;
          } else if (s.kind === 'star_lotus') {
            s.driftTimer -= hdt;
            if (s.driftTimer <= 0 && (nowMs - s.lastChimeMs > seedGap)) {
              s.driftTimer = 1.9 + (s.id % 4) * 0.32; s.lastChimeMs = nowMs;
              EndlessSkyAudio.playChime('star_lotus', altNorm, 0.4, spd, seeds.length, dewShift);
            }
          } else {
            var vxSign = s.vx >= 0 ? 1 : -1;
            if (vxSign !== s.prevVxSign && (nowMs - s.lastChimeMs > seedGap)) {
              s.lastChimeMs = nowMs;
              EndlessSkyAudio.playChime('leaf', altNorm, Math.abs(s.om) / TAU, spd, seeds.length, dewShift);
            }
            s.prevVxSign = vxSign;
          }
        }
      }
      /* Auto Golden-Angle (137.507764 deg) phyllotaxis spawner */
      if (autoOn) {
        autoTimer += hdt;
        if (autoTimer >= AUTO_GAP) {
          autoTimer -= AUTO_GAP;
          vogelPoint(autoSpawnIdx, cam.x, cam.y - 0.32 * gm.viewHm, VOGEL_PT);
          var ak = ALL_KINDS[autoSpawnIdx % ALL_KINDS.length];
          addFlyer(ak, VOGEL_PT.x, VOGEL_PT.y);
          spawnPollen(VOGEL_PT.x, VOGEL_PT.y, 4);
          if (EndlessSkyAudio.isEnabled()) EndlessSkyAudio.playAutoRelease(autoSpawnIdx, seeds.length);
          autoSpawnIdx++;
        }
      }

      /* Harmonic-ratio pair check (~2 Hz, max 2 live links, 3.5 s cooldown) */
      harmCheckT += hdt;
      if (harmCheckT >= 0.45) {
        harmCheckT = 0;
        var hi, hj, sa, sb, dxH, dyH, hr, pidx;
        for (hi = 0; hi < seeds.length && harmLinks.length < 2; hi++) {
          for (hj = hi + 1; hj < seeds.length && harmLinks.length < 2; hj++) {
            sa = seeds[hi]; sb = seeds[hj];
            dxH = sa.x - sb.x; dyH = sa.y - sb.y;
            if (dxH * dxH + dyH * dyH > PAIR_R * PAIR_R) continue;
            sampleAir(0.5 * (sa.x + sb.x), 0.5 * (sa.y + sb.y), simT, airPrims, AIR_MID, P.wind);
            if (!(Math.abs(AIR_MID.omega) > 0.6 || -AIR_MID.uy > 0.4)) continue;
            hr = harmonicRatio(sa.fHz, sb.fHz);
            if (!hr) continue;
            pidx = pairIndex(hi, hj);
            if (simT - HARM_COOL[pidx] < PAIR_COOL) continue;
            HARM_COOL[pidx] = simT;
            harmLinks.push({ idA: sa.id, idB: sb.id, ratio: hr, label: ratioLabel(hr), age: 0, life: 2.8 });
            if (EndlessSkyAudio.isEnabled()) {
              var hAlt = clamp(0.5 + (cam.y - 0.5 * (sa.y + sb.y)) / (gm.viewHm * 1.1), 0, 0.99);
              EndlessSkyAudio.playRatioBloom(ratioLabel(hr), hAlt, seeds.length);
            }
          }
        }
      }
      var li;
      for (li = harmLinks.length - 1; li >= 0; li--) {
        harmLinks[li].age += hdt;
        if (harmLinks[li].age >= harmLinks[li].life) harmLinks.splice(li, 1);
      }

      followCamera(hdt);
      stepFireflies(hdt, gm);
      stepMistPuffs(hdt);
      stepPollen(hdt);
    }
    pruneAir(gm);
    if (EndlessSkyAudio.isEnabled()) {
      var wNorm = clamp((Math.abs(P.wind) + airPrims.length * 0.08) / 2.2, 0, 1);
      EndlessSkyAudio.updateWind(wNorm);
    }
  }

  /* ---------- Visuals: Art Director's 4-Band Endless Sky, Parallax, Paintable Air & 4 Botanical Flyers ---------- */
  var cv = null, ctx = null, W = 800, H = 600, dpr = 1;

  var PAL = {
    warm: { bg: '#F6F1E7', nut0: '#B6783A', nut1: '#72583F', wing0: '#EBC982', wing1: '#D9A758', wingA: 0.96,
      line: '#72583F', lw: 1.8, lead: 2.1, vein: '#72583F', veinA: 0.45, glow: null, hi: 'rgba(232,201,122,0.45)',
      trail: '#B08A50', trailA: 0.72, ink: '#5A4326' },
    night: { bg: '#0D0F1A', nut0: '#B6783A', nut1: '#5E4630', wing0: '#E8C27A', wing1: '#C9964A', wingA: 0.92,
      line: '#72583F', lw: 1.8, lead: 2.1, vein: '#72583F', veinA: 0.55, glow: 'rgba(245,183,66,0.38)', hi: 'rgba(232,201,122,0.35)',
      trail: '#EAC77D', trailA: 0.65, ink: '#F3E2BE' },
    hc: { bg: '#000000', nut0: '#FFFFFF', nut1: '#FFE040', wing0: '#FFE040', wing1: '#FFFFFF', wingA: 1,
      line: '#FFFFFF', lw: 2.4, lead: 2.6, vein: '#1A1A1A', veinA: 0.55, glow: null, hi: '#FFFFFF',
      trail: '#FFE040', trailA: 0.90, ink: '#FFFFFF' }
  };

  function geom() {
    var Lpx = clamp(Math.min(W, H) * 0.11, 50, 74) * (0.62 + 0.38 * P.L / 8);
    var pxm = clamp(Math.min(W, H) / 2.6, 175, 290);
    return { Lpx: Lpx, pxm: pxm, viewWm: W / pxm, viewHm: H / pxm };
  }
  function screenOf(gm, x, y) { return { x: W / 2 + (x - cam.x) * gm.pxm, y: H / 2 + (y - cam.y) * gm.pxm }; }
  function worldOf(gm, sx, sy) { return { x: cam.x + (sx - W / 2) / gm.pxm, y: cam.y + (sy - H / 2) / gm.pxm }; }

  /* Sky colour tables from Art Director preview.html */
  var SKY_WARM = [[0, '#F6DFB1'], [0.125, '#F6DFB1'], [0.22, '#E9BC76'], [0.375, '#C98C6B'], [0.5, '#8A7590'], [0.625, '#4A4A6A'], [0.72, '#252E47'], [0.875, '#171D32'], [0.95, '#0D0F1A'], [1, '#F6DFB1']];
  var SKY_NIGHT = [[0, '#3A3326'], [0.125, '#34302A'], [0.3, '#2E2A2A'], [0.45, '#332C3A'], [0.6, '#252E47'], [0.75, '#171D32'], [0.9, '#0D0F1A'], [1, '#3A3326']];

  function parseHex(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  function mixCol(a, b, t) {
    var A = parseHex(a), B = parseHex(b);
    return 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * t) + ',' + Math.round(A[1] + (B[1] - A[1]) * t) + ',' + Math.round(A[2] + (B[2] - A[2]) * t) + ')';
  }
  function skyAt(stops, d) {
    var i; d = mod(d, 1);
    for (i = 0; i < stops.length - 1; i++) {
      if (d >= stops[i][0] && d <= stops[i + 1][0]) {
        return mixCol(stops[i][1], stops[i + 1][1], (d - stops[i][0]) / (stops[i + 1][0] - stops[i][0] || 1));
      }
    }
    return stops[stops.length - 1][1];
  }

  function getGlowK(d) {
    var k = smoothstep(0.125, 0.85, d);
    if (d > 0.92) k *= (1 - smoothstep(0.92, 1.0, d));
    return k;
  }

  function drawSkyBands(d) {
    if (theme === 'hc') {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, W, H);
      return;
    }
    var stops = theme === 'night' ? SKY_NIGHT : SKY_WARM;
    var span = 0.09; /* vertical sky slice across screen */
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0.00, skyAt(stops, d - span * 0.5));
    g.addColorStop(0.35, skyAt(stops, d - span * 0.15));
    g.addColorStop(0.70, skyAt(stops, d + span * 0.2));
    g.addColorStop(1.00, skyAt(stops, d + span * 0.5));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    /* Soft dawn wash at loop seam (d in 0.92..1.00) */
    if (d > 0.92) {
      var seam = Math.sin(((d - 0.92) / 0.08) * Math.PI);
      var dg = ctx.createLinearGradient(0, 0, 0, H);
      dg.addColorStop(0, 'rgba(246,223,177,' + (seam * (theme === 'night' ? 0.12 : 0.30)) + ')');
      dg.addColorStop(1, 'rgba(246,223,177,0)');
      ctx.fillStyle = dg;
      ctx.fillRect(0, 0, W, H);
    }
  }

  /* ---------- Parallax Depth Planes (0.18x, 0.45x, 0.85x) ---------- */
  var PAR_FAR = 0.18, PAR_MID = 0.45, PAR_NEAR = 0.85;
  var skyField = null, skyKey = '';
  function buildSkyField() {
    var gm = geom(), key = [Math.round(W), Math.round(H)].join('|'), i;
    if (skyField && skyKey === key) return;
    skyKey = key;
    skyField = { clouds: [], motes: [], stars: [], near: [] };
    for (i = 0; i < 9; i++) {
      skyField.clouds.push({ x: rnd(i * 3.1 + 11) * (gm.viewWm + 2), y: rnd(i * 7.7 + 13) * (gm.viewHm + 2), r: 0.7 + rnd(i * 2.3 + 5) * 0.9 });
    }
    for (i = 0; i < 30; i++) {
      skyField.motes.push({ x: rnd(i * 4.7 + 21) * (gm.viewWm + 1), y: rnd(i * 8.3 + 23) * (gm.viewHm + 1), r: rnd(i * 1.9 + 29), p: rnd(i * 5.3 + 31) * TAU });
    }
    for (i = 0; i < 42; i++) {
      skyField.stars.push({ x: rnd(i * 6.1 + 41) * (gm.viewWm + 1), y: rnd(i * 9.7 + 43) * (gm.viewHm + 1), r: 0.7 + rnd(i * 3.7 + 47) * 1.2, p: rnd(i * 2.1 + 53) * TAU });
    }
    for (i = 0; i < 16; i++) {
      skyField.near.push({ x: rnd(i * 5.9 + 61) * (gm.viewWm + 1), y: rnd(i * 11.3 + 67) * (gm.viewHm + 1), r: rnd(i * 2.9 + 71), p: rnd(i * 4.1 + 73) * TAU });
    }
  }

  function drawCloud(sx, sy, w, alpha) {
    var hc = theme === 'hc', i;
    var blobs = [[0, 0, 0.5, 0.22], [0.22, -0.12, 0.3, 0.24], [-0.24, -0.06, 0.26, 0.2], [0.05, -0.2, 0.22, 0.2]];
    ctx.save();
    ctx.beginPath();
    for (i = 0; i < blobs.length; i++) {
      var b = blobs[i];
      ctx.moveTo(sx + (b[0] + b[2]) * w, sy + b[1] * w);
      ctx.ellipse(sx + b[0] * w, sy + b[1] * w, b[2] * w, b[3] * w, 0, 0, TAU);
    }
    if (hc) {
      ctx.globalAlpha = Math.min(0.65, alpha * 1.8);
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.4; ctx.stroke();
    } else {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = theme === 'night' ? '#C9B8D8' : '#FFF2E2';
      ctx.fill();
    }
    ctx.restore();
  }

  function drawCanopyRidge(bw0) {
    if (bw0 < 0.04) return;
    var hc = theme === 'hc', i, shift = mod(cam.x * 18, W);
    ctx.save();
    ctx.globalAlpha = bw0 * (hc ? 0.85 : (theme === 'night' ? 0.45 : 0.32));
    ctx.beginPath();
    ctx.moveTo(0, H + 20);
    for (i = 0; i <= 48; i++) {
      var xx = W * i / 48;
      var yy = H - 34 - 16 * Math.sin((xx + shift) * 0.015) - 8 * Math.sin((xx + shift) * 0.041);
      ctx.lineTo(xx, yy);
    }
    ctx.lineTo(W, H + 20);
    ctx.closePath();
    if (hc) { ctx.strokeStyle = '#FFE040'; ctx.lineWidth = 1.6; ctx.stroke(); }
    else { ctx.fillStyle = theme === 'night' ? '#232C25' : '#5E7258'; ctx.fill(); }
    ctx.restore();
  }

  function drawFarAndMidPlanes(gm, bw) {
    buildSkyField();
    var hc = theme === 'hc', spanW = gm.viewWm + 1, spanH = gm.viewHm + 1, i, m, sx, sy;

    /* Far plane (0.18x): canopy ridge, soft clouds, lantern haze, faint constellation arcs */
    drawCanopyRidge(bw[0]);

    var cloudAlpha = (bw[1] * 0.28 + bw[0] * 0.10) * (theme === 'night' ? 0.55 : 1);
    if (cloudAlpha > 0.02) {
      var cSpanW = gm.viewWm + 2, cSpanH = gm.viewHm + 2;
      for (i = 0; i < skyField.clouds.length; i++) {
        m = skyField.clouds[i];
        sx = (mod(m.x - cam.x * PAR_FAR - P.wind * simT * 0.06 + cSpanW / 2, cSpanW) - 1) * gm.pxm;
        sy = (mod(m.y - cam.y * PAR_FAR + cSpanH / 2, cSpanH) - 1) * gm.pxm;
        drawCloud(sx, sy, gm.Lpx * (1.8 + m.r * 1.4), cloudAlpha);
      }
    }

    /* Distant lantern haze in Firefly Dusk (Band 3) */
    if (bw[2] > 0.05 && !hc) {
      ctx.save();
      var hz = ctx.createRadialGradient(W * 0.5, H * 0.85, 10, W * 0.5, H * 0.85, Math.max(W, H) * 0.7);
      hz.addColorStop(0, 'rgba(245,183,66,' + (0.11 * bw[2]) + ')');
      hz.addColorStop(1, 'rgba(245,183,66,0)');
      ctx.fillStyle = hz; ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    /* Mid plane (0.45x): Stars in Night/Dusk, golden pollen in Canopy/Mist */
    var starW = bw[3] + bw[2] * 0.45;
    if (starW > 0.04) {
      ctx.save();
      /* Faint celestial arc lines (Urania's Mirror / Cellarius inspiration) */
      if (bw[3] > 0.2) {
        ctx.strokeStyle = hc ? 'rgba(255,255,255,0.25)' : 'rgba(234,199,125,' + (0.11 * bw[3]) + ')';
        ctx.lineWidth = 1;
        for (i = 0; i < 6; i++) {
          var sA = skyField.stars[i * 2], sB = skyField.stars[i * 2 + 1];
          var ax = (mod(sA.x - cam.x * PAR_FAR + spanW / 2, spanW) - 0.5) * gm.pxm;
          var ay = (mod(sA.y - cam.y * PAR_FAR + spanH / 2, spanH) - 0.5) * gm.pxm;
          var bx = (mod(sB.x - cam.x * PAR_FAR + spanW / 2, spanW) - 0.5) * gm.pxm;
          var by = (mod(sB.y - cam.y * PAR_FAR + spanH / 2, spanH) - 0.5) * gm.pxm;
          if (Math.abs(ax - bx) < 220 && Math.abs(ay - by) < 180) {
            ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
          }
        }
      }
      for (i = 0; i < skyField.stars.length; i++) {
        m = skyField.stars[i];
        sx = (mod(m.x - cam.x * PAR_MID + spanW / 2, spanW) - 0.5) * gm.pxm;
        sy = (mod(m.y - cam.y * PAR_MID + spanH / 2, spanH) - 0.5) * gm.pxm;
        var tw = reduced ? 0.65 : (0.50 + 0.30 * Math.sin(simT * 0.9 + m.p));
        ctx.globalAlpha = Math.min(0.80, starW * tw); /* TMAX <= 0.84 cap */
        ctx.fillStyle = hc ? '#FFFFFF' : '#FFF2D8';
        ctx.beginPath(); ctx.arc(sx, sy, m.r, 0, TAU); ctx.fill();
      }
      ctx.restore();
    }

    /* Mid pollen / dust motes */
    ctx.save();
    for (i = 0; i < skyField.motes.length; i++) {
      m = skyField.motes[i];
      sx = (mod(m.x - cam.x * PAR_MID - P.wind * simT * 0.12 * PAR_MID + spanW / 2, spanW) - 0.5) * gm.pxm;
      sy = (mod(m.y - cam.y * PAR_MID + spanH / 2, spanH) - 0.5) * gm.pxm;
      ctx.globalAlpha = hc ? 0.55 : (0.28 + bw[0] * 0.18);
      ctx.fillStyle = hc ? '#FFE040' : (theme === 'night' ? '#E8C27A' : '#D9A758');
      ctx.beginPath(); ctx.arc(sx, sy, 1.1 + m.r * 1.4, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  function drawNearPlaneAndFireflies(gm, bw) {
    buildSkyField();
    var hc = theme === 'hc', spanW = gm.viewWm + 1, spanH = gm.viewHm + 1, i, m, sx, sy, rr, g;
    /* Near depth motes (0.85x) so descent & thermal lift are felt immediately */
    ctx.save();
    for (i = 0; i < skyField.near.length; i++) {
      m = skyField.near[i];
      sx = (mod(m.x - cam.x * PAR_NEAR - P.wind * simT * 0.12 * PAR_NEAR + spanW / 2, spanW) - 0.5) * gm.pxm;
      sy = (mod(m.y - cam.y * PAR_NEAR + spanH / 2, spanH) - 0.5) * gm.pxm;
      rr = 2.0 + m.r * 2.4;
      if (hc) {
        ctx.globalAlpha = 0.72; ctx.fillStyle = '#FFE040';
        ctx.beginPath(); ctx.arc(sx, sy, rr * 0.55, 0, TAU); ctx.fill();
      } else {
        g = ctx.createRadialGradient(sx, sy, 0, sx, sy, rr * 2.2);
        g.addColorStop(0, theme === 'night' ? 'rgba(245,196,104,0.45)' : 'rgba(214,160,70,0.34)');
        g.addColorStop(1, 'rgba(214,160,70,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(sx, sy, rr * 2.2, 0, TAU); ctx.fill();
      }
    }
    ctx.restore();

    /* Curator's Twilight Fireflies riding the exact painted sampleAir field */
    var ffW = clamp(bw[2] + bw[3] * 0.45 + (theme === 'night' ? 0.25 : 0), 0, 1);
    if (ffW > 0.05) {
      ctx.save();
      for (i = 0; i < fireflies.length; i++) {
        var f = fireflies[i];
        var q = screenOf(gm, f.x, f.y);
        if (q.x < -30 || q.x > W + 30 || q.y < -30 || q.y > H + 30) continue;
        var br = reduced ? 0.55 : (0.25 + 0.55 * (0.5 + 0.5 * Math.sin(TAU * simT / f.per + f.phase)));
        var a = br * ffW;
        if (hc) {
          ctx.globalAlpha = a; ctx.fillStyle = '#FFE040';
          ctx.beginPath(); ctx.arc(q.x, q.y, f.r, 0, TAU); ctx.fill();
        } else {
          var fg = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, f.r * 4.5);
          fg.addColorStop(0, 'rgba(255,232,164,' + (a * 0.80) + ')');
          fg.addColorStop(0.4, 'rgba(245,183,66,' + (a * 0.35) + ')');
          fg.addColorStop(1, 'rgba(245,183,66,0)');
          ctx.fillStyle = fg;
          ctx.beginPath(); ctx.arc(q.x, q.y, f.r * 4.5, 0, TAU); ctx.fill();
        }
      }
      ctx.restore();
    }

    /* Mist evaporation puffs (from dewdrop evaporation in warm thermal) */
    if (mistPuffs.length) {
      ctx.save();
      for (i = 0; i < mistPuffs.length; i++) {
        var mp = mistPuffs[i], mq = screenOf(gm, mp.x, mp.y);
        var mt = mp.age / mp.life;
        ctx.globalAlpha = (1 - mt) * 0.45;
        ctx.fillStyle = hc ? '#FFFFFF' : '#FFF2D8';
        ctx.beginPath(); ctx.arc(mq.x, mq.y, 3 + mt * 7, 0, TAU); ctx.fill();
      }
      ctx.restore();
    }
  }

  /* ---------- Paintable Air Renderers (Art Director §3) ---------- */
  function drawThermalPrim(gm, p, env) {
    var hc = theme === 'hc', i;
    var age = simT - p.t0;
    var ybNow = p.yb - (p.rise || 0) * age;
    var topQ = screenOf(gm, p.x, ybNow - p.Hp);
    var botQ = screenOf(gm, p.x, ybNow);
    var hgt = Math.max(40, botQ.y - topQ.y);
    var wdt = clamp(p.sig * gm.pxm * 0.24, 28, 62);
    var x = topQ.x, yTop = topQ.y;
    var phase = reduced ? 0.6 : (simT * 1.4 + p.t0);

    ctx.save();
    ctx.globalAlpha = env;
    ctx.lineCap = 'round';

    function drawRibbon(w, style) {
      ctx.beginPath();
      for (i = 0; i <= 24; i++) {
        var t = i / 24, yy = yTop + hgt * t;
        var xx = x + Math.sin(t * 4.6 - phase) * wdt * 0.28 - (w * (0.28 + 0.72 * t)) / 2;
        if (i === 0) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy);
      }
      for (i = 24; i >= 0; i--) {
        var t2 = i / 24, yy2 = yTop + hgt * t2;
        var xx2 = x + Math.sin(t2 * 4.6 - phase) * wdt * 0.28 + (w * (0.28 + 0.72 * t2)) / 2;
        ctx.lineTo(xx2, yy2);
      }
      ctx.closePath();
      ctx.fillStyle = style;
      ctx.fill();
    }

    if (hc) {
      ctx.strokeStyle = '#FFE040'; ctx.lineWidth = 2;
      ctx.beginPath();
      for (i = 0; i <= 24; i++) {
        var th = i / 24, yyh = yTop + hgt * th;
        var xxh = x + Math.sin(th * 4.6 - phase) * wdt * 0.28 - (wdt * (0.28 + 0.72 * th)) / 2;
        if (i === 0) ctx.moveTo(xxh, yyh); else ctx.lineTo(xxh, yyh);
      }
      ctx.stroke();
      ctx.beginPath();
      for (i = 0; i <= 24; i++) {
        var th2 = i / 24, yyh2 = yTop + hgt * th2;
        var xxh2 = x + Math.sin(th2 * 4.6 - phase) * wdt * 0.28 + (wdt * (0.28 + 0.72 * th2)) / 2;
        if (i === 0) ctx.moveTo(xxh2, yyh2); else ctx.lineTo(xxh2, yyh2);
      }
      ctx.stroke();
    } else {
      var og = ctx.createLinearGradient(0, yTop + hgt, 0, yTop);
      og.addColorStop(0, 'rgba(245,183,66,0.0)');
      og.addColorStop(0.45, 'rgba(245,183,66,0.22)');
      og.addColorStop(1, 'rgba(245,183,66,0.04)');
      drawRibbon(wdt * 2.1, og);

      var bg = ctx.createLinearGradient(0, yTop + hgt, 0, yTop);
      bg.addColorStop(0, 'rgba(207,126,25,0.48)');
      bg.addColorStop(0.65, 'rgba(245,183,66,0.28)');
      bg.addColorStop(1, 'rgba(245,183,66,0.0)');
      drawRibbon(wdt, bg);
    }

    /* Inner cream filament */
    ctx.beginPath();
    for (i = 0; i <= 24; i++) {
      var tf = i / 24, yyf = yTop + hgt * tf;
      var xxf = x + Math.sin(tf * 4.6 - phase) * wdt * 0.28;
      if (i === 0) ctx.moveTo(xxf, yyf); else ctx.lineTo(xxf, yyf);
    }
    ctx.strokeStyle = hc ? '#FFFFFF' : 'rgba(255,242,216,0.58)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    /* Rising light dashes showing lift */
    for (i = 0; i < 5; i++) {
      var td = reduced ? (0.15 + i * 0.18) : mod(1 - (simT * 0.28 + i * 0.20), 1);
      var xd = x + Math.sin(td * 4.6 - phase) * wdt * 0.28 + (i % 2 ? 5 : -5);
      ctx.globalAlpha = env * Math.sin(td * Math.PI) * 0.55;
      ctx.fillStyle = hc ? '#FFFFFF' : '#FFF2D8';
      ctx.beginPath(); ctx.ellipse(xd, yTop + hgt * td, 1.6, 5.5, 0, 0, TAU); ctx.fill();
    }

    /* Soft pulsing ring if currently being warmed by hold-to-breath */
    if (p.holding) {
      ctx.globalAlpha = 0.55;
      ctx.strokeStyle = hc ? '#FFE040' : '#F5B742';
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(x, botQ.y, 14 + Math.sin(simT * 4) * 3, 0, TAU); ctx.stroke();
    }
    ctx.restore();
  }

  function drawSwirlPrim(gm, p, env) {
    var hc = theme === 'hc', q = screenOf(gm, p.x, p.y);
    var R = clamp(p.rc * gm.pxm * 0.85, 42, 86);
    var dir = p.Gam >= 0 ? 1 : -1;
    var rot = reduced ? 0 : (simT * 0.08 * TAU * dir);
    var k, i, s, s2, r1, r2, a1, a2;
    ctx.save();
    ctx.lineCap = 'round';
    for (k = 0; k < 3; k++) {
      for (i = 0; i < 18; i++) {
        s = i / 18; s2 = (i + 1) / 18;
        a1 = rot + k * TAU / 3 + dir * 3.4 * s;
        a2 = rot + k * TAU / 3 + dir * 3.4 * s2;
        r1 = R * (0.20 + 0.80 * s);
        r2 = R * (0.20 + 0.80 * s2);
        ctx.beginPath();
        ctx.moveTo(q.x + Math.cos(a1) * r1, q.y + Math.sin(a1) * r1 * 0.86);
        ctx.lineTo(q.x + Math.cos(a2) * r2, q.y + Math.sin(a2) * r2 * 0.86);
        ctx.lineWidth = 2.5 - 1.9 * s;
        ctx.globalAlpha = env * (0.82 - 0.55 * s);
        ctx.strokeStyle = hc ? (k % 2 ? '#FFFFFF' : '#FFE040') : (k % 2 ? (theme === 'warm' ? '#5C8A72' : '#6F9A7A') : '#EAC77D');
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawGustPrim(gm, p, decay) {
    var hc = theme === 'hc';
    var q1 = screenOf(gm, p.x1, p.y1), q2 = screenOf(gm, p.x2, p.y2);
    var nx = -p.ty, ny = p.tx, i;
    ctx.save();
    ctx.lineCap = 'round';
    for (i = -1; i <= 1; i++) {
      var off = i * 9;
      var g = ctx.createLinearGradient(q1.x, q1.y, q2.x, q2.y);
      var col = hc ? '255,255,255' : (theme === 'warm' ? '150,112,60' : '255,242,216');
      var a = decay * (hc ? 0.8 : (i === 0 ? 0.45 : 0.30));
      g.addColorStop(0, 'rgba(' + col + ',0)');
      g.addColorStop(0.5, 'rgba(' + col + ',' + a + ')');
      g.addColorStop(1, 'rgba(' + col + ',0)');
      ctx.strokeStyle = g;
      ctx.lineWidth = i === 0 ? 1.8 : 1.3;
      ctx.beginPath();
      ctx.moveTo(q1.x + nx * off, q1.y + ny * off);
      ctx.quadraticCurveTo((q1.x + q2.x) * 0.5 + nx * (off + 4), (q1.y + q2.y) * 0.5 + ny * (off + 4), q2.x + nx * off, q2.y + ny * off);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawPaintableAir(gm) {
    var i, p, age, env;
    for (i = 0; i < airPrims.length; i++) {
      p = airPrims[i];
      age = simT - p.t0;
      if (p.kind === 'thermal') {
        env = p.holding ? smoothstep(0, 0.35, age) : lifeEnv(age, p.life, 0.8, 3.0);
        if (env > 0.01) drawThermalPrim(gm, p, env);
      } else if (p.kind === 'swirl') {
        env = lifeEnv(age, p.life, 0.4, 3.0);
        if (env > 0.01) drawSwirlPrim(gm, p, env);
      } else if (p.kind === 'gust') {
        env = Math.exp(-age / p.tau);
        if (env > 0.02) drawGustPrim(gm, p, env);
      }
    }
  }

  /* ---------- Four Pure Canvas 2D Botanical Flyers (Art Director §1) ---------- */
  function wingPath(c) {
    c.beginPath();
    c.moveTo(0.10, -0.11);
    c.bezierCurveTo(0.30, -0.20, 0.62, -0.25, 0.90, -0.19);
    c.quadraticCurveTo(1.03, -0.12, 0.99, 0.00);
    c.bezierCurveTo(0.95, 0.13, 0.70, 0.19, 0.46, 0.15);
    c.bezierCurveTo(0.30, 0.12, 0.18, 0.11, 0.08, 0.10);
    c.closePath();
  }
  var VEINS = [
    [[0.12, -0.02], [0.45, -0.06], [0.80, -0.07], [0.95, -0.05]],
    [[0.30, -0.05], [0.42, -0.14], [0.55, -0.19]],
    [[0.48, -0.06], [0.60, -0.15], [0.74, -0.19]],
    [[0.66, -0.07], [0.76, -0.14], [0.88, -0.16]],
    [[0.36, -0.03], [0.46, 0.06], [0.56, 0.13]],
    [[0.56, -0.05], [0.66, 0.06], [0.76, 0.14]],
    [[0.74, -0.06], [0.82, 0.03], [0.90, 0.08]]
  ];
  function drawVeins(c) {
    var i, v;
    c.beginPath();
    for (i = 0; i < VEINS.length; i++) {
      v = VEINS[i];
      c.moveTo(v[0][0], v[0][1]);
      if (v.length === 4) c.bezierCurveTo(v[1][0], v[1][1], v[2][0], v[2][1], v[3][0], v[3][1]);
      else c.quadraticCurveTo(v[1][0], v[1][1], v[2][0], v[2][1]);
    }
  }

  function drawHalo(c, x, y, r, a) {
    var g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(245,183,66,' + a + ')');
    g.addColorStop(1, 'rgba(245,183,66,0)');
    c.fillStyle = g;
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  }

  function drawDewdrop(c, x, y, dew) {
    if (dew < 0.25) return;
    var r = 3.2 * clamp(dew, 0, 1);
    c.save();
    c.globalAlpha = clamp(dew, 0, 0.9);
    if (theme === 'hc') {
      c.fillStyle = '#FFFFFF';
      c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    } else {
      var dg = c.createRadialGradient(x - r * 0.3, y - r * 0.3, 0.3, x, y, r);
      dg.addColorStop(0, 'rgba(255,255,255,0.95)');
      dg.addColorStop(0.55, 'rgba(182,226,245,0.75)');
      dg.addColorStop(1, 'rgba(110,168,204,0.35)');
      c.fillStyle = dg;
      c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    }
    c.restore();
  }

  /* Curator's Visible Invisible Air: faint gossamer golden curl above autorotating or thermal-riding flyer */
  function drawVortexHalo(c, x, y, S, strength) {
    if (strength < 0.12) return;
    var hc = theme === 'hc';
    c.save();
    c.translate(x, y - S * 0.38);
    c.globalAlpha = strength * (hc ? 0.55 : 0.38);
    c.strokeStyle = hc ? '#FFE040' : '#FFE4A4';
    c.lineWidth = 1.3;
    c.lineCap = 'round';
    var wob = reduced ? 0 : Math.sin(simT * 3.5) * 3;
    c.beginPath();
    c.moveTo(-S * 0.45, 4);
    c.bezierCurveTo(-S * 0.25, -8 + wob, S * 0.25, -8 - wob, S * 0.45, 4);
    c.stroke();
    c.beginPath();
    c.arc(0, -4, S * 0.22, Math.PI * 1.15, Math.PI * 1.85);
    c.stroke();
    c.restore();
  }

  function drawSeed(c, x, y, scale, spin, beta, alpha, glowK, revs, inTherm, dew) {
    var p = PAL[theme], hc = theme === 'hc', night = theme === 'night';
    var cs = Math.cos(spin), face = Math.abs(cs);
    var sx = (cs < 0 ? -1 : 1) * (0.16 + 0.84 * face);
    c.save();
    c.globalAlpha = alpha;
    c.translate(x, y);

    if (!hc && (glowK > 0.05 || inTherm > 0.1)) {
      drawHalo(c, 0, 0, scale * 1.15, Math.min(0.30, 0.24 * glowK + 0.18 * inTherm));
    }

    /* Spin-blur sheen when spinning fast (Art Director §1.1) */
    if (revs > 1.2) {
      var sa = clamp((revs - 1.2) / 3.0, 0, 1) * (reduced ? 0.35 : 1);
      var sg = c.createRadialGradient(0, 0, 0.25 * scale, 0, 0, 1.05 * scale);
      sg.addColorStop(0, 'rgba(255,228,164,0)');
      sg.addColorStop(0.72, hc ? 'rgba(255,224,64,' + (0.18 * sa) + ')' : 'rgba(245,183,66,' + (0.22 * sa) + ')');
      sg.addColorStop(1, 'rgba(245,183,66,0)');
      c.fillStyle = sg;
      c.beginPath(); c.arc(0, 0, 1.05 * scale, 0, TAU); c.fill();
      c.strokeStyle = hc ? 'rgba(255,255,255,' + (0.45 * sa) + ')' : 'rgba(255,242,216,' + (0.30 * sa) + ')';
      c.lineWidth = 1.2;
      c.beginPath(); c.arc(0, 0, 0.90 * scale, -spin, -spin + 1.05); c.stroke();
      c.beginPath(); c.arc(0, 0, 0.74 * scale, -spin + 3.14, -spin + 4.05); c.stroke();
    }

    c.scale(scale, scale);
    /* Wing */
    c.save();
    c.rotate(-beta * (cs < 0 ? -1 : 1) * 0.6);
    c.scale(sx, 0.92);
    var wg = c.createLinearGradient(0.1, 0, 1.0, 0);
    wg.addColorStop(0, p.wing0); wg.addColorStop(1, p.wing1);
    wingPath(c);
    c.globalAlpha = alpha * (hc ? 1 : (p.wingA - 0.08 * glowK));
    c.fillStyle = wg; c.fill();
    c.globalAlpha = alpha;
    c.lineJoin = 'round'; c.lineCap = 'round';
    c.strokeStyle = p.line; c.lineWidth = p.lw / scale; c.stroke();
    c.beginPath(); c.moveTo(0.10, -0.11);
    c.bezierCurveTo(0.30, -0.20, 0.62, -0.25, 0.90, -0.19);
    c.quadraticCurveTo(1.03, -0.12, 0.99, 0.00);
    c.lineWidth = p.lead / scale; c.stroke();

    drawVeins(c);
    if (!hc && (night || glowK > 0.08)) {
      c.strokeStyle = 'rgba(245,183,66,' + (0.10 + 0.42 * glowK) + ')';
      c.lineWidth = 1.6 / scale; c.stroke();
    }
    c.globalAlpha = alpha * p.veinA;
    c.strokeStyle = p.vein; c.lineWidth = 1.05 / scale; c.stroke();
    c.restore();

    /* Nut */
    var ng = c.createRadialGradient(-0.04, -0.05, 0.01, 0, 0.02, 0.20);
    ng.addColorStop(0, p.nut0); ng.addColorStop(1, p.nut1);
    c.beginPath();
    c.moveTo(0.02, -0.13);
    c.bezierCurveTo(-0.12, -0.17, -0.21, -0.08, -0.19, 0.04);
    c.bezierCurveTo(-0.17, 0.15, -0.05, 0.19, 0.04, 0.14);
    c.bezierCurveTo(0.12, 0.09, 0.13, -0.07, 0.02, -0.13);
    c.closePath();
    c.fillStyle = ng; c.fill();
    c.strokeStyle = p.line; c.lineWidth = p.lw / scale; c.stroke();
    c.beginPath(); c.ellipse(-0.07, -0.04, 0.05, 0.035, -0.6, 0, TAU);
    c.fillStyle = p.hi; c.fill();
    c.beginPath(); c.moveTo(-0.17, 0.08); c.quadraticCurveTo(-0.24, 0.16, -0.22, 0.27);
    c.lineWidth = 1.4 / scale; c.stroke();
    c.restore();

    drawVortexHalo(c, x, y, scale, Math.max(clamp((revs - 1.5) / 5, 0, 0.7), inTherm));
    drawDewdrop(c, x - scale * 0.12, y + scale * 0.16, dew);
  }

  function drawDandelion(c, x, y, S, rot, alpha, glowK, inTherm, dew) {
    var hc = theme === 'hc', night = theme === 'night', i, k, a, L, ex, ey, q;
    c.save();
    c.globalAlpha = alpha;
    c.translate(x, y);
    c.rotate(reduced ? 0.05 : rot);
    c.scale(S, S);
    c.lineCap = 'round'; c.lineJoin = 'round';

    if (!hc) {
      drawHalo(c, 0, -0.42, 0.42, Math.min(0.30, 0.18 + 0.12 * glowK + 0.15 * inTherm));
    }
    for (k = 0; k < 2; k++) {
      c.beginPath();
      var n = k ? 16 : 8;
      for (i = 0; i < n; i++) {
        a = (-170 + 160 * (i + (k ? 0 : 0.5)) / (n - (k ? 1 : 0))) * D;
        L = (k ? 0.52 : 0.34) * (0.92 + 0.08 * rnd(i + 3 + k * 9));
        ex = Math.cos(a) * L; ey = -0.42 + Math.sin(a) * L;
        c.moveTo(0, -0.42);
        c.quadraticCurveTo(Math.cos(a) * L * 0.55 - Math.sin(a) * 0.02, -0.42 + Math.sin(a) * L * 0.5 + Math.cos(a) * 0.02, ex, ey);
      }
      c.globalAlpha = alpha * (k ? 0.94 : 0.45);
      c.strokeStyle = hc ? '#FFFFFF' : (night || glowK > 0.45 ? '#FFF2D8' : '#B98E4A');
      c.lineWidth = (hc ? 1.4 : 1.0) / S; c.stroke();
      if (k && S > 44) {
        c.beginPath();
        for (i = 0; i < n; i++) {
          a = (-170 + 160 * i / (n - 1)) * D;
          L = 0.52 * (0.92 + 0.08 * rnd(i + 12));
          ex = Math.cos(a) * L; ey = -0.42 + Math.sin(a) * L;
          for (q = -1; q <= 1; q++) {
            var b = a + q * 0.45;
            c.moveTo(ex, ey); c.lineTo(ex + Math.cos(b) * 0.055, ey + Math.sin(b) * 0.055);
          }
        }
        c.lineWidth = (hc ? 1.2 : 0.8) / S; c.stroke();
      }
    }
    c.globalAlpha = alpha;
    /* Stem */
    c.beginPath(); c.moveTo(0, 0.46); c.quadraticCurveTo(0.012, -0.05, 0, -0.42);
    c.strokeStyle = hc ? '#FFFFFF' : (night || glowK > 0.45 ? '#D9B77A' : '#A8824E');
    c.lineWidth = 1.2 / S; c.stroke();
    /* Achene */
    c.save(); c.translate(0, 0.46);
    c.beginPath(); c.moveTo(0, -0.02);
    c.bezierCurveTo(-0.05, 0.03, -0.045, 0.11, 0, 0.16);
    c.bezierCurveTo(0.045, 0.11, 0.05, 0.03, 0, -0.02);
    c.closePath();
    var ag = c.createLinearGradient(-0.04, 0, 0.04, 0.1);
    ag.addColorStop(0, hc ? '#FFE040' : '#8A5A32');
    ag.addColorStop(1, hc ? '#FFE040' : '#5E3E26');
    c.fillStyle = ag; c.fill();
    c.strokeStyle = hc ? '#FFFFFF' : '#72583F'; c.lineWidth = 1.2 / S; c.stroke();
    c.restore();
    /* Crown stardust dot */
    c.beginPath(); c.arc(0, -0.42, 0.024, 0, TAU);
    c.fillStyle = hc ? '#FFE040' : '#FFE4A4'; c.fill();
    c.restore();

    drawVortexHalo(c, x, y - S * 0.25, S * 0.85, inTherm);
    drawDewdrop(c, x, y + S * 0.58, dew);
  }

  function alsoPath(c) {
    c.beginPath();
    c.moveTo(-1.00, -0.10);
    c.bezierCurveTo(-0.78, -0.34, -0.40, -0.40, 0, -0.30);
    c.bezierCurveTo(0.40, -0.40, 0.78, -0.34, 1.00, -0.10);
    c.bezierCurveTo(0.86, 0.02, 0.70, 0.10, 0.52, 0.12);
    c.bezierCurveTo(0.30, 0.30, -0.30, 0.30, -0.52, 0.12);
    c.bezierCurveTo(-0.70, 0.10, -0.86, 0.02, -1.00, -0.10);
    c.closePath();
  }

  function drawAlsomitra(c, x, y, S, psi, alpha, glowK, inTherm, dew) {
    var hc = theme === 'hc', night = theme === 'night', i, sd;
    var h = Math.cos(psi) >= 0 ? 1 : -1;
    var bank = reduced ? 0.10 : clamp(h > 0 ? psi : (psi > 0 ? psi - Math.PI : psi + Math.PI), -0.55, 0.55);
    c.save();
    c.globalAlpha = alpha;
    c.translate(x, y);
    c.rotate(bank);
    c.scale(S * h, S * (reduced ? 1 : (0.94 + 0.06 * Math.cos(simT * 0.9))));
    c.lineCap = 'round'; c.lineJoin = 'round';

    if (!hc && (glowK > 0.05 || inTherm > 0.1)) {
      drawHalo(c, 0, 0, 1.25, Math.min(0.28, 0.22 * glowK + 0.18 * inTherm));
    }
    alsoPath(c);
    if (hc) {
      c.strokeStyle = '#FFE040'; c.lineWidth = 2.2 / S; c.stroke();
    } else {
      var g = c.createLinearGradient(0, -0.40, 0, 0.30);
      g.addColorStop(0, night ? 'rgba(255,242,216,0.62)' : 'rgba(255,242,216,0.78)');
      g.addColorStop(1, night ? 'rgba(235,201,130,0.30)' : 'rgba(235,201,130,0.50)');
      c.fillStyle = g; c.fill();
      if (night || glowK > 0.1) {
        c.fillStyle = 'rgba(245,183,66,' + (0.08 + 0.14 * glowK) + ')'; c.fill();
      }
      c.strokeStyle = night ? 'rgba(217,183,122,0.75)' : 'rgba(114,88,63,0.6)';
      c.lineWidth = 1.3 / S; c.stroke();
    }
    /* 9 curved ribs */
    c.save(); alsoPath(c); c.clip();
    c.beginPath();
    for (i = 1; i <= 4; i++) {
      for (sd = -1; sd <= 1; sd += 2) {
        var t = i / 4.6;
        c.moveTo(sd * 0.08, -0.02);
        c.quadraticCurveTo(sd * (0.2 + 0.5 * t), -0.12 - 0.12 * t, sd * (0.30 + 0.68 * t), -0.30 + 0.2 * t + 0.02);
      }
    }
    c.moveTo(0, -0.1); c.quadraticCurveTo(0.01, -0.22, 0, -0.31);
    c.globalAlpha = alpha * (hc ? 0.7 : (night ? 0.3 + 0.3 * glowK : 0.42));
    c.strokeStyle = hc ? '#FFE040' : (night ? '#F5B742' : '#72583F');
    c.lineWidth = 0.9 / S; c.stroke();
    c.restore();

    /* Leading-edge rim gleam */
    c.beginPath();
    c.moveTo(-1.00, -0.10);
    c.bezierCurveTo(-0.78, -0.34, -0.40, -0.40, 0, -0.30);
    c.bezierCurveTo(0.40, -0.40, 0.78, -0.34, 1.00, -0.10);
    c.strokeStyle = hc ? '#FFFFFF' : 'rgba(255,244,214,' + (0.45 + 0.35 * glowK) + ')';
    c.lineWidth = 1.6 / S; c.stroke();

    /* Central mahogany seed */
    c.beginPath(); c.ellipse(0, -0.02, 0.20, 0.13, 0, 0, TAU);
    var sg = c.createRadialGradient(-0.05, -0.06, 0.01, 0, -0.02, 0.22);
    sg.addColorStop(0, hc ? '#FFFFFF' : '#9A6636');
    sg.addColorStop(1, hc ? '#FFE040' : '#6B4A2E');
    c.fillStyle = sg; c.fill();
    c.strokeStyle = hc ? '#FFFFFF' : '#72583F'; c.lineWidth = 1.4 / S; c.stroke();
    c.beginPath(); c.ellipse(-0.06, -0.06, 0.06, 0.035, -0.3, 0, TAU);
    c.fillStyle = hc ? '#FFFFFF' : 'rgba(232,201,122,0.5)'; c.fill();
    c.restore();

    drawVortexHalo(c, x, y, S, inTherm);
    drawDewdrop(c, x, y + S * 0.18, dew);
  }

  function leafPath(c) {
    c.beginPath();
    c.moveTo(0, -1.0);
    c.bezierCurveTo(0.42, -0.78, 0.62, -0.30, 0.50, 0.18);
    c.bezierCurveTo(0.40, 0.52, 0.18, 0.72, 0, 0.78);
    c.bezierCurveTo(-0.20, 0.72, -0.44, 0.50, -0.52, 0.16);
    c.bezierCurveTo(-0.62, -0.32, -0.40, -0.80, 0, -1.0);
    c.closePath();
  }

  function drawBirchLeaf(c, x, y, S, psi, phase, alpha, glowK, inTherm, dew) {
    var hc = theme === 'hc', night = theme === 'night', i, sd;
    var sy = reduced ? 0.85 : (0.55 + 0.45 * Math.abs(Math.cos(simT * 1.5 + phase)));
    c.save();
    c.globalAlpha = alpha;
    c.translate(x, y);
    c.rotate(reduced ? 0.21 : psi);
    c.scale(S, S * sy);
    c.lineCap = 'round'; c.lineJoin = 'round';

    if (!hc && (glowK > 0.05 || inTherm > 0.1)) {
      drawHalo(c, 0, -0.1, 1.3, Math.min(0.28, 0.24 * glowK + 0.18 * inTherm));
    }
    leafPath(c);
    var g = c.createLinearGradient(0, -1, 0, 0.8);
    if (hc) { g.addColorStop(0, '#FFE040'); g.addColorStop(1, '#FFE040'); }
    else if (night) { g.addColorStop(0, '#E0B25A'); g.addColorStop(1, '#B85E26'); }
    else { g.addColorStop(0, '#E8B95B'); g.addColorStop(1, '#CC6828'); }
    c.globalAlpha = alpha * (night ? 0.94 : 1);
    c.fillStyle = g; c.fill();
    c.globalAlpha = alpha;
    c.strokeStyle = hc ? '#FFFFFF' : '#72583F';
    c.lineWidth = (hc ? 2.4 : 1.6) / S; c.stroke();

    c.save(); leafPath(c); c.clip();
    var ys = [0.50, 0.22, -0.06, -0.34, -0.60];
    c.beginPath();
    for (i = 0; i < 5; i++) {
      for (sd = -1; sd <= 1; sd += 2) {
        var yy = ys[i], reach = 0.50 - Math.abs(yy + 0.1) * 0.12;
        c.moveTo(0.02, yy);
        c.quadraticCurveTo(sd * reach * 0.55, yy - 0.10, sd * reach * 1.05, yy - 0.30);
      }
    }
    if (!hc && (night || glowK > 0.1)) {
      c.strokeStyle = 'rgba(245,183,66,' + (0.10 + 0.30 * glowK) + ')';
      c.lineWidth = 2.2 / S; c.stroke();
    }
    c.globalAlpha = alpha * (hc ? 0.6 : 0.5);
    c.strokeStyle = hc ? '#1A1A1A' : '#72583F';
    c.lineWidth = 1.0 / S; c.stroke();
    c.beginPath(); c.moveTo(0, 0.92); c.quadraticCurveTo(0.05, -0.1, 0, -0.96);
    c.globalAlpha = alpha * (hc ? 0.75 : 0.72);
    c.strokeStyle = hc ? '#1A1A1A' : '#72583F';
    c.lineWidth = 1.5 / S; c.stroke();
    c.restore();
    c.restore();

    drawVortexHalo(c, x, y, S, inTherm);
    drawDewdrop(c, x, y + S * 0.55, dew);
  }

  function drawTrailOf(gm, s) {
    var p = PAL[theme], i, q, pts = s.trail;
    if (pts.length < 3) return;
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = p.trail;
    ctx.beginPath();
    for (i = 0; i < pts.length; i++) {
      q = screenOf(gm, pts[i][0], pts[i][1]);
      if (i === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y);
    }
    ctx.globalAlpha = p.trailA * 0.45;
    ctx.lineWidth = 1.3;
    ctx.setLineDash(theme === 'hc' ? [] : [4, 6]);
    ctx.stroke();
    ctx.restore();
  }

  /* ---------- Art Director v4: 3 Pure Canvas 2D Lotus Flyers (Warm / Night <= 0.84 / HC) ---------- */
  function shuttlePetal(c, L, w, curl) {
    c.beginPath();
    c.moveTo(0, 0.02);
    c.bezierCurveTo(w * 0.95, -0.10 * L, w * 1.08 + curl, -0.62 * L, curl * 1.6, -L);
    c.bezierCurveTo(-w * 1.08 + curl, -0.62 * L, -w * 0.95, -0.10 * L, 0, 0.02);
    c.closePath();
  }

  function drawLotusShuttle(c, x, y, S, psi, alpha, glowK, bloomIn, revs, dew) {
    var bloom = clamp(bloomIn || 0, 0, 1);
    var open = 0.84 + 0.21 * bloom;
    var hc = theme === 'hc', night = theme === 'night';
    var ink = hc ? '#FFFFFF' : '#72583F';
    var lw = (hc ? 2.0 : 1.25) / S;

    c.save();
    c.globalAlpha = alpha;
    c.translate(x, y);

    if (!hc && (glowK > 0.06 || bloom > 0.05)) {
      drawHalo(c, 0, 0, S * (1.25 + 0.22 * bloom), Math.min(0.28, (0.08 + 0.16 * glowK + 0.12 * bloom)));
    }

    c.scale(S, S);
    c.lineCap = 'round'; c.lineJoin = 'round';

    /* Optional dusk/night spin sheen */
    if (!hc && !reduced && revs > 1.2 && (night || glowK > 0.35)) {
      var spinA = clamp((revs - 1.2) / 3.2, 0, 1) * (0.25 + 0.35 * glowK);
      var sk;
      c.save();
      c.rotate(psi);
      c.strokeStyle = 'rgba(255,242,216,' + (0.55 * spinA).toFixed(3) + ')';
      c.lineWidth = 1.4 / S;
      for (sk = 0; sk < 5; sk++) {
        c.beginPath();
        c.arc(0, 0, 0.86 * open, sk * TAU / 5 - 0.9, sk * TAU / 5 - 0.25);
        c.stroke();
      }
      c.restore();
    }

    c.rotate(reduced ? 0.15 : psi);

    /* 2 small jade bracts hanging below pod */
    var bi, bAngs = [-0.55 + Math.PI, 0.55 + Math.PI];
    for (bi = 0; bi < 2; bi++) {
      c.save();
      c.rotate(bAngs[bi]);
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(0.10, -0.18, 0.02, -0.34);
      c.quadraticCurveTo(-0.10, -0.20, 0, 0);
      c.closePath();
      c.fillStyle = hc ? '#000000' : (night ? '#4F6E5C' : '#5C8A72');
      c.fill();
      c.strokeStyle = ink; c.lineWidth = lw;
      c.stroke();
      c.restore();
    }

    /* 5 petals back-to-front [0, 1, 4, 2, 3] */
    var order = [0, 1, 4, 2, 3], oi, pi, ang, side, L, w, curl, lean, pg, tg;
    for (oi = 0; oi < 5; oi++) {
      pi = order[oi];
      ang = -Math.PI * 0.5 + pi * TAU / 5;
      side = (pi === 0) ? 1.0 : 0.94;
      L = 0.92 * open * side;
      w = 0.30 * (0.86 + 0.26 * bloom);
      curl = (pi === 0) ? 0 : ((pi === 1 || pi === 2) ? 0.05 : -0.05);
      lean = (pi === 0 ? 0 : ((pi === 1 || pi === 2) ? 1 : -1)) * 0.10 * bloom;

      c.save();
      c.rotate(ang + Math.PI * 0.5 + lean);
      shuttlePetal(c, L, w, curl);

      if (hc) {
        c.fillStyle = '#FFE040';
        c.fill();
      } else {
        pg = c.createLinearGradient(0, 0, 0, -L);
        if (night) {
          pg.addColorStop(0, '#D8A24A');
          pg.addColorStop(0.55, '#EFE0C4');
          pg.addColorStop(1, '#E69B7E');
        } else {
          pg.addColorStop(0, '#F0B84C');
          pg.addColorStop(0.55, '#FFF2D8');
          pg.addColorStop(1, '#F1B398');
        }
        c.fillStyle = pg;
        c.fill();

        /* Rose-gold tip blush clipped to petal */
        c.save();
        c.clip();
        tg = c.createRadialGradient(curl * 1.3, -L * 0.88, 0.02, curl * 1.3, -L * 0.88, 0.34 * L);
        tg.addColorStop(0, 'rgba(232,155,124,' + (night ? '0.70' : '0.62') + ')');
        tg.addColorStop(1, 'rgba(232,155,124,0)');
        c.fillStyle = tg;
        c.fillRect(-0.8, -L - 0.2, 1.6, L + 0.4);
        c.restore();
      }

      /* Midrib (+ 2 side veins when S > 40) */
      c.beginPath();
      c.moveTo(0, -0.06);
      c.quadraticCurveTo(curl * 0.6, -0.5 * L, curl * 1.5, -0.9 * L);
      c.strokeStyle = hc ? 'rgba(26,26,26,0.68)' : (night ? 'rgba(207,126,25,0.45)' : 'rgba(114,88,63,0.45)');
      c.lineWidth = 1.1 / S;
      c.stroke();

      if (S > 40) {
        c.beginPath();
        c.moveTo(0, -0.22 * L); c.quadraticCurveTo(w * 0.45, -0.45 * L, w * 0.55, -0.68 * L);
        c.moveTo(0, -0.22 * L); c.quadraticCurveTo(-w * 0.45, -0.45 * L, -w * 0.55, -0.68 * L);
        c.lineWidth = 0.8 / S;
        c.stroke();
      }

      shuttlePetal(c, L, w, curl);
      c.strokeStyle = ink; c.lineWidth = lw;
      c.stroke();
      c.restore();
    }

    /* Receptacle glow (warms with Thermal Bloom, capped) */
    if (!hc) {
      var ga = Math.min(0.62, 0.30 + 0.22 * bloom + 0.12 * glowK);
      var cg = c.createRadialGradient(0, 0, 0.02, 0, 0, 0.46 + 0.08 * bloom);
      cg.addColorStop(0, 'rgba(255,228,164,' + ga.toFixed(3) + ')');
      cg.addColorStop(1, 'rgba(245,183,66,0)');
      c.fillStyle = cg;
      c.beginPath(); c.arc(0, 0, 0.48 + 0.08 * bloom, 0, TAU); c.fill();
    }

    /* Bronze-amber seed receptacle + 5 dimples + centre dimple */
    var rg = c.createRadialGradient(-0.04, -0.05, 0.02, 0, 0, 0.19);
    if (hc) { rg.addColorStop(0, '#FFFFFF'); rg.addColorStop(1, '#FFE040'); }
    else { rg.addColorStop(0, '#E0A24E'); rg.addColorStop(1, '#8A5A32'); }
    c.beginPath(); c.arc(0, 0, 0.19, 0, TAU);
    c.fillStyle = rg; c.fill();
    c.strokeStyle = ink; c.lineWidth = lw; c.stroke();

    c.fillStyle = hc ? '#1A1A1A' : '#6B4A2E';
    var dk;
    for (dk = 0; dk < 5; dk++) {
      var da = -Math.PI * 0.5 + dk * TAU / 5 + 0.3;
      c.beginPath(); c.arc(0.10 * Math.cos(da), 0.10 * Math.sin(da), 0.028, 0, TAU); c.fill();
    }
    c.beginPath(); c.arc(0, 0, 0.03, 0, TAU); c.fill();

    c.restore();
    if (dew > 0.08) drawDewdrop(c, x, y + S * 0.42, dew);
  }

  function petalOutline(c) {
    c.beginPath();
    c.moveTo(-0.50, 0.12);
    c.bezierCurveTo(-0.46, 0.34, -0.10, 0.46, 0.22, 0.34);
    c.bezierCurveTo(0.40, 0.26, 0.52, 0.02, 0.52, -0.22);
    c.quadraticCurveTo(0.44, -0.16, 0.36, -0.10);
    c.bezierCurveTo(0.20, 0.10, -0.10, 0.14, -0.34, 0.02);
    c.bezierCurveTo(-0.44, -0.03, -0.50, 0.02, -0.50, 0.12);
    c.closePath();
  }

  function cupHollow(c) {
    c.beginPath();
    c.moveTo(-0.47, 0.06);
    c.bezierCurveTo(-0.44, -0.16, -0.20, -0.30, 0.06, -0.28);
    c.bezierCurveTo(0.26, -0.27, 0.42, -0.26, 0.50, -0.22);
    c.quadraticCurveTo(0.43, -0.16, 0.36, -0.10);
    c.bezierCurveTo(0.20, 0.10, -0.10, 0.14, -0.34, 0.02);
    c.bezierCurveTo(-0.42, -0.02, -0.47, 0.0, -0.47, 0.06);
    c.closePath();
  }

  function drawLotusPetal(c, x, y, S, th, alpha, glowK, dew) {
    var hc = theme === 'hc', night = theme === 'night';
    var ink = hc ? '#FFFFFF' : '#72583F';
    c.save();
    c.globalAlpha = alpha;
    c.translate(x, y);

    if (!hc && glowK > 0.08) {
      drawHalo(c, 0, 0, S * 0.95, Math.min(0.24, 0.08 + 0.14 * glowK));
    }

    c.rotate(reduced ? -0.12 : th);
    c.scale(S, S);
    c.lineCap = 'round'; c.lineJoin = 'round';

    /* 1. Far inner wall (cup hollow) */
    cupHollow(c);
    if (hc) {
      c.fillStyle = '#FFE040';
    } else {
      var hg = c.createLinearGradient(0, -0.30, 0, 0.14);
      hg.addColorStop(0, night ? '#E7A48C' : '#F4BCA6');
      hg.addColorStop(1, night ? '#B86E4E' : '#D98A66');
      c.fillStyle = hg;
    }
    c.fill();

    /* 4 fine converging veins inside hollow */
    c.save();
    c.clip();
    c.strokeStyle = hc ? 'rgba(26,26,26,0.65)' : 'rgba(138,78,50,0.35)';
    c.lineWidth = 0.8 / S;
    var vi, vys = [-0.18, -0.11, -0.04, 0.02];
    for (vi = 0; vi < 4; vi++) {
      c.beginPath();
      c.moveTo(-0.46, 0.06);
      c.quadraticCurveTo(0.02, vys[vi], 0.49, -0.21);
      c.stroke();
    }
    c.restore();

    /* 2. Near outer wall */
    petalOutline(c);
    if (hc) {
      c.fillStyle = '#FFE040';
    } else {
      var og = c.createLinearGradient(-0.50, 0.15, 0.52, -0.22);
      if (night) {
        og.addColorStop(0, '#D9A955');
        og.addColorStop(0.5, '#F0D6AE');
        og.addColorStop(1, '#E7A48C');
      } else {
        og.addColorStop(0, '#F0B94E');
        og.addColorStop(0.5, '#FFF2D8');
        og.addColorStop(1, '#F3C3AE');
      }
      c.fillStyle = og;
    }
    c.fill();

    /* 3 & 4. Sunlit lip highlight + rounded belly underside */
    if (!hc) {
      c.save();
      c.clip();
      var ug = c.createLinearGradient(0, 0.05, 0, 0.44);
      ug.addColorStop(0, 'rgba(207,126,25,0)');
      ug.addColorStop(1, night ? 'rgba(160,90,40,0.40)' : 'rgba(207,126,25,0.32)');
      c.fillStyle = ug;
      c.fillRect(-0.6, 0, 1.2, 0.5);

      c.beginPath();
      c.moveTo(-0.34, 0.02);
      c.bezierCurveTo(-0.10, 0.14, 0.20, 0.10, 0.36, -0.10);
      c.strokeStyle = night ? 'rgba(255,242,216,0.55)' : 'rgba(255,252,244,0.90)';
      c.lineWidth = 3.0 / S;
      c.stroke();
      c.restore();
    }

    /* 5. Three longitudinal near-wall veins */
    c.strokeStyle = hc ? 'rgba(26,26,26,0.65)' : 'rgba(114,88,63,0.45)';
    c.lineWidth = 0.9 / S;
    var nys = [0.16, 0.25, 0.33];
    for (vi = 0; vi < 3; vi++) {
      c.beginPath();
      c.moveTo(-0.48, 0.13);
      c.quadraticCurveTo(0.06, nys[vi], 0.50, -0.20);
      c.stroke();
    }

    /* 6. Outlines + far rim pearl gleam */
    cupHollow(c);
    c.strokeStyle = ink; c.lineWidth = (hc ? 2.0 : 1.1) / S; c.stroke();
    petalOutline(c);
    c.strokeStyle = ink; c.lineWidth = (hc ? 2.4 : 1.5) / S; c.stroke();

    if (!hc) {
      c.beginPath();
      c.moveTo(-0.44, -0.02);
      c.bezierCurveTo(-0.32, -0.22, -0.05, -0.29, 0.46, -0.23);
      c.strokeStyle = 'rgba(255,250,238,' + Math.min(0.82, 0.55 + 0.25 * glowK).toFixed(3) + ')';
      c.lineWidth = 1.6 / S;
      c.stroke();
    }

    /* 7. Jade stem nub */
    c.beginPath();
    c.moveTo(-0.50, 0.12);
    c.quadraticCurveTo(-0.56, 0.14, -0.61, 0.20);
    c.strokeStyle = hc ? '#FFFFFF' : '#5C8A72';
    c.lineWidth = 1.8 / S;
    c.stroke();

    c.restore();
    if (dew > 0.08) drawDewdrop(c, x, y + S * 0.36, dew);
  }

  function slimPetal(c, L, w, r0) {
    c.beginPath();
    c.moveTo(0, -r0);
    c.bezierCurveTo(w, -r0 - (L - r0) * 0.30, w * 0.72, -L * 0.80, 0, -L);
    c.bezierCurveTo(-w * 0.72, -L * 0.80, -w, -r0 - (L - r0) * 0.30, 0, -r0);
    c.closePath();
  }

  function drawStarLotus(c, x, y, S, psi, phi, alpha, glowK, dew) {
    var hc = theme === 'hc', night = theme === 'night';
    var ink = hc ? '#FFFFFF' : '#72583F';
    var bob = reduced ? 0 : Math.sin(simT * 1.4 + psi) * 1.6;
    c.save();
    c.globalAlpha = alpha;
    c.translate(x, y + bob);

    if (!hc) {
      drawHalo(c, 0, 0, S * 1.35, Math.min(0.30, 0.14 + 0.16 * glowK));
    }

    c.rotate(reduced ? (8 * D) : (psi + phi * 0.25));
    c.scale(S, S);
    c.lineCap = 'round'; c.lineJoin = 'round';

    /* 13 outer seafoam-jade sepals */
    var i;
    for (i = 0; i < 13; i++) {
      c.save();
      c.rotate(i * TAU / 13 + Math.PI / 13);
      slimPetal(c, 1.00, 0.15, 0.10);
      c.fillStyle = hc ? '#000000' : (night ? '#4F7563' : '#5C8A72');
      c.fill();
      c.strokeStyle = hc ? '#FFFFFF' : (night ? '#8FB39E' : '#72583F');
      c.lineWidth = (hc ? 1.8 : 0.9) / S;
      c.stroke();
      c.restore();
    }

    /* 13 inner cream-gold Fibonacci golden-angle petals */
    for (i = 0; i < 13; i++) {
      c.save();
      c.rotate(i * GA);
      slimPetal(c, 0.80, 0.105, 0.08);
      if (hc) {
        c.fillStyle = '#FFE040';
      } else {
        var pg = c.createLinearGradient(0, -0.08, 0, -0.80);
        if (night) {
          pg.addColorStop(0, '#E8C27A');
          pg.addColorStop(0.55, '#F6E2BE');
          pg.addColorStop(1, '#FFF2D8');
        } else {
          pg.addColorStop(0, '#F5B742');
          pg.addColorStop(0.55, '#FBE7BE');
          pg.addColorStop(1, '#FFF2D8');
        }
        c.fillStyle = pg;
      }
      c.fill();
      c.strokeStyle = ink;
      c.lineWidth = (hc ? 1.6 : 0.85) / S;
      c.stroke();

      /* Petal midrib */
      c.beginPath();
      c.moveTo(0, -0.16); c.lineTo(0, -0.70);
      c.strokeStyle = hc ? 'rgba(26,26,26,0.65)' : 'rgba(207,126,25,0.45)';
      c.lineWidth = 0.7 / S;
      c.stroke();
      c.restore();
    }

    /* Warm lantern core halo (small core, <= 0.80) + disc */
    if (!hc) {
      var ch = c.createRadialGradient(0, 0, 0.02, 0, 0, 0.34);
      ch.addColorStop(0, 'rgba(255,236,190,' + Math.min(0.80, 0.62 + 0.18 * glowK).toFixed(3) + ')');
      ch.addColorStop(1, 'rgba(245,183,66,0)');
      c.fillStyle = ch;
      c.beginPath(); c.arc(0, 0, 0.34, 0, TAU); c.fill();
    }
    var cd = c.createRadialGradient(-0.03, -0.03, 0.01, 0, 0, 0.15);
    if (hc) { cd.addColorStop(0, '#FFFFFF'); cd.addColorStop(1, '#FFE040'); }
    else { cd.addColorStop(0, '#FFE4A4'); cd.addColorStop(1, '#CF7E19'); }
    c.beginPath(); c.arc(0, 0, 0.15, 0, TAU);
    c.fillStyle = cd; c.fill();
    c.strokeStyle = ink; c.lineWidth = (hc ? 1.6 : 1.0) / S; c.stroke();

    c.restore();
    if (dew > 0.08) drawDewdrop(c, x, y + S * 0.78, dew);
  }

  /* ---------- Art Director v4: 3 Calm Awakening Lenses ---------- */
  function drawSeeTheAirStreamlines(gm, glowK) {
    var col = theme === 'hc' ? '255,255,255' : (theme === 'warm' && glowK < 0.45 ? '114,88,63' : '245,183,66');
    var peak = theme === 'hc' ? 0.55 : (theme === 'warm' && glowK < 0.45 ? 0.18 : 0.16);
    var lw = theme === 'hc' ? 1.4 : 1.0;
    var nRib = 28, steps = 10, ds = 0.08;
    var drift = reduced ? 0 : (simT * 0.12);
    var pt = { x: 0, y: 0 }, ri, si, rx, ry, q0, q1, u;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineWidth = lw;
    for (ri = 0; ri < nRib; ri++) {
      var u0 = rnd(ri * 3.17 + 1.1);
      var v0 = rnd(ri * 5.43 + 2.7);
      rx = cam.x + (mod(u0 + drift * (0.2 + 0.3 * rnd(ri + 9)), 1) - 0.5) * gm.viewWm * 0.96;
      ry = cam.y + (v0 - 0.5) * gm.viewHm * 0.92;
      q0 = screenOf(gm, rx, ry);
      for (si = 0; si < steps; si++) {
        if (!ribbonStep(rx, ry, simT, airPrims, P.wind, ds, pt)) {
          /* Calm gentle ambient drift line when air is very still */
          pt.x = rx + ds * 0.7;
          pt.y = ry - ds * 0.15;
        }
        q1 = screenOf(gm, pt.x, pt.y);
        u = (si + 0.5) / steps;
        ctx.strokeStyle = 'rgba(' + col + ',' + (peak * Math.sin(Math.PI * u)).toFixed(3) + ')';
        ctx.beginPath();
        ctx.moveTo(q0.x, q0.y);
        ctx.lineTo(q1.x, q1.y);
        ctx.stroke();
        rx = pt.x; ry = pt.y; q0 = q1;
      }
    }
    ctx.restore();
  }

  function drawSwirlCurlHalos(gm) {
    var i, p, env, q, R, k;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineWidth = 1.1;
    for (i = 0; i < airPrims.length; i++) {
      p = airPrims[i];
      if (p.type !== 'swirl') continue;
      env = lifeEnv(simT - p.t0, p.life, 0.35, 1.5);
      if (env <= 0.02) continue;
      q = screenOf(gm, p.x, p.y);
      R = p.rc * gm.pxm * 1.6;
      var col = theme === 'hc' ? 'rgba(255,224,64,0.50)' : (p.Gam >= 0 ? 'rgba(245,183,66,' + (0.18 * env).toFixed(3) + ')' : 'rgba(92,138,114,' + (0.20 * env).toFixed(3) + ')');
      ctx.strokeStyle = col;
      for (k = 0; k < 3; k++) {
        var r = R * (0.7 + 0.22 * k);
        var a0 = (reduced ? 0 : simT * 0.4 * (p.Gam >= 0 ? 1 : -1)) + k * 0.5;
        ctx.beginPath();
        ctx.arc(q.x, q.y, r, a0, a0 + Math.PI * 1.35);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawVortexRings(gm, glowK) {
    var pulse = reduced ? 1 : (0.85 + 0.15 * Math.sin(TAU * simT / 3.2));
    var Sbase = gm.Lpx * 0.85, i, s, q, S, R;
    ctx.save();
    ctx.lineWidth = 1.2;
    for (i = 0; i < seeds.length; i++) {
      s = seeds[i];
      if (s.kind !== 'dandelion' && s.kind !== 'lotus_shuttle' && s.kind !== 'star_lotus') continue;
      var pR = s.kind === 'dandelion' ? 0.0065 : (s.kind === 'star_lotus' ? 0.023 : 0.020);
      var pVt = s.kind === 'dandelion' ? DAND_VT : (s.kind === 'star_lotus' ? STAR_VT : SHUT_VT);
      vortexRingAbove(s, pR, pVt, VORTEX_OUT);
      q = screenOf(gm, s.x, s.y);
      if (q.x < -100 || q.x > W + 100 || q.y < -100 || q.y > H + 100) continue;
      S = Sbase * (s.kind === 'dandelion' ? 0.92 : (s.kind === 'lotus_shuttle' ? 0.80 : 0.78));
      R = 0.90 * S;
      var str = clamp(0.65 + 0.35 * VORTEX_OUT.glow + 0.25 * s.inThermal, 0.5, 1.1) * pulse;

      ctx.save();
      ctx.translate(q.x, q.y - 1.15 * S);
      if (theme !== 'hc') {
        var hz = ctx.createRadialGradient(0, 0, 1, 0, 0, R * 1.1);
        hz.addColorStop(0, 'rgba(255,228,164,' + (0.10 * str).toFixed(3) + ')');
        hz.addColorStop(1, 'rgba(255,228,164,0)');
        ctx.fillStyle = hz;
        ctx.beginPath(); ctx.ellipse(0, 0, R * 1.1, R * 0.5, 0, 0, TAU); ctx.fill();
      }
      ctx.strokeStyle = theme === 'hc' ? '#FFFFFF' : '#FFF2D8';
      ctx.globalAlpha = Math.min(0.45, 0.22 * str);
      ctx.beginPath(); ctx.ellipse(0, 0, R, R * 0.34, 0, Math.PI, TAU); ctx.stroke();
      ctx.globalAlpha = Math.min(0.55, 0.34 * str);
      ctx.beginPath(); ctx.ellipse(0, 0, R, R * 0.34, 0, 0, Math.PI); ctx.stroke();
      ctx.globalAlpha = Math.min(0.35, 0.18 * str);
      ctx.beginPath(); ctx.ellipse(0, 0, R * 0.55, R * 0.17, 0, 0, TAU); ctx.stroke();
      ctx.globalAlpha = Math.min(0.30, 0.16 * str);
      ctx.beginPath(); ctx.ellipse(R * 0.06, -R * 0.42, R * 0.72, R * 0.22, 0, 0, TAU); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawRoseTrailOf(gm, s) {
    var n = reduced ? Math.min(s.tipCount, 12) : s.tipCount;
    if (n < 2) return;
    var start = (s.tipHead - n + TIP_N) % TIP_N;
    var i, idx0, idx1, q0, q1, u;
    ctx.save();
    ctx.lineCap = 'round';
    for (i = 1; i < n; i++) {
      idx0 = (start + i - 1) % TIP_N;
      idx1 = (start + i) % TIP_N;
      q0 = screenOf(gm, s.tipX[idx0], s.tipY[idx0]);
      q1 = screenOf(gm, s.tipX[idx1], s.tipY[idx1]);
      u = i / (n - 1);
      ctx.globalAlpha = (theme === 'hc' ? 0.65 : 0.34) * u;
      ctx.lineWidth = 1.2 * u + 0.05;
      ctx.strokeStyle = theme === 'hc' ? '#FFE040' : (i % 2 ? '#F5B742' : '#FFF2D8');
      ctx.beginPath();
      ctx.moveTo(q0.x, q0.y);
      ctx.lineTo(q1.x, q1.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawPollenMotes(gm) {
    if (!pollenMotes.length) return;
    var i, m, q, env, a, g;
    ctx.save();
    for (i = 0; i < pollenMotes.length; i++) {
      m = pollenMotes[i];
      q = screenOf(gm, m.x, m.y);
      if (q.x < -20 || q.x > W + 20 || q.y < -20 || q.y > H + 20) continue;
      env = smoothstep(0, 0.35, m.age) * (1 - smoothstep(m.life - 0.9, m.life, m.age));
      if (env <= 0.01) continue;
      a = 0.55 * env;
      if (theme === 'hc') {
        ctx.fillStyle = '#FFE040';
        ctx.globalAlpha = env;
        ctx.beginPath(); ctx.arc(q.x, q.y, m.r, 0, TAU); ctx.fill();
      } else {
        g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, m.r * 2.6);
        g.addColorStop(0, 'rgba(255,236,190,' + Math.min(0.55, a).toFixed(3) + ')');
        g.addColorStop(0.4, 'rgba(245,183,66,' + (a * 0.5).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(245,183,66,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(q.x, q.y, m.r * 2.6, 0, TAU); ctx.fill();
      }
    }
    ctx.restore();
  }

  function findSeedById(id) {
    var i;
    for (i = 0; i < seeds.length; i++) if (seeds[i].id === id) return seeds[i];
    return null;
  }

  function drawHarmonicRings(gm) {
    if (!harmLinks.length) return;
    var i, lk, sa, sb, qa, qb, dx, dy, d, mx, my, ang, env;
    ctx.save();
    for (i = 0; i < harmLinks.length; i++) {
      lk = harmLinks[i];
      sa = findSeedById(lk.idA); sb = findSeedById(lk.idB);
      if (!sa || !sb) continue;
      env = smoothstep(0, 0.7, lk.age) * (1 - smoothstep(lk.life - 0.7, lk.life, lk.age));
      if (env <= 0.01) continue;
      qa = screenOf(gm, sa.x, sa.y); qb = screenOf(gm, sb.x, sb.y);
      dx = qb.x - qa.x; dy = qb.y - qa.y;
      d = Math.sqrt(dx * dx + dy * dy);
      if (d < 8) continue;
      mx = 0.5 * (qa.x + qb.x); my = 0.5 * (qa.y + qb.y);
      ang = Math.atan2(dy, dx);

      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(ang);
      ctx.strokeStyle = theme === 'hc' ? '#FFE040' : 'rgba(245,183,66,' + (0.28 * env).toFixed(3) + ')';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, 0.62 * d, 0.34 * d, 0, 0, TAU);
      ctx.stroke();

      ctx.strokeStyle = theme === 'hc' ? '#FFE040' : 'rgba(245,183,66,' + (0.42 * env).toFixed(3) + ')';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(-0.5 * d, 0); ctx.lineTo(0.5 * d, 0);
      ctx.stroke();
      ctx.restore();

      if (seeAirOn) {
        ctx.save();
        ctx.globalAlpha = env;
        ctx.font = '12px Georgia, serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        var tw = ctx.measureText(lk.label).width + 12;
        ctx.fillStyle = theme === 'hc' ? '#000000' : 'rgba(13,15,26,0.72)';
        ctx.beginPath();
        ctx.rect(mx - tw * 0.5, my - 10, tw, 20);
        ctx.fill();
        ctx.fillStyle = theme === 'hc' ? '#FFE040' : '#FFE4A4';
        ctx.fillText(lk.label, mx, my + 0.5);
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function drawFlyer(gm, s, glowK) {
    var q = screenOf(gm, s.x, s.y);
    if (q.x < -120 || q.x > W + 120 || q.y < -120 || q.y > H + 120) return;
    var S = gm.Lpx * 0.85;
    if (s.kind === 'maple') {
      drawSeed(ctx, q.x, q.y, S, s.psi, s.beta, 1, glowK, Math.abs(s.om) / TAU, s.inThermal, s.dew);
    } else if (s.kind === 'dandelion') {
      drawDandelion(ctx, q.x, q.y, S * 0.92, s.phi, 1, glowK, s.inThermal, s.dew);
    } else if (s.kind === 'alsomitra') {
      drawAlsomitra(ctx, q.x, q.y, S * 0.95, s.psi, 1, glowK, s.inThermal, s.dew);
    } else if (s.kind === 'lotus_shuttle') {
      var bVal = Math.max(s.bloom || 0, s.inThermal || 0);
      drawLotusShuttle(ctx, q.x, q.y, S * 0.80, s.psi, 1, glowK, bVal, Math.abs(s.om) / TAU, s.dew);
    } else if (s.kind === 'lotus_petal') {
      drawLotusPetal(ctx, q.x, q.y, S * 0.95, s.th, 1, glowK, s.dew);
    } else if (s.kind === 'star_lotus') {
      drawStarLotus(ctx, q.x, q.y, S * 0.78, s.psi, s.phi, 1, glowK, s.dew);
    } else {
      drawBirchLeaf(ctx, q.x, q.y, S * 0.62, s.psi, s.phase, 1, glowK, s.inThermal, s.dew);
    }
  }

  function draw() {
    if (!ctx) return;
    var gm = geom(), i;
    var alt = 300 - cam.y;
    var depth = getSkyDepth(alt);
    var bw = getBandWeights(depth);
    var glowK = getGlowK(depth);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawSkyBands(depth);
    drawFarAndMidPlanes(gm, bw);
    if (seeAirOn) drawSeeTheAirStreamlines(gm, glowK);
    drawPaintableAir(gm);
    if (seeAirOn) drawSwirlCurlHalos(gm);
    drawNearPlaneAndFireflies(gm, bw);

    for (i = 0; i < seeds.length; i++) drawTrailOf(gm, seeds[i]);
    if (roseTrailsOn) {
      for (i = 0; i < seeds.length; i++) drawRoseTrailOf(gm, seeds[i]);
    }
    drawHarmonicRings(gm);
    if (seeAirOn) drawVortexRings(gm, glowK);
    drawPollenMotes(gm);
    for (i = 0; i < seeds.length; i++) drawFlyer(gm, seeds[i], glowK);

    updateReadout(alt, bw);
  }

  /* ---------- Bilingual EN/ES Strings, HUD, Tooltips, Input & Init ---------- */
  var STR = {
    en: {
      title: 'Endless-Sky Seeds',
      grav: 'Gravity', wind: 'Wind', earth: 'Earth', moon: 'Moon', left: 'left', right: 'right', calmAir: 'calm',
      hintDefault: 'Tap to drop · Hold for warm thermal · Swipe for wind',
      hintThermal: 'Drag or hold to paint a warm rising thermal',
      hintSwirl: 'Drag or tap to paint a soft swirling eddy',
      hintBreeze: 'Drag across the sky to paint a gentle wind streak',
      bands: ['Golden-Hour Canopy', 'Misty Twilight Clouds', 'Firefly Dusk', 'Starry Lantern Night'],
      tips: {
        'f-maple': 'Maple · Spin',
        'f-dandelion': 'Dandelion · Float',
        'f-alsomitra': 'Alsomitra · Glide',
        'f-leaf': 'Birch Leaf · Flutter',
        'f-lotus-shuttle': 'Lotus Shuttlecock',
        'f-lotus-petal': 'Sacred Lotus Petal',
        'f-star-lotus': 'Star-Lotus Crown',
        't-auto': 'Auto Spawn',
        't-air': 'See the Air',
        't-trails': 'Rose Trails',
        'a-thermal': 'Warm Updraft',
        'a-swirl': 'Soft Eddy',
        'a-breeze': 'Gentle Wind',
        'a-clear': 'Clear Air',
        'b-mute': 'Sound Chimes',
        'b-theme': 'Theme',
        'b-reset': 'Reset Sky',
        'b-print': 'Print Cutout',
        'b-lang': 'Español',
        'b-home': 'Home'
      },
      spinLbl: 'Spin', revUnit: 'rev/s', glideLbl: 'Glide', floatLbl: 'Floating', flutLbl: 'Fluttering',
      dewLbl: 'Dewdrop', climbLbl: 'Climbing', langBtn: 'ES',
      printHead: 'Maple-Seed Paper Helicopter',
      printNote: 'Cut solid lines · Fold dashed lines · Clip the bottom stem · Drop from high up!'
    },
    es: {
      title: 'Semillas del cielo sin fin',
      grav: 'Gravedad', wind: 'Viento', earth: 'Tierra', moon: 'Luna', left: 'izq.', right: 'der.', calmAir: 'calma',
      hintDefault: 'Toca para soltar · Mantén para corriente cálida · Desliza para viento',
      hintThermal: 'Arrastra o mantén para pintar una corriente cálida',
      hintSwirl: 'Arrastra o toca para pintar un remolino suave',
      hintBreeze: 'Arrastra por el cielo para pintar una brisa suave',
      bands: ['Copa dorada', 'Nubes de bruma', 'Ocaso de luciérnagas', 'Noche de estrellas'],
      tips: {
        'f-maple': 'Arce · Girar',
        'f-dandelion': 'Diente de león · Flotar',
        'f-alsomitra': 'Alsomitra · Planear',
        'f-leaf': 'Hoja · Revolotear',
        'f-lotus-shuttle': 'Loto giratorio',
        'f-lotus-petal': 'Pétalo de loto',
        'f-star-lotus': 'Loto estrellado',
        't-auto': 'Lluvia suave',
        't-air': 'Ver el aire',
        't-trails': 'Trazos de pétalo',
        'a-thermal': 'Corriente cálida',
        'a-swirl': 'Remolino suave',
        'a-breeze': 'Brisa suave',
        'a-clear': 'Limpiar aire',
        'b-mute': 'Campanas suaves',
        'b-theme': 'Tema',
        'b-reset': 'Reiniciar cielo',
        'b-print': 'Imprimir recorte',
        'b-lang': 'English',
        'b-home': 'Inicio'
      },
      spinLbl: 'Giro', revUnit: 'vueltas/s', glideLbl: 'Planeo', floatLbl: 'Flotando', flutLbl: 'Revoloteando',
      dewLbl: 'Rocío', climbLbl: 'Subiendo', langBtn: 'EN',
      printHead: 'Helicóptero de papel · Semilla de arce',
      printNote: 'Corta las líneas continuas · Dobla las líneas punteadas · Pon un clip abajo · ¡Suéltalo alto!'
    }
  };

  function $(id) { return document.getElementById(id); }
  function T(k) { return STR[lang][k]; }
  function dec(x, d) { var s = x.toFixed(d); return lang === 'es' ? s.replace('.', ',') : s; }

  function updateReadout(alt, bw) {
    var bi = 0, i;
    for (i = 1; i < 4; i++) { if (bw[i] > bw[bi]) bi = i; }
    var roBand = $('ro-band'), roAlt = $('ro-alt'), roFall = $('ro-fall'), roExtra = $('ro-extra');
    if (roBand) roBand.textContent = T('bands')[bi];
    if (roAlt) roAlt.textContent = Math.round(alt) + ' m';
    var lead = seeds.length ? seeds[seeds.length - 1] : null;
    if (lead && roFall && roExtra) {
      var vy = lead.vy;
      roFall.textContent = (vy < -0.05 ? T('climbLbl') + ' ' + dec(-vy, 2) : dec(Math.max(0, vy), 2)) + ' m/s';
      var extra = '';
      if (lead.kind === 'maple' || lead.kind === 'lotus_shuttle') extra = T('spinLbl') + ' ' + dec(Math.abs(lead.om) / TAU, 1) + ' ' + T('revUnit');
      else if (lead.kind === 'dandelion' || lead.kind === 'star_lotus') extra = T('floatLbl');
      else if (lead.kind === 'alsomitra' || lead.kind === 'lotus_petal') extra = T('glideLbl') + ' ' + dec(Math.sqrt(lead.vx * lead.vx + lead.vy * lead.vy), 2) + ' m/s';
      else extra = T('flutLbl');
      if (lead.dew > 0.5) extra += ' · ' + T('dewLbl');
      roExtra.textContent = extra;
    }
  }

  function labelSliders() {
    var og = $('o-grav'), ow = $('o-wind');
    if (og) {
      if (Math.abs(P.grav - 1) < 0.03) og.textContent = T('earth');
      else if (Math.abs(P.grav - 0.16) < 0.04) og.textContent = T('moon');
      else og.textContent = dec(P.grav, 2) + '×';
    }
    if (ow) {
      if (Math.abs(P.wind) < 0.05) ow.textContent = T('calmAir');
      else ow.textContent = dec(Math.abs(P.wind), 1) + ' ' + (P.wind < 0 ? T('left') : T('right'));
    }
  }

  function updateHint() {
    var el = $('hint');
    if (!el) return;
    if (activeBrush === 'thermal') el.textContent = T('hintThermal');
    else if (activeBrush === 'swirl') el.textContent = T('hintSwirl');
    else if (activeBrush === 'breeze') el.textContent = T('hintBreeze');
    else el.textContent = T('hintDefault');
  }

  function applyText() {
    var el;
    document.documentElement.lang = lang;
    document.title = T('title') + ' · Lamplight';
    el = $('title'); if (el) el.textContent = T('title');
    el = $('l-grav'); if (el) el.textContent = T('grav');
    el = $('l-wind'); if (el) el.textContent = T('wind');
    el = $('b-lang'); if (el) el.textContent = T('langBtn');
    el = $('b-home-t'); if (el) el.textContent = T('tips')['b-home'];
    var tips = T('tips'), id;
    for (id in tips) {
      if (tips.hasOwnProperty(id)) {
        el = $(id);
        if (el) el.setAttribute('aria-label', tips[id]);
        if (id === 'b-home') el.setAttribute('title', tips[id]);
      }
    }
    labelSliders();
    updateHint();
    buildPrintSheet();
  }

  function setTheme(t) {
    theme = (t === 'night' || t === 'hc') ? t : 'warm';
    document.body.className = 'theme-' + theme;
  }

  /* ---------- HUD Tooltips & Auto-Tuck (Art Director §4) ---------- */
  var tipTimer = 0, tuckTimer = 0;
  function showTip(btn, sticky) {
    var tip = $('hud-tip'), wrap = cv ? cv.parentNode : null;
    if (!tip || !btn || !wrap) return;
    var text = btn.getAttribute('aria-label') || '';
    if (!text) return;
    var br = btn.getBoundingClientRect(), wr = wrap.getBoundingClientRect();
    var hud = $('hud');
    tip.textContent = text;
    var cx = clamp(br.left + br.width * 0.5 - wr.left, 76, wr.width - 76);
    var anchorTop = (hud && hud.contains(btn)) ? hud.getBoundingClientRect().top : br.top;
    var topY = anchorTop - wr.top - 36;
    if (topY < 8) topY = br.bottom - wr.top + 8;
    tip.style.left = cx + 'px';
    tip.style.top = topY + 'px';
    tip.className = 'show';
    if (tipTimer) clearTimeout(tipTimer);
    if (!sticky) {
      tipTimer = setTimeout(function () { tip.className = ''; }, 1800);
    }
  }
  function hideTip() {
    var tip = $('hud-tip');
    if (tipTimer) clearTimeout(tipTimer);
    if (tip) tip.className = '';
  }

  function wakeHud() {
    var hud = $('hud');
    if (hud) hud.className = 'hud';
    if (tuckTimer) clearTimeout(tuckTimer);
    tuckTimer = setTimeout(function () {
      var h = $('hud');
      if (h && !activeBrush) h.className = 'hud tucked';
    }, 6500);
  }

  function syncHudPressed() {
    var i, el, k;
    for (i = 0; i < ALL_KINDS.length; i++) {
      k = ALL_KINDS[i];
      el = $('f-' + k.replace(/_/g, '-'));
      if (el) el.setAttribute('aria-pressed', activeFlyer === k ? 'true' : 'false');
    }
    var brushes = ['thermal', 'swirl', 'breeze'];
    for (i = 0; i < brushes.length; i++) {
      el = $('a-' + brushes[i]);
      if (el) el.setAttribute('aria-pressed', activeBrush === brushes[i] ? 'true' : 'false');
    }
    el = $('t-auto'); if (el) el.setAttribute('aria-pressed', autoOn ? 'true' : 'false');
    el = $('t-air'); if (el) el.setAttribute('aria-pressed', seeAirOn ? 'true' : 'false');
    el = $('t-trails'); if (el) el.setAttribute('aria-pressed', roseTrailsOn ? 'true' : 'false');
  }

  function syncMuteIcon() {
    var on = EndlessSkyAudio.isEnabled();
    var b = $('b-mute'), iOn = $('ico-snd-on'), iOff = $('ico-snd-off');
    if (b) b.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (iOn) iOn.style.display = on ? '' : 'none';
    if (iOff) iOff.style.display = on ? 'none' : '';
  }

  /* ---------- Interactive Sky Input (Tap, Hold-for-Breath-Thermal, Drag-Paint, Swipe-Gust) ---------- */
  var ptr = { down: false, sx: 0, sy: 0, lx: 0, ly: 0, moved: 0, t0: 0, holdTimer: 0, breathPrim: null };

  function canvasXY(e) {
    var r = cv.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  function onSkyDown(e) {
    if (e.button !== undefined && e.button !== 0) return;
    if (e.preventDefault) e.preventDefault();
    wakeHud();
    var pt = canvasXY(e);
    ptr.down = true;
    ptr.sx = ptr.lx = pt.x;
    ptr.sy = ptr.ly = pt.y;
    ptr.moved = 0;
    ptr.t0 = Date.now();
    ptr.breathPrim = null;

    if (ptr.holdTimer) clearTimeout(ptr.holdTimer);
    /* Curator's Hold-for-warm-thermal ("breath") gesture when no brush or thermal brush is active */
    if (!activeBrush || activeBrush === 'thermal') {
      ptr.holdTimer = setTimeout(function () {
        if (!ptr.down || ptr.moved > 14) return;
        var gm = geom(), w = worldOf(gm, ptr.sx, ptr.sy);
        ptr.breathPrim = addThermal(w.x, w.y + 1.8, 1.85, 1.15, 4.8, true);
      }, 280);
    }
  }

  function onSkyMove(e) {
    if (!ptr.down) return;
    if (e.preventDefault) e.preventDefault();
    var pt = canvasXY(e);
    var dx = pt.x - ptr.lx, dy = pt.y - ptr.ly;
    var stepPx = Math.sqrt(dx * dx + dy * dy);
    ptr.moved += stepPx;

    if (ptr.breathPrim) {
      /* Gently warm the breath thermal while holding */
      ptr.breathPrim.W0 = Math.min(2.2, ptr.breathPrim.W0 + 0.015);
      ptr.breathPrim.Hp = Math.min(6.0, ptr.breathPrim.Hp + 0.03);
      return;
    }

    if (stepPx < 10) return;
    var gm = geom();
    var w1 = worldOf(gm, ptr.lx, ptr.ly), w2 = worldOf(gm, pt.x, pt.y);

    if (activeBrush === 'thermal') {
      if (ptr.moved > 28) {
        addThermal(w2.x, w2.y + 1.8, 1.8, 1.1, 4.8, false);
        ptr.moved = 0;
      }
    } else if (activeBrush === 'swirl') {
      if (ptr.moved > 36) {
        var dir = (dx * (pt.y - ptr.sy) - dy * (pt.x - ptr.sx)) >= 0 ? 1 : -1;
        addSwirl(w2.x, w2.y, dir * 2.5, 0.38);
        ptr.moved = 0;
      }
    } else {
      /* Breeze brush or default swipe-gust */
      var U = clamp(stepPx * 0.085, 0.8, 3.2);
      addGustSeg(w1.x, w1.y, w2.x, w2.y, U);
    }
    ptr.lx = pt.x; ptr.ly = pt.y;
  }

  function onSkyUp(e) {
    if (!ptr.down) return;
    if (e && e.preventDefault) e.preventDefault();
    if (ptr.holdTimer) { clearTimeout(ptr.holdTimer); ptr.holdTimer = 0; }
    if (ptr.breathPrim) {
      ptr.breathPrim.holding = false;
      ptr.breathPrim.t0 = simT - 0.8; /* smooth transition into full life */
      ptr.breathPrim = null;
      ptr.down = false;
      return;
    }
    var dtMs = Date.now() - ptr.t0;
    if (ptr.moved < 14 && dtMs < 350) {
      var gm = geom(), w = worldOf(gm, ptr.sx, ptr.sy);
      if (activeBrush === 'thermal') {
        addThermal(w.x, w.y + 1.8, 1.8, 1.15, 4.8, false);
      } else if (activeBrush === 'swirl') {
        addSwirl(w.x, w.y, 2.5, 0.38);
      } else {
        addFlyer(activeFlyer, w.x, w.y);
      }
    }
    ptr.down = false;
  }

  /* ---------- Color-and-Fly Printable Pack (v4): 3 flyers + Drop Test Journal ----------
     Fuses Professor Pi's verified flight geometry (ENDLESS_SKY_PRINT_GEOMETRY.md:
     exact 72 deg 5-petal shuttlecock, 27.692 deg 13-tab crown, 21 golden-angle Vogel dots,
     paperclip keel marks) with Art Director's botanical line art and layout (PRINT_PACK_SPEC.md).
     SVG units: viewBox 0 0 850 1100, 100 units = 1 in. Pure black-on-white, offline, ES5. */
  function buildPrintSheet() {
    var sh = $('sheet');
    if (!sh) return;
    var INK = '#111111', FOLD = '#333333', VEIN = '#444444', SOFT = '#555555';
    var PT = 100 / 72;
    var CUT_W = 1.8 * PT, FOLD_W = 1.2 * PT, VEIN_W = 0.85 * PT;
    var SERIF = "'Noto Serif', Georgia, 'DejaVu Serif', serif";
    var SANS = "'Noto Sans', 'DejaVu Sans', Arial, sans-serif";
    var PI = Math.PI, D2R = PI / 180;
    var out = [];
    function f(v) { return String(Math.round(v * 100) / 100); }
    function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
    function text(x, y, s, size, anchor, fill, family, style, halo) {
      out.push('<text x="' + f(x) + '" y="' + f(y) + '" font-family="' + (family || SANS) + '" font-size="' + f(size) +
        '" font-style="' + (style || 'normal') + '" text-anchor="' + (anchor || 'middle') + '" fill="' + (fill || INK) + '"' +
        (halo ? ' class="pp-halo"' : '') + '>' + esc(s) + '</text>');
    }
    function cut(d, w) {
      out.push('<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="' + f(w || CUT_W) + '" stroke-linecap="round" stroke-linejoin="round"/>');
    }
    function fold(d) {
      out.push('<path d="' + d + '" fill="none" stroke="' + FOLD + '" stroke-width="' + f(FOLD_W) + '" stroke-dasharray="6 4" stroke-linecap="round"/>');
    }
    function guide(d) {
      out.push('<path d="' + d + '" fill="none" stroke="' + SOFT + '" stroke-width="' + f(0.8 * PT) + '" stroke-dasharray="1.6 3.2" stroke-linecap="round"/>');
    }
    function vein(d, w, color) {
      out.push('<path d="' + d + '" fill="none" stroke="' + (color || VEIN) + '" stroke-width="' + f(w || VEIN_W) + '" stroke-linecap="round" stroke-linejoin="round"/>');
    }
    function line(x1, y1, x2, y2) { return 'M ' + f(x1) + ' ' + f(y1) + ' L ' + f(x2) + ' ' + f(y2); }
    function poly(pts, close) {
      var s = 'M ' + f(pts[0][0]) + ' ' + f(pts[0][1]), i;
      for (i = 1; i < pts.length; i++) s += ' L ' + f(pts[i][0]) + ' ' + f(pts[i][1]);
      return close ? s + ' Z' : s;
    }
    function scissors(x, y, rot, s) {
      out.push('<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + f(rot || 0) + ') scale(' + f(s || 1) + ')" fill="none" stroke="' + INK + '" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">' +
        '<circle cx="-7" cy="-3.2" r="2.6"/><circle cx="-7" cy="3.2" r="2.6"/>' +
        '<path d="M -4.8 -1.8 L 8 3.4"/><path d="M -4.8 1.8 L 8 -3.4"/></g>');
    }
    function paperclip(x, y, s, rot, color) {
      out.push('<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + f(rot || 0) + ') scale(' + f(s || 1) + ')" fill="none" stroke="' + (color || INK) + '" stroke-width="' + f(1.5 / (s || 1)) + '" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M -4 -9 L -4 8 A 4 4 0 0 0 4 8 L 4 -11 A 6.5 6.5 0 0 0 -9 -11 L -9 6"/></g>');
    }
    function arrow(x1, y1, x2, y2) {
      var a = Math.atan2(y2 - y1, x2 - x1), h = 5.5;
      vein(line(x1, y1, x2, y2), 1.3, FOLD);
      vein('M ' + f(x2 - h * Math.cos(a - 0.45)) + ' ' + f(y2 - h * Math.sin(a - 0.45)) + ' L ' + f(x2) + ' ' + f(y2) +
        ' L ' + f(x2 - h * Math.cos(a + 0.45)) + ' ' + f(y2 - h * Math.sin(a + 0.45)), 1.3, FOLD);
    }

    out.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 850 1100" width="8.5in" height="11in" role="img" aria-label="Endless-Sky Seeds Color-and-Fly Printable Pack">');
    out.push('<style>.pp-halo{paint-order:stroke;stroke:#ffffff;stroke-width:4px;stroke-linejoin:round;stroke-linecap:round}</style>');
    out.push('<rect x="0" y="0" width="850" height="1100" fill="#FFFFFF"/>');

    /* ---------------- header + legend ---------------- */
    text(46, 72, 'Endless-Sky Seeds', 25, 'start', INK, SERIF);
    text(46, 92, 'Color-and-Fly Printable Pack \u00b7 Paquete para colorear, cortar y volar', 11.5, 'start', FOLD);
    var LX = 512, LY = 46, LW = 292, LH = 50;
    out.push('<rect x="' + LX + '" y="' + LY + '" width="' + LW + '" height="' + LH + '" rx="8" fill="none" stroke="' + SOFT + '" stroke-width="1"/>');
    out.push('<line x1="' + (LX + 12) + '" y1="' + (LY + 18) + '" x2="' + (LX + 48) + '" y2="' + (LY + 18) + '" stroke="' + INK + '" stroke-width="' + f(CUT_W) + '" stroke-linecap="round"/>');
    text(LX + 30, LY + 40, 'Cut \u00b7 Corta', 10);
    out.push('<line x1="' + (LX + 104) + '" y1="' + (LY + 18) + '" x2="' + (LX + 142) + '" y2="' + (LY + 18) + '" stroke="' + FOLD + '" stroke-width="' + f(FOLD_W) + '" stroke-dasharray="6 4" stroke-linecap="round"/>');
    text(LX + 123, LY + 40, 'Fold \u00b7 Dobla', 10);
    paperclip(LX + 196, LY + 18, 0.62);
    text(LX + 232, LY + 40, 'Paperclip \u00b7 Clip', 10);
    out.push('<line x1="' + (LX + 92) + '" y1="' + (LY + 8) + '" x2="' + (LX + 92) + '" y2="' + (LY + 42) + '" stroke="' + SOFT + '" stroke-width="0.7"/>');
    out.push('<line x1="' + (LX + 164) + '" y1="' + (LY + 8) + '" x2="' + (LX + 164) + '" y2="' + (LY + 42) + '" stroke="' + SOFT + '" stroke-width="0.7"/>');
    out.push('<line x1="46" y1="104" x2="804" y2="104" stroke="' + SOFT + '" stroke-width="0.8"/>');

    /* ---------------- flyer 1: botanical maple samara whirligig (Art Director) ---------------- */
    var MX = 176, MY = 152, sgn, bi, g;
    out.push('<g id="flyer-maple" transform="translate(' + MX + ' ' + MY + ')">');
    cut('M 0 -4 C -34 -10 -92 -8 -116 6 C -128 14 -128 40 -124 70 C -121 130 -122 210 -122 262 ' +
      'L -122 300 C -122 318 -104 326 -84 328 L -58 336 ' +
      'L -58 560 C -58 600 -40 622 0 622 C 40 622 58 600 58 560 ' +
      'L 58 336 L 84 328 C 104 326 122 318 122 300 ' +
      'L 122 262 C 122 210 121 130 124 70 C 128 40 128 14 116 6 C 92 -8 34 -10 0 -4 Z');
    cut('M 0 -6 L 0 300');
    scissors(-17, 150, 90, 1.25);
    fold('M -122 300 L -4 300');
    fold('M 4 300 L 122 300');
    fold('M -58 336 L -19 336 L -19 612');
    fold('M 58 336 L 19 336 L 19 612');
    var branches = [[250, 66, 200, 104], [200, 72, 150, 106], [150, 78, 104, 106], [104, 86, 62, 104],
      [236, 40, 176, 14], [184, 44, 124, 18], [132, 48, 76, 24], [84, 52, 36, 30]];
    var cross = [70, 120, 170, 220, 265];
    for (sgn = -1; sgn <= 1; sgn += 2) {
      vein('M ' + (sgn * 112) + ' 296 C ' + (sgn * 114) + ' 220 ' + (sgn * 114) + ' 120 ' + (sgn * 112) + ' 40');
      vein('M ' + (sgn * 62) + ' 296 C ' + (sgn * 70) + ' 220 ' + (sgn * 84) + ' 120 ' + (sgn * 100) + ' 26');
      vein('M ' + (sgn * 30) + ' 294 C ' + (sgn * 34) + ' 220 ' + (sgn * 40) + ' 130 ' + (sgn * 52) + ' 18');
      for (bi = 0; bi < branches.length; bi++) {
        g = branches[bi];
        vein('M ' + (sgn * g[1]) + ' ' + g[0] + ' Q ' + (sgn * (g[1] + g[3]) / 2) + ' ' + ((g[0] + g[2]) / 2 - 10) + ' ' + (sgn * g[3]) + ' ' + g[2]);
      }
      for (bi = 0; bi < cross.length; bi++) {
        vein('M ' + (sgn * 14) + ' ' + (cross[bi] + 6) + ' Q ' + (sgn * 60) + ' ' + (cross[bi] - 4) + ' ' + (sgn * 108) + ' ' + (cross[bi] + 2));
      }
    }
    vein('M -40 350 L -40 540', VEIN_W * 0.8, SOFT);
    vein('M 40 350 L 40 540', VEIN_W * 0.8, SOFT);
    vein('M 0 548 C -26 548 -34 566 -34 580 C -34 598 -18 610 0 610 C 18 610 34 598 34 580 C 34 566 26 548 0 548 Z');
    vein('M -22 566 Q 0 576 22 566');
    vein('M -26 584 Q 0 594 26 584');
    paperclip(0, 580, 1.25);
    out.push('</g>');

    text(MX, MY - 26, '1 \u00b7 Maple Samara', 15, 'middle', INK, SERIF);
    text(MX, MY - 11, 'Semilla de arce', 11, 'middle', FOLD, SERIF, 'italic');
    text(MX - 62, MY + 34, 'Wing A', 12, 'middle', FOLD, SERIF, 'normal', true);
    text(MX + 62, MY + 34, 'Wing B', 12, 'middle', FOLD, SERIF, 'normal', true);
    arrow(MX - 104, MY + 282, MX - 30, MY + 282);
    text(MX - 66, MY + 262, 'Dobla adelante', 8.5, 'middle', SOFT, SANS, 'normal', true);
    text(MX - 66, MY + 274, 'Fold forward', 9.5, 'middle', FOLD, SANS, 'normal', true);
    arrow(MX + 104, MY + 282, MX + 30, MY + 282);
    text(MX + 66, MY + 262, 'Dobla atr\u00e1s', 8.5, 'middle', SOFT, SANS, 'normal', true);
    text(MX + 66, MY + 274, 'Fold back', 9.5, 'middle', FOLD, SANS, 'normal', true);
    text(MX, MY + 372, 'Fold', 10, 'middle', FOLD, SANS, 'normal', true);
    text(MX, MY + 384, 'sides in', 10, 'middle', FOLD, SANS, 'normal', true);
    text(MX, MY + 398, 'Dobla los', 8.5, 'middle', SOFT, SANS, 'normal', true);
    text(MX, MY + 409, 'lados', 8.5, 'middle', SOFT, SANS, 'normal', true);
    arrow(MX - 52, MY + 440, MX - 24, MY + 440);
    arrow(MX + 52, MY + 440, MX + 24, MY + 440);
    text(MX, MY + 652, 'Add 1 paperclip here', 10.5, 'middle', INK);
    text(MX, MY + 665, 'Pon 1 clip aqu\u00ed', 9.5, 'middle', FOLD);

    /* ---------------- flyer 2: 5-petal lotus shuttlecock (Pi geometry, Art veins) ---------------- */
    var SX = 566, SY = 322, S2 = 2.45;           /* units per mm; R_out 58 mm -> 152 units */
    var HUBR = 17, APO = 17 * Math.cos(PI / 5), HALFE = 17 * Math.sin(PI / 5), ROUT = 58;
    var k, i, t, u, w, a0, cs, sn, N = 60;
    /* Tip polish: keep Pi's contour up to t = 0.76, then taper with a cubic Hermite
       (matching slope) down to a pointed tip at t = 1, removing the notch near t = 0.93. */
    var TIP_T0 = 0.76;
    function hwPi(tt) {
      var uu = APO + (ROUT - APO) * tt;
      var lim = uu * Math.tan(34 * D2R);
      var d = HALFE * (1 - tt) + lim * Math.pow(Math.sin(PI * Math.min(tt / 0.92, 1)), 0.8);
      var s;
      if (tt > 0.82) { s = (tt - 0.82) / 0.18; d = d * (1 - s) + 6 * s; }
      if (tt === 0) return HALFE;
      return Math.min(d, lim);
    }
    function hw(tt) {
      if (tt <= TIP_T0) return hwPi(tt);
      if (tt >= 1) return 0;
      var h = 1e-4, L = 1 - TIP_T0, s = (tt - TIP_T0) / L;
      var w0 = hwPi(TIP_T0), m0 = (hwPi(TIP_T0) - hwPi(TIP_T0 - h)) / h, m1 = -10;
      var h00 = 2 * s * s * s - 3 * s * s + 1, h10 = s * s * s - 2 * s * s + s;
      var h11 = s * s * s - s * s;
      return h00 * w0 + h10 * L * m0 + h11 * L * m1;
    }
    function P2(uu, vv, ang) {
      var c = Math.cos(ang), s = Math.sin(ang);
      return [SX + (uu * c - vv * s) * S2, SY + (uu * s + vv * c) * S2];
    }
    function axis(kk) { return (-90 + 72 * kk + 36) * D2R; }
    out.push('<g id="flyer-shuttle">');
    /* outer cut silhouette: each petal edge from its left base corner round the tip to its right base corner;
       neighbouring petals share the pentagon vertex, so the outline closes through the 5 notches */
    var sil = [];
    for (k = 0; k < 5; k++) {
      a0 = axis(k);
      for (i = 0; i <= N; i++) { t = i / N; sil.push(P2(APO + (ROUT - APO) * t, -hw(t), a0)); }
      for (i = N; i >= 0; i--) { t = i / N; sil.push(P2(APO + (ROUT - APO) * t, hw(t), a0)); }
    }
    cut(poly(sil, true));
    /* pentagon hub edges = coning folds (dashed) */
    var pent = [];
    for (k = 0; k < 5; k++) {
      a0 = (-90 + 72 * k) * D2R;
      pent.push([SX + HUBR * Math.cos(a0) * S2, SY + HUBR * Math.sin(a0) * S2]);
    }
    fold(poly(pent, true));
    /* petal veins + pitch-twist folds, same sense on all 5 petals */
    for (k = 0; k < 5; k++) {
      a0 = axis(k);
      var L0 = APO, L1 = ROUT;
      function along(fr) { return L0 + (L1 - L0) * fr; }
      vein(poly([P2(along(0.08), 0, a0), P2(along(0.5), 0, a0), P2(along(0.9), 0, a0)]));
      vein(poly([P2(along(0.16), -0.10 * HALFE, a0), P2(along(0.5), -0.55 * hw(0.5), a0), P2(along(0.82), -0.42 * hw(0.82), a0)]), VEIN_W * 0.85);
      vein(poly([P2(along(0.16), 0.10 * HALFE, a0), P2(along(0.5), 0.55 * hw(0.5), a0), P2(along(0.82), 0.42 * hw(0.82), a0)]), VEIN_W * 0.85);
      /* pitch fold: from (u, v) = (13.75, -3.0) outward at -20 deg to the petal axis until it meets the petal edge */
      var pu = APO, pv = -3.0, du = Math.cos(-20 * D2R), dv = Math.sin(-20 * D2R);
      var hit = null, step;
      for (step = 0.05; step < 60; step += 0.05) {
        var qu = pu + du * step, qv = pv + dv * step;
        var tt2 = (qu - APO) / (ROUT - APO);
        if (tt2 >= 1 || Math.abs(qv) >= hw(Math.max(0, Math.min(1, tt2))) || qu >= ROUT) { hit = [qu, qv]; break; }
      }
      if (hit) fold(poly([P2(pu, pv, a0), P2(hit[0], hit[1], a0)]));
    }
    /* centre keel tab: 10 x 12 mm, pointing down; cut 3 free sides, dashed fold on the top side */
    var kw = 5 * S2, ktop = SY - 6 * S2, kbot = SY + 6 * S2;
    cut('M ' + f(SX - kw) + ' ' + f(ktop) + ' L ' + f(SX - kw) + ' ' + f(kbot) + ' L ' + f(SX + kw) + ' ' + f(kbot) + ' L ' + f(SX + kw) + ' ' + f(ktop));
    fold(line(SX - kw, ktop, SX + kw, ktop));
    paperclip(SX, SY + 0.6 * S2, 0.5);
    out.push('</g>');

    text(SX, 124, '2 \u00b7 Lotus Shuttlecock', 15, 'middle', INK, SERIF);
    text(SX, 139, 'Loto giratorio \u00b7 5 petals, 72\u00b0', 11, 'middle', FOLD, SERIF, 'italic');
    text(SX, 490, 'Cut the outline \u00b7 fold each petal up on the dashed pentagon \u00b7 fold every diagonal the same way', 9.5, 'middle', INK);
    text(SX, 503, 'Corta el contorno \u00b7 dobla cada p\u00e9talo en el pent\u00e1gono \u00b7 dobla cada diagonal igual', 9, 'middle', FOLD);
    text(SX, 516, 'Fold the centre tab down \u00b7 clip 1 paperclip on it \u00b7 Dobla la leng\u00fceta central y pon 1 clip', 9, 'middle', FOLD);

    /* ---------------- flyer 3: 13-petal star-lotus crown (Pi geometry, Art engraving) ---------------- */
    var CX = 566, CY = 704, S3 = 2.40, RC = 56, RH = 21, STEP = 360 / 13, GA = 137.507764;
    /* Pointed lotus petal (Art Director slimPetal curves) drawn radially outward along angle mid,
       from radius r0 to tip r1 (mm), half-width wMax (mm). Local petal axis points outward. */
    function crownPetal(r0, r1, wMax, mid, color, wdt) {
      var L = r1, base = r0, w = wMax;
      function bez(p0, p1, p2, p3, tt) {
        var uu = 1 - tt;
        return [uu * uu * uu * p0[0] + 3 * uu * uu * tt * p1[0] + 3 * uu * tt * tt * p2[0] + tt * tt * tt * p3[0],
                uu * uu * uu * p0[1] + 3 * uu * uu * tt * p1[1] + 3 * uu * tt * tt * p2[1] + tt * tt * tt * p3[1]];
      }
      function place(p) {
        /* p = [across, radius] */
        var rad = p[1], acr = p[0];
        return [CX + (rad * Math.cos(mid) - acr * Math.sin(mid)) * S3, CY + (rad * Math.sin(mid) + acr * Math.cos(mid)) * S3];
      }
      var pts = [], j, q, M = 26;
      var A = [0, base], B = [w, base + (L - base) * 0.30], C = [w * 0.72, L * 0.80], Dp = [0, L];
      var E = [-w * 0.72, L * 0.80], F = [-w, base + (L - base) * 0.30];
      for (j = 0; j <= M; j++) { q = bez(A, B, C, Dp, j / M); pts.push(place(q)); }
      for (j = 1; j <= M; j++) { q = bez(Dp, E, F, A, j / M); pts.push(place(q)); }
      out.push('<path d="' + poly(pts, true) + '" fill="#FFFFFF" stroke="' + color + '" stroke-width="' + f(wdt) + '" stroke-linejoin="round"/>');
    }
    out.push('<g id="flyer-crown">');
    out.push('<circle cx="' + CX + '" cy="' + CY + '" r="' + f(RC * S3) + '" fill="none" stroke="' + INK + '" stroke-width="' + f(CUT_W) + '"/>');
    var dots = [], n, r, th;
    for (n = 1; n <= 21; n++) {
      r = 3.5 * Math.sqrt(n);
      th = n * GA * D2R;
      dots.push([CX + r * Math.cos(th) * S3, CY + r * Math.sin(th) * S3]);
    }
    for (k = 0; k < 13; k++) {
      th = k * STEP * D2R;
      /* radial slit, cut from r = 56 inward to r = 21 */
      cut(line(CX + RH * Math.cos(th) * S3, CY + RH * Math.sin(th) * S3, CX + RC * Math.cos(th) * S3, CY + RC * Math.sin(th) * S3), CUT_W * 0.85);
      /* Art Director's pointed lotus petals inside tab k: outer sepal + inner petal, open colouring cells */
      var mid = (k + 0.5) * STEP * D2R;
      crownPetal(23.0, 53.6, 6.6, mid, VEIN, VEIN_W);
      crownPetal(24.0, 42.5, 3.9, mid, INK, VEIN_W * 1.15);
      vein(poly([
        [CX + 28.5 * Math.cos(mid) * S3, CY + 28.5 * Math.sin(mid) * S3],
        [CX + 38.0 * Math.cos(mid) * S3, CY + 38.0 * Math.sin(mid) * S3]]), VEIN_W * 0.8);
      /* pitch fold: hub at 0.30 across the tab -> outer edge at 0.75 across the tab, same handedness on all 13 */
      var a1 = (k * STEP + 0.30 * STEP) * D2R, a2 = (k * STEP + 0.75 * STEP) * D2R;
      fold(line(CX + RH * Math.cos(a1) * S3, CY + RH * Math.sin(a1) * S3, CX + RC * Math.cos(a2) * S3, CY + RC * Math.sin(a2) * S3));
    }
    /* hub circle = dashed dish fold */
    out.push('<circle cx="' + CX + '" cy="' + CY + '" r="' + f(RH * S3) + '" fill="none" stroke="' + FOLD + '" stroke-width="' + f(FOLD_W) + '" stroke-dasharray="6 4"/>');
    /* 21 golden-angle Vogel dots, open and colourable, radius 1 mm */
    for (i = 0; i < dots.length; i++) {
      out.push('<circle cx="' + f(dots[i][0]) + '" cy="' + f(dots[i][1]) + '" r="' + f(1.0 * S3) + '" fill="#FFFFFF" stroke="' + VEIN + '" stroke-width="' + f(VEIN_W) + '"/>');
    }
    /* paperclip mark in the widest gap between the Vogel dots (local -13.3, +8.9 mm; ~5 mm clear of every dot) */
    paperclip(CX - 13.3 * S3, CY + 8.9 * S3, 0.42, 35, FOLD);
    out.push('</g>');

    text(CX, 545, '3 \u00b7 Star-Lotus Crown', 15, 'middle', INK, SERIF);
    text(CX, 560, 'Loto estrellado \u00b7 13 petals, 137.5\u00b0 spiral', 11, 'middle', FOLD, SERIF, 'italic');

    /* ---------------- Drop Test Journal ---------------- */
    var JX = 46, JY = 856, JW = 758, JH = 174;
    out.push('<rect x="' + JX + '" y="' + JY + '" width="' + JW + '" height="' + JH + '" rx="6" fill="none" stroke="' + INK + '" stroke-width="1.4"/>');
    text(JX + 12, JY + 20, 'Drop Test Journal \u00b7 Diario de vuelos', 12.5, 'start', INK, SERIF);
    var hy = JY + 28;
    out.push('<line x1="' + JX + '" y1="' + hy + '" x2="' + (JX + JW) + '" y2="' + hy + '" stroke="' + INK + '" stroke-width="1.1"/>');
    var cols = [46, 242, 376, 478, 620, 804];
    var heads = ['Flyer / Volador', 'Colors / Colores', 'Spins / Giros', 'Drop Time (s) / Tiempo (s)', 'Notes / Notas'];
    var rowh = (JY + JH - (hy + 24)) / 4;
    for (i = 1; i < 4; i++) {
      out.push('<line x1="' + JX + '" y1="' + f(hy + 24 + i * rowh) + '" x2="' + (JX + JW) + '" y2="' + f(hy + 24 + i * rowh) + '" stroke="' + SOFT + '" stroke-width="0.8"/>');
    }
    for (i = 1; i < cols.length - 1; i++) {
      out.push('<line x1="' + cols[i] + '" y1="' + hy + '" x2="' + cols[i] + '" y2="' + (JY + JH) + '" stroke="' + SOFT + '" stroke-width="0.8"/>');
    }
    for (i = 0; i < heads.length; i++) text((cols[i] + cols[i + 1]) / 2, hy + 16, heads[i], 10.5);
    var rows = [['1. Maple Samara', 'Semilla de arce'], ['2. Lotus Shuttlecock', 'Loto giratorio'], ['3. Star-Lotus Crown', 'Loto estrellado'], ['4. ____________', '']];
    for (i = 0; i < rows.length; i++) {
      var ry = hy + 24 + i * rowh;
      if (rows[i][1]) {
        text(JX + 10, ry + 14, rows[i][0], 11, 'start');
        text(JX + 10, ry + 26, rows[i][1], 9.5, 'start', FOLD, SERIF, 'italic');
      } else {
        text(JX + 10, ry + rowh / 2 + 4, rows[i][0], 11, 'start');
      }
    }
    text(425, 1048, 'Lamplight Learning \u00b7 Endless-Sky Seeds \u00b7 Color, Cut, Fold & Fly / Colorea, corta, dobla y vuela', 10, 'middle', FOLD);
    out.push('</svg>');
    sh.innerHTML = out.join('');
  }

  function sizeCanvas() {
    if (!cv) return;
    var r = cv.parentNode.getBoundingClientRect();
    W = Math.max(240, r.width);
    H = Math.max(220, r.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    skyField = null;
  }

  function spawnStarterFlock() {
    seeds = [];
    airPrims = [];
    mistPuffs = [];
    pollenMotes = [];
    harmLinks = [];
    autoTimer = 0;
    cam.x = 0; cam.y = 0; cam.vx = 0; cam.vy = 0;
    addFlyer('maple', -0.95, -0.25);
    addFlyer('lotus_shuttle', -0.35, -0.45);
    addFlyer('lotus_petal', 0.25, -0.20);
    addFlyer('star_lotus', 0.85, -0.40);
    addFlyer('dandelion', 0.55, -0.60);
  }

  function loop(ts) {
    raf = requestAnimationFrame(loop);
    if (!last) { last = ts; return; }
    var rawDt = (ts - last) / 1000;
    last = ts;
    if (rawDt > 0) stepPhysics(rawDt);
    draw();
  }

  function bindTooltipEvents(btn) {
    if (!btn) return;
    btn.addEventListener('mouseenter', function () { showTip(btn, true); });
    btn.addEventListener('mouseleave', hideTip);
    btn.addEventListener('focus', function () { showTip(btn, true); });
    btn.addEventListener('blur', hideTip);
  }

  function init() {
    cv = $('stage');
    if (!cv) return;
    ctx = cv.getContext('2d');

    var q = window.location.search || '';
    var lm = /[?&]lang=(en|es)/.exec(q);
    if (lm) lang = lm[1];
    else { try { var sl = localStorage.getItem('lamp_lang'); if (sl === 'es' || sl === 'en') lang = sl; } catch (eL) {} }
    var tm = /[?&]theme=(warm|night|hc)/.exec(q);
    var th0 = tm ? tm[1] : 'warm';
    if (!tm) {
      /* Follow the Lamplight look when opened from the app without ?theme= */
      try {
        var look = JSON.parse(localStorage.getItem('lamp_look') || 'null');
        var lt = look && look.theme ? String(look.theme) : '';
        if (/contrast/i.test(lt)) th0 = 'hc';
        else if (/dark|night/i.test(lt)) th0 = 'night';
      } catch (eT) {}
    }
    setTheme(th0);
    fromPatterns = /[?&]from=patterns/.test(q);

    /* Wire all 7 flyer pills */
    var flyerIds = ['f-maple', 'f-dandelion', 'f-alsomitra', 'f-leaf', 'f-lotus-shuttle', 'f-lotus-petal', 'f-star-lotus'], i, b;
    for (i = 0; i < flyerIds.length; i++) {
      b = $(flyerIds[i]);
      if (!b) continue;
      bindTooltipEvents(b);
      (function (btn) {
        btn.addEventListener('click', function () {
          wakeHud();
          activeFlyer = btn.getAttribute('data-flyer');
          syncHudPressed();
          addFlyer(activeFlyer);
          showTip(btn, false);
        });
      }(b));
    }

    /* Wire air brush pills */
    var brushIds = ['a-thermal', 'a-swirl', 'a-breeze'];
    for (i = 0; i < brushIds.length; i++) {
      b = $(brushIds[i]);
      if (!b) continue;
      bindTooltipEvents(b);
      (function (btn) {
        btn.addEventListener('click', function () {
          wakeHud();
          var br = btn.getAttribute('data-brush');
          activeBrush = (activeBrush === br) ? null : br;
          syncHudPressed();
          updateHint();
          showTip(btn, false);
        });
      }(b));
    }

    var bClear = $('a-clear');
    if (bClear) {
      bindTooltipEvents(bClear);
      bClear.addEventListener('click', function () {
        wakeHud();
        airPrims = [];
        showTip(bClear, false);
      });
    }

    /* Wire v4 Awakening toggles: Auto, See the Air, Rose Trails */
    var bAuto = $('t-auto');
    if (bAuto) {
      bindTooltipEvents(bAuto);
      bAuto.addEventListener('click', function () {
        wakeHud();
        autoOn = !autoOn;
        autoTimer = autoOn ? (AUTO_GAP - 0.35) : 0;
        syncHudPressed();
        showTip(bAuto, false);
      });
    }
    var bAir = $('t-air');
    if (bAir) {
      bindTooltipEvents(bAir);
      bAir.addEventListener('click', function () {
        wakeHud();
        seeAirOn = !seeAirOn;
        syncHudPressed();
        showTip(bAir, false);
      });
    }
    var bTrails = $('t-trails');
    if (bTrails) {
      bindTooltipEvents(bTrails);
      bTrails.addEventListener('click', function () {
        wakeHud();
        roseTrailsOn = !roseTrailsOn;
        syncHudPressed();
        showTip(bTrails, false);
      });
    }

    /* Top controls */
    var sGrav = $('grav');
    if (sGrav) {
      sGrav.addEventListener('input', function () {
        P.grav = parseFloat(sGrav.value) || 1;
        labelSliders();
      });
    }
    var sWind = $('wind');
    if (sWind) {
      sWind.addEventListener('input', function () {
        P.wind = parseFloat(sWind.value) || 0;
        labelSliders();
      });
    }

    var bMute = $('b-mute');
    if (bMute) {
      bindTooltipEvents(bMute);
      bMute.addEventListener('click', function () {
        EndlessSkyAudio.setEnabled(!EndlessSkyAudio.isEnabled());
        syncMuteIcon();
        showTip(bMute, false);
      });
    }

    var bTheme = $('b-theme');
    if (bTheme) {
      bindTooltipEvents(bTheme);
      bTheme.addEventListener('click', function () {
        var next = theme === 'warm' ? 'night' : (theme === 'night' ? 'hc' : 'warm');
        setTheme(next);
        showTip(bTheme, false);
      });
    }

    var bReset = $('b-reset');
    if (bReset) {
      bindTooltipEvents(bReset);
      bReset.addEventListener('click', function () {
        P.grav = DEF.grav; P.wind = DEF.wind;
        if (sGrav) sGrav.value = String(DEF.grav);
        if (sWind) sWind.value = String(DEF.wind);
        activeBrush = null;
        syncHudPressed();
        labelSliders();
        updateHint();
        spawnStarterFlock();
        showTip(bReset, false);
      });
    }

    var bPrint = $('b-print');
    if (bPrint) {
      bindTooltipEvents(bPrint);
      bPrint.addEventListener('click', function () { window.print(); });
    }

    var bHome = $('b-home');
    if (bHome) {
      bindTooltipEvents(bHome);
      bHome.addEventListener('click', function () {
        window.location.href = '../index.html' + (fromPatterns ? '?from=patterns' + (lang === 'es' ? '&lang=es' : '') : (lang === 'es' ? '?lang=es' : ''));
      });
    }

    var bLang = $('b-lang');
    if (bLang) {
      bindTooltipEvents(bLang);
      bLang.addEventListener('click', function () {
        lang = (lang === 'en') ? 'es' : 'en';
        applyText();
        showTip(bLang, false);
      });
    }

    /* Stage pointer events */
    if (window.PointerEvent) {
      cv.addEventListener('pointerdown', onSkyDown);
      cv.addEventListener('pointermove', onSkyMove);
      cv.addEventListener('pointerup', onSkyUp);
      cv.addEventListener('pointercancel', onSkyUp);
    } else {
      cv.addEventListener('mousedown', onSkyDown);
      cv.addEventListener('mousemove', onSkyMove);
      cv.addEventListener('mouseup', onSkyUp);
      cv.addEventListener('touchstart', function (e) { var t = e.changedTouches[0]; onSkyDown({ clientX: t.clientX, clientY: t.clientY, preventDefault: function () { e.preventDefault(); } }); });
      cv.addEventListener('touchmove', function (e) { var t = e.changedTouches[0]; onSkyMove({ clientX: t.clientX, clientY: t.clientY, preventDefault: function () { e.preventDefault(); } }); });
      cv.addEventListener('touchend', function (e) { onSkyUp({ preventDefault: function () { e.preventDefault(); } }); });
    }

    window.addEventListener('resize', sizeCanvas);
    sizeCanvas();
    initFireflies();
    applyText();
    syncHudPressed();
    syncMuteIcon();
    spawnStarterFlock();
    wakeHud();
    draw();
    raf = requestAnimationFrame(loop);
  }

  /* ---------- Public API for QA & Verification ---------- */
  window.MapleSeedSky = {
    state: function () {
      var gm = geom(), i, out = [];
      for (i = 0; i < seeds.length; i++) {
        var s = seeds[i], q = screenOf(gm, s.x, s.y);
        out.push({
          id: s.id, kind: s.kind, x: s.x, y: s.y, alt: 300 - s.y,
          sx: q.x, sy: q.y, vx: s.vx, vy: s.vy,
          spin: s.om / TAU, beta: s.beta, phi: s.phi, psi: s.psi,
          dew: s.dew, inThermal: s.inThermal, bloom: s.bloom || 0, mode: s.mode || 0, fHz: s.fHz || 0, tipCount: s.tipCount || 0
        });
      }
      return {
        t: simT, camX: cam.x, camY: cam.y, camVy: cam.vy, alt: 300 - cam.y,
        grav: P.grav, wind: P.wind, theme: theme, lang: lang,
        W: W, H: H, pxm: gm.pxm, prims: airPrims.length,
        fireflies: fireflies.length, pollen: pollenMotes.length, harmLinks: harmLinks.length,
        autoOn: autoOn, seeAirOn: seeAirOn, roseTrailsOn: roseTrailsOn, autoSpawnIdx: autoSpawnIdx,
        seeds: out, floor: false,
        audioEnabled: EndlessSkyAudio.isEnabled(), audioReady: EndlessSkyAudio.isReady()
      };
    },
    set: function (o) {
      if (o.grav !== undefined) { P.grav = o.grav; var sg = $('grav'); if (sg) sg.value = String(P.grav); }
      if (o.wind !== undefined) { P.wind = o.wind; var sw = $('wind'); if (sw) sw.value = String(P.wind); }
      if (o.theme !== undefined) { setTheme(o.theme); }
      if (o.lang !== undefined) { lang = o.lang; applyText(); }
      if (o.auto !== undefined) { autoOn = !!o.auto; syncHudPressed(); }
      if (o.seeAir !== undefined) { seeAirOn = !!o.seeAir; syncHudPressed(); }
      if (o.roseTrails !== undefined) { roseTrailsOn = !!o.roseTrails; syncHudPressed(); }
      if (o.camY !== undefined) {
        var dy = o.camY - cam.y, i;
        cam.y = o.camY;
        for (i = 0; i < seeds.length; i++) {
          seeds[i].y += dy;
          seeds[i].nd[1] = -seeds[i].y / LEAF_A;
          seeds[i].trail = [];
        }
        for (i = 0; i < fireflies.length; i++) fireflies[i].y += dy;
      }
      labelSliders();
    },
    add: function (kind, x, y) { return addFlyer(kind || activeFlyer, x, y).id; },
    addThermal: function (x, yb, W0, sig, Hp) { return addThermal(x, yb, W0, sig, Hp, false); },
    addSwirl: function (x, y, Gam, rc) { return addSwirl(x, y, Gam, rc); },
    addGust: function (x1, y1, x2, y2, U) { return addGustSeg(x1, y1, x2, y2, U); },
    clearAir: function () { airPrims = []; },
    step: function (dt) { stepPhysics(dt); draw(); },
    showTipFor: function (id) { wakeHud(); var b = $(id); if (b) showTip(b, true); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
}());

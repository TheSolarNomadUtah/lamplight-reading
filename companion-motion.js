/* companion-motion.js
   Calm bedtime motion for Lamplight companions.
   Drop-in, no dependencies. Attach to a locked-art <svg>, a host that
   contains one, or the live .lamp73-figure / .lamp73-svg wrapper.

   CompanionMotion.attach(el, {kind:'turtle', syncBreath:true})
   CompanionMotion.detach(el)
   CompanionMotion.detachAll()

   Live lamp SVGs are 100x100 with art in g[data-il-kind] at scale(.5).
   Overlays (lids, rings, glint) are appended inside that group so 200-unit
   part coordinates stay aligned. cm-body is reused and unwrapped on detach.
*/

(function (root) {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var GOLD = '#E6B454';
  var LID = '#E8D4B0';
  var instances = [];
  var raf = 0;
  var hidden = false;
  var cssOn = false;
  var forcedTime = null;
  var uid = 0;
  var visHooked = false;

  function now() {
    if (forcedTime != null) return forcedTime;
    return ((root.performance && performance.now()) || Date.now()) / 1000;
  }
  function ease01(x) {
    x = x < 0 ? 0 : x > 1 ? 1 : x;
    return 0.5 - 0.5 * Math.cos(Math.PI * x);
  }
  /* Council (Nov 14): pure ease-in-out breath, no overshoot. Kept as a pass-through. */
  function settle(k) {
    return k;
  }
  function hash01(s) {
    var h = 2166136261, i;
    s = String(s || '');
    for (i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    return (h >>> 0) / 4294967296;
  }
  function prefersReduced() {
    try {
      if (typeof lampReduced73 === 'function' && lampReduced73()) return true;
      if (document.body && (document.body.classList.contains('reduce73') ||
          document.body.classList.contains('cm-reduced'))) return true;
      return !!(root.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) { return false; }
  }
  function svgOf(el) {
    if (!el) return null;
    if (el.tagName && el.tagName.toLowerCase() === 'svg') return el;
    if (el.contentDocument && el.contentDocument.querySelector) {
      return el.contentDocument.querySelector('svg');
    }
    return el.querySelector && (el.querySelector('svg.lamp73-svg') || el.querySelector('svg'));
  }
  function kindOf(el, svg, opt) {
    var k = (opt && opt.kind) || '';
    if (!k && el && el.getAttribute) k = el.getAttribute('data-cm-kind') || el.getAttribute('data-il-kind') || '';
    if (!k && svg && svg.getAttribute) {
      k = svg.getAttribute('data-il-kind') || svg.getAttribute('data-cm-kind') || '';
      var g = svg.querySelector('[data-il-kind]');
      if (!k && g) k = g.getAttribute('data-il-kind') || '';
      if (!k) {
        var lab = (svg.getAttribute('aria-label') || '').toLowerCase();
        if (/ripple turtle|turtle/.test(lab)) k = 'turtle';
        else if (lab.indexOf('bee') >= 0) k = 'bee';
        else if (lab.indexOf('fern') >= 0) k = 'fern';
        else if (lab.indexOf('dragon') >= 0) k = 'dragon';
        else if (lab.indexOf('owl') >= 0) k = 'owl';
        else if (lab.indexOf('moth') >= 0) k = 'moth';
        else if (lab.indexOf('phoenix') >= 0) k = 'phoenix';
        else if (lab.indexOf('lamp') >= 0) k = 'lamp';
      }
    }
    k = String(k || 'friend').toLowerCase();
    if (k === 'shell' || k === 'ripple-turtle' || k === 'ripple_turtle') k = 'turtle';
    return k;
  }
  function vb(svg) {
    var v = (svg.viewBox && svg.viewBox.baseVal) || null;
    if (v && v.width) return { x: v.x, y: v.y, w: v.width, h: v.height };
    return { x: 0, y: 0, w: 200, h: 200 };
  }
  function elNS(name, attrs) {
    var n = document.createElementNS(NS, name), a;
    for (a in attrs) if (Object.prototype.hasOwnProperty.call(attrs, a)) n.setAttribute(a, attrs[a]);
    return n;
  }
  function injectCss() {
    if (cssOn || typeof document === 'undefined') return;
    var s = document.createElement('style');
    s.id = 'cm-css';
    s.textContent = [
      '.cm-drive .il-h,.cm-drive .il-c{animation:none!important}',
      '.cm-paused .il-h,.cm-paused .il-c,.cm-paused .il-wo,.cm-paused .il-wc{animation-play-state:paused!important}',
      '@media (prefers-reduced-motion:reduce){',
      '.cm-body,.cm-head,.cm-frond,.cm-wings,.cm-orb,.cm-lid,.cm-glint,.cm-ring{transform:none!important;animation:none!important}',
      '.cm-lid,.cm-glint,.cm-ring{opacity:0!important}}',
      '.reduce73 .cm-body,.cm-reduced .cm-body{transform:none!important}',
      '.reduce73 .cm-lid,.cm-reduced .cm-lid,.reduce73 .cm-glint,.cm-reduced .cm-glint,',
      '.reduce73 .cm-ring,.cm-reduced .cm-ring{opacity:0!important}'
    ].join('');
    (document.head || document.documentElement).appendChild(s);
    cssOn = true;
  }
  function hookVisibility() {
    if (visHooked || typeof document === 'undefined') return;
    visHooked = true;
    document.addEventListener('visibilitychange', function () {
      hidden = !!document.hidden;
      var i;
      for (i = 0; i < instances.length; i++) {
        if (instances[i].svg) instances[i].svg.classList.toggle('cm-paused', hidden);
      }
      if (!hidden) startLoop();
    });
  }
  function wrapChildren(parent, className, exceptPred) {
    var g = elNS('g', { 'class': className });
    var kids = [], i, n;
    for (i = 0; i < parent.childNodes.length; i++) kids.push(parent.childNodes[i]);
    for (i = 0; i < kids.length; i++) {
      n = kids[i];
      if (n.nodeType !== 1) continue;
      if (exceptPred && exceptPred(n)) continue;
      if (n.tagName && /^(defs|style|title|desc)$/i.test(n.tagName)) continue;
      g.appendChild(n);
    }
    parent.appendChild(g);
    return g;
  }
  function isBgRect(n, box) {
    if (!n || n.tagName.toLowerCase() !== 'rect') return false;
    var w = parseFloat(n.getAttribute('width') || 0), h = parseFloat(n.getAttribute('height') || 0);
    return w >= box.w * 0.9 && h >= box.h * 0.9;
  }
  function isPlate(n) {
    return n && (n.classList && n.classList.contains('lamp73-plate') ||
      (n.getAttribute && (n.getAttribute('class') || '').indexOf('lamp73-plate') >= 0));
  }
  function overlayHost(svg) {
    var g = svg.querySelector('g[data-il-kind]');
    return g || svg;
  }
  function overlayBox(svg, host, box) {
    if (host && host !== svg) return { x: 0, y: 0, w: 200, h: 200 };
    return box;
  }
  function findPupils(svg, box) {
    var out = [], nodes = svg.querySelectorAll('circle'), i, c, fill, r, cx, cy;
    for (i = 0; i < nodes.length; i++) {
      c = nodes[i];
      fill = (c.getAttribute('fill') || '').toLowerCase();
      if (fill !== '#72583f') continue;
      r = parseFloat(c.getAttribute('r') || 0);
      if (r < 3.5 || r > 8) continue;
      cx = parseFloat(c.getAttribute('cx') || 0);
      cy = parseFloat(c.getAttribute('cy') || 0);
      if (cy > box.h * 0.85) continue;
      out.push({ el: c, cx: cx, cy: cy, r: r });
    }
    out.sort(function (a, b) { return a.cx - b.cx || a.cy - b.cy; });
    if (out.length > 2) out = out.slice(0, 2);
    return out;
  }
  function lidColor(kind) {
    /* Bee face is warm honey; pale cream lids read as stickers on it. */
    if (kind === 'bee') return '#E0B15C';
    return LID;
  }
  function pupilParent(pupils) {
    /* Pupils live in the head group (e.g. translate(0 56)). Lids must
       share that transform, or they land on the shell with the eyes open. */
    if (!pupils.length) return null;
    var n = pupils[0].el.parentNode, i, ok;
    while (n) {
      ok = true;
      for (i = 0; i < pupils.length; i++) {
        if (!n.contains(pupils[i].el)) { ok = false; break; }
      }
      if (ok) return n;
      n = n.parentNode;
    }
    return pupils[0].el.parentNode;
  }
  function addLids(parent, pupils, color) {
    if (!pupils.length || !parent) return null;
    var g = elNS('g', { 'class': 'cm-lids', 'pointer-events': 'none', 'aria-hidden': 'true' });
    var lids = [], i, p, lid, fill = color || LID;
    for (i = 0; i < pupils.length; i++) {
      p = pupils[i];
      lid = elNS('ellipse', {
        'class': 'cm-lid',
        cx: String(p.cx),
        cy: String(p.cy - p.r * 0.15),
        rx: String(p.r * 1.4),
        ry: String(p.r * 1.15),
        fill: fill,
        opacity: '0'
      });
      g.appendChild(lid);
      lids.push({ el: lid, p: p });
    }
    parent.appendChild(g);
    return lids;
  }
  function findHead(svg) {
    var hook = svg.querySelector('[data-cm="head"]');
    if (hook) return hook;
    var gs = svg.querySelectorAll('g'), i, t, html;
    for (i = 0; i < gs.length; i++) {
      t = gs[i].getAttribute('transform') || '';
      html = gs[i].innerHTML || '';
      if (/translate\(\s*0\s+56\s*\)/.test(t) &&
        (html.indexOf('tgK') >= 0 || html.indexOf('tghc') >= 0 ||
         html.indexOf('twK') >= 0 || html.indexOf('twhc') >= 0 ||
         /id="[^"]*t[gw](K|hc)"/.test(html))) return gs[i];
    }
    return null;
  }
  function findFrond(svg) {
    var hook = svg.querySelector('[data-cm="frond"]');
    if (hook) return hook;
    return svg.querySelector('g.il-p');
  }
  function findWings(svg) {
    var hook = svg.querySelector('[data-cm="wings"]');
    if (hook) return hook;
    return svg.querySelector('#bgwl, [id$="wl"]');
  }
  function findOrb(svg) {
    var hook = svg.querySelector('[data-cm="orb"], circle.il-accent, .il-c');
    if (hook) return hook;
    return svg.querySelector('circle.il-accent');
  }
  function findRings(svg) {
    var hook = svg.querySelector('[data-cm="rings"]');
    if (hook) return hook;
    var gs = svg.querySelectorAll('g'), i, html, circ;
    for (i = 0; i < gs.length; i++) {
      html = gs[i].innerHTML || '';
      if ((html.indexOf('tgsc') >= 0 || html.indexOf('twsc') >= 0) && gs[i].querySelector('circle')) return gs[i];
    }
    circ = svg.querySelector('g[clip-path*="tgsc"]');
    return circ;
  }
  function readSyncK() {
    try {
      if (root.LampBreathing && typeof LampBreathing.isRunning === 'function' && LampBreathing.isRunning()) {
        var el = document.querySelector('.lb128-root, #lb128root, [data-lb-phase]') || document.documentElement;
        var v = getComputedStyle(el).getPropertyValue('--lb-k');
        if (v !== '') {
          var n = parseFloat(v);
          if (!isNaN(n)) return n;
        }
      }
    } catch (e) {}
    return null;
  }
  function localBreath(t, period, phase) {
    var u = ((t / period) + phase) % 1;
    if (u < 0) u += 1;
    return ease01(u < 0.5 ? u * 2 : 2 - u * 2);
  }
  function blinkAmt(t, inst) {
    /* Deterministic, staggered 8–14 s. Close ~0.22 s. */
    var span = 8 + hash01(inst.kind + 'b') * 6;
    var off = hash01(inst.kind + 'o') * span;
    var x = (t - off) % span;
    if (x < 0) x += span;
    var d = 0.22;
    if (x > d) return 0;
    var u = x / d;
    if (u < 0.45) return ease01(u / 0.45);
    return 1 - ease01((u - 0.45) / 0.55);
  }
  function applyInst(inst, t) {
    var k, sync, scale, bob, rot, glow, lid, i, item, amp, ox, oy, gx, gu, rr, ro, headY;
    if (!inst.svg || inst.reduced) return;
    sync = inst.syncBreath ? readSyncK() : null;
    k = sync != null ? sync : localBreath(t, inst.period, inst.phase);
    k = settle(k);
    amp = inst.amp;
    scale = 1 + amp * k;
    bob = inst.kind === 'bee' ? (-2.2 * (0.5 - 0.5 * Math.cos((t / 6.2 + inst.phase) * Math.PI * 2))) : 0;
    /* Dragon: delayed follow-through rotation, crest and tail lag the chest by a moment. */
    rot = 0;
    if (inst.kind === 'dragon') {
      rot = 0.55 * settle(sync != null ? sync : localBreath(t - 0.28, inst.period, inst.phase));
    }
    if (inst.body) {
      ox = inst.originX; oy = inst.originY;
      inst.body.setAttribute('transform',
        'translate(' + ox + ' ' + oy + ') rotate(' + rot.toFixed(3) + ') scale(' +
        scale.toFixed(4) + ') translate(' + (-ox) + ' ' + (-oy) + ')' +
        (bob ? ' translate(0 ' + bob.toFixed(2) + ')' : ''));
    }
    if (inst.glows) {
      for (i = 0; i < inst.glows.length; i++) {
        /* Keep each glow's own designed opacity; pulse it gently (never a flash). */
        glow = inst.glowBases[i] * (0.86 + 0.14 * k);
        inst.glows[i].setAttribute('opacity', glow.toFixed(3));
      }
    }
    if (inst.lids && !inst.hasWiseBlink) {
      lid = blinkAmt(t, inst);
      for (i = 0; i < inst.lids.length; i++) inst.lids[i].el.setAttribute('opacity', (lid * 0.96).toFixed(3));
    }
    if (inst.head) {
      headY = -3.2 * k;
      inst.head.setAttribute('transform', inst.headBase + (inst.headBase ? ' ' : '') + 'translate(0 ' + headY.toFixed(2) + ')');
    }
    if (inst.frond) {
      inst.frond.setAttribute('transform',
        inst.frondBase + (inst.frondBase ? ' ' : '') +
        'translate(' + inst.frondOx + ' ' + inst.frondOy + ') rotate(' +
        (1.4 * Math.sin((t / 5.5 + inst.phase) * Math.PI * 2) + 0.5 * k).toFixed(3) +
        ') translate(' + (-inst.frondOx) + ' ' + (-inst.frondOy) + ')');
    }
    if (inst.orb) {
      inst.orb.setAttribute('opacity', (0.86 + 0.14 * k).toFixed(3));
      if (inst.orbG) {
        inst.orbG.setAttribute('transform',
          'translate(' + inst.orbX + ' ' + inst.orbY + ') scale(' + (1 + 0.06 * k).toFixed(4) +
          ') translate(' + (-inst.orbX) + ' ' + (-inst.orbY) + ')');
      }
    }
    if (inst.glint) {
      gu = ((t / 8) + inst.phase) % 1;
      if (gu < 0) gu += 1;
      gx = inst.glintX0 + (inst.glintX1 - inst.glintX0) * ease01(gu);
      inst.glint.setAttribute('transform', 'translate(' + gx.toFixed(1) + ' ' + inst.glintY + ')');
      inst.glint.setAttribute('opacity', (0.45 * Math.sin(Math.PI * gu)).toFixed(3));
    }
    if (inst.rings) {
      /* One outward ripple every 8 s, 1.6 s travel, only one ring visible at a time. */
      var cycle = 8, dur = 1.6;
      var u = (t + inst.phase * cycle) % cycle;
      if (u < 0) u += cycle;
      for (i = 0; i < inst.rings.length; i++) {
        item = inst.rings[i];
        var uu = u - i * 0.55;
        if (uu < 0 || uu > dur) {
          item.setAttribute('opacity', '0');
          continue;
        }
        ro = uu / dur;
        rr = item._r0 + (item._r1 - item._r0) * ro; /* Pi: linear, constant speed like real ripples */
        item.setAttribute('r', rr.toFixed(2));
        item.setAttribute('opacity', (0.75 * (1 - ease01(ro))).toFixed(3));
      }
    }
  }
  function tick() {
    raf = 0;
    if (!instances.length) return;
    if (hidden && forcedTime == null) {
      raf = requestAnimationFrame(tick);
      return;
    }
    var t = now(), i;
    for (i = 0; i < instances.length; i++) applyInst(instances[i], t);
    if (forcedTime == null) raf = requestAnimationFrame(tick);
  }
  function startLoop() {
    if (raf || forcedTime != null) return;
    raf = requestAnimationFrame(tick);
  }

  function attach(el, opt) {
    opt = opt || {};
    if (!el) return null;
    var existing = instOf(el);
    if (existing) return existing.api;
    injectCss();
    hookVisibility();
    var svg = svgOf(el);
    if (!svg) return null;
    var box = vb(svg);
    var kind = kindOf(el, svg, opt);
    var reduced = opt.reduced != null ? !!opt.reduced : prefersReduced();
    var ink = svg.querySelector('.lamp73-ink') || svg;
    var body, originX, originY, glows, lids, pupils, head, frond, wings, orb, orbG, ringsG, glint, ringEls, i, c, defs, lg;
    var inst;

    svg.classList.add('cm-drive');
    originX = box.x + box.w * 0.5;
    originY = box.y + box.h * 0.88;
    if (!reduced) {
      var existingBody = ink.querySelector && ink.querySelector('g.cm-body');
      if (existingBody) {
        body = existingBody;
      } else if (ink === svg) {
        body = wrapChildren(svg, 'cm-body', function (n) { return isBgRect(n, box) || isPlate(n); });
      } else {
        body = wrapChildren(ink, 'cm-body', function (n) { return isPlate(n); });
      }
    }

    glows = Array.prototype.slice.call(svg.querySelectorAll('.il-h, .il-c'));
    var glowBases = glows.map(function (n) {
      var a = n.getAttribute('opacity');
      return a == null || a === '' ? 1 : parseFloat(a);
    });

    inst = {
      id: ++uid,
      el: el,
      svg: svg,
      kind: kind,
      reduced: reduced,
      syncBreath: opt.syncBreath !== false,
      period: (opt.period > 0 ? opt.period : 5),
      amp: (opt.amp > 0 ? opt.amp : 0.02),
      phase: hash01(kind + uid) * 0.35,
      body: body || null,
      originX: originX,
      originY: originY,
      glows: glows,
      glowBases: glowBases,
      lids: null,
      hasWiseBlink: !!(svg.querySelector('.il-wo') || svg.querySelector('.il-wc')),
      head: null,
      headBase: '',
      frond: null,
      frondBase: '',
      frondOx: originX,
      frondOy: originY * 0.7,
      orb: null,
      orbG: null,
      orbX: originX,
      orbY: originY * 0.7,
      glint: null,
      glintX0: box.x + box.w * 0.22,
      glintX1: box.x + box.w * 0.78,
      glintY: box.y + box.h * 0.58,
      rings: null
    };
    if (inst.period < 4) inst.period = 4;
    if (inst.period > 6) inst.period = 6;
    if (inst.amp < 0.015) inst.amp = 0.015;
    if (inst.amp > 0.02) inst.amp = 0.02;

    var host = overlayHost(svg);
    var obox = overlayBox(svg, host, box);
    inst.host = host;
    inst.glintX0 = obox.x + obox.w * 0.22;
    inst.glintX1 = obox.x + obox.w * 0.78;
    inst.glintY = obox.y + obox.h * 0.58;

    if (!reduced) {
      pupils = findPupils(svg, obox);
      if (pupils.length && !inst.hasWiseBlink) {
        inst.lids = addLids(pupilParent(pupils) || host, pupils, lidColor(kind));
      }

      if (kind === 'turtle') {
        head = findHead(svg);
        if (head) {
          inst.head = head;
          inst.headBase = head.getAttribute('transform') || '';
        }
        ringsG = findRings(svg);
        inst.rings = [];
        var s = obox.w / 200;
        var cx = obox.x + obox.w * 0.5, cy = obox.y + obox.h * 0.69;
        var outerR = 0;
        if (ringsG) {
          var circs = ringsG.querySelectorAll('circle'), pick = null, j, rr;
          for (j = 0; j < circs.length; j++) {
            rr = parseFloat(circs[j].getAttribute('r') || 0);
            /* Mid-size gold shell rings, not the big ground-glow halo (r~80). */
            if (rr >= 30 && rr <= 70) {
              if (rr > outerR) { outerR = rr; pick = circs[j]; }
            }
          }
          if (!pick && circs.length) pick = circs[0];
          if (pick) {
            cx = parseFloat(pick.getAttribute('cx') || cx);
            cy = parseFloat(pick.getAttribute('cy') || cy);
          }
        }
        /* Start just outside the shell pattern and drift out, so the
           ripple is not a second copy of the existing gold scute rings. */
        var r0 = (outerR > 0 ? outerR + 12 : 76) * s;
        var r1 = r0 + 52 * s;
        var rg = elNS('g', { 'class': 'cm-rings', 'pointer-events': 'none', fill: 'none', 'stroke': '#EEC05A', 'stroke-width': String(3.4 * s), 'stroke-linecap': 'round', 'aria-hidden': 'true' });
        for (i = 0; i < 1; i++) {
          c = elNS('circle', { 'class': 'cm-ring', cx: String(cx), cy: String(cy), r: String(r0), opacity: '0' });
          c._r0 = r0; c._r1 = r1;
          rg.appendChild(c);
          inst.rings.push(c);
        }
        host.appendChild(rg);
      }

      if (kind === 'bee') {
        wings = findWings(svg);
        defs = svg.querySelector('defs');
        if (!defs) { defs = elNS('defs', {}); svg.insertBefore(defs, svg.firstChild); }
        lg = elNS('linearGradient', { id: 'cm-glint-' + inst.id, x1: '0', y1: '0', x2: '1', y2: '0' });
        lg.appendChild(elNS('stop', { offset: '0', 'stop-color': GOLD, 'stop-opacity': '0' }));
        lg.appendChild(elNS('stop', { offset: '0.5', 'stop-color': '#FFF6D8', 'stop-opacity': '0.85' }));
        lg.appendChild(elNS('stop', { offset: '1', 'stop-color': GOLD, 'stop-opacity': '0' }));
        defs.appendChild(lg);
        glint = elNS('ellipse', {
          'class': 'cm-glint',
          cx: '0', cy: '0',
          rx: String(obox.w * 0.18),
          ry: String(obox.h * 0.08),
          fill: 'url(#cm-glint-' + inst.id + ')',
          opacity: '0',
          'pointer-events': 'none'
        });
        inst.glintY = wings ? (obox.y + obox.h * 0.59) : (obox.y + obox.h * 0.58);
        host.appendChild(glint);
        inst.glint = glint;
      }

      if (kind === 'fern') {
        frond = findFrond(svg);
        if (frond) {
          inst.frond = frond;
          inst.frondBase = frond.getAttribute('transform') || '';
          inst.frondOx = 102 * (obox.w / 200) + obox.x;
          inst.frondOy = 104 * (obox.h / 200) + obox.y;
        }
      }

      if (kind === 'dragon') {
        orb = findOrb(svg);
        if (orb) {
          inst.orb = orb;
          inst.orbX = parseFloat(orb.getAttribute('cx') || originX);
          inst.orbY = parseFloat(orb.getAttribute('cy') || originY * 0.75);
          orbG = elNS('g', { 'class': 'cm-orb' });
          orb.parentNode.insertBefore(orbG, orb);
          orbG.appendChild(orb);
          inst.orbG = orbG;
        }
      }
    }

    inst.api = {
      el: el,
      kind: kind,
      detach: function () { detach(el); }
    };
    instances.push(inst);
    el.setAttribute && el.setAttribute('data-cm-on', '1');
    applyInst(inst, now());
    if (!reduced) startLoop();
    return inst.api;
  }

  function instOf(el) {
    var i;
    for (i = 0; i < instances.length; i++) if (instances[i].el === el || instances[i].svg === el) return instances[i];
    return null;
  }

  function cleanup(inst) {
    var svg = inst.svg, i;
    if (!svg) return;
    svg.classList.remove('cm-drive', 'cm-paused');
    if (inst.body && inst.body.parentNode) {
      inst.body.setAttribute('transform', '');
      if (inst.body.classList && inst.body.classList.contains('cm-body')) {
        var parent = inst.body.parentNode, kid;
        while (inst.body.firstChild) {
          kid = inst.body.firstChild;
          parent.insertBefore(kid, inst.body);
        }
        parent.removeChild(inst.body);
      }
    }
    if (inst.head) inst.head.setAttribute('transform', inst.headBase || '');
    if (inst.frond) inst.frond.setAttribute('transform', inst.frondBase || '');
    var extras = svg.querySelectorAll('.cm-lids, .cm-rings, .cm-glint, #cm-glint-' + inst.id);
    Array.prototype.forEach.call(extras, function (n) { if (n && n.parentNode) n.parentNode.removeChild(n); });
    if (inst.orbG && inst.orb && inst.orbG.parentNode) {
      inst.orbG.parentNode.insertBefore(inst.orb, inst.orbG);
      inst.orbG.parentNode.removeChild(inst.orbG);
      inst.orb.removeAttribute('opacity');
    }
    if (inst.glows) {
      for (i = 0; i < inst.glows.length; i++) {
        if (inst.glowBases[i] === 1) inst.glows[i].removeAttribute('opacity');
        else inst.glows[i].setAttribute('opacity', String(inst.glowBases[i]));
      }
    }
    if (inst.el && inst.el.removeAttribute) inst.el.removeAttribute('data-cm-on');
  }

  function detach(el) {
    var inst = instOf(el), i;
    if (!inst) return;
    cleanup(inst);
    i = instances.indexOf(inst);
    if (i >= 0) instances.splice(i, 1);
    if (!instances.length && raf) { /* loop exits next tick when empty */ }
  }
  function detachAll() {
    while (instances.length) detach(instances[0].el);
  }
  function prune(liveEls) {
    var keep = [], i, inst;
    if (liveEls) for (i = 0; i < liveEls.length; i++) keep.push(liveEls[i]);
    for (i = instances.length - 1; i >= 0; i--) {
      inst = instances[i];
      if (keep.indexOf(inst.el) < 0) detach(inst.el);
    }
  }
  function attachAll(rootEl, opt) {
    var host = rootEl || document;
    var nodes = host.querySelectorAll('.lamp73-figure, svg[data-il-kind], [data-cm-kind], svg.cm-art, [data-cm-host]');
    var out = [], i;
    for (i = 0; i < nodes.length; i++) out.push(attach(nodes[i], opt));
    return out;
  }
  function seekAll(t) {
    forcedTime = t;
    if (raf) { try { cancelAnimationFrame(raf); } catch (e) {} raf = 0; }
    var i;
    for (i = 0; i < instances.length; i++) applyInst(instances[i], t);
  }
  function play() {
    forcedTime = null;
    startLoop();
  }

  var API = {
    attach: attach,
    detach: detach,
    detachAll: detachAll,
    prune: prune,
    attachAll: attachAll,
    seekAll: seekAll,
    play: play,
    reduced: prefersReduced,
    instances: function () { return instances.length; },
    version: 1
  };
  root.CompanionMotion = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof self !== 'undefined' ? self : this);

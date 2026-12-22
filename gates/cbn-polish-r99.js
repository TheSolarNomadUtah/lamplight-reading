#!/usr/bin/env node
/* Gate: cbn-polish-r99.js (r99). Tab-switch + screen-switch + Find Next + zoom-hint overlap + first-colour contrast.
   Run under: flock /tmp/lamplight-browser.lock node gates/cbn-polish-r99.js. Unique env names CBN99_*. */
const { chromium } = require(process.env.CBN99_PW || '/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core');
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = process.env.CBN99_ROOT || process.cwd();
const MINC = +(process.env.CBN99_MIN_CHECKS || 150);
const ONLY99 = process.env.CBN99_FILTER || '';
let pass = 0, fail = 0; const fails = [];
function check(name, ok, detail) {
  if (ok) pass++; else { fail++; const m = name + (detail !== undefined ? ' :: ' + JSON.stringify(detail).slice(0, 300) : ''); fails.push(m); console.log('FAIL:', m); }
}
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.opus': 'audio/opus', '.webmanifest': 'application/manifest+json' };
function startServer() { return new Promise(res => { const srv = http.createServer((req, rs) => { const u = new URL(req.url, 'http://127.0.0.1'); let rel = decodeURIComponent(u.pathname); if (rel === '/') rel = '/index.html'; const fp = path.join(ROOT, rel); if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) { rs.writeHead(404); rs.end('nf'); return; } rs.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream' }); fs.createReadStream(fp).pipe(rs); }); srv.listen(0, '127.0.0.1', () => res({ srv, base: 'http://127.0.0.1:' + srv.address().port })); }); }
function seed(theme, lang) { return "(()=>{try{localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_whatsnew101','1');localStorage.setItem('lamp_v181_cleared','1');localStorage.setItem('lamp_look',JSON.stringify({theme:'" + theme + "'}));localStorage.setItem('lamp_theme','" + theme + "');localStorage.setItem('lamp_lang_device','" + lang + "');}catch(e){}})()"; }
const errs = [], outs = [], bads = [];
let browser, base;
async function session(w, h, theme, lang, tag) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 700, serviceWorkers: 'block', locale: lang === 'es' ? 'es-ES' : 'en-US' });
  await ctx.route(u => { try { const x = new URL(u); const bad = x.protocol.startsWith('http') && x.hostname !== '127.0.0.1'; if (bad) outs.push(tag + ' ' + u); return bad; } catch (e) { return false; } }, r => r.abort());
  await ctx.addInitScript(seed(theme, lang));
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push(tag + ': ' + String(e).slice(0, 200)));
  page.on('console', m => { if (m.type() === 'error') errs.push(tag + ' console: ' + m.text().slice(0, 200)); });
  page.on('response', r => { if (r.status() >= 400) bads.push(tag + ' ' + r.status() + ' ' + r.url()); });
  await page.goto(base + '/index.html');
  await page.waitForFunction(() => typeof show === 'function' && typeof LAMP_CBN224 === 'object', { timeout: 60000 });
  await page.waitForTimeout(900);
  return { ctx, page };
}
const ST = p => p.evaluate(() => LAMP_CBN224.getState());
async function openMode(p, mode, board) {
  await p.evaluate(() => { LAMP_CBN224.open(); });
  await p.waitForSelector('#cbn224Cv', { timeout: 5000 });
  await p.waitForTimeout(300);
  await p.click('#cbn224 [data-cbn-mode="' + mode + '"]');
  await p.waitForTimeout(250);
  if (board) { await p.click('#cbn224 [data-cbn-board="' + board + '"]'); await p.waitForTimeout(250); }
}
async function canvasHash(p) { return p.evaluate(() => { const cv = document.getElementById('cbn224Cv'); const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let h = 0; for (let i = 0; i < d.length; i += 7) h = (h * 31 + d[i]) | 0; return h; }); }
async function geom(p) { return p.evaluate(() => { const stg = document.getElementById('cbn224Stage'); if (stg && stg.scrollIntoView) stg.scrollIntoView({ block: 'center' }); const r = document.getElementById('cbn224Cv').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }); }
function finiteView(st) { return st.view && isFinite(st.view.s) && isFinite(st.view.x) && isFinite(st.view.y) && st.view.s > 0; }

/* Simulate a real tab hide: override document.hidden/visibilityState, fire visibilitychange + blur / then restore + focus */
async function fakeHide(p) {
  await p.evaluate(() => {
    window.__vis = true;
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
    document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('blur'));
  });
}
async function fakeShow(p) {
  await p.evaluate(() => {
    delete document.hidden; delete document.visibilityState;
    document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('focus')); window.dispatchEvent(new Event('pageshow'));
  });
}
async function realTabSwitch(ctx, p) {
  const p2 = await ctx.newPage();
  await p2.goto('about:blank'); await p2.bringToFront(); await p2.waitForTimeout(1300);
  const hiddenSeen = await p.evaluate(() => document.visibilityState);
  await p.bringToFront(); await p.waitForTimeout(500);
  await p2.close();
  return hiddenSeen;
}

async function usable(p, tag, opts) {
  opts = opts || {};
  const st0 = await ST(p);
  check(tag + ': still open after return', st0.open === true, { open: st0.open });
  check(tag + ': view finite after return', finiteView(st0), st0.view);
  /* shimmer / raf alive: canvas pixels must change over time (non-reduced motion) */
  const h1 = await canvasHash(p); await p.waitForTimeout(420); const h2 = await canvasHash(p);
  check(tag + ': animation loop alive (shimmer changes pixels)', h1 !== h2, { h1, h2 });
  const g = await geom(p);
  check(tag + ': canvas has real size', g.w > 100 && g.h > 100, g);
  /* Fit then Find Next */
  await p.click('#cbn224 [data-cbn-act="fit"]'); await p.waitForTimeout(500);
  const sFit = (await ST(p)).view.s;
  await p.click('#cbn224 [data-cbn-act="hint"]'); await p.waitForTimeout(900);
  const st1 = await ST(p);
  check(tag + ': Find Next zooms in', st1.view.s > sFit * 1.15, { sFit, s: st1.view.s });
  const idx = await p.evaluate(() => LAMP_CBN224.firstPieceOf(LAMP_CBN224.getState().active, true));
  const pt = await p.evaluate(i => LAMP_CBN224.boardPointFor(i), idx);
  check(tag + ': Find Next brings an unpainted piece of the active chip into view', pt && pt.sx > 4 && pt.sx < g.w - 4 && pt.sy > 4 && pt.sy < g.h - 4, { pt, g });
  /* painting works: click the piece */
  const g2 = await geom(p);
  const d0 = (await ST(p)).done;
  await p.mouse.move(g2.x + pt.sx, g2.y + pt.sy); await p.mouse.down(); await p.mouse.move(g2.x + pt.sx + 3, g2.y + pt.sy + 3, { steps: 4 }); await p.mouse.up();
  await p.waitForTimeout(200);
  const d1 = (await ST(p)).done;
  check(tag + ': painting works after return', d1 > d0, { d0, d1 });
  /* chip switch */
  await p.click('#cbn224 [data-cbn-col="4"]'); await p.waitForTimeout(150);
  const on = await p.evaluate(() => { const c = document.querySelector('#cbn224 .cbn-chip.on'); return c ? +c.getAttribute('data-cbn-col') : -1; });
  check(tag + ': chip switch works', on === 4 && (await ST(p)).active === 4, on);
  /* zoom in / out */
  const sA = (await ST(p)).view.s;
  await p.click('#cbn224 [data-cbn-act="zin"]'); await p.waitForTimeout(450);
  const sB = (await ST(p)).view.s;
  await p.click('#cbn224 [data-cbn-act="zout"]'); await p.waitForTimeout(450);
  const sC = (await ST(p)).view.s;
  check(tag + ': zoom + / - works', sB > sA * 1.1 && sC < sB * 0.9, { sA, sB, sC });
  /* pan tool */
  await p.click('#cbn224 [data-cbn-act="zin"]'); await p.click('#cbn224 [data-cbn-act="zin"]'); await p.waitForTimeout(450);
  await p.click('#cbn224 [data-cbn-tool="pan"]');
  const x0 = (await ST(p)).view.x;
  const g3 = await geom(p);
  await p.mouse.move(g3.x + g3.w / 2, g3.y + g3.h / 2); await p.mouse.down(); await p.mouse.move(g3.x + g3.w / 2 - 70, g3.y + g3.h / 2 - 20, { steps: 6 }); await p.mouse.up();
  await p.waitForTimeout(450);
  const x1 = (await ST(p)).view.x;
  check(tag + ': pan works', Math.abs(x1 - x0) > 15, { x0, x1 });
  await p.click('#cbn224 [data-cbn-tool="paint"]');
  await p.click('#cbn224 [data-cbn-act="fit"]'); await p.waitForTimeout(450);
  const stF = await ST(p);
  check(tag + ': view finite at the end', finiteView(stF), stF.view);
}

async function stuckPointerCheck(p, tag) {
  /* a touch pointer went down and the tab/window was switched before pointerup: nothing may stay stuck */
  await p.evaluate(() => {
    const cv = document.getElementById('cbn224Cv'); const r = cv.getBoundingClientRect();
    cv.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 41, pointerType: 'touch', isPrimary: true, clientX: r.left + 60, clientY: r.top + 60, bubbles: true, button: 0 }));
  });
  await fakeHide(p); await p.waitForTimeout(300); await fakeShow(p); await p.waitForTimeout(300);
  await p.click('#cbn224 [data-cbn-act="fit"]'); await p.waitForTimeout(400);
  await p.click('#cbn224 [data-cbn-act="hint"]'); await p.waitForTimeout(700);
  const idx = await p.evaluate(() => LAMP_CBN224.firstPieceOf(LAMP_CBN224.getState().active, true));
  const pt = await p.evaluate(i => LAMP_CBN224.boardPointFor(i), idx);
  const g = await geom(p); const d0 = (await ST(p)).done;
  await p.mouse.move(g.x + pt.sx, g.y + pt.sy); await p.mouse.down(); await p.mouse.move(g.x + pt.sx + 2, g.y + pt.sy + 2, { steps: 3 }); await p.mouse.up(); await p.waitForTimeout(200);
  check(tag + ': stale pointer from before tab switch does not block painting (no phantom pinch)', (await ST(p)).done > d0, { d0 });
}

async function run() {
  const { srv, base: b } = await startServer(); base = b;
  browser = await chromium.launch({ headless: true, executablePath: process.env.CBN99_CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  try {
    const PARTS = process.env.CBN99_PARTS || 'ABC';
    if (PARTS.indexOf('A') >= 0) {
    /* ---- A. tab switch / window switch / screen switch, all three modes ---- */
    const modes = [['glass', 'glass_rose'], ['art', 'art_owl'], ['fractal', 'frac_spiral']];
    for (const theme of ['warm', 'dark']) {
      const lang = theme === 'warm' ? 'en' : 'es';
      const S = await session(theme === 'warm' ? 1000 : 390, theme === 'warm' ? 800 : 844, theme, lang, 'tabs-' + theme);
      const p = S.page;
      for (const [mode, board] of modes) {
        const t = 'tab-' + theme + '-' + mode;
        await openMode(p, mode, board);
        await usable(p, t + ' baseline', {});
        /* (b) real second tab */
        await openMode(p, mode, board);
        const vs = await realTabSwitch(S.ctx, p);
        await usable(p, t + ' real-2nd-tab(' + vs + ')', {});
        /* synthetic hidden / blur / focus / pageshow (always runs: headless may not flip visibility) */
        await openMode(p, mode, board);
        await fakeHide(p); await p.waitForTimeout(1200); await fakeShow(p); await p.waitForTimeout(400);
        await usable(p, t + ' visibilitychange+blur+focus', {});
        /* hide while a drag is in progress, return, window blur alone */
        await openMode(p, mode, board);
        await p.evaluate(() => { window.dispatchEvent(new Event('blur')); }); await p.waitForTimeout(500);
        await p.evaluate(() => { window.dispatchEvent(new Event('focus')); }); await p.waitForTimeout(300);
        await usable(p, t + ' blur-only', {});
        /* pagehide + bfcache style pageshow */
        await openMode(p, mode, board);
        await p.evaluate(() => { window.dispatchEvent(new Event('pagehide')); }); await p.waitForTimeout(300);
        await p.evaluate(() => { window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })); }); await p.waitForTimeout(400);
        await usable(p, t + ' pagehide/pageshow(persisted)', {});
        /* (c) other Lamplight screens and back */
        for (const scr of ['hub', 'paint', 'patterns']) {
          await openMode(p, mode, board);
          await p.evaluate(s => { show(s); }, scr); await p.waitForTimeout(500);
          const isCbnHidden = await p.evaluate(() => { const e = document.getElementById('cbn224'); return !e || e.classList.contains('hidden') || getComputedStyle(e).display === 'none'; });
          check(t + ' leaving to ' + scr + ' hides Color by Number', isCbnHidden);
          await p.evaluate(() => { show('cbn224'); }); await p.waitForTimeout(600);
          await usable(p, t + ' returned from ' + scr, {});
        }
        /* via hub tile */
        await p.evaluate(() => { show('hub'); }); await p.waitForTimeout(400);
        await p.click('#hub [data-cbn224="1"]'); await p.waitForTimeout(500);
        await usable(p, t + ' reopened from hub tile', {});
        await stuckPointerCheck(p, t);
      }
      /* hidden-then-leave-then-return: tab hidden while on CBN, user navigates elsewhere, returns later */
      await openMode(p, 'art', 'art_owl');
      await fakeHide(p); await p.waitForTimeout(200); await fakeShow(p);
      await p.evaluate(() => { show('hub'); }); await p.waitForTimeout(300);
      await p.evaluate(() => { show('cbn224'); }); await p.waitForTimeout(500);
      await usable(p, 'tab-' + theme + ' hide->leave->return', {});
      await S.ctx.close();
    }
    }
    if (PARTS.indexOf('B') >= 0) {
    /* ---- B. zoom hint never overlaps the canvas ---- */
    for (const [w, h] of [[320, 640], [390, 844], [1280, 800]]) {
      for (const lang of ['en', 'es']) {
        const S = await session(w, h, lang === 'en' ? 'warm' : 'dark', lang, 'hint-' + w + lang);
        const p = S.page;
        for (const [mode, board] of [['art', 'art_campfire'], ['fractal', 'frac_seahorse'], ['fractal', 'frac_starburst'], ['glass', 'glass_owl']]) {
          const tag = 'hint ' + w + ' ' + lang + ' ' + board;
          await openMode(p, mode, board);
          await p.waitForTimeout(300);
          const r = await p.evaluate(() => {
            const cue = document.getElementById('cbn224ZoomCue'); const cv = document.getElementById('cbn224Cv');
            if (!cue) return { exists: false };
            const cs = getComputedStyle(cue); const a = cue.getBoundingClientRect(), c = cv.getBoundingClientRect();
            const visible = !cue.classList.contains('hidden') && cs.visibility !== 'hidden' && cs.display !== 'none' && a.width > 0;
            const ov = !(a.right <= c.left || a.left >= c.right || a.bottom <= c.top || a.top >= c.bottom);
            return { exists: true, visible, overlap: ov, inCanvas: cv.parentNode.contains(cue) , text: cue.textContent, a: [a.left, a.top, a.right, a.bottom].map(Math.round), c: [c.left, c.top, c.right, c.bottom].map(Math.round), vw: innerWidth, overflow: document.documentElement.scrollWidth > innerWidth + 2, inView: a.left >= -0.5 && a.right <= innerWidth + 0.5 };
          });
          if (mode === 'glass') {
            check(tag + ': hint not shown on Stained Glass', !r.exists || !r.visible, r);
          } else {
            check(tag + ': hint visible at fit zoom', r.exists && r.visible, r);
            check(tag + ': hint box has ZERO overlap with canvas', r.exists && !r.overlap, r);
            check(tag + ': hint is not inside the canvas stage', r.exists && !r.inCanvas, r);
            check(tag + ': hint text correct for language', r.exists && r.text === (lang === 'es' ? 'Pellizca o toca + para acercar' : 'Pinch or tap + to zoom in'), r.text);
            check(tag + ': hint stays inside viewport, no horizontal overflow', r.inView && !r.overflow, r);
            for (let k = 0; k < 4; k++) { await p.click('#cbn224 [data-cbn-act="zin"]'); }
            await p.waitForTimeout(600);
            const hid = await p.evaluate(() => { const cue = document.getElementById('cbn224ZoomCue'); if (!cue) return true; const cs = getComputedStyle(cue); return cue.classList.contains('hidden') || cs.visibility === 'hidden'; });
            check(tag + ': hint hides once zoomed in', hid);
            const stz = await ST(p);
            check(tag + ': labels drawn when zoomed', stz.drawnLabels > 0, stz.drawnLabels);
            await p.click('#cbn224 [data-cbn-act="fit"]'); await p.waitForTimeout(500);
          }
        }
        await S.ctx.close();
      }
    }
    }
    if (PARTS.indexOf('C') >= 0) {
    /* ---- C. first colour on open is fun and high contrast on every board, both themes ---- */
    for (const theme of ['warm', 'dark']) {
      const S = await session(390, 844, theme, 'en', 'first-' + theme);
      const p = S.page;
      const boards = [['glass', 'glass_rose'], ['glass', 'glass_owl'], ['glass', 'glass_butterfly'], ['glass', 'glass_lighthouse'], ['art', 'art_owl'], ['art', 'art_campfire'], ['art', 'art_nook'], ['fractal', 'frac_seahorse'], ['fractal', 'frac_spiral'], ['fractal', 'frac_elephant'], ['fractal', 'frac_starburst']];
      for (const [mode, board] of boards) {
        await openMode(p, mode, board);
        const r = await p.evaluate(() => {
          function lum(h) { const n = parseInt(h.slice(1), 16); const f = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }; return 0.2126 * f(n >> 16 & 255) + 0.7152 * f(n >> 8 & 255) + 0.0722 * f(n & 255); }
          const st = LAMP_CBN224.getState(); const chip = document.querySelector('#cbn224 .cbn-chip.on');
          const bg = getComputedStyle(chip).backgroundColor.match(/\d+/g).map(Number);
          const hex = '#' + bg.slice(0, 3).map(x => ('0' + x.toString(16)).slice(-2)).join('');
          const rem = +chip.querySelector('small').textContent;
          const night = document.documentElement.getAttribute('data-look-theme') === 'dark';
          const base = night ? 0.038 : 0.85;   /* approx luminance of unpainted fill */
          const l = lum(hex); const ratio = (Math.max(l, base) + 0.05) / (Math.min(l, base) + 0.05);
          const counts = Array.prototype.map.call(document.querySelectorAll('#cbn224 .cbn-chip small'), x => x.textContent).join('/');
          return { active: st.active, hex, rem, ratio: +ratio.toFixed(2), night, counts };
        });
        console.log('  start chip', theme, board, JSON.stringify(r));
        check('first colour ' + theme + ' ' + board + ': starting chip is well populated', r.rem >= (board.indexOf('glass') === 0 ? 4 : 60), r);
        check('first colour ' + theme + ' ' + board + ': starting chip pops against the unpainted fill (>=' + (theme === 'dark' ? '2.6' : '2.0') + ':1)', r.ratio >= (theme === 'dark' ? 2.6 : 2.0), r);
      }
      await S.ctx.close();
    }
    }
  } finally {
    await browser.close(); srv.close();
  }
  check('0 page/console errors', errs.length === 0, errs.slice(0, 4));
  check('0 outside requests', outs.length === 0, outs.slice(0, 3));
  check('0 HTTP >= 400', bads.length === 0, bads.slice(0, 3));
  const total = pass + fail;
  check('ran at least ' + MINC + ' checks', total >= MINC, total);
  console.log('RESULT cbn-polish-r99: ' + pass + ' pass / ' + fail + ' fail (' + (pass + fail) + ' checks)');
  process.exit(fail ? 1 : 0);
}
run().catch(e => { console.log('FATAL', e); process.exit(2); });

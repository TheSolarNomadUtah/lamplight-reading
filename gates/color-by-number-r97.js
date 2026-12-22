#!/usr/bin/env node
/* Gate: color-by-number-r97.js (r97). Full Playwright verification + preview capture for Lamplight Color by Number.
   Run under: flock /tmp/lamplight-browser.lock. Unique env names CBN_*. */
const { chromium } = require(process.env.CBN_PW || '/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core');
const fs = require('fs');
const path = require('path');
const http = require('http');
const crypto = require('crypto');

const ROOT = process.env.CBN_ROOT || process.cwd();
const OUT = process.env.CBN_OUT || '/workspace/qa/cbn-r97b-previews';
const MINC = +(process.env.CBN_MIN_CHECKS || 105);
fs.mkdirSync(OUT, { recursive: true });

let pass = 0, fail = 0;
const fails = [];
function check(name, ok, detail) {
  if (ok) pass++;
  else {
    fail++;
    const msg = name + (detail !== undefined ? ' :: ' + JSON.stringify(detail).slice(0, 260) : '');
    fails.push(msg);
    console.log('FAIL:', msg);
  }
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
  '.opus': 'audio/opus',
  '.webmanifest': 'application/manifest+json'
};

function startServer() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const u = new URL(req.url, 'http://127.0.0.1');
      let rel = decodeURIComponent(u.pathname);
      if (rel === '/' || rel === '') rel = '/index.html';
      const fp = path.join(ROOT, rel);
      if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
        res.writeHead(404); res.end('Not found'); return;
      }
      const ext = path.extname(fp).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(fp).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, base: 'http://127.0.0.1:' + srv.address().port }));
  });
}

function md5File(rel) {
  return crypto.createHash('md5').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex');
}

function seedScript(theme, lang) {
  return "(()=>{try{" +
    "localStorage.setItem('o191','1');" +
    "localStorage.setItem('lamp_tour148','1');" +
    "localStorage.setItem('lamp_whatsnew101','1');" +
    "localStorage.setItem('lamp_v181_cleared','1');" +
    "localStorage.setItem('lamp_look',JSON.stringify({theme:'" + theme + "'}));" +
    "localStorage.setItem('lamp_theme','" + theme + "');" +
    "localStorage.setItem('lamp_lang_device','" + lang + "');" +
    "localStorage.setItem('lamp_sentinel_r97','keep-me');" +
    "}catch(e){}})()";
}

function runStaticChecks() {
  const prot = [
    ['lang/es.json', '11ff9789'],
    ['counting-lamp.js', 'e710a9b9'],
    ['cursive-hints.js', 'f55e347e'],
    ['paint-menu-v204.js', 'ed499eed'],
    ['tile-icons-v11.js', 'b0c87bc3']
  ];
  for (const [f, pref] of prot) {
    const h = md5File(f);
    check('protected:' + f, h.startsWith(pref), { got: h.slice(0, 8), want: pref });
  }
  check('v197.js exists', fs.existsSync(path.join(ROOT, 'v197.js')));

  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const cm = sw.match(/const C='([^']+)'/);
  const fm = sw.match(/const F=\[([^\]]+)\]/);
  const entries = fm ? fm[1].split(',').map(s => s.trim()).filter(Boolean) : [];
  check('sw.js cache name (lamplight-v204r + digits only)', cm && /^lamplight-v204r[0-9]+$/.test(cm[1]), cm && cm[1]);
  check('sw.js precache count 511', entries.length === 511, entries.length);
  check('sw.js precaches color-by-number-v224.js', entries.some(e => e.includes('color-by-number-v224.js')));

  for (const mf of ['offline.json', 'offline-opus.json']) {
    const j = JSON.parse(fs.readFileSync(path.join(ROOT, mf), 'utf8'));
    check(mf + ' < 20MiB', j.bytes < 20971520, j.bytes);
    check(mf + ' includes cbn', j.files.some(([k]) => k === 'color-by-number-v224.js'));
    check(mf + ' excludes gates/ and es-drafts*', !j.files.some(([k]) => /^gates\//.test(k) || /^es-drafts/.test(k)));
  }

  const src = fs.readFileSync(path.join(ROOT, 'color-by-number-v224.js'), 'utf8');
  let parseOk = true;
  try { new Function(src); } catch (e) { parseOk = false; }
  const stripped = src
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/'(?:\\.|[^'\\])*'/g, "''")
    .replace(/"(?:\\.|[^"\\])*"/g, '""');
  const es6 = stripped.match(/\b(let|const|class|async|await|yield|import|export)\b|=>|\x60|\.\.\./g);
  check('color-by-number-v224.js parses cleanly', parseOk);
  check('color-by-number-v224.js strict ES5', !es6, es6);
}

async function checkContrastAndOverflow(page, tag) {
  const res = await page.evaluate(() => {
    const overflow = document.documentElement.scrollWidth > window.innerWidth + 2;
    function parseRgb(str) {
      const m = str && str.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
      if (!m) return null;
      return [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]];
    }
    function relLum(rgb) {
      const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
      return 0.2126 * f(rgb[0]) + 0.7152 * f(rgb[1]) + 0.0722 * f(rgb[2]);
    }
    function effBg(el) {
      let cur = el;
      while (cur && cur.nodeType === 1) {
        const bg = parseRgb(getComputedStyle(cur).backgroundColor);
        if (bg && bg[3] > 0.8) return bg;
        cur = cur.parentElement;
      }
      return [255, 250, 240, 1];
    }
    const sec = document.getElementById('cbn224');
    const nodes = sec ? Array.from(sec.querySelectorAll('button, .cbn-title, .cbn-prog, .cbn-tip')) : [];
    const low = [];
    for (const el of nodes) {
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden' || cs.display === 'none') continue;
      const fg = parseRgb(cs.color);
      const bg = effBg(el);
      if (!fg || !bg) continue;
      const l1 = relLum(fg), l2 = relLum(bg);
      const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      if (ratio < 3.8) {
        low.push({ text: (el.textContent || '').trim().slice(0, 24), ratio: +ratio.toFixed(2), fg: cs.color, bg: bg.join(',') });
      }
    }
    return { overflow, checked: nodes.length, low };
  });
  check(tag + ': no horizontal overflow', !res.overflow);
  check(tag + ': contrast >= 3.8 on all controls', res.low.length === 0, res.low.slice(0, 4));
}


async function checkToolbarLayoutAndTargets(page, tag) {
  const res = await page.evaluate(() => {
    const vw = window.innerWidth;
    const rows = Array.from(document.querySelectorAll('#cbn224 .cbn-row'));
    const clippedRows = [];
    for (const r of rows) {
      if (r.scrollWidth > r.clientWidth + 2) clippedRows.push({ sw: r.scrollWidth, cw: r.clientWidth });
    }
    const btns = Array.from(document.querySelectorAll('#cbn224 .cbn-btn'));
    const clippedBtns = [];
    const shortBtns = [];
    for (const b of btns) {
      const rect = b.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) continue;
      if (rect.right > vw + 1 || rect.left < -1) clippedBtns.push({ text: (b.textContent || '').trim(), left: Math.round(rect.left), right: Math.round(rect.right), vw });
      if (rect.height < 43.5) shortBtns.push({ text: (b.textContent || '').trim(), h: Math.round(rect.height) });
    }
    return { clippedRows, clippedBtns, shortBtns, totalBtns: btns.length };
  });
  check(tag + ': toolbar rows not horizontally clipped', res.clippedRows.length === 0, res.clippedRows);
  check(tag + ': all toolbar buttons inside viewport', res.clippedBtns.length === 0, res.clippedBtns.slice(0, 4));
  check(tag + ': all toolbar buttons >= 44px tall', res.shortBtns.length === 0 && res.totalBtns >= 10, res.shortBtns.slice(0, 4));
}

async function checkNoFhomeOverlap(page, tag) {
  await page.evaluate(() => window.scrollTo(0, 120));
  await page.waitForTimeout(250);
  const res = await page.evaluate(() => {
    const fh = document.getElementById('fhome');
    const back = document.querySelector('#cbn224 [data-cbn-act="back"]');
    if (!back) return { ok: false, reason: 'no back btn' };
    if (!fh) return { ok: true, hidden: true };
    const cs = getComputedStyle(fh);
    const fr = fh.getBoundingClientRect();
    if (cs.display === 'none' || cs.visibility === 'hidden' || fr.width < 1 || fr.height < 1) {
      return { ok: true, hidden: true };
    }
    const br = back.getBoundingClientRect();
    const overlap = !(fr.right <= br.left || fr.left >= br.right || fr.bottom <= br.top || fr.top >= br.bottom);
    return { ok: !overlap, hidden: false, fr: { l: fr.left, t: fr.top, r: fr.right, b: fr.bottom }, br: { l: br.left, t: br.top, r: br.right, b: br.bottom } };
  });
  check(tag + ': zero overlap between #fhome and Back button', res.ok, res);
  await page.evaluate(() => window.scrollTo(0, 0));
}

async function checkCanvasNonBlank(page, tag) {
  const stats = await page.evaluate(() => {
    const cv = document.getElementById('cbn224Cv');
    if (!cv || cv.width < 50 || cv.height < 50) return { ok: false };
    const ctx = cv.getContext('2d');
    const d = ctx.getImageData(0, 0, cv.width, cv.height).data;
    const cols = new Set();
    const step = Math.max(4, Math.floor(d.length / 4 / 3000)) * 4;
    for (let i = 0; i < d.length; i += step) {
      cols.add(((d[i] >> 4) << 8) | ((d[i + 1] >> 4) << 4) | (d[i + 2] >> 4));
    }
    return { ok: true, w: cv.width, h: cv.height, uniqueBuckets: cols.size };
  });
  check(tag + ': canvas non-blank', stats.ok && stats.uniqueBuckets >= 3, stats);
}

(async () => {
  runStaticChecks();
  const { srv, base } = await startServer();
  const allErr = [], allOut = [], allBad = [];
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CBN_CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });

  async function openSession(w, h, theme, lang, tag) {
    const ctx = await browser.newContext({
      viewport: { width: w, height: h },
      hasTouch: w < 700,
      serviceWorkers: 'block',
      locale: lang === 'es' ? 'es-ES' : 'en-US'
    });
    await ctx.route(u => {
      try {
        const x = new URL(u);
        const bad = x.protocol.startsWith('http') && x.hostname !== '127.0.0.1';
        if (bad) allOut.push(tag + ' ' + u);
        return bad;
      } catch (e) { return false; }
    }, r => r.abort());
    await ctx.addInitScript(seedScript(theme, lang));
    const page = await ctx.newPage();
    page.on('pageerror', e => allErr.push(tag + ': ' + String(e).slice(0, 200)));
    page.on('console', m => { if (m.type() === 'error') allErr.push(tag + ' console: ' + m.text().slice(0, 200)); });
    page.on('response', r => { if (r.status() >= 400) allBad.push(tag + ' ' + r.status() + ' ' + r.url()); });
    await page.goto(base + '/index.html');
    await page.waitForFunction(() => typeof show === 'function' && typeof LAMP_CBN224 === 'object', { timeout: 60000 });
    await page.waitForTimeout(1200);
    return { ctx, page };
  }

  try {
    /* 1. Desktop Warm EN: full functional suite + all 11 boards + completion + previews */
    const s1 = await openSession(1280, 800, 'warm', 'en', 'desk-warm-en');
    const p1 = s1.page;

    const tile = await p1.locator('#hub [data-cbn224="1"]');
    check('desk-warm-en: hub tile visible', await tile.isVisible());
    const tileSvg = await tile.locator('svg').count();
    check('desk-warm-en: hub tile has custom SVG', tileSvg === 1, tileSvg);
    const tileText = await tile.textContent();
    check('desk-warm-en: hub tile EN text', /Color by Number/i.test(tileText || ''), tileText);

    await tile.click();
    await p1.waitForSelector('#cbn224Cv', { timeout: 5000 });
    await p1.waitForTimeout(450);

    const st0 = await p1.evaluate(() => LAMP_CBN224.getState());
    check('desk-warm-en: opens in Stained Glass first', st0.open && st0.mode === 'glass' && st0.boardId === 'glass_rose', st0);
    await checkContrastAndOverflow(p1, 'desk-warm-en-glass');
    await checkCanvasNonBlank(p1, 'desk-warm-en-glass_rose');

    // Test all 4 Stained Glass windows
    for (const bid of ['glass_rose', 'glass_owl', 'glass_butterfly', 'glass_lighthouse']) {
      await p1.click('#cbn224 [data-cbn-board="' + bid + '"]');
      await p1.waitForTimeout(250);
      const st = await p1.evaluate(() => LAMP_CBN224.getState());
      check('board ' + bid + ' panes 50-95', st.n >= 50 && st.n <= 95, st.n);
      check('board ' + bid + ' colors >= 7', st.colorsUsed >= 7, st.colorsUsed);
      await checkCanvasNonBlank(p1, 'desk-warm-' + bid);
    }

    // Back to Lantern Rose, test zoom, Paint/Pan, Find Next, learning modes, drag-to-paint (matching vs non-matching!)
    await p1.click('#cbn224 [data-cbn-board="glass_rose"]');
    await p1.waitForTimeout(300);

    const sBefore = (await p1.evaluate(() => LAMP_CBN224.getState())).view.s;
    await p1.click('#cbn224 [data-cbn-act="zin"]');
    await p1.waitForTimeout(350);
    const sAfterIn = (await p1.evaluate(() => LAMP_CBN224.getState())).view.s;
    check('zoom in increases scale', sAfterIn > sBefore * 1.1, { sBefore, sAfterIn });

    await p1.click('#cbn224 [data-cbn-act="zout"]');
    await p1.waitForTimeout(350);
    await p1.click('#cbn224 [data-cbn-act="fit"]');
    await p1.waitForTimeout(450);
    const sAfterFit = (await p1.evaluate(() => LAMP_CBN224.getState())).view.s;
    check('fit restores scale', Math.abs(sAfterFit - sBefore) < 1.5, { sBefore, sAfterFit });

    // Learning modes: 123 -> ABC -> 1+2 -> 123
    await p1.click('#cbn224 [data-cbn-lm="let"]');
    await p1.waitForTimeout(150);
    const chipLet = await p1.locator('#cbn224 [data-cbn-col="0"] span').textContent();
    check('learning mode Letters chip 0 is A', chipLet === 'A', chipLet);

    await p1.click('#cbn224 [data-cbn-lm="math"]');
    await p1.waitForTimeout(150);
    const chipMath = await p1.locator('#cbn224 [data-cbn-col="8"] span').textContent();
    check('learning mode Math chip 8 is 5+4', chipMath === '5+4', chipMath);

    await p1.click('#cbn224 [data-cbn-lm="num"]');
    await p1.waitForTimeout(150);
    const chipNum = await p1.locator('#cbn224 [data-cbn-col="0"] span').textContent();
    check('learning mode Numbers chip 0 is 1', chipNum === '1', chipNum);

    // Test Paint vs Pan and matching vs non-matching piece fill!
    await p1.click('#cbn224 [data-cbn-col="5"]'); // center bright gold/cream pane (color 5)
    await p1.waitForTimeout(150);
    const matchIdx = await p1.evaluate(() => LAMP_CBN224.firstPieceOf(5, true));
    const wrongIdx = await p1.evaluate(() => LAMP_CBN224.firstPieceOf(0, true));
    const cvBox = await p1.locator('#cbn224Cv').boundingBox();

    // Clicking a WRONG color piece must NOT fill it
    const wrongPt = await p1.evaluate((idx) => LAMP_CBN224.boardPointFor(idx), wrongIdx);
    const doneBeforeWrong = (await p1.evaluate(() => LAMP_CBN224.getState())).done;
    await p1.mouse.click(cvBox.x + wrongPt.sx, cvBox.y + wrongPt.sy);
    await p1.waitForTimeout(150);
    const doneAfterWrong = (await p1.evaluate(() => LAMP_CBN224.getState())).done;
    check('non-matching piece is NOT filled', doneAfterWrong === doneBeforeWrong, { doneBeforeWrong, doneAfterWrong });

    // Clicking a MATCHING piece DOES fill it
    const matchPt = await p1.evaluate((idx) => LAMP_CBN224.boardPointFor(idx), matchIdx);
    await p1.mouse.click(cvBox.x + matchPt.sx, cvBox.y + matchPt.sy);
    await p1.waitForTimeout(200);
    const doneAfterMatch = (await p1.evaluate(() => LAMP_CBN224.getState())).done;
    check('matching piece IS filled', doneAfterMatch === doneBeforeWrong + 1, { doneBeforeWrong, doneAfterMatch });

    // Drag-to-paint across multiple panes of color 4
    await p1.click('#cbn224 [data-cbn-col="4"]');
    await p1.waitForTimeout(120);
    const p4a = await p1.evaluate(() => {
      const i = LAMP_CBN224.firstPieceOf(4, true);
      return LAMP_CBN224.boardPointFor(i);
    });
    await p1.mouse.move(cvBox.x + p4a.sx - 10, cvBox.y + p4a.sy);
    await p1.mouse.down();
    await p1.mouse.move(cvBox.x + p4a.sx, cvBox.y + p4a.sy, { steps: 5 });
    await p1.mouse.move(cvBox.x + p4a.sx + 40, cvBox.y + p4a.sy + 30, { steps: 8 });
    await p1.mouse.up();
    await p1.waitForTimeout(200);
    const doneAfterDrag = (await p1.evaluate(() => LAMP_CBN224.getState())).done;
    check('drag-to-paint fills matching pieces', doneAfterDrag > doneAfterMatch, { doneAfterMatch, doneAfterDrag });

    // Pan tool does not paint
    await p1.click('#cbn224 [data-cbn-tool="pan"]');
    await p1.waitForTimeout(100);
    await p1.click('#cbn224 [data-cbn-act="hint"]');
    await p1.waitForTimeout(400);
    const afterHint = await p1.evaluate(() => LAMP_CBN224.getState());
    check('Find Next zooms/centers toward unfilled piece', afterHint.view.s >= sBefore, afterHint.view);
    await p1.click('#cbn224 [data-cbn-tool="paint"]');
    await p1.click('#cbn224 [data-cbn-act="fit"]');
    await p1.waitForTimeout(450);

    // Fill ~45% of Lantern Rose for a great preview screenshot showing glowing glass + unfilled labeled panes!
    await p1.evaluate(() => {
      const st = LAMP_CBN224.getState();
      // Paint colors 5, 4, 3, 2 cleanly by clicking their chips and filling their pieces via UI-equivalent progress
      const bIdx = [5, 4, 3, 2];
      // Use pointer clicks on 25 matching pieces across colors 5,4,3,2
    });
    for (const c of [5, 4, 3, 2]) {
      await p1.click('#cbn224 [data-cbn-col="' + c + '"]');
      for (let k = 0; k < 10; k++) {
        const pt = await p1.evaluate((col) => {
          const idx = LAMP_CBN224.firstPieceOf(col, true);
          return idx >= 0 ? LAMP_CBN224.boardPointFor(idx) : null;
        }, c);
        if (!pt) break;
        await p1.mouse.click(cvBox.x + pt.sx, cvBox.y + pt.sy);
      }
    }
    await p1.waitForTimeout(400);
    await p1.screenshot({ path: path.join(OUT, '01-desktop-warm-glass-rose.png') });

    // Test completion reveal!
    const lastIdx = await p1.evaluate(() => LAMP_CBN224.fillAlmostAll());
    await p1.waitForTimeout(200);
    const lastPt = await p1.evaluate((idx) => LAMP_CBN224.boardPointFor(idx), lastIdx);
    await p1.mouse.click(cvBox.x + lastPt.sx, cvBox.y + lastPt.sy);
    await p1.waitForTimeout(700);
    const stDone = await p1.evaluate(() => LAMP_CBN224.getState());
    check('completion reveal sets doneAt & 100%', stDone.pct === 100 && stDone.doneAt > 0, stDone);
    check('completion banner visible', await p1.locator('#cbn224Banner').isVisible());
    await p1.screenshot({ path: path.join(OUT, '03-desktop-warm-glass-rose-complete.png') });

    // Persistence check: leave -> hub -> return -> reload!
    await p1.click('#cbn224 [data-cbn-act="back"]');
    await p1.waitForTimeout(350);
    check('Back returns to #hub', await p1.locator('#hub').isVisible());
    await p1.locator('#hub [data-cbn224="1"]').click();
    await p1.waitForTimeout(350);
    const stReturn = await p1.evaluate(() => LAMP_CBN224.getState());
    check('progress survives leave/return', stReturn.done === stDone.done && stReturn.done > 0, stReturn);

    await p1.reload();
    await p1.waitForFunction(() => typeof show === 'function' && typeof LAMP_CBN224 === 'object', { timeout: 60000 });
    await p1.waitForTimeout(1000);
    await p1.locator('#hub [data-cbn224="1"]').click();
    await p1.waitForTimeout(350);
    const stReload = await p1.evaluate(() => LAMP_CBN224.getState());
    check('progress survives reload', stReload.done === stDone.done && stReload.done > 0, stReload);
    const sentinel = await p1.evaluate(() => localStorage.getItem('lamp_sentinel_r97'));
    check('other localStorage keys untouched', sentinel === 'keep-me', sentinel);

    // Test all 3 48x48 Art boards
    await p1.click('#cbn224 [data-cbn-mode="art"]');
    await p1.waitForTimeout(300);
    for (const bid of ['art_owl', 'art_campfire', 'art_nook']) {
      await p1.click('#cbn224 [data-cbn-board="' + bid + '"]');
      await p1.waitForTimeout(250);
      const st = await p1.evaluate(() => LAMP_CBN224.getState());
      check('board ' + bid + ' is 48x48 (2304)', st.n === 2304, st.n);
      check('board ' + bid + ' colors >= 8', st.colorsUsed >= 8, st.colorsUsed);
      await checkCanvasNonBlank(p1, 'desk-warm-' + bid);
    }

    // Test all 4 Fractal presets
    await p1.click('#cbn224 [data-cbn-mode="fractal"]');
    await p1.waitForTimeout(300);
    for (const bid of ['frac_seahorse', 'frac_spiral', 'frac_elephant', 'frac_starburst']) {
      await p1.click('#cbn224 [data-cbn-board="' + bid + '"]');
      await p1.waitForTimeout(250);
      const st = await p1.evaluate(() => LAMP_CBN224.getState());
      check('board ' + bid + ' is 48x48 (2304)', st.n === 2304, st.n);
      check('board ' + bid + ' colors >= 6', st.colorsUsed >= 6, st.colorsUsed);
      await checkCanvasNonBlank(p1, 'desk-warm-' + bid);
    }

    // Test Zoom a Fractal live handoff!
    await p1.evaluate(() => { show('patterns'); });
    await p1.waitForTimeout(450);
    await p1.evaluate(() => { if (typeof patOpen106 === 'function') patOpen106('zoom'); });
    await p1.waitForTimeout(800);
    // Jump to Seahorse Valley bookmark if present
    await p1.locator('[data-bm223-box] button').first().click().catch(() => {});
    await p1.waitForTimeout(400);
    const fracBtn = p1.locator('[data-cbn224-fractal="1"]');
    check('Zoom a Fractal shows Color this Fractal button', await fracBtn.isVisible());
    await fracBtn.click();
    await p1.waitForTimeout(500);
    const stCustom = await p1.evaluate(() => LAMP_CBN224.getState());
    check('Color this Fractal opens frac_custom', stCustom.open && stCustom.mode === 'fractal' && stCustom.boardId === 'frac_custom' && !!stCustom.customFractal, stCustom);
    await checkCanvasNonBlank(p1, 'desk-warm-frac_custom');
    // Regression #1 (1280 EN): Back to Fractal reopens Zoom a Fractal directly!
    await p1.click('#cbn224 [data-cbn-act="back"]');
    await p1.waitForTimeout(600);
    const backZoomEn = await p1.evaluate(() => ({
      unit: typeof PAT106 === 'object' && PAT106 ? PAT106.unit : null,
      cvVis: !!(document.getElementById('patExCv') && document.getElementById('patExCv').getBoundingClientRect().width > 50)
    }));
    check('desk-warm-en: Back to Fractal reopens Zoom a Fractal visible', backZoomEn.unit === 'zoom' && backZoomEn.cvVis, backZoomEn);

    await s1.ctx.close();

    /* 2. Desktop Dark (Bedtime Glow) EN: contrast + Starlit Owl + Firefly Owl + Fractal previews */
    const s2 = await openSession(1280, 800, 'dark', 'en', 'desk-dark-en');
    const p2 = s2.page;
    await p2.locator('#hub [data-cbn224="1"]').click();
    await p2.waitForTimeout(400);
    await p2.click('#cbn224 [data-cbn-board="glass_owl"]');
    await p2.waitForTimeout(300);
    await checkContrastAndOverflow(p2, 'desk-dark-en-glass');
    // Paint ~75% of Starlit Owl for dark preview
    await p2.evaluate(() => { LAMP_CBN224.fillAlmostAll(); });
    await p2.waitForTimeout(300);
    await p2.screenshot({ path: path.join(OUT, '02-desktop-dark-glass-owl.png') });

    await p2.click('#cbn224 [data-cbn-mode="art"]');
    await p2.waitForTimeout(300);
    await p2.evaluate(() => { LAMP_CBN224.fillAlmostAll(); });
    await p2.waitForTimeout(300);
    await p2.screenshot({ path: path.join(OUT, '04-desktop-dark-art-owl.png') });

    await p2.click('#cbn224 [data-cbn-mode="fractal"]');
    await p2.waitForTimeout(300);
    await p2.evaluate(() => { LAMP_CBN224.fillAlmostAll(); });
    await p2.waitForTimeout(300);
    await p2.screenshot({ path: path.join(OUT, '05-desktop-dark-fractal.png') });
    await s2.ctx.close();

    /* 2b. Small Phone 320x568 Warm EN: Stained Glass 1+2 labels + zero clipping + 44px targets */
    const s320 = await openSession(320, 568, 'warm', 'en', 'phone320-warm-en');
    const p320 = s320.page;
    await p320.locator('#hub [data-cbn224="1"]').click();
    await p320.waitForTimeout(450);
    await checkContrastAndOverflow(p320, 'phone320-warm-en-glass');
    await checkToolbarLayoutAndTargets(p320, 'phone320-warm-en');
    await p320.click('#cbn224 [data-cbn-lm="math"]');
    await p320.waitForTimeout(350);
    const stMath320 = await p320.evaluate(() => LAMP_CBN224.getState());
    check('phone320-warm-en: Stained Glass 1+2 draws math labels at fit zoom', stMath320.drawnLabels >= 40, stMath320.drawnLabels);
    await p320.screenshot({ path: path.join(OUT, '01-320x568-warm-en-glass-math.png'), fullPage: true });
    await s320.ctx.close();

    /* 3. Phone Warm EN (390x844) + rotation test (390x844 -> 844x390 -> 390x844) */
    const s3 = await openSession(390, 844, 'warm', 'en', 'phone-warm-en');
    const p3 = s3.page;
    await p3.locator('#hub [data-cbn224="1"]').click();
    await p3.waitForTimeout(400);
    await checkToolbarLayoutAndTargets(p3, 'phone390-warm-en');
    await p3.click('#cbn224 [data-cbn-lm="math"]');
    await p3.waitForTimeout(350);
    const stMath390 = await p3.evaluate(() => LAMP_CBN224.getState());
    check('phone390-warm-en: Stained Glass 1+2 draws math labels at fit zoom', stMath390.drawnLabels >= 40, stMath390.drawnLabels);
    await p3.screenshot({ path: path.join(OUT, '02-390x844-warm-en-glass-math.png'), fullPage: true });

    // Regression #5: 48x48 fit-zoom cue visible at fit zoom, hidden after zooming in!
    await p3.click('#cbn224 [data-cbn-lm="num"]');
    await p3.click('#cbn224 [data-cbn-mode="art"]');
    await p3.waitForTimeout(400);
    const cueAtFit = await p3.locator('#cbn224ZoomCue').isVisible();
    check('phone390-warm-en: 48x48 fit-zoom cue visible at fit zoom', cueAtFit);
    await p3.screenshot({ path: path.join(OUT, '03-390x844-warm-en-art-cue.png'), fullPage: true });
    for (let z = 0; z < 4; z++) { await p3.click('#cbn224 [data-cbn-act="zin"]'); await p3.waitForTimeout(220); }
    await p3.waitForTimeout(450);
    const cueAfterZoom = await p3.locator('#cbn224ZoomCue').isVisible();
    check('phone390-warm-en: 48x48 fit-zoom cue hides after zooming in', !cueAfterZoom);

    await p3.click('#cbn224 [data-cbn-mode="glass"]');
    await p3.click('#cbn224 [data-cbn-board="glass_butterfly"]');
    await p3.waitForTimeout(300);
    await checkContrastAndOverflow(p3, 'phone-warm-en-glass');
    await p3.evaluate(() => { LAMP_CBN224.fillAlmostAll(); });
    await p3.waitForTimeout(300);
    const beforeRot = (await p3.evaluate(() => LAMP_CBN224.getState())).done;

    await p3.setViewportSize({ width: 844, height: 390 });
    await p3.waitForTimeout(450);
    await checkContrastAndOverflow(p3, 'phone-warm-en-landscape');
    await checkNoFhomeOverlap(p3, 'phone-844x390-landscape');
    await p3.screenshot({ path: path.join(OUT, '04-844x390-landscape-warm-en.png') });
    const midRot = (await p3.evaluate(() => LAMP_CBN224.getState())).done;
    await p3.setViewportSize({ width: 390, height: 844 });
    await p3.waitForTimeout(400);
    const afterRot = (await p3.evaluate(() => LAMP_CBN224.getState())).done;
    check('progress survives phone rotation', beforeRot === midRot && midRot === afterRot && afterRot > 0, { beforeRot, midRot, afterRot });
    await s3.ctx.close();

    /* 4. Phone Dark ES (390x844): bilingual Spanish check + Lighthouse Cove preview */
    const s4 = await openSession(390, 844, 'dark', 'es', 'phone-dark-es');
    const p4 = s4.page;
    const esTileText = await p4.locator('#hub [data-cbn224="1"]').textContent();
    check('phone-dark-es: hub tile ES text', /Colorea por n/i.test(esTileText || ''), esTileText);
    await p4.locator('#hub [data-cbn224="1"]').click();
    await p4.waitForTimeout(400);
    const esBody = await p4.locator('#cbn224').textContent();
    check('phone-dark-es: ES mode & tool labels', /Vitral/.test(esBody) && /Buscar/.test(esBody) && /Pintar/.test(esBody), (esBody || '').slice(0, 140));
    await p4.click('#cbn224 [data-cbn-board="glass_lighthouse"]');
    await p4.waitForTimeout(300);
    await checkContrastAndOverflow(p4, 'phone-dark-es-glass');
    await p4.evaluate(() => { LAMP_CBN224.fillAlmostAll(); });
    await p4.waitForTimeout(300);
    await p4.screenshot({ path: path.join(OUT, '07-phone-dark-es-glass-lighthouse.png') });
    // Regression #1 (390 ES): Starburst -> Colorea este fractal -> Volver al fractal reopens Zoom a Fractal!
    await p4.evaluate(() => { show('patterns'); });
    await p4.waitForTimeout(450);
    await p4.evaluate(() => { if (typeof patOpen106 === 'function') patOpen106('zoom'); });
    await p4.waitForTimeout(700);
    await p4.locator('[data-bm223-box] button').nth(3).click().catch(() => {});
    await p4.waitForTimeout(400);
    await p4.locator('[data-cbn224-fractal="1"]').click();
    await p4.waitForTimeout(500);
    const esBackLabel = await p4.locator('#cbn224 [data-cbn-act="back"]').textContent();
    check('phone-dark-es: Back button says Volver al fractal', /Volver al fractal/i.test(esBackLabel || ''), esBackLabel);
    await p4.click('#cbn224 [data-cbn-act="back"]');
    await p4.waitForTimeout(600);
    const backZoomEs = await p4.evaluate(() => ({
      unit: typeof PAT106 === 'object' && PAT106 ? PAT106.unit : null,
      cvVis: !!(document.getElementById('patExCv') && document.getElementById('patExCv').getBoundingClientRect().width > 50)
    }));
    check('phone-dark-es: Volver al fractal reopens Zoom a Fractal visible', backZoomEs.unit === 'zoom' && backZoomEs.cvVis, backZoomEs);
    await s4.ctx.close();

  } finally {
    await browser.close();
    srv.close();
  }

  check('0 page/console errors', allErr.length === 0, allErr.slice(0, 5));
  check('0 outside requests', allOut.length === 0, allOut.slice(0, 5));
  check('0 HTTP >= 400 responses', allBad.length === 0, allBad.slice(0, 5));
  check('minimum check count reached', pass + fail >= MINC, { total: pass + fail, min: MINC });

  console.log('SUMMARY: ' + pass + '/' + (pass + fail) + ' PASS (' + fail + ' FAIL)');
  if (fail > 0) {
    console.log('FAILURES:\n' + fails.join('\n'));
    process.exit(1);
  }
})();

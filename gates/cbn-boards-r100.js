#!/usr/bin/env node
/* Gate: cbn-boards-r100.js. Color by Number board refresh: Fractal tab/presets/handoff gone, 8 new Stained Glass windows
   (4 normal + 4 Big) and 4 new 48x48 Art scenes, with r99 fixes intact.
   Run under: flock /tmp/lamplight-browser.lock node gates/cbn-boards-r100.js . Unique env names CBN100_*. */
const { chromium } = require(process.env.CBN100_PW || '/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core');
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = process.env.CBN100_ROOT || process.cwd();
const MINC = +(process.env.CBN100_MIN_CHECKS || 700);
let pass = 0, fail = 0; const fails = [];
function check(name, ok, detail) { if (ok) pass++; else { fail++; const m = name + (detail !== undefined ? ' :: ' + JSON.stringify(detail).slice(0, 300) : ''); fails.push(m); console.log('FAIL:', m); } }
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.opus': 'audio/opus', '.webmanifest': 'application/manifest+json' };
function startServer() { return new Promise(res => { const srv = http.createServer((req, rs) => { const u = new URL(req.url, 'http://127.0.0.1'); let rel = decodeURIComponent(u.pathname); if (rel === '/') rel = '/index.html'; const fp = path.join(ROOT, rel); if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) { rs.writeHead(404); rs.end('nf'); return; } rs.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream' }); fs.createReadStream(fp).pipe(rs); }); srv.listen(0, '127.0.0.1', () => res({ srv, base: 'http://127.0.0.1:' + srv.address().port })); }); }
function seed(theme, lang, extra) { return "(()=>{try{localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_whatsnew101','1');localStorage.setItem('lamp_v181_cleared','1');localStorage.setItem('lamp_look',JSON.stringify({theme:'" + theme + "'}));localStorage.setItem('lamp_theme','" + theme + "');localStorage.setItem('lamp_lang_device','" + lang + "');" + (extra || '') + "}catch(e){}})()"; }
const errs = [], outs = [], bads = [];
let browser, base;
async function session(w, h, theme, lang, tag, extra) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 700, serviceWorkers: 'block', locale: lang === 'es' ? 'es-ES' : 'en-US' });
  await ctx.route(u => { try { const x = new URL(u); const bad = x.protocol.startsWith('http') && x.hostname !== '127.0.0.1'; if (bad) outs.push(tag + ' ' + u); return bad; } catch (e) { return false; } }, r => r.abort());
  await ctx.addInitScript(seed(theme, lang, extra));
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push(tag + ': ' + String(e).slice(0, 200)));
  page.on('console', m => { if (m.type() === 'error') errs.push(tag + ' console: ' + m.text().slice(0, 200)); });
  page.on('response', r => { if (r.status() >= 400) bads.push(tag + ' ' + r.status() + ' ' + r.url()); });
  await page.goto(base + '/index.html');
  await page.waitForFunction(() => typeof show === 'function' && typeof LAMP_CBN224 === 'object', { timeout: 60000 });
  await page.waitForTimeout(700);
  return { ctx, page };
}
const ST = p => p.evaluate(() => LAMP_CBN224.getState());
async function openMode(p, mode, board) {
  await p.evaluate(() => { LAMP_CBN224.open(); });
  await p.waitForSelector('#cbn224Cv', { timeout: 5000 });
  await p.waitForTimeout(250);
  await p.click('#cbn224 [data-cbn-mode="' + mode + '"]');
  await p.waitForTimeout(200);
  await p.click('#cbn224 [data-cbn-board="' + board + '"]');
  await p.waitForTimeout(300);
}
async function geom(p) { return p.evaluate(() => { const stg = document.getElementById('cbn224Stage'); if (stg && stg.scrollIntoView) stg.scrollIntoView({ block: 'center' }); const r = document.getElementById('cbn224Cv').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }); }
const NORMAL_GLASS = ['glass_rose', 'glass_owl', 'glass_butterfly', 'glass_lighthouse', 'glass_sunmoon', 'glass_sailboat', 'glass_tulips', 'glass_turtle'];
const BIG_GLASS = ['glass_mandala', 'glass_mountains', 'glass_whale', 'glass_peacock'];
const ART = ['art_owl', 'art_campfire', 'art_nook', 'art_balloon', 'art_lighthouse', 'art_fox', 'art_reef'];
const NEW_GLASS_NAMES = { glass_sunmoon: 'Sun & Moon', glass_sailboat: 'Sailboat Bay', glass_tulips: 'Tulip Garden', glass_turtle: 'Friendly Turtle', glass_mandala: 'Starry Mandala', glass_mountains: 'Mountain Sunrise', glass_whale: 'Whale Song', glass_peacock: 'Peacock Garden' };
const NEW_ART_NAMES = { art_balloon: 'Hot Air Balloon', art_lighthouse: 'Sunset Lighthouse', art_fox: 'Moonlit Fox', art_reef: 'Coral Reef' };

async function startChip(p) {
  return p.evaluate(() => {
    function lum(h) { const n = parseInt(h.slice(1), 16); const f = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }; return 0.2126 * f(n >> 16 & 255) + 0.7152 * f(n >> 8 & 255) + 0.0722 * f(n & 255); }
    const st = LAMP_CBN224.getState(); const chip = document.querySelector('#cbn224 .cbn-chip.on');
    const bg = getComputedStyle(chip).backgroundColor.match(/\d+/g).map(Number);
    const hex = '#' + bg.slice(0, 3).map(x => ('0' + x.toString(16)).slice(-2)).join('');
    const rem = +chip.querySelector('small').textContent;
    const night = document.documentElement.getAttribute('data-look-theme') === 'dark';
    const base = night ? 0.038 : 0.85;
    const l = lum(hex); const ratio = (Math.max(l, base) + 0.05) / (Math.min(l, base) + 0.05);
    const tot = Array.prototype.reduce.call(document.querySelectorAll('#cbn224 .cbn-chip'), (a, c) => a, 0);
    return { active: st.active, hex, rem, ratio: +ratio.toFixed(2), night };
  });
}
async function pieceOnScreen(p, idx) {
  return p.evaluate(i => { const pt = LAMP_CBN224.boardPointFor(i); const cv = document.getElementById('cbn224Cv'); const r = cv.getBoundingClientRect(); return pt && pt.sx >= 0 && pt.sy >= 0 && pt.sx <= r.width && pt.sy <= r.height ? { sx: pt.sx, sy: pt.sy } : null; }, idx);
}

async function run() {
  const { srv, base: b0 } = await startServer(); base = b0;
  browser = await chromium.launch({ headless: true, executablePath: process.env.CBN100_CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
  try {
    /* ---- static source checks ---- */
    const src = fs.readFileSync(path.join(ROOT, 'color-by-number-v224.js'), 'utf8');
    check('source: ES5 only (no let/const/arrow/template)', !/(^|[^\w$.])(let|const)\s+[\w$]+\s*=/.test(src.replace(/'(?:[^'\\\n]|\\.)*'/g, "''")) && !/=>/.test(src.replace(/'(?:[^'\\\n]|\\.)*'/g, "''")) && src.indexOf('`') < 0);
    check('source: no fractal code left (only the old-save cleanup)', !/Mandelbrot|mandelVal|buildFractalBoard|mountFractalButton|openFromFractal|FRACTAL_SPOTS|CUSTOM_FRACTAL|PAL_FRACTAL|Color this Fractal|Color your Fractal|fromFractal/.test(src) && (src.match(/frac_/g) || []).length === 1);
    check('source: no network APIs', !/XMLHttpRequest|fetch\(|WebSocket|sendBeacon|importScripts/.test(src));
    check('source: r99 dark sheet colour kept', src.indexOf("FILL_NIGHT='#3b353f'") >= 0 && src.indexOf("BACK_NIGHT='#1f1c22'") >= 0);
    check('source: r99 onAway/onBack + pickStartColor kept', /function onAway\(/.test(src) && /function onBack\(/.test(src) && /function pickStartColor\(/.test(src) && src.indexOf("pagehide',onAway") > 0);
    check('source: hint pill below the picture (r99)', src.indexOf('id="cbn224ZoomCue"') > src.indexOf('id="cbn224Stage"'));
    for (const f of ['lang/es.json', 'counting-lamp.js', 'cursive-hints.js', 'paint-menu-v204.js', 'tile-icons-v11.js']) { check('protected file present: ' + f, fs.existsSync(path.join(ROOT, f))); }

    /* ---- A. Fractal removal + Zoom a Fractal still fine ---- */
    {
      const S = await session(1280, 800, 'warm', 'en', 'A', "localStorage.setItem('lamp_cbn_v1',JSON.stringify({frac_custom:{bits:'AAAA'},frac_spiral:{bits:'AA'},_customFractal:{cx:-0.7,cy:0.1,span:0.05},glass_rose:{bits:''}}));");
      const p = S.page;
      await p.evaluate(() => { LAMP_CBN224.open(); }); await p.waitForSelector('#cbn224Cv'); await p.waitForTimeout(300);
      const modes = await p.$$eval('#cbn224 [data-cbn-mode]', els => els.map(e => e.getAttribute('data-cbn-mode')));
      check('A: picker offers exactly Stained Glass and 48x48 Art', JSON.stringify(modes) === '["glass","art"]', modes);
      const txt = await p.$eval('#cbn224', e => e.textContent);
      check('A: no Fractal wording in Color by Number', !/fractal/i.test(txt), txt.slice(0, 80));
      const api = await p.evaluate(() => ({ off: typeof LAMP_CBN224.openFromFractal, st: JSON.stringify(LAMP_CBN224.getState()) }));
      check('A: openFromFractal API removed', api.off === 'undefined', api);
      check('A: getState has no customFractal', api.st.indexOf('customFractal') < 0);
      const store = await p.evaluate(() => localStorage.getItem('lamp_cbn_v1'));
      check('A: old fractal progress purged from saved data', store && store.indexOf('frac_') < 0 && store.indexOf('_customFractal') < 0 && store.indexOf('glass_rose') >= 0, store);
      await p.evaluate(() => { show('patterns'); });
      await p.waitForTimeout(500);
      await p.evaluate(() => { if (typeof patOpen106 === 'function') patOpen106('zoom'); });
      await p.waitForTimeout(1500);
      const zb = await p.evaluate(() => ({ btn: document.querySelectorAll('[data-cbn224-fractal]').length, cv: !!document.getElementById('patExCv'), shown: !document.getElementById('patterns').classList.contains('hidden') }));
      check('A: Zoom a Fractal opens', zb.cv && zb.shown, zb);
      check('A: no Color this Fractal button in Zoom a Fractal', zb.btn === 0, zb);
      await p.mouse.move(640, 400); await p.mouse.wheel(0, -300); await p.waitForTimeout(400);
      await p.evaluate(() => { show('hub'); }); await p.waitForTimeout(300);
      const hub = await p.evaluate(() => !!document.querySelector('[data-cbn224="1"]'));
      check('A: Color by Number hub tile still present', hub);
      await S.ctx.close();
    }

    /* ---- B. every board, both themes, both viewports ---- */
    const ALL = NORMAL_GLASS.map(b => ['glass', b]).concat(BIG_GLASS.map(b => ['glass', b])).concat(ART.map(b => ['art', b]));
    for (const [vw, vh] of [[390, 844], [1280, 800]]) {
      for (const theme of ['warm', 'dark']) {
        const S = await session(vw, vh, theme, 'en', 'B-' + vw + '-' + theme);
        const p = S.page;
        for (const [mode, board] of ALL) {
          const tag = vw + ' ' + theme + ' ' + board;
          await openMode(p, mode, board);
          let st = await ST(p);
          const big = BIG_GLASS.indexOf(board) >= 0;
          check(tag + ': opens on the right board', st.boardId === board && st.open === true, st);
          if (mode === 'art') check(tag + ': 48x48 = 2304 cells', st.n === 2304 && st.total === 2304, st);
          else if (big) check(tag + ': big window has 100-160 panes', st.n >= 100 && st.n <= 160 && st.total === st.n, st.n);
          else check(tag + ': normal window has 55-100 panes', st.n >= 55 && st.n <= 100 && st.total === st.n, st.n);
          check(tag + ': uses several colours', st.colorsUsed >= 7, st.colorsUsed);
          const chipInfo = await p.evaluate(() => Array.prototype.map.call(document.querySelectorAll('#cbn224 .cbn-chip small'), x => x.textContent));
          const sumRem = chipInfo.reduce((a, x) => a + (+x || 0), 0);
          check(tag + ': chip counts add up to the piece count', sumRem === st.total, { sumRem, total: st.total });
          const sc = await startChip(p);
          check(tag + ': starting chip well populated', sc.rem >= (mode === 'glass' ? 4 : 60), sc);
          check(tag + ': starting chip pops (>=' + (theme === 'dark' ? '2.6' : '2.0') + ':1)', sc.ratio >= (theme === 'dark' ? 2.6 : 2.0), sc);
          const badge = await p.evaluate(b => { const el = document.querySelector('#cbn224 [data-cbn-board="' + b + '"]'); const t = el ? el.querySelector('.cbn-bigtag') : null; return { has: !!el, tag: t ? t.textContent : null }; }, board);
          check(tag + ': board card present', badge.has, badge);
          if (mode === 'glass') check(tag + ': Big badge only on big windows', big ? (badge.tag && /^Big/.test(badge.tag) && badge.tag.indexOf(String(st.n)) > 0) : badge.tag === null, badge);
          /* layout inside the viewport */
          const lay = await p.evaluate(() => { const r = document.getElementById('cbn224Stage').getBoundingClientRect(); const c = document.getElementById('cbn224Cv').getBoundingClientRect(); return { sl: r.left, sr: r.right, cl: c.left, cr: c.right, iw: window.innerWidth, sw: document.documentElement.scrollWidth }; });
          check(tag + ': stage and canvas inside the viewport width', lay.sl >= -0.5 && lay.sr <= lay.iw + 0.5 && lay.cl >= -0.5 && lay.cr <= lay.iw + 0.5 && lay.sw <= lay.iw + 1, lay);
          /* zoom pill sits below the picture, not over it */
          const pill = await p.evaluate(() => { const c = document.getElementById('cbn224ZoomCue'); const s = document.getElementById('cbn224Stage'); if (!c) return null; return { below: c.getBoundingClientRect().top >= s.getBoundingClientRect().bottom - 0.5, hidden: c.classList.contains('hidden') }; });
          if (pill) check(tag + ': zoom pill below the picture', pill.below, pill);
          /* paint one piece */
          await p.click('#cbn224 [data-cbn-act="fit"]'); await p.waitForTimeout(450);
          const g = await geom(p);
          const idx = await p.evaluate(() => LAMP_CBN224.firstPieceOf(LAMP_CBN224.getState().active, true));
          let pt = await pieceOnScreen(p, idx);
          check(tag + ': a piece of the starting colour is on screen at fit', !!pt, pt);
          const before = (await ST(p)).done;
          if (pt) { await p.mouse.click(g.x + pt.sx, g.y + pt.sy); await p.waitForTimeout(250); }
          st = await ST(p);
          check(tag + ': tapping a matching piece paints it', st.done === before + 1, { before, now: st.done });
          /* drag across several pieces of the active colour */
          const idx2 = await p.evaluate(() => LAMP_CBN224.firstPieceOf(LAMP_CBN224.getState().active, true));
          if (idx2 >= 0) {
            const pt2 = await pieceOnScreen(p, idx2); const g2 = await geom(p);
            if (pt2) { const d0 = (await ST(p)).done; await p.mouse.move(g2.x + pt2.sx, g2.y + pt2.sy); await p.mouse.down(); await p.mouse.move(g2.x + pt2.sx + 6, g2.y + pt2.sy + 3, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(200); check(tag + ': drag keeps painting without error', (await ST(p)).done >= d0 + 1, { d0, now: (await ST(p)).done }); }
          }
          /* zoom in and out */
          const s0 = (await ST(p)).view.s;
          await p.click('#cbn224 [data-cbn-act="zin"]'); await p.click('#cbn224 [data-cbn-act="zin"]'); await p.waitForTimeout(600);
          const s1 = (await ST(p)).view.s;
          check(tag + ': zoom in works', s1 > s0 * 1.3, { s0, s1 });
          await p.click('#cbn224 [data-cbn-act="zout"]'); await p.waitForTimeout(450);
          check(tag + ': zoom out works', (await ST(p)).view.s < s1, { s1, now: (await ST(p)).view.s });
          /* Find Next lands on a piece of the active colour, on screen, with numbers readable */
          await p.click('#cbn224 [data-cbn-act="fit"]'); await p.waitForTimeout(450);
          await p.click('#cbn224 [data-cbn-act="hint"]'); await p.waitForTimeout(900);
          const fi = await p.evaluate(() => LAMP_CBN224.firstPieceOf(LAMP_CBN224.getState().active, true));
          const fpt = fi >= 0 ? await pieceOnScreen(p, fi) : null;
          st = await ST(p);
          check(tag + ': Find Next zooms to a piece that is on screen', !!fpt && st.view.s > 6, { fi, fpt, s: st.view.s });
          check(tag + ': numbers are readable after Find Next', st.drawnLabels > 0, st.drawnLabels);
          if (big && vw === 390) {
            const fitSkip = await p.evaluate(() => { const c = document.getElementById('cbn224ZoomCue'); return c ? !c.classList.contains('hidden') : null; });
            await p.click('#cbn224 [data-cbn-act="fit"]'); await p.waitForTimeout(500);
            const cue = await p.evaluate(() => { const c = document.getElementById('cbn224ZoomCue'); return c ? !c.classList.contains('hidden') : null; });
            const stf = await ST(p); const unf = stf.total - stf.done;
            console.log('  fit labels', board, vw, theme, stf.drawnLabels + '/' + unf, 'pill', cue);
            check(tag + ': big window on a phone shows most numbers at fit, or the zoom pill', cue === true || stf.drawnLabels >= unf * 0.6, { cue, drawn: stf.drawnLabels, unf });
          }
        }
        await S.ctx.close();
      }
    }

    /* ---- C. finish boards (celebration), progress saved across reload, ES names, tab switch ---- */
    {
      const S = await session(1280, 800, 'warm', 'en', 'C');
      const p = S.page;
      for (const [mode, board] of [['glass', 'glass_peacock'], ['art', 'art_fox'], ['glass', 'glass_turtle'], ['art', 'art_reef']]) {
        await openMode(p, mode, board);
        await p.click('#cbn224 [data-cbn-act="fit"]'); await p.waitForTimeout(400);
        const last = await p.evaluate(() => LAMP_CBN224.fillAlmostAll());
        await p.waitForTimeout(300);
        const g = await geom(p);
        const pt = await pieceOnScreen(p, last);
        if (pt) { await p.mouse.click(g.x + pt.sx, g.y + pt.sy); await p.waitForTimeout(500); }
        const st = await ST(p);
        const ban = await p.evaluate(() => !document.getElementById('cbn224Banner').classList.contains('hidden'));
        check('C ' + board + ': last piece completes the picture', st.done === st.total && st.doneAt > 0 && ban, { done: st.done, total: st.total, ban });
      }
      await p.evaluate(() => { LAMP_CBN224.open(); }); await p.waitForTimeout(300);
      await p.reload(); await p.waitForFunction(() => typeof LAMP_CBN224 === 'object'); await p.waitForTimeout(600);
      await openMode(p, 'glass', 'glass_peacock');
      const st2 = await ST(p);
      check('C: finished big window is still finished after reload', st2.done === st2.total && st2.pct === 100, st2);
      /* tab switch keeps Find Next + painting (r99) on a big window */
      await openMode(p, 'glass', 'glass_mandala');
      await p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('blur')); });
      await p.waitForTimeout(300);
      await p.evaluate(() => { delete document.hidden; delete document.visibilityState; document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('focus')); });
      await p.waitForTimeout(500);
      await p.click('#cbn224 [data-cbn-act="hint"]'); await p.waitForTimeout(800);
      const st3 = await ST(p);
      check('C: Find Next works after a tab switch on a big window', st3.open && st3.view.s > 6 && isFinite(st3.view.x), st3.view);
      await S.ctx.close();
    }
    {
      const S = await session(390, 844, 'warm', 'es', 'ES');
      const p = S.page;
      await p.evaluate(() => { LAMP_CBN224.open(); }); await p.waitForSelector('#cbn224Cv'); await p.waitForTimeout(300);
      const en = await p.$eval('#cbn224', e => e.textContent);
      await p.click('#cbn224 [data-cbn-mode="glass"]'); await p.waitForTimeout(200);
      const glassTxt = await p.$eval('#cbn224Boards', e => e.textContent);
      check('ES: new Stained Glass names are translated', /Sol y Luna/.test(glassTxt) && /Tortuga amiga/.test(glassTxt) && /Mandala estrellado/.test(glassTxt) && /pavo real/.test(glassTxt) && !/Sun & Moon|Friendly Turtle|Peacock Garden/.test(glassTxt), glassTxt.slice(0, 200));
      check('ES: Big badge is translated', /Grande/.test(glassTxt) && !/Big/.test(glassTxt), glassTxt.slice(0, 200));
      await p.click('#cbn224 [data-cbn-mode="art"]'); await p.waitForTimeout(200);
      const artTxt = await p.$eval('#cbn224Boards', e => e.textContent);
      check('ES: new 48x48 Art names are translated', /Globo/.test(artTxt) && /Faro al atardecer/.test(artTxt) && /Zorro/.test(artTxt) && /Arrecife/.test(artTxt) && !/Hot Air|Coral Reef|Moonlit/.test(artTxt), artTxt.slice(0, 200));
      await S.ctx.close();
    }
  } finally {
    await browser.close(); srv.close();
  }
  check('0 page/console errors', errs.length === 0, errs.slice(0, 4));
  check('0 outside requests', outs.length === 0, outs.slice(0, 3));
  check('0 HTTP >= 400', bads.length === 0, bads.slice(0, 3));
  const total = pass + fail;
  check('ran at least ' + MINC + ' checks', total >= MINC, total);
  console.log('RESULT cbn-boards-r100: ' + pass + ' pass / ' + fail + ' fail (' + (pass + fail) + ' checks)');
  process.exit(fail ? 1 : 0);
}
run().catch(e => { console.log('FATAL', e); process.exit(2); });

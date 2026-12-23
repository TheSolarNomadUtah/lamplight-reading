#!/usr/bin/env node
/* Gate: luminous-turtle-r103.js. Ripple Turtle locked Luminous Stained Glass + Linked Constellation looks (shared engine
   luminous-companions-v225.js): static checks, picker (Classic + 4 luminous looks) and Home/Kids across 390x844 & 1280x800,
   Warm Light & Bedtime Glow, EN & ES; persistence across reloads on Home, Kids, Library; friend-record key safety; eggs stay
   eggs; other companions untouched; real r102 -> r103 SW upgrade + offline.
   Run: flock /tmp/lamplight-browser.lock node gates/luminous-turtle-r103.js [ROOT]   (unique env names LUM103_*)
   LUM103_OLD_REF (default 343cad8 = r102) is exported with git archive for the upgrade test. Fails under LUM103_MIN_CHECKS. */
const { chromium } = require(process.env.LUM103_PW || '/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core');
const fs = require('fs'), path = require('path'), http = require('http'), vm = require('vm'), crypto = require('crypto');
const { execSync } = require('child_process');
const ROOT = path.resolve(process.argv[2] || process.env.LUM103_ROOT || path.join(__dirname, '..'));
const OLD_REF = process.env.LUM103_OLD_REF || '343cad8';
const SHOTS = process.env.LUM103_SHOTS || '';
const MINC = +(process.env.LUM103_MIN_CHECKS || 600);
const MOD = 'luminous-companions-v225.js';
let pass = 0, fail = 0; const fails = [];
function check(name, ok, detail) { if (ok) pass++; else { fail++; const m = name + (detail !== undefined ? ' :: ' + JSON.stringify(detail).slice(0, 300) : ''); fails.push(m); console.log('FAIL:', m); } }
const md5 = f => crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.opus': 'audio/ogg', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain' };
function serve(dirFn) { return new Promise(res => { const srv = http.createServer((req, rs) => { let rel = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname); if (rel.endsWith('/')) rel += 'index.html'; const f = path.join(dirFn(), rel); fs.readFile(f, (e, d) => { if (e) { rs.statusCode = 404; return rs.end('nf'); } rs.setHeader('content-type', MIME[path.extname(f)] || 'application/octet-stream'); rs.setHeader('cache-control', 'no-cache'); rs.end(d); }); }); srv.listen(0, '127.0.0.1', () => res(srv)); }); }
const LOOKS = ['lum_fib_glass', 'lum_fib_cons', 'lum_vor_glass', 'lum_vor_cons'];
const LBL = { en: { lum_fib_glass: 'Stained glass \u00b7 Fibonacci spiral', lum_fib_cons: 'Constellation \u00b7 Fibonacci spiral', lum_vor_glass: 'Stained glass \u00b7 Voronoi mosaic', lum_vor_cons: 'Constellation \u00b7 Voronoi mosaic' },
  es: { lum_fib_glass: 'Vidriera \u00b7 Espiral de Fibonacci', lum_fib_cons: 'Constelaci\u00f3n \u00b7 Espiral de Fibonacci', lum_vor_glass: 'Vidriera \u00b7 Mosaico Voronoi', lum_vor_cons: 'Constelaci\u00f3n \u00b7 Mosaico Voronoi' } };
const errs = [], outs = [], bads = [];
let browser;
function rec(stage) { return { schema: 1, gen: 76, name: '', moments: 12, stage: stage, shown: 1, pending: [], kinds: [], day: '', dayCredits: 0, session: '', lastSeen: 0, hiddenAt: 0, hatched199: 1, legacy199: 1 }; }
function seed(theme, lang, o) {
  o = o || {};
  const fr = { active: o.active || 'turtle', offered: true, turtle: rec(o.stage || 4), moth: rec(3), owl: rec(3), dragon: rec(3), phoenix: rec(3), egg199mig: 1, lumKeepTest: 'keep-me', nestedKeep: { a: 1 } };
  if (o.egg) { fr.turtle = { schema: 1, gen: 76, name: '', moments: 0, stage: 1, shown: 1, pending: [], kinds: [], inEgg: true, eggFill: 1 }; }
  let s = "(()=>{try{if(sessionStorage.getItem('lum103seeded'))return;sessionStorage.setItem('lum103seeded','1');localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_whatsnew101','1');localStorage.setItem('lamp_v181_cleared','1');" +
    "localStorage.setItem('lamp_look',JSON.stringify({theme:'" + theme + "'}));localStorage.setItem('lamp_theme','" + theme + "');localStorage.setItem('lamp_lang_device','" + lang + "');localStorage.setItem('lamp_lang','" + lang + "');" +
    "localStorage.setItem('lamp_friends101@p1'," + JSON.stringify(JSON.stringify(fr)) + ");";
  if (o.look) s += "localStorage.setItem('lamp_lumlook225@p1'," + JSON.stringify(JSON.stringify({ turtle: o.look })) + ");";
  return s + "}catch(e){}})()";
}
async function session(base, w, h, theme, lang, tag, o, sw) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 700, serviceWorkers: sw ? 'allow' : 'block', locale: lang === 'es' ? 'es-ES' : 'en-US' });
  await ctx.route(u => { try { const x = new URL(u); const bad = x.protocol.startsWith('http') && x.hostname !== '127.0.0.1'; if (bad) outs.push(tag + ' ' + u); return bad; } catch (e) { return false; } }, r => r.abort());
  await ctx.addInitScript(seed(theme, lang, o));
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push(tag + ': ' + String(e).slice(0, 200)));
  page.on('console', m => { if (m.type() === 'error') errs.push(tag + ' console: ' + m.text().slice(0, 200)); });
  page.on('response', r => { if (r.status() >= 400) bads.push(tag + ' ' + r.status() + ' ' + r.url()); });
  await page.goto(base + '/index.html');
  await page.waitForFunction(() => typeof show === 'function', { timeout: 60000 });
  await page.waitForTimeout(2500);
  if (o && o.look) await page.waitForFunction(() => typeof LAMP_LUMINOUS225 === 'object' && LAMP_LUMINOUS225.ready(), { timeout: 20000 }).catch(() => {});
  return { ctx, page };
}
async function go(p, scr) { await p.evaluate(s => show(s), scr); await p.waitForTimeout(900); }
const overflow = p => p.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - document.documentElement.clientWidth);
async function heroSig(p, scope) {
  return p.evaluate(scope => {
    const gs = [...document.querySelectorAll(scope + ' [data-il-kind="turtle"], ' + scope + ' [data-lum225]')].filter(e => e.getBoundingClientRect().width > 0);
    const g = gs[0]; if (!g) return null;
    const svg = g.closest('svg');
    const norm = h => h.replace(/_m\d+/g, '_m').replace(/c165\d+_/g, 'cX_');
    return { lum: g.getAttribute('data-lum225') || '', stage: g.getAttribute('data-il-stage') || '', html: norm(svg.innerHTML), rings: [...svg.querySelectorAll('.cm-rings')].filter(x => getComputedStyle(x).display !== 'none').length };
  }, scope);
}
async function pickerInfo(p) {
  return p.evaluate(() => {
    const hosts = [...document.querySelectorAll('[data-look147]')].filter(h => h.getBoundingClientRect().width > 0);
    const h = hosts[0]; if (!h) return null;
    const lum = [...h.querySelectorAll('[data-lum225-look]')].map(b => { const s = b.querySelector('svg'); const r = s ? s.getBoundingClientRect() : { width: 0, height: 0 }; const lab = b.querySelector('.kline');
      return { id: b.getAttribute('data-lum225-look'), label: (lab.textContent || '').trim(), pressed: b.getAttribute('aria-pressed'), bw: Math.round(r.width), bh: Math.round(r.height), art: !!b.querySelector('[data-lum225]'), artSig: b.querySelector('[data-lum225]') ? b.querySelector('[data-lum225]').innerHTML.replace(/_m\d+/g, '_m') : '', clipped: lab.scrollWidth > lab.clientWidth + 1 || lab.scrollHeight > lab.clientHeight + 1 }; });
    const base = [...h.querySelectorAll('[data-il-look147]')].map(b => ({ id: b.getAttribute('data-il-look147'), label: b.textContent.trim(), pressed: b.getAttribute('aria-pressed') }));
    const head = h.querySelector('[data-lum225-head]');
    return { lum, base, head: head ? head.textContent.trim() : '' };
  });
}
async function lumClick(p, id) { await p.evaluate(() => { const b = document.querySelector('[data-lum225-pick]'); if (b && b.scrollIntoView) b.scrollIntoView({ block: 'center' }); }); const r = await p.evaluate(id => { const bs = [...document.querySelectorAll('[data-lum225-look="' + id + '"]')].filter(b => b.getBoundingClientRect().width > 0); if (!bs.length) return 'missing'; bs[0].click(); return 'ok'; }, id);
  if (r !== 'ok') { console.log('DBG', id, await p.evaluate(() => [...document.querySelectorAll('[data-look147]')].map(h => { const r = h.getBoundingClientRect(); return (h.closest('section,[id]') || {}).id + ':' + Math.round(r.width) + 'x' + Math.round(r.height) + ' lum=' + h.querySelectorAll('[data-lum225-look]').length; }).join(' | ') + ' screen=' + [...document.querySelectorAll('section[id]')].filter(s => !s.classList.contains('hidden') && s.getBoundingClientRect().height > 0).map(s => s.id).join(',') + ' active=' + friendActive101() + ' friends=' + (localStorage.getItem('lamp_friends101@p1') || '').slice(0, 300) + ' dialogs=' + [...document.querySelectorAll('dialog[open]')].map(d => d.className).join(','))); throw new Error('luminous tile ' + id + ' not visible'); } await p.waitForTimeout(700); }
const saved = p => p.evaluate(() => { try { return JSON.parse(localStorage.getItem('lamp_lumlook225@p1') || '{}').turtle || ''; } catch (e) { return 'ERR'; } });
const friends = p => p.evaluate(() => localStorage.getItem('lamp_friends101@p1'));
function friendsOk(before, after) { try { const a = JSON.parse(before), b = JSON.parse(after); if (b.lumKeepTest !== 'keep-me' || !b.nestedKeep || b.nestedKeep.a !== 1) return false; if (b.active !== a.active) return false; if (!b.turtle || b.turtle.moments < a.turtle.moments) return false; return true; } catch (e) { return false; } }
const wantShot = (w, theme, lang) => (w === 390 && theme === 'warm' && lang === 'en') || (w === 390 && theme === 'dark' && lang === 'es') || (w === 1280 && theme === 'warm' && lang === 'en') || (w === 1280 && theme === 'dark' && lang === 'es');

async function statics() {
  const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  const P = { 'lang/es.json': '11ff9789e0f1b221117ade5fda7fe94c', 'counting-lamp.js': 'e710a9b91e584412f62e7889b826c8e1', 'cursive-hints.js': 'f55e347e0aa09e746e3181393b965956', 'paint-menu-v204.js': 'ed499eedebf5377acea1df333ba1d13d', 'tile-icons-v11.js': 'b0c87bc32f9be5b021d6d768cbb46c7f' };
  for (const f in P) check('protected md5 ' + f, fs.existsSync(path.join(ROOT, f)) && md5(path.join(ROOT, f)) === P[f], fs.existsSync(path.join(ROOT, f)) ? md5(path.join(ROOT, f)) : 'missing');
  check('v197.js kept', fs.existsSync(path.join(ROOT, 'v197.js')));
  check('module shipped', fs.existsSync(path.join(ROOT, MOD)));
  const src = rd(MOD);
  let parsed = true; try { new vm.Script(src); } catch (e) { parsed = false; }
  check('module parses (node vm)', parsed);
  let es5 = true, es5err = '';
  try { execSync('node --check ' + JSON.stringify(path.join(ROOT, MOD))); } catch (e) { es5 = false; es5err = 'node --check'; }
  const code = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(JSON.stringify('').slice(0, 0), '');
  if (/(^|[^\w$.])(let|const)\s+[A-Za-z_$]/.test(src.split('ENGINE_SRC=')[0]) || /=>/.test(src.split('ENGINE_SRC=')[0])) { es5 = false; es5err = 'integration let/const/arrow'; }
  check('module is ES5 (node --check + integration scan)', es5, es5err);
  check('module has no network APIs', !/\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|importScripts/.test(src));
  check('module carries its own EN/ES label map (lang/es.json untouched)', /Espiral de Fibonacci/.test(src) && /Mosaico Voronoi/.test(src) && /Fibonacci spiral/.test(src));
  check('module has a companion registry (shared engine)', /register:\s*function/.test(src) && /REG\.turtle\s*=/.test(src));
  check('module never writes lamp_friends101 or lamp_il_look', !/(setItem|RAW\.set)\(\s*['"](lamp_friends101|lamp_il_look)/.test(src));
  const idx = rd('index.html');
  check('index.html loads module', idx.indexOf('src="' + MOD + '"') > 0);
  const sw = rd('sw.js');
  const cn = /const C='([^']+)'/.exec(sw);
  check('sw.js cache lamplight-v204r104 (digits-only)', !!cn && cn[1] === 'lamplight-v204r104' && /^lamplight-v\d+r\d+$/.test(cn[1]), cn && cn[1]);
  check('sw.js precaches module', sw.indexOf("'" + MOD + "'") > 0);
  let swok = false; try { const ctx = { self: { addEventListener() {}, skipWaiting() {}, clients: {} }, caches: {}, console, URL, Promise, fetch() {} }; ctx.self.self = ctx.self; vm.createContext(ctx); vm.runInContext(sw, ctx); swok = true; } catch (e) { swok = false; }
  check('sw.js SW_EVAL_OK', swok);
  for (const mf of ['offline.json', 'offline-opus.json']) {
    const d = JSON.parse(rd(mf)); const names = d.files.map(x => Array.isArray(x) ? x[0] : x);
    const sum = d.files.reduce((a, x) => a + (Array.isArray(x) ? x[1] : 0), 0);
    const miss = d.files.filter(x => Array.isArray(x) && x[0] !== './' && !fs.existsSync(path.join(ROOT, x[0])));
    const mm = d.files.filter(x => Array.isArray(x) && x[0] !== './' && fs.existsSync(path.join(ROOT, x[0])) && fs.statSync(path.join(ROOT, x[0])).size !== x[1]);
    check(mf + ' lists module', names.includes(MOD));
    check(mf + ' 0 missing / 0 size mismatches', miss.length === 0 && mm.length === 0 && sum === d.bytes, { miss: miss.length, mm: mm.length, sum, bytes: d.bytes });
    check(mf + ' excludes gates/ and es-drafts', !names.some(n => n.startsWith('gates/') || n.startsWith('es-drafts')));
    if (mf === 'offline.json') check('offline.json under 20 MiB', d.bytes < 20971520, d.bytes);
    console.log('INFO', mf, d.files.length, 'files', d.bytes, 'bytes');
  }
}

async function engineChecks(base) {
  const S = await session(base, 390, 844, 'warm', 'en', 'engine', { look: 'lum_fib_glass' });
  const p = S.page;
  check('engine builds at 390 px viewport', await p.evaluate(() => typeof LAMP_LUMINOUS225 === 'object' && LAMP_LUMINOUS225.ready()));
  check('engine frame removed after build', await p.evaluate(() => !document.getElementById('lum225Frame')));
  const cache = await p.evaluate(() => LAMP_LUMINOUS225.cache);
  for (const k of LOOKS) check('cache has turtle|' + k, !!cache['turtle|' + k]);
  check('4 cached looks are distinct', new Set(LOOKS.map(k => cache['turtle|' + k] && cache['turtle|' + k].inner)).size === 4);
  check('glass caches use locked crop 6 28 88 68', cache['turtle|lum_fib_glass'].vb === '6 28 88 68' && cache['turtle|lum_vor_glass'].vb === '6 28 88 68');
  check('constellation caches use 0 0 100 100', cache['turtle|lum_fib_cons'].vb === '0 0 100 100' && cache['turtle|lum_vor_cons'].vb === '0 0 100 100');
  await S.ctx.close();
  // viewport independence: 320 px wide phone must build the same art (the generator samples panes with elementFromPoint)
  const S2 = await session(base, 320, 700, 'warm', 'en', 'engine320', { look: 'lum_fib_cons' });
  const c2 = await S2.page.evaluate(() => LAMP_LUMINOUS225.cache);
  for (const k of LOOKS) check('320 px viewport builds identical ' + k, !!c2['turtle|' + k] && c2['turtle|' + k].inner === cache['turtle|' + k].inner);
  await S2.ctx.close();
}

async function cell(base, w, h, theme, lang) {
  const tag = w + '-' + theme + '-' + lang;
  const S = await session(base, w, h, theme, lang, tag, {});
  const p = S.page;
  const f0 = await friends(p);
  await go(p, 'look');
  await p.waitForFunction(() => typeof LAMP_LUMINOUS225 === 'object' && LAMP_LUMINOUS225.ready(), { timeout: 20000 }).catch(() => {});
  await p.waitForTimeout(800);
  let pi = await pickerInfo(p);
  check(tag + ' picker present', !!pi);
  if (!pi) { await S.ctx.close(); return; }
  check(tag + ' picker shows Classic row: Inner light, Constellation, Stained glass', pi.base.length === 3 && ['inner', 'constellation', 'glass'].every(x => pi.base.some(b => b.id === x)), pi.base);
  check(tag + ' picker shows 4 luminous looks', pi.lum.length === 4 && LOOKS.every(x => pi.lum.some(b => b.id === x)), pi.lum.map(b => b.id));
  for (const b of pi.lum) {
    check(tag + ' label ' + b.id + ' (' + lang + ')', b.label === LBL[lang][b.id], b.label);
    check(tag + ' label not clipped ' + b.id, !b.clipped, b.label);
    check(tag + ' badge 88 px ' + b.id, Math.abs(b.bw - 88) <= 1 && Math.abs(b.bh - 88) <= 1, [b.bw, b.bh]);
    check(tag + ' badge art rendered ' + b.id, b.art);
  }
  check(tag + ' 4 badge arts distinct', new Set(pi.lum.map(b => b.artSig)).size === 4, pi.lum.map(b => b.artSig.length));
  check(tag + ' luminous group heading ' + lang, lang === 'es' ? /Aspectos luminosos/.test(pi.head) : /Luminous looks for Ripple Turtle/.test(pi.head), pi.head);
  check(tag + ' no horizontal overflow on Look', (await overflow(p)) <= 0, await overflow(p));
  if (SHOTS && wantShot(w, theme, lang)) {
    await p.evaluate(() => { const h = [...document.querySelectorAll('[data-look147]')].find(h => h.getBoundingClientRect().width > 0); if (h) h.scrollIntoView({ block: 'center' }); });
    await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(SHOTS, 'picker-' + tag + '.png') });
  }
  const sigs = {};
  for (const id of LOOKS) {
    await go(p, 'look');
    await p.waitForFunction(() => [...document.querySelectorAll('[data-lum225-look]')].some(b => b.getBoundingClientRect().width > 0), { timeout: 15000 }).catch(() => {});
    await lumClick(p, id);
    check(tag + ' click ' + id + ' saves it', (await saved(p)) === id, await saved(p));
    pi = await pickerInfo(p);
    check(tag + ' ' + id + ' tile pressed, others not', pi && pi.lum.every(b => (b.id === id) === (b.pressed === 'true')) && pi.base.every(b => b.pressed !== 'true'), pi && { lum: pi.lum.map(b => b.id + '=' + b.pressed), base: pi.base.map(b => b.id + '=' + b.pressed) });
    for (const scr of ['hub', 'kids', 'lib']) {
      await go(p, scr);
      if (scr !== 'lib') {
        const hs = await heroSig(p, scr === 'hub' ? '#hub' : '#kids');
        check(tag + ' ' + scr + ' shows ' + id, !!hs && hs.lum === id, hs && { lum: hs.lum, stage: hs.stage });
        if (hs) { check(tag + ' ' + scr + ' no stray motion ripple ring on luminous art', hs.rings === 0, hs.rings); if (scr === 'hub') sigs[id] = hs.html; }
      }
      await p.reload(); await p.waitForFunction(() => typeof show === 'function', { timeout: 60000 }); await p.waitForTimeout(4500);
      await p.waitForFunction(() => typeof LAMP_LUMINOUS225 === 'object' && LAMP_LUMINOUS225.ready(), { timeout: 20000 }).catch(() => {});
      await go(p, scr);
      check(tag + ' ' + id + ' survives reload on ' + scr, (await saved(p)) === id, await saved(p));
      check(tag + ' friend record keys kept after reload on ' + scr + ' (' + id + ')', friendsOk(f0, await friends(p)), (await friends(p) || '').slice(0, 200));
      if (scr !== 'lib') { const hs = await heroSig(p, scr === 'hub' ? '#hub' : '#kids'); check(tag + ' ' + scr + ' still shows ' + id + ' after reload', !!hs && hs.lum === id, hs && hs.lum); }
      check(tag + ' no horizontal overflow ' + scr, (await overflow(p)) <= 0);
    }
    if (SHOTS && wantShot(w, theme, lang)) {
      await go(p, 'hub'); await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(400);
      await p.screenshot({ path: path.join(SHOTS, 'home-' + id + '-' + tag + '.png') });
    }
  }
  check(tag + ' 4 luminous Home heroes render distinct art', LOOKS.every(k => sigs[k]) && new Set(LOOKS.map(k => sigs[k])).size === 4, LOOKS.map(k => (sigs[k] || '').length));
  await go(p, 'look');
  await p.locator('[data-il-look147="inner"]').locator('visible=true').first().click(); await p.waitForTimeout(900);
  check(tag + ' Classic (Inner light) clears luminous look', (await saved(p)) === '', await saved(p));
  await go(p, 'hub');
  let hs = await heroSig(p, '#hub');
  check(tag + ' Home shows Classic turtle after Inner light', !!hs && !hs.lum, hs && hs.lum);
  await go(p, 'look'); pi = await pickerInfo(p);
  check(tag + ' Classic tile pressed again, no luminous pressed', pi && pi.base.some(b => b.id === 'inner' && b.pressed === 'true') && pi.lum.every(b => b.pressed !== 'true'), pi && pi.base);
  await p.locator('[data-il-look147="glass"]').locator('visible=true').first().click(); await p.waitForTimeout(1500);
  check(tag + ' existing Stained glass look saved as before', (await p.evaluate(() => localStorage.getItem('lamp_il_look@p1'))) === 'glass');
  await go(p, 'hub'); hs = await heroSig(p, '#hub');
  check(tag + ' existing Stained glass look not replaced by luminous', !!hs && !hs.lum, hs && hs.lum);
  await S.ctx.close();
}

async function extras(base) {
  let S = await session(base, 390, 844, 'warm', 'en', 'egg', { egg: true, look: 'lum_vor_cons' });
  await go(S.page, 'hub');
  const egg = await S.page.evaluate(() => { const s = [...document.querySelectorAll('#hub svg')].filter(s => s.getBoundingClientRect().width > 40); return { egg: s.some(x => x.classList.contains('egg199') || x.getAttribute('data-il-stage') === 'egg'), lum: !!document.querySelector('#hub [data-lum225]') }; });
  check('egg: turtle still in egg shows egg, not luminous art', egg.egg && !egg.lum, egg);
  await S.ctx.close();
  S = await session(base, 390, 844, 'warm', 'en', 'owl', { active: 'owl', look: 'lum_fib_glass' });
  await go(S.page, 'look'); await S.page.waitForTimeout(800);
  const pi = await pickerInfo(S.page);
  check('owl active: luminous Ripple tiles not offered', !!pi && pi.lum.length === 0, pi && pi.lum.length);
  check('owl active: owl art not luminous', await S.page.evaluate(() => !document.querySelector('[data-lum225][data-il-kind="owl"]')));
  await S.ctx.close();
  S = await session(base, 390, 844, 'warm', 'en', 'reg', {});
  const reg = await S.page.evaluate(() => typeof LAMP_LUMINOUS225 === 'object' ? { reg: typeof LAMP_LUMINOUS225.register, turtle: !!LAMP_LUMINOUS225.specs.turtle, looks: LAMP_LUMINOUS225.looks.length } : null);
  check('shared engine exposes registry with Ripple Turtle spec and 4 looks', !!reg && reg.reg === 'function' && reg.turtle && reg.looks === 4, reg);
  await S.ctx.close();
}

/* QA r103 fixes: 10 consecutive reloads with lum_fib_cons saved, and egg-state picker. */
async function reloadStress(base) {
  const S = await session(base, 390, 844, 'warm', 'en', 'stress', { look: 'lum_fib_cons' });
  const p = S.page;
  for (let i = 1; i <= 10; i++) {
    await p.reload(); await p.waitForFunction(() => typeof show === 'function', { timeout: 60000 }); await p.waitForTimeout(4500);
    await p.waitForFunction(() => typeof LAMP_LUMINOUS225 === 'object' && LAMP_LUMINOUS225.ready(), { timeout: 20000 }).catch(() => {});
    await go(p, 'hub');
    const hs = await heroSig(p, '#hub');
    const rings = await p.evaluate(() => [...document.querySelectorAll('#hub .cm-rings')].filter(x => getComputedStyle(x).display !== 'none' && x.getClientRects().length).length);
    check('reload stress ' + i + '/10: saved lum_fib_cons kept', (await saved(p)) === 'lum_fib_cons', await saved(p));
    check('reload stress ' + i + '/10: Home shows luminous art', !!hs && hs.lum === 'lum_fib_cons', hs && hs.lum);
    check('reload stress ' + i + '/10: 0 visible classic .cm-rings on Home', rings === 0, rings);
    await go(p, 'look');
    await p.waitForTimeout(600);
    const pi = await pickerInfo(p);
    const hostVisible = await p.evaluate(() => [...document.querySelectorAll('#look [data-look147]')].filter(h => h.getBoundingClientRect().width > 0).length);
    check('reload stress ' + i + '/10: Looks picker host present on Look & feel', !!pi && hostVisible >= 1, { pi: !!pi, hostVisible });
    check('reload stress ' + i + '/10: 3 classic tiles visible', !!pi && pi.base.length === 3 && ['inner', 'constellation', 'glass'].every(x => pi.base.some(b => b.id === x)), pi && pi.base);
    check('reload stress ' + i + '/10: 4 luminous tiles visible with art', !!pi && pi.lum.length === 4 && LOOKS.every(x => pi.lum.some(b => b.id === x)) && pi.lum.every(b => b.art && b.bw > 0), pi && pi.lum.map(b => b.id + (b.art ? '' : ':noart')));
    check('reload stress ' + i + '/10: lum_fib_cons tile pressed', !!pi && pi.lum.some(b => b.id === 'lum_fib_cons' && b.pressed === 'true'), pi && pi.lum.map(b => b.id + '=' + b.pressed));
    if (SHOTS && (i === 1 || i === 10)) {
      await p.evaluate(() => { const h = [...document.querySelectorAll('#look [data-look147]')].find(h => h.getBoundingClientRect().width > 0); if (h) h.scrollIntoView({ block: 'center' }); });
      await p.waitForTimeout(300);
      await p.screenshot({ path: path.join(SHOTS, 'reload-stress-' + i + '-look-390-warm-en.png') });
      await go(p, 'hub'); await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(400);
      await p.screenshot({ path: path.join(SHOTS, 'reload-stress-' + i + '-home-390-warm-en.png') });
    }
  }
  // after the 10 reloads the kid can still go back to Classic from the picker
  await go(p, 'look');
  const inner = p.locator('[data-il-look147="inner"]').locator('visible=true').first();
  let clicked = true; try { await inner.click({ timeout: 10000 }); } catch (e) { clicked = false; }
  await p.waitForTimeout(1000);
  check('reload stress: Classic (Inner light) reachable and clears luminous after 10 reloads', clicked && (await saved(p)) === '', { clicked, saved: await saved(p) });
  await S.ctx.close();

  // Simulated missing base Looks card (the bad-reload state): the module must rebuild it.
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, serviceWorkers: 'block' });
  await ctx.addInitScript(seed('warm', 'en', { look: 'lum_fib_cons' }));
  await ctx.addInitScript(() => { if (window !== top) return; const kill = () => { const c = document.querySelector('#look [data-look147-card]'); if (c && !c.hasAttribute('data-lum225-restored')) c.remove(); }; document.addEventListener('DOMContentLoaded', () => { kill(); new MutationObserver(kill).observe(document.documentElement, { childList: true, subtree: true }); }); });
  const q = await ctx.newPage();
  q.on('pageerror', e => errs.push('sim: ' + String(e).slice(0, 200)));
  await q.goto(base + '/index.html'); await q.waitForTimeout(4500);
  await go(q, 'hub');
  const rings2 = await q.evaluate(() => [...document.querySelectorAll('#hub .cm-rings')].filter(x => getComputedStyle(x).display !== 'none' && x.getClientRects().length).length);
  check('simulated lost base Looks card: 0 visible classic .cm-rings on Home', rings2 === 0, rings2);
  await go(q, 'look'); await q.waitForTimeout(800);
  const ps = await pickerInfo(q);
  check('simulated lost base Looks card: Looks picker rebuilt', !!ps && (await q.evaluate(() => !!document.querySelector('#look [data-lum225-restored] [data-look147]'))), ps && { base: ps.base.length, lum: ps.lum.length });
  check('simulated lost base Looks card: 3 classic + 4 luminous tiles', !!ps && ps.base.length === 3 && ps.lum.length === 4 && ps.lum.every(b => b.art), ps && { base: ps.base.length, lum: ps.lum.length });
  if (SHOTS) { await q.evaluate(() => { const h = document.querySelector('#look [data-look147]'); if (h) h.scrollIntoView({ block: 'center' }); }); await q.waitForTimeout(300); await q.screenshot({ path: path.join(SHOTS, 'rebuilt-looks-card-390-warm-en.png') }); }
  await q.evaluate(() => { const b = document.querySelector('#look [data-il-look147="inner"]'); if (b) b.click(); }); await q.waitForTimeout(1200);
  check('simulated lost base Looks card: rebuilt Classic tile works (clears luminous)', (await saved(q)) === '', await saved(q));
  await ctx.close();
}

async function eggPicker(base) {
  for (const lang of ['en', 'es']) {
    const S = await session(base, 390, 844, 'warm', lang, 'eggpick-' + lang, { egg: true });
    const p = S.page;
    await go(p, 'look'); await p.waitForTimeout(1500);
    const r = await p.evaluate(() => ({ host: document.querySelectorAll('#look [data-look147]').length, base: document.querySelectorAll('#look [data-il-look147]').length, head: document.querySelectorAll('[data-lum225-head]').length, lum: document.querySelectorAll('[data-lum225-look]').length, headingText: [...document.querySelectorAll('#look *')].filter(e => e.children.length === 0 && /Luminous looks for|Aspectos luminosos/.test(e.textContent || '')).length }));
    check('egg ' + lang + ': classic Looks row still present', r.host >= 1 && r.base === 3, r);
    check('egg ' + lang + ': no luminous heading while Ripple Turtle is an egg', r.head === 0 && r.headingText === 0, r);
    check('egg ' + lang + ': 0 luminous tiles while Ripple Turtle is an egg', r.lum === 0, r);
    if (SHOTS && lang === 'en') { await p.evaluate(() => { const h = document.querySelector('#look [data-look147]'); if (h) h.scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(300); await p.screenshot({ path: path.join(SHOTS, 'egg-look-picker-390-warm-en.png') }); }
    await S.ctx.close();
  }
}

async function upgrade() {
  const tmp = fs.mkdtempSync('/tmp/lum103-up-');
  const oldDir = path.join(tmp, 'old'), serveDir = path.join(tmp, 'serve');
  fs.mkdirSync(oldDir); fs.mkdirSync(serveDir);
  execSync('git -C ' + JSON.stringify(ROOT) + ' archive ' + OLD_REF + ' | tar -x -C ' + JSON.stringify(oldDir));
  execSync('cp -a ' + JSON.stringify(oldDir) + '/. ' + JSON.stringify(serveDir));
  let dir = serveDir;
  const srv = await serve(() => dir);
  const base = 'http://127.0.0.1:' + srv.address().port;
  try {
    const S = await session(base, 390, 844, 'dark', 'es', 'upgrade', {}, true);
    const p = S.page;
    let keys = [];
    for (let i = 0; i < 60; i++) { keys = await p.evaluate(() => caches.keys()); if (keys.includes('lamplight-v204r102') && await p.evaluate(() => !!navigator.serviceWorker.controller)) break; await p.waitForTimeout(1000); }
    check('upgrade: r102 cache installed first', keys.includes('lamplight-v204r102'), keys);
    check('upgrade: r102 has no luminous module', await p.evaluate(() => typeof LAMP_LUMINOUS225 === 'undefined'));
    const fBefore = await friends(p);
    dir = ROOT;
    await p.evaluate(() => navigator.serviceWorker.getRegistration().then(r => r && r.update())).catch(() => {});
    for (let i = 0; i < 90; i++) { keys = await p.evaluate(() => caches.keys()); if (keys.includes('lamplight-v204r104')) break; await p.waitForTimeout(1000); if (i === 5) await p.reload().catch(() => {}); }
    await p.reload().catch(() => {}); await p.waitForTimeout(3500);
    for (let i = 0; i < 30; i++) { keys = await p.evaluate(() => caches.keys()); if (!keys.includes('lamplight-v204r102')) break; await p.waitForTimeout(1000); }
    check('upgrade: r104 cache installed', keys.includes('lamplight-v204r104'), keys);
    check('upgrade: r102 cache pruned', !keys.includes('lamplight-v204r102'), keys);
    check('upgrade: module precached in r104', await p.evaluate(async () => { const c = await caches.open('lamplight-v204r104'); const ks = await c.keys(); return ks.some(k => /luminous-companions-v225\.js/.test(k.url)); }));
    await p.waitForFunction(() => typeof LAMP_LUMINOUS225 === 'object', { timeout: 20000 }).catch(() => {});
    await go(p, 'look'); await p.waitForTimeout(1500);
    const tile = await p.$('[data-lum225-look="lum_vor_glass"]');
    check('upgrade: picker offers luminous looks after upgrade', !!tile);
    if (tile) { await lumClick(p, 'lum_vor_glass'); }
    check('upgrade: luminous look saved after upgrade', (await saved(p)) === 'lum_vor_glass', await saved(p));
    check('upgrade: friend record kept through upgrade', friendsOk(fBefore, await friends(p)));
    await S.ctx.setOffline(true);
    await p.reload().catch(() => {}); await p.waitForTimeout(3500);
    check('upgrade: offline reload stays controlled by SW', await p.evaluate(() => !!navigator.serviceWorker.controller));
    await p.waitForFunction(() => typeof LAMP_LUMINOUS225 === 'object' && LAMP_LUMINOUS225.ready(), { timeout: 20000 }).catch(() => {});
    await go(p, 'hub');
    const hs = await heroSig(p, '#hub');
    check('upgrade: offline Home shows saved luminous look', !!hs && hs.lum === 'lum_vor_glass', hs && hs.lum);
    await go(p, 'kids');
    const hk = await heroSig(p, '#kids');
    check('upgrade: offline Kids shows saved luminous look', !!hk && hk.lum === 'lum_vor_glass', hk && hk.lum);
    check('upgrade: offline saved look persists', (await saved(p)) === 'lum_vor_glass');
    if (SHOTS) { await go(p, 'hub'); await p.screenshot({ path: path.join(SHOTS, 'offline-home-after-upgrade-390-dark-es.png') }); }
    await S.ctx.close();
  } finally { srv.close(); fs.rmSync(tmp, { recursive: true, force: true }); }
}

(async () => {
  if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  await statics();
  const srv = await serve(() => ROOT); const base = 'http://127.0.0.1:' + srv.address().port;
  browser = await chromium.launch({ executablePath: process.env.LUM103_CHROME || '/usr/bin/google-chrome' });
  try {
    await engineChecks(base);
    for (const [w, h] of [[390, 844], [1280, 800]]) for (const theme of ['warm', 'dark']) for (const lang of ['en', 'es']) await cell(base, w, h, theme, lang);
    await extras(base);
    await reloadStress(base);
    await eggPicker(base);
    await upgrade();
  } catch (e) { check('gate ran to the end without crashing', false, String(e && e.stack || e).slice(0, 600)); }
  finally { await browser.close(); srv.close(); }
  check('0 page/console errors', errs.length === 0, errs.slice(0, 5));
  check('0 outside requests', outs.length === 0, outs.slice(0, 3));
  check('0 HTTP >= 400', bads.length === 0, bads.slice(0, 3));
  const total = pass + fail;
  if (total < MINC) { fail++; fails.push('ran fewer than ' + MINC + ' checks: ' + total); console.log('FAIL: ran fewer than ' + MINC + ' checks:', total); }
  console.log('RESULT luminous-turtle-r103: ' + pass + ' pass / ' + fail + ' fail (' + (pass + fail) + ' checks)');
  process.exit(fail ? 1 : 0);
})();

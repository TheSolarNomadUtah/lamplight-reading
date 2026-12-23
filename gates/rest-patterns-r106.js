#!/usr/bin/env node
/* Gate: rest-patterns-r106.js. Curator's Rest of Patterns upgrades (rest-patterns-v226.js):
   1 Seed head (Grow a Fractal sunflower), 2 Moon month (Moon-phase dusk), 3 Try a block (My patterns), 4 Gears + Flower curve (Pattern Loom).
   Cells: 390x844 & 1280x800 x Warm & Dark (look 'dark'). Static: ES5 parse, kit byte-for-byte, sw cache/precache, manifests, protected md5s.
   Professor Pi polish: singular "1 lap" / "1 straight ray", quilt hint "Four blocks together make a new picture."
   Run: flock /tmp/lamplight-browser.lock node gates/rest-patterns-r106.js [ROOT]   (unique env RP106_*; fails under RP106_MIN_CHECKS, default 150) */
const { chromium } = require(process.env.RP106_PW || '/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core');
const fs = require('fs'), path = require('path'), http = require('http'), vm = require('vm'), crypto = require('crypto');
const ROOT = path.resolve(process.argv[2] || process.env.RP106_ROOT || path.join(__dirname, '..'));
const SHOTS = process.env.RP106_SHOTS || '';
const MINC = +(process.env.RP106_MIN_CHECKS || 150);
const KIT = process.env.RP106_KIT || '/workspace/curator/files/rest-of-patterns-upgrades-2026-12-21/rest-patterns-kit.js';
const MOD = 'rest-patterns-v226.js';
let pass = 0, fail = 0; const fails = [];
function check(name, ok, detail) { if (ok) pass++; else { fail++; const m = name + (detail !== undefined ? ' :: ' + JSON.stringify(detail).slice(0, 300) : ''); fails.push(m); console.log('FAIL:', m); } }
const md5 = b => crypto.createHash('md5').update(b).digest('hex');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.opus': 'audio/ogg', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain' };
function serve(dir) { return new Promise(res => { const srv = http.createServer((req, rs) => { let rel = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname); if (rel.endsWith('/')) rel += 'index.html'; fs.readFile(path.join(dir, rel), (e, d) => { if (e) { rs.statusCode = 404; return rs.end('nf'); } rs.setHeader('content-type', MIME[path.extname(rel)] || 'application/octet-stream'); rs.setHeader('cache-control', 'no-cache'); rs.end(d); }); }); srv.listen(0, '127.0.0.1', () => res(srv)); }); }
const PROT = { 'lang/es.json': '11ff9789e0f1b221117ade5fda7fe94c', 'counting-lamp.js': 'e710a9b91e584412f62e7889b826c8e1', 'cursive-hints.js': 'f55e347e0aa09e746e3181393b965956', 'paint-menu-v204.js': 'ed499eedebf5377acea1df333ba1d13d', 'tile-icons-v11.js': 'b0c87bc32f9be5b021d6d768cbb46c7f' };

function statics() {
  const rd = f => fs.readFileSync(path.join(ROOT, f));
  for (const f in PROT) check('protected md5 ' + f, md5(rd(f)) === PROT[f], md5(rd(f)));
  check('v197.js kept', fs.existsSync(path.join(ROOT, 'v197.js')));
  const mod = rd(MOD).toString();
  try { new vm.Script(mod); check('node parse ' + MOD, true); } catch (e) { check('node parse ' + MOD, false, String(e)); }
  const code = mod.replace(/\/\*[\s\S]*?\*\//g, '');
  check(MOD + ' strict ES5 (no let/const/arrow/template/class)', !/\b(let|const|class)\s|=>|\x60/.test(code));
  check(MOD + ' no outside requests', !/https?:\/\/(?!www\.w3\.org)|fetch\(|XMLHttpRequest|importScripts/.test(code));
  if (fs.existsSync(KIT)) { const k = fs.readFileSync(KIT); check('kit byte-for-byte at start of module', rd(MOD).slice(0, k.length).equals(k)); }
  check('one top-level string table RP226_S', (mod.match(/var RP226_S = \{/g) || []).length === 1);
  check('Professor Pi quilt hint', mod.indexOf('Tap a block to turn it. Four blocks together make a new picture.') >= 0 && /quiltHint: "[^"]*Four blocks together make a new picture\./.test(mod));
  check('banned quilt name absent', !/drunkard/i.test(mod));
  check('no es-drafts file shipped', !fs.existsSync(path.join(ROOT, 'es-drafts-rest-patterns.json')));
  const html = rd('index.html').toString();
  check('index.html loads module after luminous-companions-v225.js', html.indexOf('<script src="luminous-companions-v225.js">') > 0 && html.indexOf('<script src="' + MOD + '">') > html.indexOf('<script src="luminous-companions-v225.js">'));
  const sw = rd('sw.js').toString();
  try { const c = vm.runInNewContext(sw + ';({C:C,F:F})', { self: { addEventListener() {}, skipWaiting() {} }, caches: {} });
    check('sw cache lamplight-v204r107', c.C === 'lamplight-v204r107', c.C);
    check('sw precache 514 entries incl module', c.F.length === 514 && c.F.indexOf(MOD) >= 0, c.F.length);
    check('SW_EVAL_OK', true);
  } catch (e) { check('sw vm eval', false, String(e)); }
  for (const f of ['offline.json', 'offline-opus.json']) {
    const d = JSON.parse(rd(f).toString()), ks = d.files.map(x => Array.isArray(x) ? x[0] : x);
    check(f + ' 2584 files', ks.length === 2584, ks.length);
    check(f + ' has module, no gates/ or es-drafts', ks.indexOf(MOD) >= 0 && !ks.some(k => /^gates\/|es-drafts/.test(k)));
    if (f === 'offline.json') check('offline.json under 20 MiB', d.bytes < 20971520, d.bytes);
    console.log(f, ks.length, 'files', d.bytes, 'B');
  }
}
const INIT = (look, lang) => "try{localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_whatsnew101','1');localStorage.setItem('lamp_look',JSON.stringify({theme:'" + look + "'}));" + (lang ? "localStorage.setItem('lamp_lang_device','" + lang + "');localStorage.setItem('lamp_lang','" + lang + "');" : "") + "}catch(e){}";
async function open(b, base, W, look, reduced, lang) {
  const ctx = await b.newContext({ viewport: { width: W, height: W < 700 ? 844 : 800 }, serviceWorkers: 'block', hasTouch: W < 700, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  await ctx.addInitScript(INIT(look, lang));
  const p = await ctx.newPage(), errs = [], outside = [];
  p.on('pageerror', e => errs.push('pageerror ' + e));
  p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text()); });
  p.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) errs.push('http ' + r.status() + ' ' + r.url()); });
  p.on('request', r => { if (!r.url().startsWith(base) && !/^(data|blob):/.test(r.url())) outside.push(r.url()); });
  await p.goto(base + '/index.html'); await p.waitForTimeout(2500);
  await p.evaluate(() => show('patterns')); await p.waitForTimeout(800);
  return { ctx, p, errs, outside };
}
const overflow = p => p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
const cvFill = p => p.evaluate(() => { const cv = document.getElementById('patGrowCv'), d = HTMLCanvasElement.prototype.getContext.call(cv, '2d').getImageData(0, 0, cv.width, cv.height).data, W = cv.width, H = cv.height; let ink = 0; const bg = [d[0], d[1], d[2]]; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - bg[0]) + Math.abs(d[i + 1] - bg[1]) + Math.abs(d[i + 2] - bg[2]) > 40) ink++; return { fill: ink / (W * H), bg: bg.join(',') }; });
async function shotEl(p, name, sel) { if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true }); const el = await p.$(sel); if (el) { await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(250); await el.screenshot({ path: path.join(SHOTS, name + '.png') }); } }
async function shotView(p, name, sel) { if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true }); await p.evaluate(s => { const e = document.querySelector(s); if (e) e.scrollIntoView({ block: 'start' }); window.scrollBy(0, -60); }, sel); await p.waitForTimeout(250); await p.screenshot({ path: path.join(SHOTS, name + '.png') }); }


/* r107 regression (QA de92207): depth 0 / n = 1 sunflower must be one neat centred seed, never a giant clipped circle */
const seedBox = p => p.evaluate(() => { const cv = document.getElementById('patGrowCv'), W = cv.width, H = cv.height, d = HTMLCanvasElement.prototype.getContext.call(cv, '2d').getImageData(0, 0, W, H).data; const bg = [d[0], d[1], d[2]]; let ink = 0, edge = 0, x0 = W, y0 = H, x1 = -1, y1 = -1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = 4 * (y * W + x); if (Math.abs(d[i] - bg[0]) + Math.abs(d[i + 1] - bg[1]) + Math.abs(d[i + 2] - bg[2]) > 40) { ink++; if (x === 0 || y === 0 || x === W - 1 || y === H - 1) edge++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } } return { W, H, ink, fill: ink / (W * H), edge, box: ink ? [x0 / W, y0 / H, (x1 + 1) / W, (y1 + 1) / H].map(v => +v.toFixed(3)) : null, depth: PAT106.grow.depth, shape: PAT106.grow.shape, seeds: cv.getAttribute('data-rp226-seeds') }; });
function checkSeedBox(name, b) {
  check(name + ': sunflower at depth 0 (n = 1)', b.shape === 'sunflower' && (b.depth | 0) === 0 && b.seeds === '1', b);
  check(name + ': single seed drawn, neat (0.0005 < fill < 0.05)', b.fill > 0.0005 && b.fill < 0.05, b);
  check(name + ': bounding box inside 15%..85% of canvas', !!b.box && b.box[0] >= 0.15 && b.box[1] >= 0.15 && b.box[2] <= 0.85 && b.box[3] <= 0.85, b);
  check(name + ': centred', !!b.box && Math.abs((b.box[0] + b.box[2]) / 2 - 0.5) < 0.03 && Math.abs((b.box[1] + b.box[3]) / 2 - 0.5) < 0.03, b);
  check(name + ': no seed pixels touch canvas edges', b.edge === 0, b);
}
async function clickSeed(p, shape) {
  const sel = '#patterns button[onclick*="patGrowSet106(\'shape\',\'' + shape + '\')"], #patterns [data-v198pick="' + shape + '"], #patterns button[data-shape="' + shape + '"]';
  const btns = await p.$$(sel);
  for (const b of btns) { if (await b.isVisible().catch(() => false)) { await b.click(); return 'click'; } }
  const all = await p.$$('#patterns button');
  for (const b of all) { const t = (await b.textContent().catch(() => '')).trim(); if ((shape === 'sunflower' ? /^(Sunflower|Girasol)$/i : /^(Tree|\u00c1rbol)$/i).test(t) && await b.isVisible().catch(() => false)) { await b.click(); return 'click-label'; } }
  await p.evaluate(s => patGrowSet106('shape', s), shape); return 'call';
}
async function cell(b, base, W, look) {
  const tag = W + '-' + look, c = await open(b, base, W, look, false), p = c.p;
  const night = look === 'dark';
  const preview = (W === 390 && look === 'warm') || (W === 1280 && look === 'dark');
  /* ---------- 1 seed head ---------- */
  /* r107: exact QA repro - reload, open Grow a Fractal (starts on Tree), select Sunflower at depth 0 */
  await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(() => show('patterns')); await p.waitForTimeout(800);
  await p.evaluate(() => patOpen106('grow')); await p.waitForTimeout(1500);
  const how = await clickSeed(p, 'sunflower'); await p.waitForTimeout(1800);
  const sb1 = await seedBox(p); sb1.how = how;
  checkSeedBox(tag + ' repro reload->Grow->Sunflower', sb1);
  if (preview) { await shotEl(p, tag + '-0-seed-depth0-canvas', '#patGrowCv'); await shotView(p, tag + '-0-seed-depth0', '#patGrowCv'); }
  check(tag + ' seed UI present', await p.$('#patterns [data-rp226-seed]') !== null);
  for (let i = 0; i < 4; i++) { await p.evaluate(() => patGrowStep106()); await p.waitForTimeout(900); }
  await p.waitForTimeout(600);
  let f = await cvFill(p);
  check(tag + ' seed head fills (>35% of canvas, old ~7%)', f.fill > 0.35, f);
  check(tag + ' seed head paper matches look', night ? f.bg === '18,14,24' : f.bg === '246,239,224', f.bg);
  let st = await p.evaluate(() => ({ angle: PAT106.grow.angle, stat: (document.querySelector('[data-rp226-seedstat]') || {}).textContent, depth: PAT106.grow.depth }));
  check(tag + ' golden angle shows spiral families', Math.abs(st.angle - 137.5) < 0.01 && /spirals one way/.test(st.stat || ''), st);
  if (preview) { await shotEl(p, tag + '-1-seed-canvas', '#patGrowCv'); await shotView(p, tag + '-1-seed-golden', '#patGrowCv'); }
  for (const [a, want] of [[90, '4 straight rays'], [120, '3 straight rays'], [144, '5 straight rays']]) {
    await p.click('[data-rp226-a="' + a + '"]'); await p.waitForTimeout(900);
    st = await p.evaluate(() => ({ angle: PAT106.grow.angle, stat: (document.querySelector('[data-rp226-seedstat]') || {}).textContent }));
    check(tag + ' angle ' + a + ' -> ' + want, Math.abs(st.angle - a) < 0.01 && st.stat === want, st);
    f = await cvFill(p); check(tag + ' angle ' + a + ' seeds overlap into rays/arms (>12% of canvas, old ~7%)', f.fill > 0.12, f);
    if (a === 144 && preview) await shotEl(p, tag + '-1-seed-144-canvas', '#patGrowCv');
  }
  await p.click('[data-rp226-a="137.5"]'); await p.waitForTimeout(900);
  st = await p.evaluate(() => ({ angle: PAT106.grow.angle, stat: document.querySelector('[data-rp226-seedstat]').textContent }));
  check(tag + ' Golden button back to 137.5 spirals', Math.abs(st.angle - 137.5) < 0.01 && /spirals one way/.test(st.stat), st);
  await p.evaluate(() => { const r = document.getElementById('rp226ang'); r.value = '120'; r.dispatchEvent(new Event('input', { bubbles: true })); }); await p.waitForTimeout(900);
  st = await p.evaluate(() => ({ angle: PAT106.grow.angle, stat: document.querySelector('[data-rp226-seedstat]').textContent, min: document.getElementById('rp226ang').min }));
  check(tag + ' slider sets 120 (min 90)', Math.abs(st.angle - 120) < 0.01 && st.stat === '3 straight rays' && st.min === '90', st);
  for (let i = 0; i < 20; i++) { await p.evaluate(() => patGrowTwist106(4)); await p.waitForTimeout(120); }
  await p.waitForTimeout(600);
  st = await p.evaluate(() => ({ angle: PAT106.grow.angle }));
  check(tag + ' Straighter reaches 90 and stops', Math.abs(st.angle - 90) < 0.01, st);
  for (let i = 0; i < 40; i++) { await p.evaluate(() => patGrowTwist106(-4)); await p.waitForTimeout(80); }
  st = await p.evaluate(() => ({ angle: PAT106.grow.angle }));
  check(tag + ' Bendier stops at 150', Math.abs(st.angle - 150) < 0.01, st);
  await p.click('[data-rp226-a="137.5"]'); await p.waitForTimeout(800);
  for (let i = 0; i < 24; i++) { await p.evaluate(() => patGrowStep106()); await p.waitForTimeout(450); }
  await p.waitForTimeout(1200);
  const capRead = () => p.evaluate(() => ({ depth: PAT106.grow.depth, seeds: document.getElementById('patGrowCv').getAttribute('data-rp226-seeds'), msg: (document.getElementById('patGrowMsg') || {}).textContent }));
  const cap1 = await capRead();
  for (let i = 0; i < 4; i++) { await p.evaluate(() => patGrowStep106()); await p.waitForTimeout(600); }
  await p.waitForTimeout(800);
  const cap2 = await capRead();
  check(tag + ' sunflower cap: extra Grow taps change nothing', cap1.depth === cap2.depth && cap1.seeds === cap2.seeds, { cap1, cap2 });
  check(tag + ' sunflower cap message shown', /as far as this seed grows/i.test(cap2.msg || ''), cap2.msg);
  check(tag + ' seed head still filled at cap', (await cvFill(p)).fill > 0.35);
  await p.evaluate(() => patGrowSet106('shape', 'tree')); await p.waitForTimeout(900);
  check(tag + ' seed UI hidden for Tree', await p.$('#patterns [data-rp226-seed]') === null);
  /* r107: after the seed cap, switch Tree -> Sunflower (sunflower comes back at depth 0) */
  await clickSeed(p, 'sunflower'); await p.waitForTimeout(1500);
  const sb2 = await seedBox(p);
  if ((sb2.depth | 0) === 0) checkSeedBox(tag + ' after cap: Tree->Sunflower', sb2);
  else { check(tag + ' after cap: Tree->Sunflower back at depth 0', false, sb2); }
  await clickSeed(p, 'tree'); await p.waitForTimeout(800);
  await clickSeed(p, 'sunflower'); await p.waitForTimeout(400);
  checkSeedBox(tag + ' after cap: Tree->Sunflower straight after switch (400 ms)', await seedBox(p));

  /* ---------- 2 moon month ---------- */
  await p.evaluate(() => patOpen106('moon')); await p.waitForTimeout(1600);
  let m = await p.evaluate(() => ({ tiles: document.querySelectorAll('[data-rp226-day]').length, d: (document.querySelector('[data-rp226-moonday]') || {}).textContent, n: (document.querySelector('[data-rp226-moonname]') || {}).textContent }));
  check(tag + ' moon month 30 day tiles', m.tiles === 30, m);
  check(tag + ' moon readout "Day n of the moon\'s month" + phase', /^Day \d+ of the moon's month$/.test(m.d || '') && !!m.n, m);
  const moonSvg = d => p.evaluate(d => document.querySelector('[data-rp226-day="' + d + '"] svg').innerHTML, d);
  await p.click('[data-rp226-day="3"]'); await p.waitForTimeout(300);
  m = await p.evaluate(() => ({ d: document.querySelector('[data-rp226-moonday]').textContent, n: document.querySelector('[data-rp226-moonname]').textContent, pressed: document.querySelectorAll('[data-rp226-day][aria-pressed="true"]').length }));
  check(tag + ' tap day 4 -> Day 4, Waxing crescent, one selected', m.d === "Day 4 of the moon's month" && m.n === 'Waxing crescent' && m.pressed === 1, m);
  await p.click('[data-rp226-day="22"]'); await p.waitForTimeout(300);
  m = await p.evaluate(() => ({ d: document.querySelector('[data-rp226-moonday]').textContent, n: document.querySelector('[data-rp226-moonname]').textContent }));
  check(tag + ' tap day 23 -> Day 23, waning phase', m.d === "Day 23 of the moon's month" && /Waning|Last quarter/.test(m.n), m);
  await p.click('[data-rp226-day="3"]'); await p.waitForTimeout(300);
  const before = await moonSvg(3);
  if (preview) await shotView(p, tag + '-2-moon', '#patterns .moon131');
  await p.click('#moonSouth131'); await p.waitForTimeout(1400);
  const after = await moonSvg(3);
  m = await p.evaluate(() => ({ south: document.querySelector('[data-rp226-moon]').getAttribute('data-rp226-south'), tiles: document.querySelectorAll('[data-rp226-day]').length, hosts: document.querySelectorAll('[data-rp226-moon]').length, d: document.querySelector('[data-rp226-moonday]').textContent }));
  check(tag + ' Southern sky flips lit side of day tiles', m.south === '1' && before !== after, { m, changed: before !== after });
  check(tag + ' moon month survives Southern toggle (1 section, 30 tiles, same day)', m.tiles === 30 && m.hosts === 1 && m.d === "Day 4 of the moon's month", m);
  if (preview) await shotView(p, tag + '-2-moon-south', '#patterns .moon131');
  await p.click('#moonSouth131'); await p.waitForTimeout(1400);
  check(tag + ' Northern again restores lit side', (await moonSvg(3)) === before);

  /* ---------- 3 try a block ---------- */
  await p.evaluate(() => patOpen106('quilt')); await p.waitForTimeout(1600);
  let q = await p.evaluate(() => ({ host: !!document.querySelector('[data-rp226-quilt]'), blocks: [...document.querySelectorAll('[data-rp226-block]')].map(b => b.getAttribute('aria-label')), text: document.getElementById('patterns').innerText, hint: (document.querySelector('[data-rp226-quilt] .soft') || {}).textContent }));
  check(tag + ' Try a block on fresh profile', q.host && q.blocks.length === 5, q.blocks);
  check(tag + ' five block names', JSON.stringify(q.blocks) === JSON.stringify(['Nine patch', 'Pinwheel', 'Flying geese', 'Log cabin', 'Winding path']), q.blocks);
  check(tag + ' Professor Pi quilt hint shown', q.hint === 'Tap a block to turn it. Four blocks together make a new picture.', q.hint);
  check(tag + ' banned name never shown', !/drunkard/i.test(q.text));
  if (preview) await shotView(p, tag + '-3-quilt', '#patterns .quilt130');
  for (const id of ['logcabin', 'path', 'geese', 'pinwheel', 'ninepatch']) {
    await p.click('[data-rp226-block="' + id + '"]'); await p.waitForTimeout(250);
    const t0 = await p.evaluate(() => ({ h: document.querySelector('[data-rp226-q2]').innerHTML, turns: document.querySelector('[data-rp226-q2]').getAttribute('data-rp226-turns') }));
    await p.click('[data-rp226-q="2"]'); await p.waitForTimeout(250);
    const t1 = await p.evaluate(() => ({ h: document.querySelector('[data-rp226-q2]').innerHTML, turns: document.querySelector('[data-rp226-q2]').getAttribute('data-rp226-turns'), id: document.querySelector('[data-rp226-q2]').getAttribute('data-rp226-qid') }));
    const changed = t0.h !== t1.h;
    const sym = id === 'pinwheel' || id === 'ninepatch';
    check(tag + ' ' + id + ': tap turns block 3' + (sym ? ' (4-fold symmetric)' : ' and picture changes'), t1.id === id && t1.turns.split(',')[2] === String((+t0.turns.split(',')[2] + 1) % 4) && (sym || changed), { t0: t0.turns, t1: t1.turns, changed });
    await p.click('[data-rp226-qreset]'); await p.waitForTimeout(200);
    check(tag + ' ' + id + ': Start again resets turns', (await p.getAttribute('[data-rp226-q2]', 'data-rp226-turns')) === '0,0,0,0');
  }
  await p.click('[data-rp226-block="path"]'); await p.click('[data-rp226-q="0"]'); await p.click('[data-rp226-q="3"]'); await p.waitForTimeout(250);
  if (preview) await shotView(p, tag + '-3-quilt-turned', '#patterns .quilt130');

  /* ---------- 4 gears ---------- */
  await p.evaluate(() => loomOpen181()); await p.waitForTimeout(300);
  const early = await p.evaluate(() => { const c = document.querySelector('[data-rp226-gear]'); return c && c.getAttribute('data-rp226-done'); });
  check(tag + ' gears animate (not finished right after open)', early === '0', early);
  await p.waitForTimeout(5200);
  const gRead = () => p.evaluate(() => ({ host: !!document.querySelector('[data-rp226-gears]'), ring: (document.querySelector('[data-rp226-ringv]') || {}).textContent, gr: (document.querySelector('[data-rp226-grv]') || {}).textContent, gs: (document.querySelector('[data-rp226-gearstat]') || {}).textContent, rs: (document.querySelector('[data-rp226-rosestat]') || {}).textContent, done: [...document.querySelectorAll('[data-rp226-done]')].map(x => x.getAttribute('data-rp226-done')) }));
  let g = await gRead();
  check(tag + ' Gears + Flower curve under Pattern Loom', g.host && g.ring === '8' && g.gs === '8 points, closes after 3 laps' && g.rs === '5 petals', g);
  check(tag + ' drawings finished', g.done.join(',') === '1,1', g.done);
  if (preview) await shotView(p, tag + '-4-gears', '[data-rp226-gears]');
  const gearPix = () => p.evaluate(() => document.querySelector('[data-rp226-gear]').toDataURL());
  const rosePix = () => p.evaluate(() => document.querySelector('[data-rp226-rose]').toDataURL());
  const setRange = (id, v) => p.evaluate(([id, v]) => { const r = document.getElementById(id); r.value = v; r.dispatchEvent(new Event('input', { bubbles: true })); }, [id, v]);
  let g0 = await gearPix();
  await setRange('rp226gr', '4'); await p.waitForTimeout(5000);
  g = await gRead();
  check(tag + ' gear teeth 4 -> 2 points, 1 lap, drawing changes', g.gs === '2 points, closes after 1 lap' && g.gr === '4' && (await gearPix()) !== g0, g);
  await setRange('rp226gr', '2'); await p.waitForTimeout(5000);
  g = await gRead();
  check(tag + ' singular lap: gear 2 in ring 8 -> "closes after 1 lap"', g.gs === '4 points, closes after 1 lap', g);
  g0 = await gearPix();
  await setRange('rp226gR', '5'); await p.waitForTimeout(5000);
  g = await gRead();
  check(tag + ' ring 5 with gear 2 -> "5 points, closes after 2 laps"', g.ring === '5' && g.gs === '5 points, closes after 2 laps' && (await gearPix()) !== g0, g);
  let r0 = await rosePix();
  await p.click('[data-rp226-k="4"]'); await p.waitForTimeout(5000);
  g = await gRead();
  check(tag + ' flower curve k=4 -> 8 petals, drawing changes', g.rs === '8 petals' && (await rosePix()) !== r0, g);
  await p.click('[data-rp226-k="3"]'); await p.waitForTimeout(5000);
  g = await gRead();
  check(tag + ' flower curve k=3 -> 3 petals', g.rs === '3 petals', g);

  const ov = await overflow(p);
  check(tag + ' no horizontal overflow', ov <= 1, ov);
  check(tag + ' 0 console/page/HTTP errors', c.errs.length === 0, c.errs.slice(0, 5));
  check(tag + ' 0 outside requests', c.outside.length === 0, c.outside.slice(0, 5));
  await c.ctx.close();
}
async function extras(b, base) {
  let c = await open(b, base, 390, 'warm', true), p = c.p;
  await p.evaluate(() => loomOpen181()); await p.waitForTimeout(250);
  const d = await p.evaluate(() => [...document.querySelectorAll('[data-rp226-done]')].map(x => x.getAttribute('data-rp226-done')).join(','));
  check('reduced motion: gears + flower drawn at once', d === '1,1', d);
  check('reduced motion: 0 errors', c.errs.length === 0, c.errs);
  await c.ctx.close();
  c = await open(b, base, 390, 'warm', false); p = c.p;
  const tile = await p.$('#patterns [data-pat="loom"]');
  if (tile) { await tile.click(); await p.waitForTimeout(1500);
    const k = await p.evaluate(() => ({ unit: PAT106.unit, k: document.querySelector('[data-rp226-rosestat]') ? document.querySelector('[data-rp226-rosestat]').textContent : null }));
    check('real tap opens Pattern Loom with gears intact', k.unit === 'loom' && k.k === '5 petals', k);
  } else check('loom tile found', false);
  await c.ctx.close();
  c = await open(b, base, 390, 'warm', false, 'es'); p = c.p;
  await p.evaluate(() => patOpen106('moon')); await p.waitForTimeout(1500);
  await p.evaluate(() => { const b = document.querySelector('[data-rp226-day="3"]'); if (b) b.click(); }); await p.waitForTimeout(300);
  const es = await p.evaluate(() => ({ n: (document.querySelector('[data-rp226-moonname]') || {}).textContent, lang: document.documentElement.lang }));
  check('ES uses shipped moon phase name (Creciente)', es.n === 'Creciente', es);
  await c.ctx.close();
  c = await open(b, base, 390, 'warm', false); p = c.p;
  const s1 = await p.evaluate(() => [RP226.seedSentence(233, 360), RP226.gearsLoopText(8, 2), RP226.gearsLoopText(8, 3)]);
  check('singular "1 straight ray" for 360', s1[0] === '1 straight ray', s1);
  check('singular "1 lap"', s1[1] === '4 points, closes after 1 lap' && s1[2] === '8 points, closes after 3 laps', s1);
  await c.ctx.close();
}
(async () => {
  statics();
  const srv = await serve(ROOT), base = 'http://127.0.0.1:' + srv.address().port;
  const b = await chromium.launch({ executablePath: process.env.RP106_CHROME || '/usr/bin/google-chrome' });
  try {
    for (const W of [390, 1280]) for (const look of ['warm', 'dark']) await cell(b, base, W, look);
    await extras(b, base);
  } catch (e) { check('gate crashed', false, String(e && e.stack || e)); }
  await b.close(); srv.close();
  const total = pass + fail;
  console.log('RESULT ' + pass + '/' + total + ' PASS, ' + fail + ' FAIL');
  if (total < MINC) { console.log('FAIL: only ' + total + ' checks ran (< ' + MINC + ')'); process.exit(1); }
  process.exit(fail ? 1 : 0);
})();

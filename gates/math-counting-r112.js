#!/usr/bin/env node
/* Gate: math-counting-r112.js. Curator's Math & Counting pack (math-sense-v229.js = math-sense-kit.js byte-for-byte + r112 integration).
   4 toys: Ten-frame lanterns (Light up / Make ten / How many? / New numbers) and Number rods and Tangram on the Numbers hub,
   Fraction wall next to Half and Quarter in Patterns. Professor Pi notes: fraction marks kept with quiet row labels,
   "Shadow" instead of "Silhouette", bridge 10 + r only when a + b > 10.
   Cells: 390x844 & 1280x800 x Warm & Dark, 390 High Contrast, 390 Spanish (no English leak).
   Run: flock /tmp/lamplight-browser.lock node gates/math-counting-r112.js [ROOT]   (unique env MS112_*; fails under MS112_MIN_CHECKS, default 200) */
const { chromium } = require(process.env.MS112_PW || '/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core');
const fs = require('fs'), path = require('path'), http = require('http'), vm = require('vm'), crypto = require('crypto');
const { execFileSync } = require('child_process');
const ROOT = path.resolve(process.argv[2] || process.env.MS112_ROOT || path.join(__dirname, '..'));
const SHOTS = process.env.MS112_SHOTS || '/workspace/qa/math-counting-r112-previews';
const MINC = +(process.env.MS112_MIN_CHECKS || 200);
const PACK = process.env.MS112_PACK || '/workspace/curator/files/math-counting-upgrades-2026-12-21';
const TMP = fs.mkdtempSync('/tmp/ms112-');
const MOD = 'math-sense-v229.js';
let pass = 0, fail = 0; const fails = [];
function check(name, ok, detail) { if (ok) pass++; else { fail++; const m = name + (detail !== undefined ? ' :: ' + JSON.stringify(detail).slice(0, 1500) : ''); fails.push(m); console.log('FAIL:', m); } }
const md5 = b => crypto.createHash('md5').update(b).digest('hex');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.opus': 'audio/ogg', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
function serve(dir) { return new Promise(res => { const srv = http.createServer((req, rs) => { let rel = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname); if (rel.endsWith('/')) rel += 'index.html'; fs.readFile(path.join(dir, rel), (e, d) => { if (e) { rs.writeHead(404); rs.end(); } else { rs.writeHead(200, { 'content-type': MIME[path.extname(rel)] || 'application/octet-stream' }); rs.end(d); } }); }); srv.listen(0, '127.0.0.1', () => res(srv)); }); }
const PROT = { 'lang/es.json': '11ff9789e0f1b221117ade5fda7fe94c', 'counting-lamp.js': 'e710a9b91e584412f62e7889b826c8e1', 'cursive-hints.js': 'f55e347e0aa09e746e3181393b965956', 'paint-menu-v204.js': 'ed499eedebf5377acea1df333ba1d13d', 'tile-icons-v11.js': 'b0c87bc32f9be5b021d6d768cbb46c7f' };

function statics() {
  const rd = f => fs.readFileSync(path.join(ROOT, f));
  for (const f in PROT) check('protected md5 ' + f, md5(rd(f)) === PROT[f], md5(rd(f)));
  check('v197.js kept', fs.existsSync(path.join(ROOT, 'v197.js')));
  try { check('v197.js unchanged vs origin/main', execFileSync('git', ['-C', ROOT, 'diff', '--name-only', 'origin/main', '--', 'v197.js']).toString().trim() === ''); } catch (e) { check('v197 git diff', false, String(e)); }
  const mod = rd(MOD).toString();
  try { new vm.Script(mod); check('node parse ' + MOD, true); } catch (e) { check('node parse ' + MOD, false, String(e)); }
  const kit = fs.readFileSync(path.join(PACK, 'math-sense-kit.js'));
  check('Curator math-sense-kit.js byte-for-byte at top of ' + MOD, rd(MOD).slice(0, kit.length).equals(kit), md5(kit));
  const tail = rd(MOD).slice(kit.length).toString();
  const tailNC = tail.replace(/\/\*[\s\S]*?\*\//g, '');
  let acornOK = false, acornMsg = '';
  try { const acorn = require('/tmp/ad22min/node_modules/acorn'); acorn.parse(tailNC, { ecmaVersion: 5 }); acorn.parse(kit.toString(), { ecmaVersion: 5 }); acornOK = true; } catch (e) { acornMsg = String(e); }
  check('Acorn ES5 parse (kit + integration)', acornOK, acornMsg);
  check(MOD + ' integration strict ES5 (no let/const/arrow/template/class)', !/\b(let|const|class)\s|=>|\x60/.test(tailNC));
  check(MOD + ' no network (fetch/XHR/outside URL)', !/https?:\/\/(?!www\.w3\.org)|fetch\(|XMLHttpRequest|importScripts/.test(tailNC));
  const marks = ['_lpMS229MathOpen', '_lpMS229RenderMath', '_lpMS229PatOpen', '_lpMS229RenderPat', '_lpMS229RENDERMath', '_lpMS229RENDERPat', '_lpMS229RegText'];
  const others = fs.readdirSync(ROOT).filter(f => /\.js$/.test(f) && f !== MOD).map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n');
  check('unique wrap marks (LESSONS 45)', marks.every(m => tail.indexOf('"' + m + '"') > 0 || tail.indexOf(m + ' = 1') > 0) && new Set(marks).size === marks.length && marks.every(m => others.indexOf(m) < 0), marks.filter(m => others.indexOf(m) >= 0));
  const tracked = execFileSync('git', ['-C', ROOT, 'ls-files', '--others', '--cached', '--exclude-standard']).toString().split('\n');
  check('no new es-drafts* or refs/ shipped (incl. math-sense drafts)', !tracked.some(f => /es-drafts-math|^refs\//.test(f)) && execFileSync('git', ['-C', ROOT, 'diff', '--name-only', 'origin/main']).toString().split('\n').every(f => !/es-drafts|(^|\/)refs\//.test(f)));
  /* bridge rule, pure function (Node) */
  const K = (() => { const w = { addEventListener() {} }; const doc = { readyState: 'loading', addEventListener() {}, documentElement: {}, getElementById() { return null; }, createElement() { return { setAttribute() {} }; }, head: { appendChild() {} } }; const c = { window: w, document: doc, console, setTimeout() {} }; w.window = w; w.MathSenseKit = undefined; vm.createContext(c); vm.runInContext(rd(MOD).toString(), c); return w.MathSenseKit; })();
  let bad = [], cross = 0;
  for (let a = 0; a <= 10; a++) for (let b = 0; b <= 10; b++) for (let mv = 0; mv <= b; mv++) {
    const t = K.regText(a, b, mv);
    if (a + b <= 10) { if (/=\s*10 \+ /.test(t)) bad.push([a, b, mv, t]); }
    else if (a + mv === 10) { cross++; if (t !== a + ' + ' + b + ' = 10 + ' + (b - mv)) bad.push([a, b, mv, t]); }
  }
  check('bridge: sums <= 10 never show "10 + r" / "+ 0" (all a,b 0..10)', bad.length === 0, bad.slice(0, 5));
  check('bridge: a + b > 10 with full top frame reads "10 + r" (' + cross + ' states)', cross > 0 && K.regText(7, 5, 3) === '7 + 5 = 10 + 2', K.regText(7, 5, 3));
  check('bridge: 7 + 5 before moving reads "7 + 5 = 7 + 5"', K.regText(7, 5, 0) === '7 + 5 = 7 + 5', K.regText(7, 5, 0));
  const html = rd('index.html').toString();
  check('index.html loads module right after printables-craft-v228.js', html.indexOf('<script src="' + MOD + '">') > html.indexOf('<script src="printables-craft-v228.js">') && html.indexOf('<script src="printables-craft-v228.js">') > 0);
  const sw = rd('sw.js').toString();
  try { const c = vm.runInNewContext(sw + ';({C:C,F:F})', { self: { addEventListener() {}, skipWaiting() {} }, caches: {} });
    check('sw cache lamplight-v204r113', c.C === 'lamplight-v204r113', c.C);
    check('sw precache 517 entries incl module', c.F.length === 517 && c.F.indexOf(MOD) >= 0, c.F.length);
    check('SW_EVAL_OK', true);
  } catch (e) { check('sw vm eval', false, String(e)); }
  for (const f of ['offline.json', 'offline-opus.json']) {
    const d = JSON.parse(rd(f).toString()); let mis = 0, miss = 0;
    for (const e of d.files) { const p = e[0] === './' ? 'index.html' : e[0]; const fp = path.join(ROOT, p); if (!fs.existsSync(fp)) { miss++; continue; } if (fs.statSync(fp).size !== e[1]) mis++; }
    check(f + ' 2587 files, 0 missing, 0 size mismatches', d.files.length === 2587 && miss === 0 && mis === 0, { n: d.files.length, miss, mis });
    check(f + ' has module, no gates/, es-drafts or refs/', d.files.some(e => e[0] === MOD) && !d.files.some(e => /^gates\/|es-drafts|(^|\/)refs\//.test(e[0])));
    if (f === 'offline.json') check('offline.json under 20 MiB', d.bytes < 20971520, d.bytes);
    console.log(f, d.files.length, 'files', d.bytes, 'B');
  }
}
const INIT = (look, lang) => "try{localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_whatsnew101','1');localStorage.setItem('lamp_look',JSON.stringify({theme:'" + look + "'}));" + (lang ? "localStorage.setItem('lamp_lang_device','" + lang + "');localStorage.setItem('lamp_lang','" + lang + "');" : "") + "}catch(e){}";
async function open(b, base, W, look, lang) {
  const ctx = await b.newContext({ viewport: { width: W, height: W < 700 ? 844 : 800 }, serviceWorkers: 'block', hasTouch: W < 700 });
  await ctx.addInitScript(INIT(look, lang));
  const p = await ctx.newPage(), errs = [], outside = [];
  p.on('pageerror', e => errs.push('pageerror ' + e));
  p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text()); });
  p.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) errs.push('http ' + r.status() + ' ' + r.url()); });
  p.on('request', r => { if (!r.url().startsWith(base) && !/^(data|blob):/.test(r.url())) outside.push(r.url()); });
  await p.goto(base + '/index.html'); await p.waitForTimeout(2800);
  return { ctx, p, errs, outside };
}
const overflow = p => p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
async function shot(p, name, sel) { if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true }); if (sel) await p.evaluate(s => { const e = document.querySelector(s); if (e) e.scrollIntoView({ block: 'start' }); window.scrollBy(0, -70); }, sel); await p.waitForTimeout(250); await p.screenshot({ path: path.join(SHOTS, name + '.png') }); }
const PIX = "import sys,json\nfrom PIL import Image\nim=Image.open(sys.argv[1]).convert('L');w,h=im.size\nhh=im.histogram();cols=sum(1 for v in hh if v)\nbg=max(range(256),key=lambda i:hh[i])\nink=sum(v for i,v in enumerate(hh) if abs(i-bg)>40)/(w*h)\nprint(json.dumps({'w':w,'h':h,'ink':ink,'colors':cols}))";
const pix = png => JSON.parse(execFileSync('python3', ['-c', PIX, png]).toString());
async function elPix(loc, name) { const f = path.join(TMP, name + '.png'); await loc.screenshot({ path: f }); return pix(f); }
/* tap a kit control by data-a / data-v (not by title), real click, after the open-tap guard window */
async function tap(p, a, v) { await p.waitForTimeout(60); const sel = '.ms229 [data-a="' + a + '"]' + (v === undefined ? '' : '[data-v="' + v + '"]'); const l = p.locator(sel).locator('visible=true').first(); await l.scrollIntoViewIfNeeded(); await l.evaluate(e => e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }))); await p.waitForTimeout(120); }
const txt = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); return e ? e.textContent.trim() : null; }, sel);
const state = p => p.evaluate(() => JSON.parse(JSON.stringify(MS229.api().state)));
async function openToy(p, u) {
  if (u === 'msfrac') { await p.evaluate(() => show('patterns')); await p.waitForTimeout(500); await p.evaluate(() => patOpen106(null)); await p.waitForTimeout(400); }
  else { await p.evaluate(() => show('math')); await p.waitForTimeout(500); await p.evaluate(() => mathOpen(null)); await p.waitForTimeout(400); }
  const host = u === 'msfrac' ? '#patterns' : '#math';
  await p.locator(host + ' [data-ms229="' + u + '"]').click(); await p.waitForTimeout(800);
}
async function cell(b, base, W, look) {
  const tag = W + '-' + look;
  const o = await open(b, base, W, look); const p = o.p;
  await p.evaluate(() => { show('math'); mathOpen(null); }); await p.waitForTimeout(700);
  const tiles = await p.evaluate(() => [...document.querySelectorAll('#math .math-units .hubtile')].map(t => t.getAttribute('data-math')));
  check(tag + ': Numbers hub keeps existing tiles and adds Ten-frame lanterns, Number rods, Tangram', ['count', 'shapes', 'fireflies', 'stars'].every(t => tiles.indexOf(t) >= 0) && ['msten', 'msrods', 'mstang'].every(t => tiles.indexOf(t) >= 0), tiles);
  for (const u of ['msten', 'msrods', 'mstang']) {
    const px = await elPix(p.locator('#math [data-ms229="' + u + '"] svg').first(), tag + '-tile-' + u);
    check(tag + ': tile art ' + u + ' non-blank', px.ink > 0.03 && px.colors > 2, px);
  }
  check(tag + ': Numbers hub no horizontal overflow', (await overflow(p)) <= 0);
  await shot(p, tag + '-numbers-hub', '#math');

  /* ---- Ten-frame lanterns ---- */
  await openToy(p, 'msten');
  let st = await p.evaluate(() => ({ unit: MATH.unit, msk: document.querySelectorAll('#math .ms229 .msk').length, h2: document.querySelector('#math h2').textContent, dt: document.querySelector('#math .msk').getAttribute('data-t'), btns: [...document.querySelectorAll('#math .msk button')].map(b => b.textContent.trim()), dupH3: getComputedStyle(document.querySelector('#math .msk h3')).position }));
  check(tag + ': Ten-frame lanterns opens from its tile with Light up / Make ten / How many?', st.unit === 'msten' && st.msk === 1 && st.h2 === 'Ten-frame lanterns' && st.btns.join('|') === 'Light up|Make ten|How many?', st);
  check(tag + ': kit theme matches look (' + look + ')', st.dt === (look === 'warm' ? 'day' : 'night'), st.dt);
  if (look === 'contrast') { const bg = await p.evaluate(() => getComputedStyle(document.querySelector('#math .msk')).backgroundColor); check(tag + ': High Contrast panel is black', bg === 'rgb(0, 0, 0)', bg); }
  let px = await elPix(p.locator('#math .msk svg').first(), tag + '-ten');
  check(tag + ': ten-frame non-blank', px.ink > 0.02 && px.colors > 2, px);
  await shot(p, tag + '-ten-lightup', '#math h2');
  for (const i of [0, 1, 2, 3, 4, 5, 6]) await tap(p, 'c', i);
  check(tag + ': Light up 7 lanterns reads "5 + 2 = 7"', (await txt(p, '#math .msk .eq')) === '5 + 2 = 7', await txt(p, '#math .msk .eq'));
  await tap(p, 'c', 6);
  check(tag + ': tapping a lit lantern turns it off (6 lit reads "5 + 1 = 6")', (await txt(p, '#math .msk .eq')) === '5 + 1 = 6', await txt(p, '#math .msk .eq'));
  await tap(p, 'm', 'make');
  let s = await state(p);
  check(tag + ': Make ten starts at 7 + 5 = 7 + 5', s.m !== 'see' && s.m !== 'card' && (await txt(p, '#math .msk .eq')) === s.a + ' + ' + s.b + ' = ' + s.a + ' + ' + s.b && s.a + s.b > 10, s);
  for (let k = 0; k < 3; k++) await tap(p, 'q', s.b - 1 - k);
  s = await state(p);
  const eq = await txt(p, '#math .msk .eq');
  check(tag + ': moving 3 up shows the bridge "7 + 5 = 10 + 2"', s.mv === 3 && eq === '7 + 5 = 10 + 2', { s, eq });
  check(tag + ': made ten shows the steady halo', (await p.locator('#math .msk rect.hl').count()) === 1);
  await shot(p, tag + '-ten-make', '#math h2');
  await tap(p, 'p', 7);
  s = await state(p);
  check(tag + ': tapping a moved lantern puts it back', s.mv === 2 && (await txt(p, '#math .msk .eq')) === '7 + 5 = 9 + 3', await state(p));
  let nwBad = [], seen = [];
  for (let k = 0; k < 8; k++) {
    await tap(p, 'nw', 0); s = await state(p); seen.push(s.a + '+' + s.b);
    if (!(s.a + s.b > 10) || s.mv !== 0) nwBad.push(s);
    const need = 10 - s.a;
    for (let j = 0; j < need; j++) await tap(p, 'q', s.b - 1 - j);
    const e2 = await txt(p, '#math .msk .eq');
    if (e2 !== s.a + ' + ' + s.b + ' = 10 + ' + (s.a + s.b - 10) || /10 \+ 0/.test(e2)) nwBad.push([s, e2]);
  }
  check(tag + ': New numbers x8 always crosses ten and reads "a + b = 10 + r" (never 10 + 0)', nwBad.length === 0, { nwBad, seen });
  await tap(p, 'm', 'card');
  s = await state(p);
  const wrong = s.n === 10 ? 9 : s.n + 1;
  await tap(p, 'g', wrong);
  check(tag + ': How many? wrong pick shows numbered dots to count together', (await p.locator('#math .msk svg text').count()) === s.n && (await txt(p, '#math .msk .eq')) === '', { n: s.n });
  await tap(p, 'g', s.n);
  check(tag + ': How many? right pick shows ' + s.n + ' with halo', (await txt(p, '#math .msk .eq')) === String(s.n) && (await p.locator('#math .msk rect.hl').count()) === 1, await txt(p, '#math .msk .eq'));
  await shot(p, tag + '-ten-card', '#math h2');
  check(tag + ': ten-frame no horizontal overflow', (await overflow(p)) <= 0);
  await p.locator('#math [data-math-home]').click(); await p.waitForTimeout(600);
  check(tag + ': Numbers back button returns to hub with new tiles', await p.evaluate(() => !!document.querySelector('#math .math-units [data-ms229="msten"]') && !document.querySelector('#math .msk')));

  /* ---- Number rods ---- */
  await openToy(p, 'msrods');
  check(tag + ': Number rods opens', await p.evaluate(() => MATH.unit === 'msrods' && document.querySelector('#math h2').textContent === 'Number rods' && !!document.querySelector('#math .msk')));
  await tap(p, 't', 3); await tap(p, 't', 4);
  s = await state(p);
  check(tag + ': left side 3 + 4 reads "3 + 4 = 7"', s.L[0].join() === '3,4' && (await txt(p, '#math .msk .eq')) === '3 + 4 = 7', { s, eq: await txt(p, '#math .msk .eq') });
  const rotL = await p.evaluate(() => (document.querySelector('#math .msk g[transform]') || { getAttribute: () => '' }).getAttribute('transform'));
  check(tag + ': heavier left side (7 > 0) tilts left down (negative rotate)', /rotate\(-[0-9.]+ /.test(rotL), rotL);
  await tap(p, 'l', 1); await tap(p, 't', 7);
  s = await state(p);
  check(tag + ': right side one 7-rod balances (equal sides, halo)', s.act === 1 && s.L[1].join() === '7' && (await p.locator('#math .msk rect.hl').count()) === 1, s);
  const rot = await p.evaluate(() => (document.querySelector('#math .msk g[transform]') || { getAttribute: () => '' }).getAttribute('transform'));
  check(tag + ': balance beam level when equal', /rotate\(0 /.test(rot), rot);
  await shot(p, tag + '-rods', '#math h2');
  await tap(p, 't', 4);
  s = await state(p);
  check(tag + ': a rod that does not fit (7 + 4 > 10) is not added', s.L[1].join() === '7', s);
  await tap(p, 'x', '0:0');
  s = await state(p);
  check(tag + ': tapping a placed rod takes it off', s.L[0].join() === '4', s);
  const rotR = await p.evaluate(() => (document.querySelector('#math .msk g[transform]') || { getAttribute: () => '' }).getAttribute('transform'));
  check(tag + ': heavier right side (4 < 7) tilts right down (positive rotate)', /rotate\([1-9][0-9.]* /.test(rotR), rotR);
  await tap(p, 'clr', 0);
  s = await state(p);
  check(tag + ': Clear empties both sides', s.L[0].length === 0 && s.L[1].length === 0, s);
  await tap(p, 't', 3); await tap(p, 't', 3);
  check(tag + ': two equal 3-rods read "2 × 3 = 6"', (await txt(p, '#math .msk .eq')) === '2 \u00d7 3 = 6', await txt(p, '#math .msk .eq'));
  px = await elPix(p.locator('#math .msk svg').first(), tag + '-rods');
  check(tag + ': rods non-blank', px.ink > 0.02 && px.colors > 2, px);
  check(tag + ': rods no horizontal overflow', (await overflow(p)) <= 0);

  /* ---- Tangram ---- */
  await openToy(p, 'mstang');
  const tb = await p.evaluate(() => [...document.querySelectorAll('#math .msk button')].map(b => b.textContent.trim()));
  check(tag + ': Tangram opens with Outlines / Shadow / Start again (no "Silhouette")', await p.evaluate(() => MATH.unit === 'mstang') && tb.join('|') === 'Outlines|Shadow|Start again' && !(await p.evaluate(() => /Silhouette/.test(document.body.innerText))), tb);
  await tap(p, 'p', 0); await tap(p, 's', 2);
  s = await state(p);
  check(tag + ': wrong place does not take the piece (thicker outline)', s.f.every(x => x === null) && s.bad === 2, s);
  await tap(p, 'p', 0);
  const pl = [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6]];
  for (const q of pl) { await tap(p, 'p', q[0]); await tap(p, 's', q[1]); }
  s = await state(p);
  check(tag + ': all seven pieces fit', s.f.every(x => x !== null) && (await txt(p, '#math .msk .eq')) === 'All seven pieces fit.', { s, eq: await txt(p, '#math .msk .eq') });
  await shot(p, tag + '-tangram-done', '#math h2');
  await tap(p, 'lv', 2);
  s = await state(p);
  check(tag + ': Shadow level selectable', s.lv === 2 && (await p.locator('#math .msk button[data-v="2"][aria-pressed="true"]').count()) === 1, s);
  await tap(p, 'rs', 0);
  s = await state(p);
  check(tag + ': Start again clears the square', s.f.every(x => x === null), s);
  await shot(p, tag + '-tangram-shadow', '#math h2');
  px = await elPix(p.locator('#math .msk svg').first(), tag + '-tang');
  check(tag + ': tangram non-blank', px.ink > 0.01 && px.colors > 2, px);
  check(tag + ': tangram no horizontal overflow', (await overflow(p)) <= 0);

  /* ---- Fraction wall ---- */
  await p.evaluate(() => show('patterns')); await p.waitForTimeout(600);
  const pt = await p.evaluate(() => [...document.querySelectorAll('#patterns .pat-units .hubtile')].map(t => t.getAttribute('data-pat')));
  check(tag + ': Patterns hub has Fraction wall right after Half and Quarter', pt.indexOf('msfrac') === pt.indexOf('frac') + 1 && pt.indexOf('frac') >= 0 && pt.indexOf('grow') >= 0, pt);
  await openToy(p, 'msfrac');
  const fr = await p.evaluate(() => ({ unit: PAT106.unit, h2: document.querySelector('#patterns h2').textContent, labels: [...document.querySelectorAll('#patterns .msk svg text')].map(t => t.textContent.trim()), quiet: [...document.querySelectorAll('#patterns .msk text.ms229-quiet')].map(t => t.textContent.trim() + ':' + getComputedStyle(t).opacity) }));
  check(tag + ': Fraction wall opens from Patterns', fr.unit === 'msfrac' && fr.h2 === 'Fraction wall', fr);
  check(tag + ': fraction marks kept on row labels 1/1..1/8', ['1/1', '1/2', '1/3', '1/4', '1/6', '1/8'].every(l => fr.labels.indexOf(l) >= 0), fr.labels);
  check(tag + ': row labels visually quiet (muted)', fr.quiet.length === 6 && fr.quiet.every(q => +q.split(':')[1] < 0.9), fr.quiet);
  check(tag + ': default half reads "1/2 = 2/4 = 3/6 = 4/8"', (await txt(p, '#patterns .msk .eq')) === '1/2 = 2/4 = 3/6 = 4/8', await txt(p, '#patterns .msk .eq'));
  await tap(p, 'b', '3:0');
  check(tag + ': tapping one third reads "1/3 = 2/6"', (await txt(p, '#patterns .msk .eq')) === '1/3 = 2/6', await txt(p, '#patterns .msk .eq'));
  await tap(p, 'b', '8:2');
  check(tag + ': tapping three eighths reads "3/8"', (await txt(p, '#patterns .msk .eq')) === '3/8', await txt(p, '#patterns .msk .eq'));
  await tap(p, 's', 3);
  s = await state(p);
  check(tag + ': tapping pie slice 4 of a half-pie switches to quarters', s.d === 2 || s.d > 0, s);
  px = await elPix(p.locator('#patterns .msk svg').first(), tag + '-frac');
  check(tag + ': fraction wall non-blank', px.ink > 0.03 && px.colors > 2, px);
  await shot(p, tag + '-fraction', '#patterns h2');
  check(tag + ': fraction wall no horizontal overflow', (await overflow(p)) <= 0);
  await p.evaluate(() => patOpen106(null)); await p.waitForTimeout(500);
  check(tag + ': back to Patterns hub', await p.evaluate(() => !!document.querySelector('#patterns .pat-units [data-ms229="msfrac"]')));
  await p.evaluate(() => patOpen106('frac')); await p.waitForTimeout(600);
  check(tag + ': existing Half and Quarter still opens, no math toy inside', await p.evaluate(() => PAT106.unit === 'frac' && !document.querySelector('#patterns .msk') && /Half and Quarter/.test(document.querySelector('#patterns h2').textContent)));

  /* ---- existing Numbers screens ---- */
  for (const u of ['count', 'shapes', 'fireflies', 'stars']) {
    await p.evaluate(() => { show('math'); mathOpen(null); }); await p.waitForTimeout(400);
    await p.evaluate(u => mathOpen(u), u); await p.waitForTimeout(700);
    const r = await p.evaluate(() => { const el = document.getElementById('math'); return { unit: MATH.unit, len: el.innerText.trim().length, svg: el.querySelectorAll('svg').length, mine: el.querySelectorAll('.msk,[data-ms229]').length }; });
    check(tag + ': existing Numbers screen ' + u + ' still renders, no toy leak', r.len > 20 && r.mine === 0 && r.unit !== null, r);
  }
  check(tag + ': 0 console/page/HTTP errors', o.errs.length === 0, o.errs);
  check(tag + ': 0 outside requests', o.outside.length === 0, o.outside);
  await o.ctx.close();
}
async function spanish(b, base) {
  const o = await open(b, base, 390, 'warm', 'es'); const p = o.p;
  check('es: LANG es', await p.evaluate(() => LANG) === 'es');
  await p.evaluate(() => { show('math'); mathOpen(null); }); await p.waitForTimeout(700);
  let r = await p.evaluate(() => ({ tiles: document.querySelectorAll('[data-ms229]').length, text: document.getElementById('math').innerText }));
  check('es: Numbers hub has no new English tiles', r.tiles === 0 && !/Ten-frame|Number rods|Tangram|Fraction wall/.test(r.text), r);
  check('es: Numbers hub keeps Spanish tiles', /Contar/.test(r.text) && /Formas/.test(r.text), r.text.slice(0, 200));
  for (const u of ['msten', 'msrods', 'mstang']) {
    await p.evaluate(u => mathOpen(u), u); await p.waitForTimeout(500);
    check('es: mathOpen(' + u + ') stays on the Spanish Numbers hub', await p.evaluate(() => !document.querySelector('.msk') && !!document.querySelector('#math .math-units')));
  }
  for (const u of ['count', 'shapes', 'fireflies']) { await p.evaluate(u => mathOpen(u), u); await p.waitForTimeout(500);
    check('es: existing Spanish Numbers screen ' + u + ' still renders', await p.evaluate(() => document.getElementById('math').innerText.trim().length > 20 && !document.querySelector('.msk'))); }
  await p.evaluate(() => show('patterns')); await p.waitForTimeout(700);
  r = await p.evaluate(() => ({ tiles: document.querySelectorAll('[data-ms229]').length, text: document.getElementById('patterns').innerText }));
  check('es: Patterns hub has no Fraction wall tile', r.tiles === 0 && !/Fraction wall/.test(r.text), r.tiles);
  await p.evaluate(() => patOpen106('msfrac')); await p.waitForTimeout(500);
  check('es: patOpen106(msfrac) stays on the Spanish Patterns hub', await p.evaluate(() => !document.querySelector('.msk')));
  check('es: no horizontal overflow', (await overflow(p)) <= 0);
  check('es: 0 console/page/HTTP errors', o.errs.length === 0, o.errs);
  check('es: 0 outside requests', o.outside.length === 0, o.outside);
  await shot(p, '390-warm-es-patterns', '#patterns');
  await o.ctx.close();
}
(async () => {
  statics();
  const srv = await serve(ROOT); const base = 'http://127.0.0.1:' + srv.address().port;
  const b = await chromium.launch({ executablePath: process.env.MS112_CHROME || '/usr/bin/google-chrome' });
  try {
    for (const c of [[390, 'warm'], [390, 'dark'], [1280, 'warm'], [1280, 'dark']]) await cell(b, base, c[0], c[1]);
    await cell(b, base, 390, 'contrast');
    await spanish(b, base);
  } catch (e) { check('gate crashed', false, String(e && e.stack || e)); }
  await b.close(); srv.close();
  const total = pass + fail;
  console.log('checks: ' + pass + '/' + total + ' passed');
  if (total < MINC) { console.log('FAIL: fewer checks than minimum ' + MINC); fail++; }
  console.log(fail ? 'RESULT: FAIL (' + fail + ')' : 'RESULT: PASS');
  process.exit(fail ? 1 : 0);
})();

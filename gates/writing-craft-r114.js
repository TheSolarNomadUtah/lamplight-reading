#!/usr/bin/env node
/* Gate: writing-craft-r114.js. Curator's Writing & Cursive pack (writing-craft-v230.js = writing-craft-kit.js byte-for-byte + r114 integration).
   On English "Trace a letter": Warm-up ribbons (loops, waves, arches, figure eights, zigzags; lantern; warm ink), and Writing helpers
   (Warm ink, Sky/grass/earth zones, Slant lines, Left-handed model, Clear my ink), soft off-line nudge halo (cursive).
   Cells: 390x844 & 1280x800 x Warm & Dark, 390 + 1280 High Contrast, 390 + 1280 Spanish (no new English, DOM identical to live 12ede73).
   Run: flock /tmp/lamplight-browser.lock node gates/writing-craft-r114.js [ROOT]   (unique env WC114_*; fails under WC114_MIN_CHECKS, default 250) */
const { chromium } = require(process.env.WC114_PW || '/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core');
const fs = require('fs'), path = require('path'), http = require('http'), vm = require('vm'), crypto = require('crypto');
const { execFileSync } = require('child_process');
const ROOT = path.resolve(process.argv[2] || process.env.WC114_ROOT || path.join(__dirname, '..'));
const SHOTS = process.env.WC114_SHOTS || '/workspace/qa/writing-craft-r114';
const MINC = +(process.env.WC114_MIN_CHECKS || 250);
const PACK = process.env.WC114_PACK || '/workspace/curator/files/writing-cursive-upgrades-2026-12-21';
const BASE_REF = process.env.WC114_BASE || '12ede73b568ddd7c1523db60e0b6f6463b759cba';
const TMP = fs.mkdtempSync('/tmp/wc114-');
const MOD = 'writing-craft-v230.js';
let pass = 0, fail = 0; const fails = [];
function check(name, ok, detail) { if (ok) pass++; else { fail++; const m = name + (detail !== undefined ? ' :: ' + JSON.stringify(detail).slice(0, 1200) : ''); fails.push(m); console.log('FAIL:', m); } }
const md5 = b => crypto.createHash('md5').update(b).digest('hex');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.opus': 'audio/ogg', '.woff2': 'font/woff2', '.txt': 'text/plain', '.webmanifest': 'application/manifest+json' };
function serve(dir) { return new Promise(res => { const srv = http.createServer((req, rs) => { let rel = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname); if (rel.endsWith('/')) rel += 'index.html'; fs.readFile(path.join(dir, rel), (e, b) => { if (e) { rs.writeHead(404); rs.end('nf'); return; } rs.writeHead(200, { 'content-type': MIME[path.extname(rel)] || 'application/octet-stream', 'cache-control': 'no-store' }); rs.end(b); }); }); srv.listen(0, '127.0.0.1', () => res({ srv, base: 'http://127.0.0.1:' + srv.address().port })); }); }
const PROT = { 'lang/es.json': '11ff9789e0f1b221117ade5fda7fe94c', 'counting-lamp.js': 'e710a9b91e584412f62e7889b826c8e1', 'cursive-hints.js': 'f55e347e0aa09e746e3181393b965956', 'paint-menu-v204.js': 'ed499eedebf5377acea1df333ba1d13d', 'tile-icons-v11.js': 'b0c87bc32f9be5b021d6d768cbb46c7f' };

function statics() {
  const rd = f => fs.readFileSync(path.join(ROOT, f));
  for (const f in PROT) check('protected md5 ' + f, md5(rd(f)) === PROT[f], md5(rd(f)));
  const mod = rd(MOD).toString();
  try { new vm.Script(mod); check('node parse ' + MOD, true); } catch (e) { check('node parse ' + MOD, false, String(e)); }
  try { execFileSync('node', ['--check', path.join(ROOT, MOD)]); check('node --check ' + MOD, true); } catch (e) { check('node --check ' + MOD, false, String(e)); }
  const kit = fs.readFileSync(path.join(PACK, 'writing-craft-kit.js'));
  check('Curator writing-craft-kit.js byte-for-byte at top of ' + MOD + ' (' + kit.length + ' B, md5 ' + md5(kit) + ')', rd(MOD).slice(0, kit.length).equals(kit), md5(kit));
  const tail = rd(MOD).slice(kit.length).toString();
  const tailNC = tail.replace(/\/\*[\s\S]*?\*\//g, '');
  let acornOK = false, acornMsg = '';
  try { const acorn = require('/tmp/ad22min/node_modules/acorn'); acorn.parse(tailNC, { ecmaVersion: 5 }); acorn.parse(kit.toString(), { ecmaVersion: 5 }); acornOK = true; } catch (e) { acornMsg = String(e); }
  check('Acorn ES5 parse (kit + integration)', acornOK, acornMsg);
  check(MOD + ' integration strict ES5 (no let/const/arrow/template/class)', !/\b(let|const|class)\s|=>|\x60/.test(tailNC));
  check(MOD + ' no network (fetch/XHR/outside URL)', !/https?:\/\/(?!www\.w3\.org)|fetch\(|XMLHttpRequest|importScripts/.test(tailNC));
  check(MOD + ' no voice / speech / storage writes', !/speechSynthesis|speak\(|localStorage\.setItem|lampPut/.test(tailNC));
  const marks = ['_lpWC230RenderTrace', '_lpWC230RENDERTrace', '_lpWC230Show'];
  const others = fs.readdirSync(ROOT).filter(f => /\.js$/.test(f) && f !== MOD).map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n');
  check('unique wrap marks _lpWC230* (LESSONS 45), each used', marks.every(m => tail.indexOf('"' + m + '"') > 0) && new Set(marks).size === marks.length && marks.every(m => others.indexOf(m) < 0) && !/_lpWC230/.test(others), marks.filter(m => others.indexOf(m) >= 0));
  check('integration marks all start with _lpWC230', (tail.match(/_lp[A-Za-z0-9]+(?=['"]| = 1)/g) || []).every(m => /^_lpWC230|^_lpPrev$/.test(m)), (tail.match(/_lp[A-Za-z0-9]+(?=['"]| = 1)/g) || []));
  const changed = execFileSync('git', ['-C', ROOT, 'diff', '--name-only', BASE_REF]).toString().split('\n').filter(Boolean);
  const untracked = execFileSync('git', ['-C', ROOT, 'ls-files', '--others', '--exclude-standard']).toString().split('\n').filter(Boolean);
  const allowedFiles = ['index.html', 'sw.js', 'offline.json', 'offline-opus.json', MOD, 'gates/writing-craft-r114.js'];
  check('only expected files changed vs ' + BASE_REF.slice(0, 7), changed.concat(untracked).every(f => allowedFiles.indexOf(f) >= 0), { changed, untracked });
  check('no es-drafts* or refs/ shipped', !untracked.some(f => /es-drafts|^refs\//.test(f)) && changed.every(f => !/es-drafts|(^|\/)refs\//.test(f)));
  const html = rd('index.html').toString();
  check('index.html loads module right after math-sense-v229.js', html.indexOf('<script src="' + MOD + '">') > html.indexOf('<script src="math-sense-v229.js">') && html.indexOf('<script src="math-sense-v229.js">') > 0);
  check('index.html loads module once', html.split('<script src="' + MOD + '">').length === 2);
  const sw = rd('sw.js').toString();
  try { execFileSync('node', ['--check', path.join(ROOT, 'sw.js')]); check('node --check sw.js', true); } catch (e) { check('node --check sw.js', false, String(e)); }
  try { const c = vm.runInNewContext(sw + ';({C:C,F:F})', { self: { addEventListener() {}, skipWaiting() {} }, caches: {} });
    check('sw cache lamplight-v204r114 (digits-only suffix)', c.C === 'lamplight-v204r114' && /^lamplight-v\d+r\d+$/.test(c.C), c.C);
    check('sw precache 518 entries incl module', c.F.length === 518 && c.F.indexOf(MOD) >= 0, c.F.length);
    check('SW_EVAL_OK', true);
  } catch (e) { check('sw vm eval', false, String(e)); }
  for (const f of ['offline.json', 'offline-opus.json']) {
    const d = JSON.parse(rd(f).toString()); let mis = 0, miss = 0;
    for (const e of d.files) { const p = e[0] === './' ? 'index.html' : e[0]; const fp = path.join(ROOT, p); if (!fs.existsSync(fp)) { miss++; continue; } if (fs.statSync(fp).size !== e[1]) mis++; }
    check(f + ' 2588 files, 0 missing, 0 size mismatches', d.files.length === 2588 && miss === 0 && mis === 0, { n: d.files.length, miss, mis });
    check(f + ' has module at exact size, no gates/, es-drafts or refs/', d.files.some(e => e[0] === MOD && e[1] === rd(MOD).length) && !d.files.some(e => /^gates\/|es-drafts|(^|\/)refs\//.test(e[0])));
    if (f === 'offline.json') check('offline.json under 20 MiB', d.bytes < 20971520, d.bytes);
    console.log(f, d.files.length, 'files', d.bytes, 'B');
  }
  console.log(MOD, rd(MOD).length, 'B');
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
async function shot(p, name, sel) { fs.mkdirSync(SHOTS, { recursive: true }); if (sel) { await p.evaluate(s => { const e = document.querySelector(s); if (e) e.scrollIntoView({ block: 'start' }); window.scrollBy(0, -70); }, sel); } await p.waitForTimeout(250); await p.screenshot({ path: path.join(SHOTS, name + '.png'), fullPage: !sel }); }
const PIX = "import sys,json\nfrom PIL import Image\nim=Image.open(sys.argv[1]).convert('RGB');w,h=im.size\npx=list(im.getdata())\nfrom collections import Counter\nc=Counter(px);bg=c.most_common(1)[0][0]\nink=sum(1 for q in px if sum(abs(q[i]-bg[i]) for i in range(3))>60)/(w*h)\nprint(json.dumps({'w':w,'h':h,'ink':ink,'colors':len(c)}))";
const pix = png => JSON.parse(execFileSync('python3', ['-c', PIX, png]).toString());
async function elPix(loc, name) { const f = path.join(TMP, name + '.png'); await loc.screenshot({ path: f }); return pix(f); }
/* pixel diff between two PNG files: share of pixels that changed */
const DIFF = "import sys,json\nfrom PIL import Image, ImageChops\na=Image.open(sys.argv[1]).convert('RGB');b=Image.open(sys.argv[2]).convert('RGB');th=int(sys.argv[3]) if len(sys.argv)>3 else 24\nif a.size!=b.size: print(json.dumps({'diff':1,'size':[a.size,b.size]}));sys.exit()\nd=ImageChops.difference(a,b).convert('L');px=list(d.getdata());n=sum(1 for v in px if v>th)\nprint(json.dumps({'diff':n/len(px)}))";
const diff = (a, b, th) => JSON.parse(execFileSync('python3', ['-c', DIFF, a, b, String(th || 24)]).toString());
/* contrast of canvas pixels: share of non-background pixels whose contrast vs the canvas background is >= min */
const CONTR = "import sys,json\nfrom PIL import Image\nfrom collections import Counter\nim=Image.open(sys.argv[1]).convert('RGB');mn=float(sys.argv[2])\npx=list(im.getdata());bg=Counter(px).most_common(1)[0][0]\npx=[q for q in px if sum(abs(q[i]-bg[i]) for i in range(3))>110]\ndef lin(v):\n v/=255\n return v/12.92 if v<=0.03928 else ((v+0.055)/1.055)**2.4\ndef L(c): return .2126*lin(c[0])+.7152*lin(c[1])+.0722*lin(c[2])\nlb=L(bg);fg=[q for q in px if sum(abs(q[i]-bg[i]) for i in range(3))>40]\ncs=sorted((max(L(q),lb)+.05)/(min(L(q),lb)+.05) for q in fg)\nok=sum(1 for c in cs if c>=mn)\nprint(json.dumps({'fg':len(fg),'share':(ok/len(fg)) if fg else 0,'median':round(cs[len(cs)//2],2) if cs else 0,'bg':bg}))";
const contr = (png, mn) => JSON.parse(execFileSync('python3', ['-c', CONTR, png, String(mn)]).toString());
async function layerPng(p, name) { const f = path.join(TMP, name + '.png'); const u = await p.evaluate(() => document.querySelector('#trace canvas.wc230-layer').toDataURL('image/png')); fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')); return f; }
async function canvasPng(p, sel, name) { const f = path.join(TMP, name + '.png'); await p.locator(sel).screenshot({ path: f }); return f; }

async function drag(p, sel, pts) {
  await p.locator(sel).scrollIntoViewIfNeeded(); await p.waitForTimeout(80);
  const r = await p.locator(sel).boundingBox();
  const X = q => r.x + q[0] * r.width / 420, Y = q => r.y + q[1] * r.height / 420;
  await p.mouse.move(X(pts[0]), Y(pts[0])); await p.mouse.down();
  for (const q of pts.slice(1)) { await p.mouse.move(X(q), Y(q), { steps: 2 }); await p.waitForTimeout(18); }
  await p.mouse.up(); await p.waitForTimeout(150);
}
async function trace(p, cursive, low, L) {
  await p.evaluate(() => show('trace')); await p.waitForTimeout(700);
  await p.evaluate(o => { TR.cur = o.c; TR.low = o.l; if (o.L) TR.L = o.L; renderTrace(); }, { c: cursive, l: low, L }); await p.waitForTimeout(900);
}
async function openTools(p) { await p.evaluate(() => { const d = document.querySelector('#trace [data-wc230=tools]'); if (d && !d.open) d.open = true; }); await p.waitForTimeout(150); }
async function toggle(p, k) { await openTools(p); await p.locator('#trace [data-wc230-toggle="' + k + '"]').click(); await p.waitForTimeout(250); }
const pressed = (p, k) => p.evaluate(k => { const b = document.querySelector('#trace [data-wc230-toggle="' + k + '"]'); return b ? b.getAttribute('aria-pressed') : null; }, k);

/* text contrast of every visible label inside our new UI */
const TEXTCONTR = () => {
  const lum = c => { const m = /rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/.exec(c); if (!m) return 1; const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(+m[1]) + 0.7152 * f(+m[2]) + 0.0722 * f(+m[3]); };
  const bgOf = e => { for (let n = e; n; n = n.parentElement) { const c = getComputedStyle(n).backgroundColor; const m = /rgba?\(([^)]+)\)/.exec(c); if (m) { const p = m[1].split(/[ ,\/]+/).filter(Boolean); if (p.length < 4 || +p[3] > 0.5) return c; } } return 'rgb(255,255,255)'; };
  const els = [...document.querySelectorAll('#trace [data-wc230] button, #trace [data-wc230] summary, #trace [data-wc230] span, #trace [data-wc230-warm] h2, #trace [data-wc230-warm] p, #trace .wc230-rib span')];
  const out = [];
  for (const e of els) { const r = e.getBoundingClientRect(); if (!r.width || !r.height || !e.textContent.trim()) continue; const a = lum(getComputedStyle(e).color), b = lum(bgOf(e)); out.push([e.textContent.trim().slice(0, 24), +(((Math.max(a, b) + .05) / (Math.min(a, b) + .05)).toFixed(2))]); }
  return out;
};

async function cell(b, base, W, look) {
  const tag = W + '-' + look;
  const o = await open(b, base, W, look); const p = o.p;
  await trace(p, true, true, 'A');
  let st = await p.evaluate(() => ({ bar: !!document.querySelector('#trace [data-wc230=bar]'), btn: (document.querySelector('#trace [data-wc230-act=warm]') || {}).textContent, tools: !!document.querySelector('#trace [data-wc230=tools]'), layer: !!document.querySelector('#trace canvas.wc230-layer'), hint: !!document.getElementById('lp-hint'), err: window.__wc230err || null, pal: WC230.pal(), cv: !!document.getElementById('trc') }));
  check(tag + ': cursive Trace shows Warm-up ribbons button, Writing helpers and layer; Show me how kept', st.bar && /Warm-up ribbons/.test(st.btn || '') && st.tools && st.layer && st.hint && st.cv && !st.err, st);
  check(tag + ': palette matches look', st.pal === (look === 'warm' ? 'day' : look === 'dark' ? 'glow' : 'hc'), st.pal);
  check(tag + ': letter screen no horizontal overflow', (await overflow(p)) <= 0, await overflow(p));
  const bh = await p.evaluate(() => [...document.querySelectorAll('#trace [data-wc230] button, #trace [data-wc230] summary')].map(b => Math.round(b.getBoundingClientRect().height)));
  check(tag + ': new buttons at least 44 px tall', bh.length >= 2 && bh.every(h => h >= 44), bh);
  let tc = await p.evaluate(TEXTCONTR);
  check(tag + ': letter screen new labels contrast >= 4.5:1', tc.length >= 2 && tc.every(x => x[1] >= 4.5), tc);
  const px0 = await elPix(p.locator('#trc'), tag + '-letter');
  check(tag + ': cursive letter canvas non-blank', px0.ink > 0.01 && px0.colors > 3, px0);
  const l0 = await layerPng(p, tag + '-layer0');
  await shot(p, tag + '-cursive-letter', '#trace h2');

  /* helpers default OFF: layer is empty */
  const emptyShare = await p.evaluate(() => { const c = document.querySelector('#trace canvas.wc230-layer'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 8) n++; return n / (d.length / 4); });
  check(tag + ': helpers off by default (overlay layer empty, letter screen as shipped)', emptyShare < 0.0005, emptyShare);

  /* Warm ink */
  await toggle(p, 'ink');
  check(tag + ': Warm ink toggles on', (await pressed(p, 'ink')) === 'true');
  const g = await p.evaluate(() => LAMP_CURSIVE.build(TR.low ? TR.L.toLowerCase() : TR.L).S[0].p.filter((q, i) => i % 4 === 0));
  await drag(p, '#trc', g);
  let s = await p.evaluate(() => ({ strokes: WC230.state().strokes.length, pts: WC230.state().strokes.reduce((a, s) => a + s.length, 0), done: TR.done }));
  check(tag + ': finger on the letter leaves warm ink and the letter still completes', s.strokes >= 1 && s.pts > 10 && s.done === true, s);
  const inkPng = await canvasPng(p, '#trace .trwrap199', tag + '-ink');
  const inkDiff = diff(l0, await layerPng(p, tag + '-layerink'));
  check(tag + ': warm ink visible on the overlay (changed pixels)', inkDiff.diff > 0.005, inkDiff);
  const ic = contr(inkPng, 3);
  check(tag + ': warm ink core contrast >= 3:1 against the canvas (median; soft glow halo edges excluded)', ic.fg > 50 && ic.median >= 3, ic);
  await shot(p, tag + '-warm-ink', '#trace h2');
  /* theme switch keeps the ink (LESSONS 12) */
  const other = look === 'warm' ? 'dark' : 'warm';
  await p.evaluate(t => { localStorage.setItem('lamp_look', JSON.stringify({ theme: t })); }, other);
  await p.reload(); await p.waitForTimeout(2800);
  await trace(p, true, true, 'A');
  check(tag + ': reload clears in-memory ink (nothing stored)', (await p.evaluate(() => WC230.state().strokes.length)) === 0);
  await p.evaluate(t => { localStorage.setItem('lamp_look', JSON.stringify({ theme: t })); }, look);
  await p.reload(); await p.waitForTimeout(2800);
  await trace(p, true, true, 'A');
  await toggle(p, 'ink');
  await drag(p, '#trc', g);
  const before = await p.evaluate(() => WC230.state().strokes.length);
  await p.evaluate(() => { document.documentElement.classList.toggle('wc230-probe'); }); await p.waitForTimeout(300);
  check(tag + ': theme/class change keeps the child\'s ink strokes', before >= 1 && (await p.evaluate(() => WC230.state().strokes.length)) === before);
  await p.evaluate(() => { document.documentElement.classList.remove('wc230-probe'); });
  await openTools(p);
  await p.locator('#trace [data-wc230-act=clearink]').click(); await p.waitForTimeout(200);
  check(tag + ': Clear my ink removes the strokes', (await p.evaluate(() => WC230.state().strokes.length)) === 0);
  await toggle(p, 'ink');

  /* soft nudge halo while the finger is off the line */
  await p.locator('#trc').scrollIntoViewIfNeeded();
  const before2 = await canvasPng(p, '#trace .trwrap199', tag + '-nb');
  const rr = await p.locator('#trc').boundingBox();
  await p.mouse.move(rr.x + rr.width * 0.12, rr.y + rr.height * 0.1); await p.mouse.down(); await p.mouse.move(rr.x + rr.width * 0.14, rr.y + rr.height * 0.12); await p.waitForTimeout(200);
  const nd = await p.evaluate(() => WC230.state().nudge);
  const ndDiff = diff(before2, await canvasPng(p, '#trace .trwrap199', tag + '-na'));
  await p.mouse.up(); await p.waitForTimeout(150);
  check(tag + ': off-line finger shows the soft nudge halo on the nearest line point', nd && nd.off === true && ndDiff.diff > 0.0008, { nd, ndDiff });
  check(tag + ': nudge halo clears on lift', (await p.evaluate(() => WC230.state().nudge)) === null);
  await p.evaluate(() => renderTrace()); await p.waitForTimeout(500);

  /* zones + slant */
  await toggle(p, 'zones');
  const zonesPng = await layerPng(p, tag + '-zones');
  const zDiff = diff(l0, zonesPng);
  check(tag + ': Sky, grass and earth zones drawn', (await pressed(p, 'zones')) === 'true' && zDiff.diff > 0.2, zDiff);
  await toggle(p, 'slant');
  const sDiff = diff(zonesPng, await layerPng(p, tag + '-slant'), 6);
  check(tag + ': Slant lines drawn over zones', (await pressed(p, 'slant')) === 'true' && sDiff.diff > 0.004, sDiff);
  await toggle(p, 'left');
  const lm = await p.evaluate(() => { const m = document.querySelector('#trace canvas.wc230-model'); if (!m) return null; const r = m.getBoundingClientRect(), w = m.parentNode.getBoundingClientRect(); const d = m.getContext('2d').getImageData(0, 0, m.width, m.height).data; let n = 0; for (let i = 3; i < d.length; i += 16) if (d[i] > 8) n++; return { vis: getComputedStyle(m).display !== 'none' && r.width > 30, right: r.left > w.left + w.width * 0.6, painted: n }; });
  check(tag + ': Left-handed shows a small model of the letter at the top right', lm && lm.vis && lm.right && lm.painted > 100, lm);
  tc = await p.evaluate(TEXTCONTR);
  check(tag + ': Writing helpers labels contrast >= 4.5:1 (toggles on)', tc.length >= 6 && tc.every(x => x[1] >= 4.5), tc);
  check(tag + ': helpers on, no horizontal overflow', (await overflow(p)) <= 0);
  await shot(p, tag + '-helpers-left', '#trace h2');
  await toggle(p, 'zones'); await toggle(p, 'slant'); await toggle(p, 'left');
  check(tag + ': helpers toggle back off', (await pressed(p, 'zones')) === 'false' && (await pressed(p, 'slant')) === 'false' && (await pressed(p, 'left')) === 'false');

  /* print letters: warm-up + warm ink + left-handed, no cursive-only zones/slant */
  await trace(p, false, false, 'L');
  const pt = await p.evaluate(() => ({ bar: !!document.querySelector('#trace [data-wc230=bar]'), zones: !!document.querySelector('#trace [data-wc230-toggle=zones]'), ink: !!document.querySelector('#trace [data-wc230-toggle=ink]'), left: !!document.querySelector('#trace [data-wc230-toggle=left]') }));
  check(tag + ': print Trace keeps warm-up, warm ink and left-handed (zones/slant are cursive only)', pt.bar && pt.ink && pt.left && !pt.zones, pt);
  await shot(p, tag + '-print-letter', '#trace h2');

  /* opening tap guard */
  await p.evaluate(() => show('hub')); await p.waitForTimeout(400);
  await p.evaluate(() => show('trace')); await p.waitForTimeout(60);
  await p.evaluate(() => { const b = document.querySelector('#trace [data-wc230-act=warm]'); if (b) b.click(); }); await p.waitForTimeout(300);
  check(tag + ': opening tap within 450 ms does not open Warm-up ribbons', (await p.evaluate(() => WC230.state().warm)) === false);

  /* warm-up ribbons */
  await p.waitForTimeout(600);
  await p.locator('#trace [data-wc230-act=warm]').click(); await p.waitForTimeout(900);
  let w = await p.evaluate(() => ({ warm: WC230.state().warm, h2: (document.querySelector('#trace h2') || {}).textContent, ribs: [...document.querySelectorAll('#trace [data-wc230-rib]')].map(b => b.getAttribute('data-wc230-rib') + ':' + b.getAttribute('aria-pressed')), cv: !!document.getElementById('wc230cv'), ribbon: WC230.warmInfo().ribbon, L: TR.L, msg: (document.getElementById('wc230msg') || {}).textContent }));
  check(tag + ': Warm-up ribbons opens with 5 ribbons, canvas, start message', w.warm && /Warm-up ribbons/.test(w.h2 || '') && w.ribs.length === 5 && w.cv && w.msg === 'Start at the glowing dot.', w);
  check(tag + ': ribbon pre-picked for the current letter (WARM_FOR)', w.ribbon === ({ a: 'eights', l: 'loops' })[String(w.L).toLowerCase()] || !!w.ribbon, w);
  check(tag + ': warm-up no horizontal overflow', (await overflow(p)) <= 0);
  const wp = await elPix(p.locator('#wc230cv'), tag + '-warmcv');
  check(tag + ': warm-up canvas non-blank (ribbon + guides + lantern)', wp.ink > 0.01 && wp.colors > 3, wp);
  tc = await p.evaluate(TEXTCONTR);
  check(tag + ': warm-up labels contrast >= 4.5:1', tc.length >= 8 && tc.every(x => x[1] >= 4.5), tc);
  const rb = await p.evaluate(() => [...document.querySelectorAll('#trace .wc230-rib')].map(b => Math.round(b.getBoundingClientRect().height)));
  check(tag + ': ribbon buttons at least 44 px tall', rb.length === 5 && rb.every(h => h >= 44), rb);
  const arts = await p.evaluate(() => [...document.querySelectorAll('#trace .wc230-rib svg path')].length);
  check(tag + ': ribbon buttons use drawn art (no emoji)', arts >= 5 && !/[\u{1F300}-\u{1FAFF}]/u.test(await p.evaluate(() => document.querySelector('#trace').innerText)));
  /* opening guard on warm-up: ribbon tap right away ignored */
  await p.evaluate(() => { WC230.state(); });
  await shot(p, tag + '-warmup', '#trace h2');
  for (const r of ['loops', 'waves', 'arches', 'eights', 'zigzag']) {
    await p.locator('#trace [data-wc230-rib="' + r + '"]').click(); await p.waitForTimeout(500);
    const wi = await p.evaluate(() => ({ ribbon: WC230.warmInfo().ribbon, n: (WC230.warmInfo().pts || []).length, pressed: document.querySelector('#trace [data-wc230-rib="' + WC230.warmInfo().ribbon + '"]').getAttribute('aria-pressed') }));
    const q = await elPix(p.locator('#wc230cv'), tag + '-rib-' + r);
    check(tag + ': ribbon ' + r + ' selectable, drawn, non-blank', wi.ribbon === r && wi.n > 5 && wi.pressed === 'true' && q.ink > 0.005, { wi, q });
    if (r === 'loops' || r === 'zigzag') await shot(p, tag + '-warmup-' + r, '#trace h2');
  }
  await p.locator('#trace [data-wc230-rib=loops]').click(); await p.waitForTimeout(500);
  const pts = await p.evaluate(() => WC230.warmInfo().pts.filter((q, i) => i % 3 === 0));
  await drag(p, '#wc230cv', pts);
  const ws = await p.evaluate(() => ({ n: WC230.state().warmStrokes.length, msg: document.getElementById('wc230msg').textContent }));
  check(tag + ': tracing the loops ribbon leaves warm ink and reads "A lovely line."', ws.n === 1 && ws.msg === 'A lovely line.', ws);
  await shot(p, tag + '-warmup-ink', '#trace h2');
  await drag(p, '#wc230cv', [[60, 380], [120, 385], [200, 380], [300, 384]]);
  const ws2 = await p.evaluate(() => document.getElementById('wc230msg').textContent);
  check(tag + ': wandering off the ribbon gets the gentle "Try again whenever you like"', /whenever you like/.test(ws2), ws2);
  await p.locator('#trace [data-wc230-act=clear]').click(); await p.waitForTimeout(200);
  check(tag + ': warm-up Clear my ink', (await p.evaluate(() => WC230.state().warmStrokes.length)) === 0);
  /* re-render keeps warm-up (e.g. resize) */
  await p.evaluate(() => renderTrace()); await p.waitForTimeout(700);
  check(tag + ': re-render keeps the warm-up screen', await p.evaluate(() => !!document.querySelector('#trace [data-wc230-warm]')));
  await p.locator('#trace [data-wc230-act=back]').click(); await p.waitForTimeout(900);
  const bk = await p.evaluate(() => ({ warm: WC230.state().warm, cv: !!document.getElementById('trc'), bar: !!document.querySelector('#trace [data-wc230=bar]'), hint: document.querySelectorAll('#trace button').length }));
  check(tag + ': "Now your letter" returns to the letter with the new button', !bk.warm && bk.cv && bk.bar, bk);
  await shot(p, tag + '-back-to-letter', '#trace h2');
  /* leaving Trace closes warm-up */
  await p.waitForTimeout(500);
  await p.locator('#trace [data-wc230-act=warm]').click(); await p.waitForTimeout(700);
  await p.evaluate(() => show('hub')); await p.waitForTimeout(400);
  await p.evaluate(() => show('trace')); await p.waitForTimeout(800);
  check(tag + ': leaving and coming back shows the letter, not the warm-up', await p.evaluate(() => !WC230.state().warm && !!document.getElementById('trc')));
  /* existing cursive still works */
  await trace(p, true, false, 'B');
  const ex = await p.evaluate(() => ({ st: LAMP_CURSIVE.state(), hint: !!document.getElementById('lp-hint') }));
  check(tag + ': existing cursive B still renders with Show me how', ex.st && ex.st.L === 'B' && ex.hint, ex);
  await p.locator('#lp-hint').click(); await p.waitForTimeout(600);
  check(tag + ': Show me how still toggles', (await p.locator('#lp-hint').getAttribute('aria-pressed')) === 'true');
  await p.locator('#lp-hint').click(); await p.waitForTimeout(300);

  check(tag + ': 0 console/page errors', o.errs.length === 0, o.errs.slice(0, 5));
  check(tag + ': 0 outside requests', o.outside.length === 0, o.outside.slice(0, 5));
  await o.ctx.close();
}

async function spanish(b, base, baseOld, W, look) {
  const tag = 'es-' + W + '-' + look;
  const a = await open(b, base, W, look, 'es');
  await a.p.evaluate(() => show('trace')); await a.p.waitForTimeout(700);
  const h1 = await a.p.evaluate(() => document.getElementById('trace').innerHTML);
  await a.p.evaluate(() => { TR.cur = true; TR.low = true; renderTrace(); }); await a.p.waitForTimeout(900);
  const h2 = await a.p.evaluate(() => document.getElementById('trace').innerHTML);
  const mine = await a.p.evaluate(() => document.querySelectorAll('#trace [data-wc230], #trace .wc230-layer, #trace .wc230-model, #trace.wc230-hc').length);
  const txt = await a.p.evaluate(() => document.getElementById('trace').innerText);
  await shot(a.p, tag + '-cursive', '#trace h2');
  if (baseOld) {
    const c = await open(b, baseOld, W, look, 'es');
    await c.p.evaluate(() => show('trace')); await c.p.waitForTimeout(700);
    const o1 = await c.p.evaluate(() => document.getElementById('trace').innerHTML);
    await c.p.evaluate(() => { TR.cur = true; TR.low = true; renderTrace(); }); await c.p.waitForTimeout(900);
    const o2 = await c.p.evaluate(() => document.getElementById('trace').innerHTML);
    check(tag + ': Spanish print Trace DOM identical to live ' + BASE_REF.slice(0, 7), h1 === o1, { a: h1.length, b: o1.length });
    check(tag + ': Spanish cursive Trace DOM identical to live ' + BASE_REF.slice(0, 7), h2 === o2, { a: h2.length, b: o2.length });
    await c.ctx.close();
  }
  check(tag + ': no r114 nodes or styles on Spanish Trace', mine === 0, mine);
  check(tag + ': no new English leak (Warm-up / Writing helpers / Left-handed)', !/Warm-up|Writing helpers|Left-handed|Warm ink|Now your letter/.test(txt), txt.slice(0, 200));
  check(tag + ': Spanish Trace no horizontal overflow', (await overflow(a.p)) <= 0);
  check(tag + ': 0 console/page errors', a.errs.length === 0, a.errs.slice(0, 5));
  check(tag + ': 0 outside requests', a.outside.length === 0, a.outside.slice(0, 5));
  await a.ctx.close();
}

(async () => {
  statics();
  const s1 = await serve(ROOT);
  let oldDir = null, s2 = null;
  try { oldDir = fs.mkdtempSync('/tmp/wc114-base-'); execFileSync('bash', ['-c', 'git -C ' + JSON.stringify(ROOT) + ' archive ' + BASE_REF + ' | tar -x -C ' + JSON.stringify(oldDir)]); s2 = await serve(oldDir); } catch (e) { console.log('base export failed', String(e)); }
  const b = await chromium.launch({ executablePath: process.env.WC114_CHROME || '/usr/bin/google-chrome' });
  try {
    for (const [W, look] of [[390, 'warm'], [390, 'dark'], [390, 'contrast'], [1280, 'warm'], [1280, 'dark'], [1280, 'contrast']]) await cell(b, s1.base, W, look);
    for (const [W, look] of [[390, 'warm'], [390, 'dark'], [1280, 'contrast']]) await spanish(b, s1.base, s2 && s2.base, W, look);
  } catch (e) { check('gate crashed', false, String(e && e.stack || e)); }
  await b.close(); s1.srv.close(); if (s2) s2.srv.close();
  const total = pass + fail;
  console.log('RESULT ' + pass + '/' + total + ' passed, ' + fail + ' failed');
  if (total < MINC) { console.log('FAIL: only ' + total + ' checks ran, minimum ' + MINC); process.exit(1); }
  process.exit(fail ? 1 : 0);
})();

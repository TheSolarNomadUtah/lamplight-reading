#!/usr/bin/env node
/* Gate: printables-craft-r109.js. Curator's Printables Craft pack (printables-craft-v228.js): 4 new English Print sheets
   lantern (Fold-a-Lantern and Bookmarks), pixels (Color by Number, 4-up), tiles (Cut and Arrange), stars (Little Dipper Star Connect).
   Cells: 390x844 & 1280x800 x Warm & Dark, 390 High Contrast, 390 Spanish. Checks hub thumbnails (non-blank pixels), full sheet views
   (Letter + A4), real print PDFs (page count, paper size, non-blank, >= 0.4 in margins), Print all pages, existing sheets unchanged,
   story "Print this page" (#print) preview non-blank incl. Grade 5, Spanish Print screen untouched, errors / outside requests / overflow.
   Static: parse, ES5, boards.js + kit byte-for-byte, sw cache/precache, manifests, protected md5s.
   Run: flock /tmp/lamplight-browser.lock node gates/printables-craft-r109.js [ROOT]   (unique env PC109_*; fails under PC109_MIN_CHECKS, default 400) */
const { chromium } = require(process.env.PC109_PW || '/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core');
const fs = require('fs'), path = require('path'), http = require('http'), vm = require('vm'), crypto = require('crypto');
const { execFileSync } = require('child_process');
const ROOT = path.resolve(process.argv[2] || process.env.PC109_ROOT || path.join(__dirname, '..'));
const SHOTS = process.env.PC109_SHOTS || '';
const MINC = +(process.env.PC109_MIN_CHECKS || 400);
const PACK = process.env.PC109_PACK || '/workspace/curator/files/companions-printables-upgrades-2026-12-21';
const TMP = fs.mkdtempSync('/tmp/pc109-');
const MOD = 'printables-craft-v228.js';
const NEW = ['lantern', 'pixels', 'tiles', 'stars'];
const TITLES = { lantern: 'Fold-a-Lantern and Bookmarks', pixels: 'Color by Number, 4-up', tiles: 'Cut and Arrange', stars: 'Little Dipper Star Connect' };
const OLD = ['honeycomb', 'dragon', 'moon', 'walk', 'seed', 'c2ten', 'c2dipper', 'c2sky', 'c2seed', 'c2flower', 'c2metatron', 'c2sun', 'c2half', 'c2honey', 'c2moon'];
let pass = 0, fail = 0; const fails = [];
function check(name, ok, detail) { if (ok) pass++; else { fail++; const m = name + (detail !== undefined ? ' :: ' + JSON.stringify(detail).slice(0, 300) : ''); fails.push(m); console.log('FAIL:', m); } }
const md5 = b => crypto.createHash('md5').update(b).digest('hex');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.opus': 'audio/ogg', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain' };
function serve(dir) { return new Promise(res => { const srv = http.createServer((req, rs) => { let rel = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname); if (rel.endsWith('/')) rel += 'index.html'; fs.readFile(path.join(dir, rel), (e, d) => { if (e) { rs.statusCode = 404; return rs.end('nf'); } rs.setHeader('content-type', MIME[path.extname(rel)] || 'application/octet-stream'); rs.end(d); }); }); srv.listen(0, '127.0.0.1', () => res(srv)); }); }
const PROT = { 'lang/es.json': '11ff9789e0f1b221117ade5fda7fe94c', 'counting-lamp.js': 'e710a9b91e584412f62e7889b826c8e1', 'cursive-hints.js': 'f55e347e0aa09e746e3181393b965956', 'paint-menu-v204.js': 'ed499eedebf5377acea1df333ba1d13d', 'tile-icons-v11.js': 'b0c87bc32f9be5b021d6d768cbb46c7f' };

function statics() {
  const rd = f => fs.readFileSync(path.join(ROOT, f));
  for (const f in PROT) check('protected md5 ' + f, md5(rd(f)) === PROT[f], md5(rd(f)));
  check('v197.js kept', fs.existsSync(path.join(ROOT, 'v197.js')));
  const mod = rd(MOD).toString();
  try { new vm.Script(mod); check('node parse ' + MOD, true); } catch (e) { check('node parse ' + MOD, false, String(e)); }
  try { new vm.Script(rd('sw.js').toString()); check('node parse sw.js', true); } catch (e) { check('node parse sw.js', false, String(e)); }
  const boards = fs.readFileSync(path.join(PACK, 'boards.js')), kit = fs.readFileSync(path.join(PACK, 'printables-craft-kit.js'));
  check('Curator boards.js byte-for-byte at start of module', rd(MOD).slice(0, boards.length).equals(boards), md5(boards));
  check('Curator printables-craft-kit.js byte-for-byte right after boards.js', rd(MOD).slice(boards.length, boards.length + kit.length).equals(kit), md5(kit));
  const tail = rd(MOD).slice(boards.length + kit.length).toString().replace(/\/\*[\s\S]*?\*\//g, '');
  check(MOD + ' adapter strict ES5 (no let/const/arrow/template/class)', !/\b(let|const|class)\s|=>|\x60/.test(tail));
  check(MOD + ' no network (fetch/XHR/importScripts/outside URL)', !/https?:\/\/(?!www\.w3\.org)|fetch\(|XMLHttpRequest|importScripts/.test(tail));
  const marks = ['_lpPC228Page', '_lpPC228Pages', '_lpPC228Thumb', '_lpPC228Title'];
  check('unique wrap marks (LESSONS 45)', marks.every(m => mod.indexOf('"' + m + '"') > 0) && new Set(marks).size === 4 && marks.every(m => rd('council-print.js').toString().indexOf(m) < 0));
  const tracked = execFileSync('git', ['-C', ROOT, 'ls-files']).toString().split('\n');
  check('no es-drafts-printables.json or refs/ plates shipped', !tracked.some(f => /es-drafts-printables|^refs\//.test(f)) && !fs.existsSync(path.join(ROOT, 'refs')));
  const html = rd('index.html').toString();
  check('index.html loads module after council-print.js and reading-craft-v227.js', html.indexOf('<script src="' + MOD + '">') > html.indexOf('<script src="reading-craft-v227.js">') && html.indexOf('<script src="reading-craft-v227.js">') > html.indexOf('<script src="council-print.js">'));
  const sw = rd('sw.js').toString();
  try { const c = vm.runInNewContext(sw + ';({C:C,F:F})', { self: { addEventListener() {}, skipWaiting() {} }, caches: {} });
    check('sw cache lamplight-v204r110', c.C === 'lamplight-v204r110', c.C);
    check('sw precache 516 entries incl module', c.F.length === 516 && c.F.indexOf(MOD) >= 0, c.F.length);
    check('SW_EVAL_OK', true);
  } catch (e) { check('sw vm eval', false, String(e)); }
  for (const f of ['offline.json', 'offline-opus.json']) {
    const d = JSON.parse(rd(f).toString()), ks = d.files.map(x => Array.isArray(x) ? x[0] : x);
    check(f + ' 2586 files', ks.length === 2586, ks.length);
    check(f + ' has module, no gates/, es-drafts or refs/', ks.indexOf(MOD) >= 0 && !ks.some(k => /^gates\/|es-drafts|^refs\//.test(k)));
    if (f === 'offline.json') check('offline.json under 20 MiB', d.bytes < 20971520, d.bytes);
    console.log(f, ks.length, 'files', d.bytes, 'B');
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
async function shot(p, name, sel) { if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true }); if (sel) await p.evaluate(s => { const e = document.querySelector(s); if (e) e.scrollIntoView({ block: 'start' }); window.scrollBy(0, -70); }, sel); await p.waitForTimeout(300); await p.screenshot({ path: path.join(SHOTS, name + '.png') }); }
const PIX = ["import sys,json", "from PIL import Image", "im=Image.open(sys.argv[1]).convert('L');w,h=im.size;px=im.load()",
  "pts=[(x,y) for x in range(w) for y in range(h) if px[x,y]<200]", "cols=len(set(px[x,y] for x in range(0,w,2) for y in range(0,h,2)))",
  "r={'w':w,'h':h,'ink':len(pts)/(w*h),'colors':cols}",
  "if pts: r.update(l=min(a for a,b in pts),r=max(a for a,b in pts),t=min(b for a,b in pts),b=max(b for a,b in pts))",
  "print(json.dumps(r))"].join('\n');
const pix = png => JSON.parse(execFileSync('python3', ['-c', PIX, png]).toString());
async function elPix(loc, name) { const f = path.join(TMP, name + '.png'); await loc.screenshot({ path: f }); return pix(f); }
function pdfInfo(pdf) { const t = execFileSync('pdfinfo', [pdf]).toString(); return { pages: +(/Pages:\s+(\d+)/.exec(t) || [])[1], size: (/Page size:\s+([\d.]+) x ([\d.]+)/.exec(t) || []).slice(1).map(Number) }; }
function pdfPix(pdf, name) { execFileSync('pdftoppm', ['-png', '-r', '50', pdf, path.join(TMP, name)]); return fs.readdirSync(TMP).filter(f => f.startsWith(name + '-') && f.endsWith('.png')).sort().map(f => pix(path.join(TMP, f))); }
const hubTiles = p => p.evaluate(() => [...document.querySelectorAll('#printables .print133-hub .hubtile')].map(t => { const s = t.querySelector('svg'); const sp = t.querySelector('span'); return { id: t.getAttribute('data-print-id'), title: sp ? sp.textContent.trim() : '', svg: !!s, kids: s ? s.querySelectorAll('path,circle,rect,line,text,polygon,ellipse').length : 0 }; }));
async function sheetInfo(p) {
  return p.evaluate(() => { const sh = document.querySelector('#printables .print133-sheet'); const s = sh && sh.querySelector('svg'); if (!s) return null; const r = s.getBoundingClientRect();
    const vis = [...s.querySelectorAll('path,circle,text')].filter(e => { const b = e.getBoundingClientRect(); return b.width > 0 || b.height > 0; }).length;
    return { id: sh.getAttribute('data-print-id'), w: r.width, h: r.height, vb: s.getAttribute('viewBox'), cls: s.getAttribute('class') || '', elems: s.querySelectorAll('path,circle,text,line,rect').length, vis,
      texts: s.querySelectorAll('text').length, h2: (document.querySelector('#printables h2') || {}).textContent, staticLink: !!document.querySelector('#printables a.print133-static'),
      paper: [...document.querySelectorAll('#printables .pc228-paper button')].map(b => b.getAttribute('data-pc228-paper') + ':' + b.getAttribute('aria-pressed')),
      loadBoards: /Load boards\.js first/.test(s.textContent) }; });
}
async function cell(b, base, W, look) {
  const tag = W + '-' + look;
  const o = await open(b, base, W, look); const p = o.p;
  await p.evaluate(() => { show('printables'); Printables133.hub(); }); await p.waitForTimeout(500);
  const tiles = await hubTiles(p);
  check(tag + ': hub lists 15 existing + 4 new sheets', tiles.map(t => t.id).join() === OLD.concat(NEW).join(), tiles.map(t => t.id));
  for (const id of NEW) {
    const t = tiles.find(x => x.id === id) || {};
    check(tag + ': hub tile ' + id + ' titled "' + TITLES[id] + '"', t.title === TITLES[id] && t.svg, t);
    const loc = p.locator('#printables .hubtile[data-print-id="' + id + '"] > svg').first();
    await loc.scrollIntoViewIfNeeded();
    const px = await elPix(loc, tag + '-thumb-' + id);
    check(tag + ': thumbnail ' + id + ' non-blank (ink ' + px.ink.toFixed(3) + ')', px.ink > 0.04 && px.colors > 2, px);
  }
  for (const id of OLD) { const t = tiles.find(x => x.id === id) || {}; check(tag + ': existing tile ' + id + ' still has art', t.svg && t.kids >= 2, t); }
  check(tag + ': hub no horizontal overflow', (await overflow(p)) <= 0);
  await shot(p, tag + '-hub', '#printables .hubtile[data-print-id="lantern"]');
  for (const id of NEW) {
    await p.evaluate(i => Printables133.open(i), id); await p.waitForTimeout(400);
    let s = await sheetInfo(p);
    check(tag + ': sheet ' + id + ' Letter view non-blank', !!s && s.id === id && s.w > 200 && s.h > 250 && Math.abs(s.w / s.h - 612 / 792) < 0.02 && s.elems >= 20 && s.vis >= 20 && s.texts >= 3 && !s.loadBoards, s);
    check(tag + ': sheet ' + id + ' heading, no "Open as a page", Letter default', !!s && s.h2 === TITLES[id] && !s.staticLink && s.paper.join() === 'letter:true,a4:false', s && [s.h2, s.staticLink, s.paper]);
    const px = await elPix(p.locator('#printables .print133-sheet svg').first(), tag + '-sheet-' + id);
    check(tag + ': sheet ' + id + ' rendered pixels non-blank (ink ' + px.ink.toFixed(3) + ')', px.ink > 0.005 && px.colors > 2, px);
    check(tag + ': sheet ' + id + ' no horizontal overflow', (await overflow(p)) <= 0);
    await shot(p, tag + '-' + id, '#printables h2');
    await p.evaluate(() => document.querySelector('[data-pc228-paper="a4"]').click()); await p.waitForTimeout(400);
    s = await sheetInfo(p);
    check(tag + ': sheet ' + id + ' A4 view non-blank + A4 pressed', !!s && s.vb === '0 0 595.28 841.89' && Math.abs(s.w / s.h - 595.28 / 841.89) < 0.02 && s.elems >= 20 && s.paper.join() === 'letter:false,a4:true', s);
    if (W === 1280 && look === 'dark') await shot(p, tag + '-' + id + '-a4', '#printables h2');
    /* print preview = real PDF of "Print this page" */
    for (const pap of ['a4', 'letter']) {
      if (pap === 'letter') { await p.evaluate(() => document.querySelector('[data-pc228-paper="letter"]').click()); await p.waitForTimeout(400); }
      const f = path.join(TMP, tag + '-' + id + '-' + pap + '.pdf');
      await p.pdf({ path: f, preferCSSPageSize: true });
      const inf = pdfInfo(f), pp = pdfPix(f, tag + '-' + id + '-' + pap);
      const want = pap === 'a4' ? [595, 842] : [612, 792];
      check(tag + ': print ' + id + ' ' + pap + ' is 1 page of ' + pap, inf.pages === 1 && pp.length === 1 && Math.abs(inf.size[0] - want[0]) < 2 && Math.abs(inf.size[1] - want[1]) < 2, inf);
      const q = pp[0] || {};
      const m = q.l !== undefined ? [q.l / 50, (q.w - 1 - q.r) / 50, q.t / 50, (q.h - 1 - q.b) / 50] : [0, 0, 0, 0];
      check(tag + ': print ' + id + ' ' + pap + ' non-blank (ink ' + (q.ink || 0).toFixed(3) + ')', q.ink > 0.005, q);
      check(tag + ': print ' + id + ' ' + pap + ' margins >= 0.4 in', m.every(v => v >= 0.4), m.map(v => +v.toFixed(2)));
    }
    await p.evaluate(() => Printables133.hub()); await p.waitForTimeout(300);
    check(tag + ': back on hub removes paper picker', await p.evaluate(() => !document.querySelector('.pc228-paper')));
  }
  for (const id of OLD) {
    await p.evaluate(i => Printables133.open(i), id); await p.waitForTimeout(300);
    const s = await sheetInfo(p);
    const px = s ? await elPix(p.locator('#printables .print133-sheet svg').first(), tag + '-old-' + id) : { ink: 0 };
    check(tag + ': existing sheet ' + id + ' still renders non-blank, no paper picker', !!s && s.w > 200 && s.elems >= 3 && px.ink > 0.003 && s.paper.length === 0, s && { w: s.w, elems: s.elems, ink: px.ink });
  }
  await p.evaluate(() => Printables133.open('all')); await p.waitForTimeout(600);
  const all = await p.evaluate(() => [...document.querySelectorAll('#printables .print133-sheet')].map(s => s.getAttribute('data-print-id')));
  check(tag + ': Print all pages has 19 sheets incl 4 new', all.length === 19 && NEW.every(i => all.indexOf(i) >= 0), all);
  { const f = path.join(TMP, tag + '-all.pdf'); await p.pdf({ path: f, preferCSSPageSize: true }); const inf = pdfInfo(f), pp = pdfPix(f, tag + '-all');
    check(tag + ': Print all pages PDF 19 pages Letter, none blank', inf.pages === 19 && pp.length === 19 && Math.abs(inf.size[0] - 612) < 2 && pp.every(q => q.ink > 0.003), { inf, ink: pp.map(q => +q.ink.toFixed(3)) }); }
  /* story "Print this page" (#print) preview must never be blank (Ignacio, Dec 19) */
  const g5 = await p.evaluate(() => { const s = S.find(x => /^Grade 5\b/.test(String(x.lvl || ''))); return s ? s.id : (S.find(x => x.g >= 5) || {}).id; });
  for (const [kind, fn] of [['printSheet', 'printSheet'], ['printPage', 'printPage']]) {
    await p.evaluate(([f, id]) => { if (typeof window[f] === 'function') window[f](id); }, [fn, g5]); await p.waitForTimeout(500);
    const st = await p.evaluate(() => { const pr = document.getElementById('print'); const r = pr.getBoundingClientRect(); return { hidden: pr.classList.contains('hidden'), h: r.height, text: pr.innerText.trim().length, btn: /Print this page/.test(pr.innerText) }; });
    if (kind === 'printPage' && !(await p.evaluate(() => typeof printPage === 'function'))) continue;
    const px = st.hidden ? { ink: 0 } : await elPix(p.locator('#print .ppage').first(), tag + '-' + kind);
    check(tag + ': Grade 5 story ' + kind + ' "Print this page" preview non-blank', !st.hidden && st.text > 40 && px.ink > 0.003, { st, ink: px.ink });
  }
  check(tag + ': 0 console/page/HTTP errors', o.errs.length === 0, o.errs);
  check(tag + ': 0 outside requests', o.outside.length === 0, o.outside);
  await o.ctx.close();
}
async function spanish(b, base) {
  const o = await open(b, base, 390, 'warm', 'es'); const p = o.p;
  await p.evaluate(() => { show('printables'); Printables133.hub(); }); await p.waitForTimeout(500);
  const s = await p.evaluate(() => ({ lang: LANG, ids: LampPrint133.IDS.slice(), tiles: [...document.querySelectorAll('#printables .print133-hub .hubtile')].map(t => t.getAttribute('data-print-id') + ':' + t.textContent.trim()), text: document.getElementById('printables').innerText, picker: !!document.querySelector('.pc228-paper') }));
  check('es: LANG es', s.lang === 'es', s.lang);
  check('es: Print hub keeps the 5 Spanish sheets only', s.ids.join() === 'honeycomb,dragon,moon,walk,seed' && s.tiles.length === 5, s.ids);
  check('es: no new English sheet titles leak into Spanish Print', !Object.values(TITLES).some(t => s.text.indexOf(t) >= 0) && !/US Letter|\bA4\b/.test(s.text) && !s.picker, s.text.slice(0, 300));
  check('es: new ids return null pages in Spanish', await p.evaluate(n => n.every(i => LampPrint133.page(i, 'es') === null && LampPrint133.page(i) === null), NEW));
  for (const id of NEW) { await p.evaluate(i => Printables133.open(i), id); await p.waitForTimeout(200);
    check('es: opening ' + id + ' stays on the Spanish hub', await p.evaluate(() => !document.querySelector('#printables .print133-sheet') && !!document.querySelector('#printables .print133-hub'))); }
  check('es: no horizontal overflow', (await overflow(p)) <= 0);
  check('es: 0 console/page/HTTP errors', o.errs.length === 0, o.errs);
  check('es: 0 outside requests', o.outside.length === 0, o.outside);
  await shot(p, '390-warm-es-print', '#printables');
  await o.ctx.close();
}
(async () => {
  statics();
  const srv = await serve(ROOT); const base = 'http://127.0.0.1:' + srv.address().port;
  const b = await chromium.launch({ executablePath: process.env.PC109_CHROME || '/usr/bin/google-chrome' });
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

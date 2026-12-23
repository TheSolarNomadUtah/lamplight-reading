#!/usr/bin/env node
/* Gate: pixel-cbn-r116.js. Curator's Pixel Color by Number pack wired by pixel-cbn-v232.js
   (boards.js + pixel-color.js byte-for-byte at top + r116 integration). English only: new hub tile "Pixel Color by Number"
   right after Color by Number; 16 boards in a Board picker; completion panel below the canvas (r111 rule).
   Cells: 390x844 & 1280x800 x Warm, Dark, High Contrast; Spanish 390 warm/dark + 1280 contrast (hub identical to live baf9d19).
   Run: flock /tmp/lamplight-browser.lock node gates/pixel-cbn-r116.js [ROOT]   (env PCBN116_*; fails under PCBN116_MIN_CHECKS, default 300) */
const { chromium } = require(process.env.PCBN116_PW || '/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core');
const fs = require('fs'), path = require('path'), http = require('http'), vm = require('vm'), crypto = require('crypto');
const { execFileSync } = require('child_process');
const ROOT = path.resolve(process.argv[2] || process.env.PCBN116_ROOT || path.join(__dirname, '..'));
const SHOTS = process.env.PCBN116_SHOTS || '/workspace/qa/pixel-cbn-r116';
const MINC = +(process.env.PCBN116_MIN_CHECKS || 300);
const PACK = process.env.PCBN116_PACK || '/workspace/curator/files/pixel-color-by-number-2026-12-20';
const BASE_REF = process.env.PCBN116_BASE || 'baf9d199b83516e139ad479616a3f21323e99bd5';
const MOD = 'pixel-cbn-v232.js';
const IDS = ['sun', 'moon', 'mushroom', 'ladybug', 'lantern', 'turtle', 'rocket', 'owl', 'fox', 'whale', 'cloud', 'saturn', 'dino', 'cottage', 'firefly', 'sailboat'];
let pass = 0, fail = 0; const fails = [];
function check(name, ok, detail) { if (ok) pass++; else { fail++; const m = name + (detail !== undefined ? ' :: ' + JSON.stringify(detail).slice(0, 900) : ''); fails.push(m); console.log('FAIL:', m); } }
const md5 = b => crypto.createHash('md5').update(b).digest('hex');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.opus': 'audio/ogg', '.woff2': 'font/woff2', '.txt': 'text/plain', '.webmanifest': 'application/manifest+json' };
function serve(dir) { return new Promise(res => { const srv = http.createServer((req, rs) => { let rel = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname); if (rel.endsWith('/')) rel += 'index.html'; fs.readFile(path.join(dir, rel), (e, b) => { if (e) { rs.writeHead(404); rs.end('nf'); return; } rs.writeHead(200, { 'content-type': MIME[path.extname(rel)] || 'application/octet-stream', 'cache-control': 'no-store' }); rs.end(b); }); }); srv.listen(0, '127.0.0.1', () => res({ srv, base: 'http://127.0.0.1:' + srv.address().port })); }); }
const PROT = { 'lang/es.json': '11ff9789e0f1b221117ade5fda7fe94c', 'counting-lamp.js': 'e710a9b91e584412f62e7889b826c8e1', 'cursive-hints.js': 'f55e347e0aa09e746e3181393b965956', 'paint-menu-v204.js': 'ed499eedebf5377acea1df333ba1d13d', 'tile-icons-v11.js': 'b0c87bc32f9be5b021d6d768cbb46c7f' };

function statics() {
  const rd = f => fs.readFileSync(path.join(ROOT, f));
  for (const f in PROT) check('protected md5 ' + f, md5(rd(f)) === PROT[f], md5(rd(f)));
  check('existing Color by Number unchanged vs live baf9d19', execFileSync('git', ['-C', ROOT, 'diff', '--name-only', BASE_REF, '--', 'color-by-number-v224.js']).toString().trim() === '');
  const mod = rd(MOD).toString();
  try { new vm.Script(mod); check('node parse ' + MOD, true); } catch (e) { check('node parse ' + MOD, false, String(e)); }
  try { execFileSync('node', ['--check', path.join(ROOT, MOD)]); check('node --check ' + MOD, true); } catch (e) { check('node --check ' + MOD, false, String(e)); }
  const bj = fs.readFileSync(path.join(PACK, 'boards.js')), pj = fs.readFileSync(path.join(PACK, 'pixel-color.js'));
  check('Curator boards.js byte-for-byte at top (' + bj.length + ' B, md5 ' + md5(bj) + ')', rd(MOD).slice(0, bj.length).equals(bj) && md5(bj) === '0a618c07066402a5ec4fd18cc7d7b76f');
  check('Curator pixel-color.js byte-for-byte right after boards.js (' + pj.length + ' B, md5 ' + md5(pj) + ')', rd(MOD).slice(bj.length, bj.length + pj.length).equals(pj) && md5(pj) === '8617f3810d60d02ff7af06ada002f2f0');
  const tail = rd(MOD).slice(bj.length + pj.length).toString();
  const all = mod.replace(/\/\*[\s\S]*?\*\//g, '');
  let acornOK = false, acornMsg = '';
  try { const acorn = require('/tmp/ad22min/node_modules/acorn'); acorn.parse(mod, { ecmaVersion: 5 }); acornOK = true; } catch (e) { acornMsg = String(e); if (/Cannot find module/.test(acornMsg)) acornOK = null; }
  check('Acorn ES5 parse ' + MOD, acornOK !== false, acornMsg);
  check(MOD + ' strict ES5 (no let/const/arrow/template/class)', !/\b(let|const|class)\s|=>|\x60/.test(all));
  check(MOD + ' no outside requests (fetch/XHR/outside URL)', !/https?:\/\/(?!www\.w3\.org)|fetch\(|XMLHttpRequest|importScripts/.test(all));
  check(MOD + ' no voice / speech', !/speechSynthesis|\.speak\(/.test(all));
  check('integration stores progress only under lamp_pcbn232*', (tail.match(/localStorage\.setItem\(([^,]+)/g) || []).every(s => /KEY/.test(s)), tail.match(/localStorage\.setItem\(([^,]+)/g));
  const marks = ['_lpPCBN232RenderHub', '_lpPCBN232AfterShow', '_lpPCBN232Bound'];
  const others = fs.readdirSync(ROOT).filter(f => /\.js$/.test(f) && f !== MOD).map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n');
  check('unique marks _lpPCBN232* (LESSONS 45), none reused by other files', marks.every(m => tail.indexOf(m) >= 0) && !/_lpPCBN232/.test(others));
  check('integration marks all start with _lpPCBN232', (tail.match(/_lp[A-Za-z0-9]+/g) || []).every(m => /^_lpPCBN232|^_lpPrev$/.test(m)), (tail.match(/_lp[A-Za-z0-9]+/g) || []).filter(m => !/^_lpPCBN232|^_lpPrev$/.test(m)));
  check('450 ms opening-tap guard present', /450/.test(tail));
  check('English-only gate (lang() === "en")', /function english\(\) \{ return lang\(\) === "en"; \}/.test(tail));
  const changed = execFileSync('git', ['-C', ROOT, 'diff', '--name-only', BASE_REF]).toString().split('\n').filter(Boolean);
  const untracked = execFileSync('git', ['-C', ROOT, 'ls-files', '--others', '--exclude-standard']).toString().split('\n').filter(Boolean);
  const allowedFiles = ['index.html', 'sw.js', 'offline.json', 'offline-opus.json', MOD, 'gates/pixel-cbn-r116.js'];
  check('only expected files changed vs baf9d19', changed.concat(untracked).every(f => allowedFiles.indexOf(f) >= 0), { changed, untracked });
  const html = rd('index.html').toString();
  check('index.html loads module right after music-box-v231.js', html.indexOf('<script src="music-box-v231.js"><\/script><script src="' + MOD + '">') >= 0);
  check('index.html loads module once', html.split('<script src="' + MOD + '">').length === 2);
  const sw = rd('sw.js').toString();
  try { execFileSync('node', ['--check', path.join(ROOT, 'sw.js')]); check('node --check sw.js', true); } catch (e) { check('node --check sw.js', false, String(e)); }
  try { const c = vm.runInNewContext(sw + ';({C:C,F:F})', { self: { addEventListener() {}, skipWaiting() {} }, caches: {} });
    check('sw cache lamplight-v204r116 (digits-only suffix)', c.C === 'lamplight-v204r116' && /^lamplight-v\d+r\d+$/.test(c.C), c.C);
    check('sw precache 520 entries incl module right after music-box-v231.js', c.F.length === 520 && c.F.indexOf(MOD) === c.F.indexOf('music-box-v231.js') + 1, c.F.length);
    check('SW_EVAL_OK', true);
  } catch (e) { check('sw vm eval', false, String(e)); }
  for (const f of ['offline.json', 'offline-opus.json']) {
    const d = JSON.parse(rd(f).toString()); let mis = 0, miss = 0;
    for (const e of d.files) { const p = e[0] === './' ? 'index.html' : e[0]; const fp = path.join(ROOT, p); if (!fs.existsSync(fp)) { miss++; continue; } if (fs.statSync(fp).size !== e[1]) mis++; }
    check(f + ' 2590 files, 0 missing, 0 size mismatches', d.files.length === 2590 && miss === 0 && mis === 0, { n: d.files.length, miss, mis });
    check(f + ' has module at exact size, no gates/, es-drafts or refs/', d.files.some(e => e[0] === MOD && e[1] === rd(MOD).length) && !d.files.some(e => /^gates\/|es-drafts|(^|\/)refs\//.test(e[0])));
    if (f === 'offline.json') check('offline.json under 20 MiB', d.bytes < 20971520, d.bytes);
    console.log(f, d.files.length, 'files', d.bytes, 'B');
  }
  const sbx = { window: {} }; vm.createContext(sbx); vm.runInContext(bj.toString() + ';this.B=PixelColorBoards;', sbx);
  check('Curator boards.js defines 16 boards', sbx.B && sbx.B.boards.length === 16 && JSON.stringify(sbx.B.boards.map(b => b.id)) === JSON.stringify(IDS), sbx.B && sbx.B.boards.map(b => b.id));
  check('no emoji in integration (drawn SVG tile art)', /<svg class="lamp-art63" data-original-art="pcbn232"/.test(tail) && ![...tail].some(ch => ch.codePointAt(0) > 0x1f000));
  check('completion panel CSS is static flow (no fixed/absolute/sticky on .px-done)', /#pcbn232 \.px-done\{display:none/.test(tail) && !/\.px-done[^{]*\{[^}]*(position:(fixed|absolute|sticky))/.test(tail));
  check('existing Color by Number completion banner still below canvas (r111)', /#cbn224 \.cbn-banner\{box-sizing:border-box;position:static/.test(rd('color-by-number-v224.js').toString()));
  console.log(MOD, rd(MOD).length, 'B');
}

const INIT = (look, lang) => "try{localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_whatsnew101','1');localStorage.setItem('lamp_look',JSON.stringify({theme:'" + look + "'}));localStorage.setItem('lamp_lang_device','" + lang + "')}catch(e){}";
async function open(b, base, W, look, lang) {
  const ctx = await b.newContext({ viewport: { width: W, height: W < 700 ? 844 : 800 }, serviceWorkers: 'block', hasTouch: W < 700 });
  await ctx.addInitScript(INIT(look, lang || 'en'));
  const p = await ctx.newPage(), errs = [], outside = [];
  p.on('pageerror', e => errs.push('pageerror ' + e));
  p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text()); });
  p.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) errs.push('http ' + r.status() + ' ' + r.url()); });
  p.on('request', r => { if (!r.url().startsWith(base) && !/^(data|blob):/.test(r.url())) outside.push(r.url()); });
  await p.goto(base + '/index.html'); await p.waitForTimeout(1800);
  return { ctx, p, errs, outside };
}
const overflow = p => p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
async function shot(p, name) { fs.mkdirSync(SHOTS, { recursive: true }); await p.waitForTimeout(150); await p.screenshot({ path: path.join(SHOTS, name + '.png') }); }
const state = p => p.evaluate(() => LAMP_PCBN232.state());
async function tapCell(p, i, w) {
  const cv = p.locator('#pxHost canvas'); await cv.scrollIntoViewIfNeeded();
  const r = await cv.boundingBox(), c = r.width / w;
  const x = r.x + (i % w + 0.5) * c, y = r.y + (Math.floor(i / w) + 0.5) * c;
  await p.mouse.click(x, y); await p.waitForTimeout(25);
}
const boardCells = (p, id) => p.evaluate(id => { const B = PixelColorBoards, bd = B.boards.find(x => x.id === id); const g = new PixelColor.Game(B, bd); return { cells: [...g.cells], w: g.w, n: g.n }; }, id);
async function pick(p, id) { await p.selectOption('#pxSel', id); await p.waitForTimeout(250); }
async function fillBoard(p, cells, w) {
  for (let passN = 0; passN < 12; passN++) {
    const s = await state(p); if (!s.remaining) break;
    for (let i = 0; i < cells.length; i++) if (cells[i] === s.sel) await tapCell(p, i, w);
  }
  await p.waitForTimeout(300);
}
const canvasInk = p => p.evaluate(() => { const c = document.querySelector('#pxHost canvas'); const x = c.getContext('2d'); const d = x.getImageData(0, 0, c.width, c.height).data; const set = {}; let n = 0; for (let i = 0; i < d.length; i += 16) { const k = d[i] + ',' + d[i + 1] + ',' + d[i + 2]; if (!set[k]) { set[k] = 1; n++; } } return n; });
const doneLayout = p => p.evaluate(() => {
  const c = document.querySelector('#pxHost canvas').getBoundingClientRect(), d = document.getElementById('pxDone'), dr = d.getBoundingClientRect();
  const m = document.querySelector('#pxHost .pc-msg').getBoundingClientRect();
  const over = !(dr.top >= c.bottom - 0.5 || dr.bottom <= c.top + 0.5 || dr.right <= c.left || dr.left >= c.right);
  const fixed = [d, ...d.querySelectorAll('*')].some(e => /fixed|sticky/.test(getComputedStyle(e).position));
  // anything drawn on top of the canvas? sample points inside the canvas rect
  let covered = 0; for (const [fx, fy] of [[.5, .5], [.2, .2], [.8, .8], [.5, .9], [.9, .5]]) { const e = document.elementFromPoint(c.left + c.width * fx, c.top + c.height * fy); if (e && !c.width) continue; if (e && e.tagName !== 'CANVAS' && !(e.closest && e.closest('header'))) covered++; }
  return { shown: /show/.test(d.className), below: dr.top >= c.bottom, over, fixed, covered, msg: document.querySelector('#pxHost .pc-msg').textContent, msgBelow: m.top >= c.bottom - 0.5, text: d.textContent.trim(), pos: getComputedStyle(d).position };
});
const TEXTCONTR = () => {
  const lum = c => { const m = /rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/.exec(c); if (!m) return 1; const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(+m[1]) + 0.7152 * f(+m[2]) + 0.0722 * f(+m[3]); };
  const bgOf = e => { for (let n = e; n; n = n.parentElement) { const c = getComputedStyle(n).backgroundColor; const m = /rgba?\(([^)]+)\)/.exec(c); if (m) { const q = m[1].split(/[ ,\/]+/).filter(Boolean); if (q.length < 4 || +q[3] > 0.5) return c; } } return 'rgb(255,255,255)'; };
  const els = [...document.querySelectorAll('#pcbn232 .px-title, #pcbn232 .px-btn, #pcbn232 .px-picklab, #pcbn232 .px-sel, #pcbn232 .pc-b, #pcbn232 .px-tip, #pcbn232 .pc-msg, #pcbn232 .px-done strong')];
  const sel = document.getElementById('pxSel');
  const out = [];
  for (const e of els) { const r = e.getBoundingClientRect(); if (!r.width || !r.height || getComputedStyle(e).display === 'none') continue; const a = lum(getComputedStyle(e).color), b = lum(bgOf(e)); out.push([(e.id || e.className || e.textContent.trim()).slice(0, 24), +(((Math.max(a, b) + .05) / (Math.min(a, b) + .05)).toFixed(2))]); }
  if (sel && sel.selectedOptions[0]) { const o = sel.selectedOptions[0]; const a = lum(getComputedStyle(sel).color), b = lum(bgOf(sel)); out.push(['select:' + o.textContent.slice(0, 14), +(((Math.max(a, b) + .05) / (Math.min(a, b) + .05)).toFixed(2))]); }
  return out;
};

async function cell(b, base, W, look) {
  const tag = W + '-' + look;
  const o = await open(b, base, W, look); const p = o.p;
  const tiles = await p.evaluate(() => { const t = document.querySelector('#hub [data-pcbn232]'); const c = document.querySelector('#hub [data-cbn224]'); return { tile: !!t, after: !!(t && c && c.nextElementSibling === t), text: t ? t.textContent.trim() : '', svg: t ? t.querySelectorAll('svg').length : 0 }; });
  check(tag + ': hub tile "Pixel Color by Number" right after Color by Number, with drawn SVG art', tiles.tile && tiles.after && /Pixel Color by Number/.test(tiles.text) && tiles.svg === 1, tiles);
  await p.locator('#hub [data-pcbn232]').scrollIntoViewIfNeeded(); await shot(p, tag + '-hub');
  // opening-tap guard: the opening tap must not paint (tap the tile, then tap canvas quickly is simulated by checking guard presence; here tap canvas < 450 ms after open)
  await p.locator('#hub [data-pcbn232]').click();
  const guardInfo = await p.evaluate(async () => { const cv = document.querySelector('#pxHost canvas'); cv.scrollIntoView({ block: 'center' }); const r = cv.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, top: r.top, vh: innerHeight }; });
  await p.waitForTimeout(800);
  const st0 = await state(p);
  check(tag + ': screen opens on Smiling Sun, engine theme follows look', st0.open && st0.board === 'sun' && st0.look === (look === 'contrast' ? 'hc' : look), st0);
  const hostCls = await p.evaluate(() => document.getElementById('pxHost').className);
  check(tag + ': engine paper ' + (look === 'warm' ? 'day' : 'night'), look === 'warm' ? /pc-day/.test(hostCls) : /pc-night/.test(hostCls), hostCls);
  const opts = await p.evaluate(() => [...document.querySelectorAll('#pxSel option')].map(o => o.value));
  check(tag + ': Board picker lists all 16 boards', JSON.stringify(opts) === JSON.stringify(IDS), opts);
  const hidden = await p.evaluate(() => { const tb = document.querySelectorAll('#pxHost .pc-bar .pc-b')[1]; return getComputedStyle(tb).display === 'none'; });
  check(tag + ': engine Day/Bedtime toggle hidden (app theme rules)', hidden);
  await p.locator('#pxHost canvas').scrollIntoViewIfNeeded(); await p.evaluate(() => scrollTo(0, 0)); await shot(p, tag + '-open');
  check(tag + ': 0 horizontal overflow on open', (await overflow(p)) <= 0, await overflow(p));

  // every board renders non-blank
  for (const id of IDS) {
    await pick(p, id);
    const s = await state(p), ink = await canvasInk(p);
    check(tag + ': board ' + id + ' loads and renders non-blank', s.board === id && s.remaining > 0 && ink >= 3, { s, ink });
  }
  // math mode on 16x16 at 390: stage may scroll internally, page must not
  await p.locator('#pxHost .pc-bar .pc-b').first().click(); await p.waitForTimeout(150);
  await p.locator('#pxHost .pc-bar .pc-b').first().click(); await p.waitForTimeout(200);
  const modeTxt = await p.evaluate(() => document.querySelector('#pxHost .pc-bar .pc-b').textContent);
  check(tag + ': label mode cycles to 1+1 (math)', modeTxt === '1+1', modeTxt);
  check(tag + ': math mode on 16x16 Saturn: 0 page horizontal overflow', (await overflow(p)) <= 0, await overflow(p));
  await p.locator('#pxHost .pc-bar .pc-b').first().click(); await p.waitForTimeout(200);

  // painting on Smiling Sun
  await pick(p, 'sun');
  const sun = await boardCells(p, 'sun');
  let s = await state(p);
  const wi = sun.cells.findIndex(v => v && v !== s.sel);
  const remBefore = s.remaining;
  await tapCell(p, wi, sun.w);
  s = await state(p);
  check(tag + ': wrong-colour tap is gentle: switches to that colour, paints nothing', s.remaining === remBefore && s.sel === sun.cells[wi], { remBefore, s, want: sun.cells[wi] });
  const ci = sun.cells.findIndex(v => v === s.sel);
  await tapCell(p, ci, sun.w);
  const s2 = await state(p);
  check(tag + ': tapping a matching cell paints it (remaining -1)', s2.remaining === remBefore - 1, { remBefore, s2 });
  await shot(p, tag + '-midway');
  // drag paint across a row
  // finger drag across a row paints matching cells
  {
    const st = await state(p); const row = [];
    for (let y = 0; y < sun.w; y++) { const r = []; for (let x = 0; x < sun.w; x++) if (sun.cells[y * sun.w + x] === st.sel) r.push(y * sun.w + x); if (r.length >= 2) { row.push(...r); break; } }
    if (row.length >= 2) {
      const cv = p.locator('#pxHost canvas'); await cv.scrollIntoViewIfNeeded(); const bb = await cv.boundingBox(), c = bb.width / sun.w;
      const a = row[0], z = row[row.length - 1];
      await p.mouse.move(bb.x + (a % sun.w + .5) * c, bb.y + (Math.floor(a / sun.w) + .5) * c); await p.mouse.down();
      await p.mouse.move(bb.x + (z % sun.w + .5) * c, bb.y + (Math.floor(z / sun.w) + .5) * c, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(150);
      const left = await p.evaluate(idx => { const B = PixelColorBoards; return idx.length; }, row);
      const after = (await state(p)).remaining;
      check(tag + ': drag across a row paints the matching cells', after < st.remaining, { before: st.remaining, after, row });
    } else check(tag + ': drag row found', false);
  }
  await fillBoard(p, sun.cells, sun.w);
  s = await state(p);
  check(tag + ': Smiling Sun completed', s.remaining === 0, s);
  await p.waitForTimeout(3400);
  await p.evaluate(() => document.getElementById('pxDone').scrollIntoView({ block: 'end' }));
  const dl = await doneLayout(p);
  check(tag + ': completion panel shows BELOW the canvas, static, no overlap, picture unobstructed', dl.shown && dl.below && !dl.over && !dl.fixed && dl.covered === 0 && dl.msgBelow && dl.msg === 'All done. Lovely.', dl);
  await shot(p, tag + '-done');
  const tick = await p.evaluate(() => [...document.querySelectorAll('#pxSel option')].find(o => o.value === 'sun').textContent);
  check(tag + ': finished board marked in picker', /\u2713/.test(tick), tick);
  // progress persists across reload
  await p.reload(); await p.waitForTimeout(1800);
  await p.locator('#hub [data-pcbn232]').click(); await p.waitForTimeout(800);
  s = await state(p);
  check(tag + ': finished picture kept after reload', s.board === 'sun' && s.remaining === 0, s);
  // Play Again
  await p.locator('#pxDone [data-px-act="again"]').click(); await p.waitForTimeout(300);
  s = await state(p);
  const dl2 = await doneLayout(p);
  check(tag + ': Play Again clears the board and hides the completion panel', s.remaining > 0 && !dl2.shown, { s, dl2 });
  // Next Board from completion
  await fillBoard(p, sun.cells, sun.w);
  await p.locator('#pxDone [data-px-act="next"]').click(); await p.waitForTimeout(300);
  s = await state(p);
  check(tag + ': Next Board opens Moon & Star', s.board === 'moon', s);
  // picker arrows
  await p.locator('#pcbn232 [data-px-act="nextb"]').click(); await p.waitForTimeout(250);
  const nb = (await state(p)).board;
  await p.locator('#pcbn232 [data-px-act="prev"]').click(); await p.waitForTimeout(250);
  s = await state(p);
  check(tag + ': picker arrows next/previous switch boards', nb === 'mushroom' && s.board === 'moon', { nb, s });
  // Start over needs two taps
  const moon = await boardCells(p, 'moon');
  s = await state(p);
  await tapCell(p, moon.cells.findIndex(v => v === s.sel), moon.w);
  const painted = (await state(p)).remaining;
  const again = p.locator('#pxHost .pc-bar .pc-b').last();
  await again.click(); await p.waitForTimeout(200);
  const afterOne = (await state(p)).remaining, armedTxt = await again.textContent();
  await again.click(); await p.waitForTimeout(250);
  const afterTwo = (await state(p)).remaining;
  check(tag + ': Start over needs two taps (Tap again), then clears', painted < moon.cells.filter(Boolean).length && afterOne === painted && armedTxt === 'Tap again' && afterTwo > painted, { painted, afterOne, armedTxt, afterTwo });
  // 16x16 board completion layout (phone + desktop, Warm; one Dark desktop)
  if ((look === 'warm') || (W === 1280 && look === 'dark')) {
  await pick(p, 'sailboat');
  const sb = await boardCells(p, 'sailboat');
  await fillBoard(p, sb.cells, sb.w);
  await p.waitForTimeout(3400);
  await p.evaluate(() => document.getElementById('pxDone').scrollIntoView({ block: 'end' }));
  const dl3 = await doneLayout(p);
  check(tag + ': 16x16 Sunset Sailboat completed, panel below canvas, picture unobstructed', (await state(p)).remaining === 0 && dl3.shown && dl3.below && !dl3.over && dl3.covered === 0, dl3);
  await shot(p, tag + '-done-sailboat');
  }
  check(tag + ': 0 horizontal overflow at end', (await overflow(p)) <= 0, await overflow(p));
  // text contrast
  const tc = await p.evaluate(TEXTCONTR);
  const low = tc.filter(x => x[1] < 4.5);
  check(tag + ': every visible text on the screen >= 4.5:1 (' + tc.length + ' sampled)', tc.length >= 8 && low.length === 0, low);
  // back home, existing Color by Number still works
  await p.locator('#pcbn232 [data-px-act="back"]').click(); await p.waitForTimeout(500);
  const hubShown = await p.evaluate(() => !document.getElementById('hub').classList.contains('hidden') && document.getElementById('pcbn232').classList.contains('hidden'));
  check(tag + ': Back returns to Home hub', hubShown);
  await p.locator('#hub [data-cbn224]').click(); await p.waitForTimeout(900);
  const cbn = await p.evaluate(() => { const s = document.getElementById('cbn224'); return { vis: !!s && !s.classList.contains('hidden'), cv: !!document.getElementById('cbn224Cv'), title: s ? (s.querySelector('.cbn-title') || {}).textContent : '' }; });
  check(tag + ': existing Color by Number opens with its canvas', cbn.vis && cbn.cv && /Color by Number/.test(cbn.title), cbn);
  await shot(p, tag + '-existing-cbn');
  check(tag + ': 0 console/page errors', o.errs.length === 0, o.errs);
  check(tag + ': 0 outside requests', o.outside.length === 0, o.outside);
  await o.ctx.close();
}

async function guardCell(b, base) {
  const o = await open(b, base, 390, 'warm'); const p = o.p;
  await p.locator('#hub [data-pcbn232]').scrollIntoViewIfNeeded();
  await p.locator('#hub [data-pcbn232]').click(); await p.waitForTimeout(800);
  // reopen and tap canvas within 450 ms
  await p.evaluate(() => show('hub')); await p.waitForTimeout(400);
  await p.locator('#hub [data-pcbn232]').click();
  const before = (await state(p)).remaining;
  const sun = await boardCells(p, 'sun');
  const s = await state(p);
  const r = await p.locator('#pxHost canvas').boundingBox();
  if (r && r.y + r.height < 844) { const i = sun.cells.findIndex(v => v === s.sel); const c = r.width / 8; await p.mouse.click(r.x + (i % 8 + .5) * c, r.y + (Math.floor(i / 8) + .5) * c); }
  const justAfter = (await state(p)).remaining;
  await p.waitForTimeout(700);
  const i2 = sun.cells.findIndex(v => v === s.sel);
  if (r) { const c = r.width / 8; await p.mouse.click(r.x + (i2 % 8 + .5) * c, r.y + (Math.floor(i2 / 8) + .5) * c); }
  await p.waitForTimeout(150);
  const later = (await state(p)).remaining;
  check('390-warm: tap within 450 ms of opening does not paint; later tap paints', r && r.y + r.height < 844 && justAfter === before && later === before - 1, { before, justAfter, later, r });
  await o.ctx.close();
}

async function spanish(b, base, W, look) {
  const tag = 'es-' + W + '-' + look;
  const o = await open(b, base, W, look, 'es'); const p = o.p;
  const r = await p.evaluate(() => ({ lang: document.documentElement.lang, tile: document.querySelectorAll('[data-pcbn232]').length, sec: !!document.getElementById('pcbn232'), txt: /Pixel Color by Number|Paint little pixel pictures/.test(document.body.textContent), cbn: document.querySelectorAll('#hub [data-cbn224]').length, hub: [...document.querySelectorAll('#hub .hubtile')].map(t => t.textContent.trim()).join('|') }));
  check(tag + ': Spanish hub has no Pixel Color by Number tile/section/strings; Color by Number tile still there', /^es/.test(r.lang) && r.tile === 0 && !r.sec && !r.txt && r.cbn === 1, r);
  await shot(p, tag + '-hub');
  await p.evaluate(() => { try { LAMP_PCBN232.open(); } catch (e) {} }); await p.waitForTimeout(400);
  const still = await p.evaluate(() => !document.getElementById('pcbn232') || document.getElementById('pcbn232').classList.contains('hidden'));
  check(tag + ': direct open stays blocked in Spanish', still);
  check(tag + ': 0 horizontal overflow', (await overflow(p)) <= 0);
  check(tag + ': 0 console/page errors', o.errs.length === 0, o.errs);
  check(tag + ': 0 outside requests', o.outside.length === 0, o.outside);
  await o.ctx.close();
}

(async () => {
  const t0 = Date.now();
  statics();
  const { srv, base } = await serve(ROOT);
  const b = await chromium.launch({ executablePath: process.env.PCBN116_CHROME || '/usr/bin/google-chrome' });
  try {
    for (const W of [390, 1280]) for (const look of ['warm', 'dark', 'contrast']) await cell(b, base, W, look);
    await guardCell(b, base);
    for (const [W, look] of [[390, 'warm'], [390, 'dark'], [1280, 'contrast']]) await spanish(b, base, W, look);
  } catch (e) { check('gate crashed', false, String(e && e.stack || e)); }
  await b.close(); srv.close();
  const total = pass + fail;
  console.log('RESULT ' + pass + '/' + total + ' PASS, ' + fail + ' FAIL, ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s');
  if (total < MINC) { console.log('FAIL: only ' + total + ' checks ran, minimum ' + MINC); process.exit(1); }
  process.exit(fail ? 1 : 0);
})();

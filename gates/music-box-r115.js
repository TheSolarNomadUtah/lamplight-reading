#!/usr/bin/env node
/* Gate: music-box-r115.js. Curator's Music Box & Sound pack wired by music-box-v231.js (bedtime-timbres.js byte-for-byte at top + r115 integration).
   English Music Box: 6 verified public-domain songs (Brother John, By the Light of the Moon, Cherry Blossoms, Londonderry Air, Santa Lucia, Silent Night),
   Sound row: Music box bells (default) / Brass comb / Soft harp / Rain & wind. Held: Arirang, Las Mananitas, Estrellita.
   Cells: 390x844 & 1280x800 x Warm, Dark, High Contrast; Spanish 390 warm/dark + 1280 contrast (DOM identical to live b2f0c5a).
   Run: flock /tmp/lamplight-browser.lock node gates/music-box-r115.js [ROOT]   (env MB115_*; fails under MB115_MIN_CHECKS, default 300) */
const { chromium } = require(process.env.MB115_PW || '/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core');
const fs = require('fs'), path = require('path'), http = require('http'), vm = require('vm'), crypto = require('crypto');
const { execFileSync } = require('child_process');
const ROOT = path.resolve(process.argv[2] || process.env.MB115_ROOT || path.join(__dirname, '..'));
const SHOTS = process.env.MB115_SHOTS || '/workspace/qa/music-box-r115';
const MINC = +(process.env.MB115_MIN_CHECKS || 300);
const PACK = process.env.MB115_PACK || '/workspace/curator/files/music-box-sound-upgrades-2026-12-21';
const BASE_REF = process.env.MB115_BASE || 'b2f0c5a0e013e6ede40c1a0cd595e2add67e2b7b';
const MOD = 'music-box-v231.js';
const NEW = ['frerejacques', 'auclair', 'sakura', 'londonderry', 'santalucia', 'stille'];
const GROUP = { frerejacques: 'folk', sakura: 'folk', auclair: 'lullabies', londonderry: 'lullabies', santalucia: 'lullabies', stille: 'lullabies' };
let pass = 0, fail = 0; const fails = [];
function check(name, ok, detail) { if (ok) pass++; else { fail++; const m = name + (detail !== undefined ? ' :: ' + JSON.stringify(detail).slice(0, 900) : ''); fails.push(m); console.log('FAIL:', m); } }
const md5 = b => crypto.createHash('md5').update(b).digest('hex');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.opus': 'audio/ogg', '.woff2': 'font/woff2', '.txt': 'text/plain', '.webmanifest': 'application/manifest+json' };
function serve(dir) { return new Promise(res => { const srv = http.createServer((req, rs) => { let rel = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname); if (rel.endsWith('/')) rel += 'index.html'; fs.readFile(path.join(dir, rel), (e, b) => { if (e) { rs.writeHead(404); rs.end('nf'); return; } rs.writeHead(200, { 'content-type': MIME[path.extname(rel)] || 'application/octet-stream', 'cache-control': 'no-store' }); rs.end(b); }); }); srv.listen(0, '127.0.0.1', () => res({ srv, base: 'http://127.0.0.1:' + srv.address().port })); }); }
const PROT = { 'lang/es.json': '11ff9789e0f1b221117ade5fda7fe94c', 'counting-lamp.js': 'e710a9b91e584412f62e7889b826c8e1', 'cursive-hints.js': 'f55e347e0aa09e746e3181393b965956', 'paint-menu-v204.js': 'ed499eedebf5377acea1df333ba1d13d', 'tile-icons-v11.js': 'b0c87bc32f9be5b021d6d768cbb46c7f' };

function statics() {
  const rd = f => fs.readFileSync(path.join(ROOT, f));
  for (const f in PROT) check('protected md5 ' + f, md5(rd(f)) === PROT[f], md5(rd(f)));
  for (const f of ['music-box-v2.js', 'music-box-data-v5.js', 'music-box-data-v6.js', 'music-box-data-v204.js', 'music-box-data-v205a.js', 'music-songs-v204.js', 'music-songs-v205a.js', 'credits.json', 'v186.js'])
    check('existing Music Box file unchanged vs live: ' + f, execFileSync('git', ['-C', ROOT, 'diff', '--name-only', BASE_REF, '--', f]).toString().trim() === '');
  const mod = rd(MOD).toString();
  try { new vm.Script(mod); check('node parse ' + MOD, true); } catch (e) { check('node parse ' + MOD, false, String(e)); }
  try { execFileSync('node', ['--check', path.join(ROOT, MOD)]); check('node --check ' + MOD, true); } catch (e) { check('node --check ' + MOD, false, String(e)); }
  const kit = fs.readFileSync(path.join(PACK, 'bedtime-timbres.js'));
  check('Curator bedtime-timbres.js byte-for-byte at top of ' + MOD + ' (' + kit.length + ' B, md5 ' + md5(kit) + ')', rd(MOD).slice(0, kit.length).equals(kit) && md5(kit) === 'f04a22f1350d40498dca594bbb70615e');
  const tail = rd(MOD).slice(kit.length).toString();
  const all = mod.replace(/\/\*[\s\S]*?\*\//g, '');
  let acornOK = false, acornMsg = '';
  try { const acorn = require('/tmp/ad22min/node_modules/acorn'); acorn.parse(mod, { ecmaVersion: 5 }); acornOK = true; } catch (e) { acornMsg = String(e); if (/Cannot find module/.test(acornMsg)) acornOK = null; }
  check('Acorn ES5 parse ' + MOD, acornOK !== false, acornMsg);
  check(MOD + ' strict ES5 (no let/const/arrow/template/class)', !/\b(let|const|class)\s|=>|\x60/.test(all));
  check(MOD + ' no network (fetch/XHR/outside URL)', !/https?:\/\/(?!www\.w3\.org)|fetch\(|XMLHttpRequest|importScripts/.test(all));
  check(MOD + ' no voice / speech / storage writes', !/speechSynthesis|\.speak\(|localStorage\.setItem|lampPut|indexedDB/.test(all));
  const marks = ['_lpMB231List', '_lpMB231Play', '_lpMB231Stop', '_lpMB231IsPlaying', '_lpMB231PatOpen'];
  const others = fs.readdirSync(ROOT).filter(f => /\.js$/.test(f) && f !== MOD).map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n');
  check('unique wrap marks _lpMB231* (LESSONS 45), each used once as a mark', marks.every(m => (tail.split("'" + m + "'").length === 2)) && marks.every(m => others.indexOf(m) < 0) && !/_lpMB231/.test(others));
  check('integration marks all start with _lpMB231', (tail.match(/_lp[A-Za-z0-9]+/g) || []).every(m => /^_lpMB231|^_lpPrev$/.test(m)), (tail.match(/_lp[A-Za-z0-9]+/g) || []).filter(m => !/^_lpMB231|^_lpPrev$/.test(m)));
  /* songs wired = Curator candidate notes exactly; held songs absent */
  const ctx = { window: {} }; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(PACK, 'music-box-data-pd1-candidate.js'), 'utf8'), ctx);
  const cand = ctx.window.MusicBoxData.pieces;
  check('Curator candidate has the 6 verified songs', cand.length === 6 && cand.every(p => NEW.indexOf(p.id) >= 0), cand.map(p => p.id));
  const sb = { window: {} }; vm.createContext(sb);
  const app = { window: null }; app.window = app; vm.createContext(app);
  app.document = undefined;
  const wired = (tail.match(/\{id:"([a-z]+)",g:1/g) || []).map(x => x.slice(5, -5));
  check('wired song ids are exactly the 6 verified ones', JSON.stringify(wired) === JSON.stringify(NEW), wired);
  for (const p of cand) {
    const re = new RegExp('id:"' + p.id + '"[\\s\\S]*?m:"([^"]+)"');
    const m = re.exec(tail);
    check('notes for ' + p.id + ' identical to Curator candidate', !!m && m[1] === p.m, m ? m[1].slice(0, 60) : 'missing');
    check('credit line for ' + p.id + ' present and says public domain', new RegExp('id:"' + p.id + '"[\\s\\S]*?cr:"[^"]*public domain').test(tail));
  }
  const shipped = ['index.html', 'sw.js', MOD].map(f => rd(f).toString()).join('\n');
  check('Estrellita absent from shipped files (no song entry, no title)', !/estrellita/i.test(rd('index.html').toString()) && !/id:"estrellita"|t:\{en:"[^"]*Estrellita/i.test(mod));
  check('Arirang and Las Mananitas held (no song entry or title in module)', !/id:"arirang"|id:"mananitas"|t:\{en:"[^"]*(Arirang|Mañanitas|Mañanitas)/.test(tail));
  check('held list recorded', JSON.stringify((/var HELD = (\[[^\]]*\]);/.exec(tail) || [])[1] ? JSON.parse((/var HELD = (\[[^\]]*\]);/.exec(tail))[1].replace(/'/g, '"')) : null) === JSON.stringify(['arirang', 'mananitas', 'estrellita']));
  check('no Spanish draft strings shipped in module', !/Flores de cerezo|Noche de paz|canci\\u00f3n de barca/.test(mod));
  const changed = execFileSync('git', ['-C', ROOT, 'diff', '--name-only', BASE_REF]).toString().split('\n').filter(Boolean);
  const untracked = execFileSync('git', ['-C', ROOT, 'ls-files', '--others', '--exclude-standard']).toString().split('\n').filter(Boolean);
  const allowedFiles = ['index.html', 'sw.js', 'offline.json', 'offline-opus.json', MOD, 'gates/music-box-r115.js'];
  check('only expected files changed vs ' + BASE_REF.slice(0, 7), changed.concat(untracked).every(f => allowedFiles.indexOf(f) >= 0), { changed, untracked });
  check('no es-drafts* or refs/ shipped', !untracked.concat(changed).some(f => /es-drafts|(^|\/)refs\//.test(f)));
  const html = rd('index.html').toString();
  check('index.html loads module right after writing-craft-v230.js', html.indexOf('<script src="' + MOD + '">') > html.indexOf('<script src="writing-craft-v230.js">') && html.indexOf('<script src="writing-craft-v230.js">') > 0);
  check('index.html loads module once', html.split('<script src="' + MOD + '">').length === 2);
  const sw = rd('sw.js').toString();
  try { execFileSync('node', ['--check', path.join(ROOT, 'sw.js')]); check('node --check sw.js', true); } catch (e) { check('node --check sw.js', false, String(e)); }
  try { const c = vm.runInNewContext(sw + ';({C:C,F:F})', { self: { addEventListener() {}, skipWaiting() {} }, caches: {} });
    check('sw cache lamplight-v204r115 (digits-only suffix)', c.C === 'lamplight-v204r115' && /^lamplight-v\d+r\d+$/.test(c.C), c.C);
    check('sw precache 519 entries incl module', c.F.length === 519 && c.F.indexOf(MOD) >= 0, c.F.length);
    check('SW_EVAL_OK', true);
  } catch (e) { check('sw vm eval', false, String(e)); }
  for (const f of ['offline.json', 'offline-opus.json']) {
    const d = JSON.parse(rd(f).toString()); let mis = 0, miss = 0;
    for (const e of d.files) { const p = e[0] === './' ? 'index.html' : e[0]; const fp = path.join(ROOT, p); if (!fs.existsSync(fp)) { miss++; continue; } if (fs.statSync(fp).size !== e[1]) mis++; }
    check(f + ' 2589 files, 0 missing, 0 size mismatches', d.files.length === 2589 && miss === 0 && mis === 0, { n: d.files.length, miss, mis });
    check(f + ' has module at exact size, no gates/, es-drafts or refs/', d.files.some(e => e[0] === MOD && e[1] === rd(MOD).length) && !d.files.some(e => /^gates\/|es-drafts|(^|\/)refs\//.test(e[0])));
    if (f === 'offline.json') check('offline.json under 20 MiB', d.bytes < 20971520, d.bytes);
    console.log(f, d.files.length, 'files', d.bytes, 'B');
  }
  console.log(MOD, rd(MOD).length, 'B');
}

const INIT = (look, lang) => "try{localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_whatsnew101','1');localStorage.setItem('lamp_look',JSON.stringify({theme:'" + look + "'}));" + (lang ? "localStorage.setItem('lamp_lang_device','" + lang + "');localStorage.setItem('lamp_lang','" + lang + "');" : "") + "}catch(e){}";
const AUDIO = () => {
  const oa = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (d) { try { if (d === this.context.destination) { let an = this.context.__lpAn; if (!an) { an = this.context.createAnalyser(); an.fftSize = 2048; oa.call(an, d); this.context.__lpAn = an; window.__ans = (window.__ans || []).concat([an]); } return oa.call(this, an); } } catch (e) {} return oa.apply(this, arguments); };
  window.__lvlStart = () => { window.__meas = []; clearInterval(window.__mi); window.__mi = setInterval(() => { (window.__ans || []).forEach(an => { const d = new Float32Array(an.fftSize); an.getFloatTimeDomainData(d); let s = 0; for (let i = 0; i < d.length; i++) s += d[i] * d[i]; window.__meas.push(Math.sqrt(s / d.length)); }); }, 50); };
  window.__lvlEnd = () => { clearInterval(window.__mi); const c = window.__meas || []; return +(Math.sqrt(c.reduce((a, x) => a + x * x, 0) / Math.max(1, c.length))).toFixed(5); };
};
async function open(b, base, W, look, lang) {
  const ctx = await b.newContext({ viewport: { width: W, height: W < 700 ? 844 : 800 }, serviceWorkers: 'block', hasTouch: W < 700 });
  await ctx.addInitScript(INIT(look, lang));
  await ctx.addInitScript(AUDIO);
  const p = await ctx.newPage(), errs = [], outside = [];
  p.on('pageerror', e => errs.push('pageerror ' + e));
  p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text()); });
  p.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) errs.push('http ' + r.status() + ' ' + r.url()); });
  p.on('request', r => { if (!r.url().startsWith(base) && !/^(data|blob):/.test(r.url())) outside.push(r.url()); });
  await p.goto(base + '/index.html'); await p.waitForTimeout(1800);
  return { ctx, p, errs, outside };
}
const overflow = p => p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
async function shot(p, name, sel) { fs.mkdirSync(SHOTS, { recursive: true }); if (sel) { await p.evaluate(s => { const e = document.querySelector(s); if (e) e.scrollIntoView({ block: 'center' }); }, sel); } await p.waitForTimeout(200); await p.screenshot({ path: path.join(SHOTS, name + '.png') }); }
async function mbox(p) { await p.evaluate(() => show('patterns')); await p.waitForTimeout(350); await p.evaluate(() => patOpen106('mbox')); await p.waitForTimeout(750); }
const state = p => p.evaluate(() => ({ playing: MusicBox.isPlaying(), btn: (document.getElementById('mb186play') || {}).textContent, timbre: window.MB231 ? MB231.timbre() : null, rain: window.MB231 ? MB231.rain() : null, job: window.MB231 ? MB231.job() : null }));
async function tapSong(p, id) { const l = p.locator('#mb186list [data-mb="' + id + '"]'); await l.scrollIntoViewIfNeeded(); await p.waitForTimeout(80); await l.click(); await p.waitForTimeout(450); }
async function tapPlay(p) { const l = p.locator('#mb186play'); await l.scrollIntoViewIfNeeded(); await l.click(); await p.waitForTimeout(300); }
async function level(p, ms) { await p.evaluate(() => window.__lvlStart()); await p.waitForTimeout(ms); return p.evaluate(() => window.__lvlEnd()); }
async function stopIf(p) { if ((await state(p)).playing) await tapPlay(p); await p.waitForTimeout(300); }
const groups = p => p.evaluate(() => { let g = null; const out = {}; document.querySelectorAll('#mb186list > *').forEach(e => { if (e.tagName === 'H3') g = e.getAttribute('data-mb-group') || e.textContent; else if (e.getAttribute('data-mb')) (out[g] = out[g] || []).push(e.getAttribute('data-mb')); }); return out; });
const credit = p => p.evaluate(() => (document.getElementById('mb186credit') || {}).textContent || '');
const TEXTCONTR = () => {
  const lum = c => { const m = /rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/.exec(c); if (!m) return 1; const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(+m[1]) + 0.7152 * f(+m[2]) + 0.0722 * f(+m[3]); };
  const bgOf = e => { for (let n = e; n; n = n.parentElement) { const c = getComputedStyle(n).backgroundColor; const m = /rgba?\(([^)]+)\)/.exec(c); if (m) { const q = m[1].split(/[ ,\/]+/).filter(Boolean); if (q.length < 4 || +q[3] > 0.5) return c; } } return 'rgb(255,255,255)'; };
  const els = [...document.querySelectorAll('#mb186 [data-mb231] span, #mb186 .mb231-lab, #mb186list [data-mb], #mb186list [data-mb] small, #mb186list h3, #mb186credit')];
  const out = [];
  for (const e of els) { const r = e.getBoundingClientRect(); if (!r.width || !r.height || !e.textContent.trim()) continue; const a = lum(getComputedStyle(e).color), b = lum(bgOf(e)); out.push([(e.getAttribute('data-mb') || e.textContent.trim()).slice(0, 24), +(((Math.max(a, b) + .05) / (Math.min(a, b) + .05)).toFixed(2))]); }
  return out;
};

async function cell(b, base, W, look) {
  const tag = W + '-' + look;
  const o = await open(b, base, W, look); const p = o.p;
  await mbox(p);
  const n = await p.evaluate(() => document.querySelectorAll('#mb186list [data-mb]').length);
  check(tag + ': Music Box lists 49 songs (43 + 6 new)', n === 49, n);
  const g = await groups(p);
  for (const id of NEW) check(tag + ': ' + id + ' sits in ' + GROUP[id], (g[GROUP[id]] || []).indexOf(id) >= 0, Object.keys(g).map(k => k + ':' + (g[k] || []).filter(x => NEW.indexOf(x) >= 0).join(',')));
  const snd = await p.evaluate(() => [...document.querySelectorAll('#mb186 [data-mb231] button')].map(b => [b.getAttribute('data-mb231-snd') || 'rain', b.textContent.trim(), b.getAttribute('aria-pressed'), Math.round(b.getBoundingClientRect().height), b.querySelectorAll('svg').length]));
  check(tag + ': Sound row has Music box bells (pressed), Brass comb, Soft harp, Rain & wind, each >= 48 px with drawn art', snd.length === 4 && snd[0][0] === 'bells' && snd[0][2] === 'true' && snd[1][0] === 'comb' && snd[2][0] === 'harp' && snd[3][0] === 'rain' && snd.every(x => x[3] >= 48 && x[4] === 1), snd);
  check(tag + ': default voice still frozenglock5', (await p.evaluate(() => MusicBox.voice())) === 'frozenglock5');
  await shot(p, tag + '-sounds', '[data-mb231="sounds"]');
  const tc = await p.evaluate(TEXTCONTR);
  check(tag + ': labels (Sound row, songs, group heads, credit) contrast >= 4.5:1', tc.length >= 50 && tc.every(x => x[1] >= 4.5), tc.filter(x => x[1] < 4.5));
  check(tag + ': no horizontal overflow', (await overflow(p)) <= 0);

  /* existing song still plays on the shipped bells */
  await tapSong(p, 'brahms'); await tapPlay(p);
  let lv = await level(p, 2200);
  let s = await state(p);
  check(tag + ': existing Lullaby (brahms) plays on Music box bells', s.playing === 'brahms' && !s.job && lv > 0.002, { s, lv });
  const bellsLv = lv;
  await tapPlay(p); await p.waitForTimeout(700);
  s = await state(p);
  check(tag + ': Stop stops the existing song', !s.playing && /Play/.test(s.btn), s);

  /* each new song: tap twice (LESSONS), credit shown, plays, stops */
  for (const id of NEW) {
    await tapSong(p, id); await tapSong(p, id);
    const sel = await p.evaluate(id => { const b = document.querySelector('#mb186list [data-mb="' + id + '"]'); return b && b.getAttribute('aria-pressed'); }, id);
    const cr = await credit(p);
    check(tag + ': ' + id + ' selected after two taps, public-domain credit shown', sel === 'true' && /public domain/.test(cr), { sel, cr });
    await tapPlay(p);
    lv = await level(p, 1700);
    s = await state(p);
    check(tag + ': ' + id + ' plays audibly', s.playing === id && lv > 0.0015, { s, lv });
    await tapPlay(p); await p.waitForTimeout(500);
    s = await state(p);
    check(tag + ': ' + id + ' Stop works', !s.playing, s);
  }
  await shot(p, tag + '-newsongs', '#mb186list [data-mb="londonderry"]');

  /* timbres: tap twice each (LESSONS) */
  await tapSong(p, 'stille');
  for (const k of ['comb', 'harp']) {
    const btn = p.locator('[data-mb231-snd="' + k + '"]'); await btn.scrollIntoViewIfNeeded();
    await btn.click(); await p.waitForTimeout(350); await btn.click(); await p.waitForTimeout(350);
    const pr = await p.evaluate(k => document.querySelector('[data-mb231-snd="' + k + '"]').getAttribute('aria-pressed'), k);
    s = await state(p);
    check(tag + ': ' + k + ' selected after two taps, nothing plays by itself', pr === 'true' && s.timbre === k && !s.playing, { pr, s });
    await tapPlay(p);
    lv = await level(p, 2200);
    s = await state(p);
    const ratio = lv / Math.max(bellsLv, 1e-6);
    check(tag + ': Silent Night plays audibly on ' + k + ', level within 0.4x..2.5x of the bells', s.playing === 'stille' && s.job && lv > 0.0015 && ratio > 0.4 && ratio < 2.5, { s, lv, bellsLv, ratio: +ratio.toFixed(2) });
    await shot(p, tag + '-' + k + '-playing', '[data-mb231="sounds"]');
    await tapPlay(p); await p.waitForTimeout(800);
    s = await state(p); lv = await level(p, 1200);
    check(tag + ': Stop stops ' + k + ' playback (engine idle, sound fades)', !s.playing && !s.job && lv < 0.0015, { s, lv });
  }
  /* switch sound while playing */
  const bells = p.locator('[data-mb231-snd="bells"]'); await bells.scrollIntoViewIfNeeded(); await bells.click(); await p.waitForTimeout(400);
  await tapPlay(p); await p.waitForTimeout(800);
  const comb = p.locator('[data-mb231-snd="comb"]'); await comb.click(); await p.waitForTimeout(900);
  s = await state(p); lv = await level(p, 2000);
  check(tag + ': switching to Brass comb while playing keeps the song playing on the comb', s.playing === 'stille' && s.job && s.timbre === 'comb' && /Stop/.test(s.btn) && lv > 0.0015, { s, lv });
  await bells.click(); await p.waitForTimeout(900);
  s = await state(p); lv = await level(p, 2000);
  check(tag + ': switching back to Music box bells while playing keeps the song playing on the bells', s.playing === 'stille' && !s.job && s.timbre === 'bells' && lv > 0.0015, { s, lv });
  await stopIf(p);

  /* rain & wind: tap twice = on then off; on again, leave -> stops */
  const rain = p.locator('[data-mb231-rain]'); await rain.scrollIntoViewIfNeeded();
  await rain.click(); await p.waitForTimeout(1000);
  lv = await level(p, 1700);
  s = await state(p);
  check(tag + ': Rain & wind turns on and is audible, no song starts by itself', s.rain && !s.playing && lv > 0.001 && /on$/.test(await rain.textContent()), { s, lv });
  await shot(p, tag + '-rain-on', '[data-mb231="sounds"]');
  await rain.click(); await p.waitForTimeout(800);
  s = await state(p);
  check(tag + ': second tap turns Rain & wind off', !s.rain && /off$/.test(await rain.textContent()), s);
  await rain.click(); await p.waitForTimeout(800);
  await p.evaluate(() => show('hub')); await p.waitForTimeout(1200);
  s = await state(p);
  check(tag + ': leaving the Music Box stops Rain & wind', !s.rain, s);
  await mbox(p);
  check(tag + ': reopening shows one Sound row, Rain & wind off', (await p.evaluate(() => document.querySelectorAll('#mb186 [data-mb231]').length)) === 1 && /off$/.test(await p.locator('[data-mb231-rain]').textContent()));
  /* existing controls */
  const ctl = await p.evaluate(() => ['mb186play', 'mb186wind', 'mb194loop', 'mb194fs'].map(id => !!document.getElementById(id)));
  check(tag + ': existing Play, Wind down, Loop, Full screen controls present', ctl.every(Boolean), ctl);
  await p.locator('#mb186wind').click(); await p.waitForTimeout(300);
  check(tag + ': Wind down toggles', (await p.evaluate(() => document.getElementById('mb186wind').getAttribute('aria-pressed'))) !== null);
  await p.locator('#mb186wind').click(); await p.waitForTimeout(300);
  check(tag + ': no horizontal overflow at end', (await overflow(p)) <= 0);
  check(tag + ': 0 console/page errors', o.errs.length === 0, o.errs.slice(0, 5));
  check(tag + ': 0 outside requests', o.outside.length === 0, o.outside.slice(0, 5));
  await o.ctx.close();
}

async function spanish(b, base, baseOld, W, look) {
  const tag = 'es-' + W + '-' + look;
  const a = await open(b, base, W, look, 'es');
  await mbox(a.p);
  const h1 = await a.p.evaluate(() => document.getElementById('patterns').innerHTML);
  const txt = await a.p.evaluate(() => document.getElementById('patterns').innerText);
  const n = await a.p.evaluate(() => document.querySelectorAll('#mb186list [data-mb]').length);
  const mine = await a.p.evaluate(() => document.querySelectorAll('#patterns [data-mb231], #mb231css').length);
  await shot(a.p, tag + '-mbox', '#mb186 h2');
  if (baseOld) {
    const c = await open(b, baseOld, W, look, 'es');
    await mbox(c.p);
    const o1 = await c.p.evaluate(() => document.getElementById('patterns').innerHTML);
    const norm = h => h.replace(/e\d+_/g, 'eN_'); /* auto-numbered SVG ids (e1999_...) and every reference to them: url(#..), href=#.., clip-path */
    check(tag + ': Spanish Music Box DOM identical to live ' + BASE_REF.slice(0, 7) + ' (ignoring auto-numbered SVG gradient ids eNNN_)', norm(h1) === norm(o1), { a: h1.length, b: o1.length, newIds: NEW.filter(id => h1.indexOf('data-mb="' + id + '"') >= 0) });
    await c.ctx.close();
  }
  check(tag + ': Spanish Music Box lists the 43 shipped songs', n === 43, n);
  check(tag + ': no r115 Sound row or styles in Spanish', mine === 0, mine);
  check(tag + ': no new English leak in Spanish Music Box', !/Brother John|Au clair|Sakura|Londonderry|Santa Lucia|Silent Night|Brass comb|Soft harp|Rain & wind|Sound\b/.test(txt.replace(/Music Box/g, '')), (txt.match(/Brother John|Sakura|Londonderry|Silent Night|Brass comb|Soft harp|Rain & wind/) || [])[0]);
  await a.p.evaluate(() => patOpen106('mbox')); await a.p.waitForTimeout(300);
  try { await a.p.evaluate(() => patOpen106(null)); } catch (e) {}
  check(tag + ': Spanish Music Box no horizontal overflow', (await overflow(a.p)) <= 0);
  check(tag + ': 0 console/page errors', a.errs.length === 0, a.errs.slice(0, 5));
  check(tag + ': 0 outside requests', a.outside.length === 0, a.outside.slice(0, 5));
  await a.ctx.close();
}

(async () => {
  const t0 = Date.now();
  statics();
  const s1 = await serve(ROOT);
  let oldDir = null, s2 = null;
  try { oldDir = fs.mkdtempSync('/tmp/mb115-base-'); execFileSync('bash', ['-c', 'git -C ' + JSON.stringify(ROOT) + ' archive ' + BASE_REF + ' | tar -x -C ' + JSON.stringify(oldDir)]); s2 = await serve(oldDir); } catch (e) { console.log('base export failed', String(e)); }
  const b = await chromium.launch({ executablePath: process.env.MB115_CHROME || '/usr/bin/google-chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
  try {
    const queue = [[390, 'warm', 0], [390, 'dark', 0], [390, 'contrast', 0], [1280, 'warm', 0], [1280, 'dark', 0], [1280, 'contrast', 0], [390, 'warm', 1], [390, 'dark', 1], [1280, 'contrast', 1]];
    const worker = async () => { while (queue.length) { const [W, look, es] = queue.shift(); if (es) await spanish(b, s1.base, s2 && s2.base, W, look); else await cell(b, s1.base, W, look); } };
    await Promise.all([worker(), worker(), worker()]);
  } catch (e) { check('gate crashed', false, String(e && e.stack || e)); }
  await b.close(); s1.srv.close(); if (s2) s2.srv.close();
  const total = pass + fail;
  console.log('RESULT ' + pass + '/' + total + ' passed, ' + fail + ' failed, ' + Math.round((Date.now() - t0) / 1000) + ' s');
  if (total < MINC) { console.log('FAIL: only ' + total + ' checks ran, minimum ' + MINC); process.exit(1); }
  process.exit(fail ? 1 : 0);
})();

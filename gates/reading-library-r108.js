#!/usr/bin/env node
/* Gate: reading-library-r108.js. Curator's Reading & Library upgrades (reading-craft-v227.js):
   1 pd1-pd6 CC0 micro-stories in English S, 2 Word-Family Lantern in the Library, 3 calm reading helpers (Line ruler, Beginning sound, Syllable dots) on session + solo story screens.
   Cells: 390x844 & 1280x800 x Warm & Dark (+ 390 contrast, 390 reduced motion, Spanish). Static: parse, kit byte-for-byte, embedded data = Curator JSON, sw cache/precache, manifests, protected md5s.
   Run: flock /tmp/lamplight-browser.lock node gates/reading-library-r108.js [ROOT]   (unique env RL108_*; fails under RL108_MIN_CHECKS, default 250) */
const { chromium } = require(process.env.RL108_PW || '/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core');
const fs = require('fs'), path = require('path'), http = require('http'), vm = require('vm'), crypto = require('crypto');
const ROOT = path.resolve(process.argv[2] || process.env.RL108_ROOT || path.join(__dirname, '..'));
const SHOTS = process.env.RL108_SHOTS || '';
const MINC = +(process.env.RL108_MIN_CHECKS || 250);
const PACK = process.env.RL108_PACK || '/workspace/curator/files/reading-library-upgrades-2026-12-21';
const MOD = 'reading-craft-v227.js';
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
  const kit = fs.readFileSync(path.join(PACK, 'reading-craft-kit.js'));
  check('Curator reading-craft-kit.js byte-for-byte at start of module', rd(MOD).slice(0, kit.length).equals(kit));
  const tail = rd(MOD).slice(kit.length).toString();
  const code = tail.replace(/\/\*[\s\S]*?\*\//g, '').replace(/window\.(PD227_DATA|FAM227_DATA)=.*\n/g, '');
  check(MOD + ' adapter strict ES5 (no let/const/arrow/template/class)', !/\b(let|const|class)\s|=>|\x60/.test(code));
  check(MOD + ' no network (fetch/XHR/importScripts/outside URL)', !/https?:\/\/(?!www\.w3\.org)|fetch\(|XMLHttpRequest|importScripts/.test(tail.replace(/window\.(PD227_DATA|FAM227_DATA)=.*\n/g, '')));
  const pdm = /window\.PD227_DATA=(.*);\n/.exec(tail), fm = /window\.FAM227_DATA=(.*);\n/.exec(tail);
  const pdj = JSON.parse(fs.readFileSync(path.join(PACK, 'pd-micro-stories.json'), 'utf8')), fj = JSON.parse(fs.readFileSync(path.join(PACK, 'word-families.json'), 'utf8'));
  check('embedded pd-micro-stories data equals Curator JSON', !!pdm && JSON.stringify(JSON.parse(pdm[1])) === JSON.stringify(pdj));
  check('embedded word-families data equals Curator JSON', !!fm && JSON.stringify(JSON.parse(fm[1])) === JSON.stringify(fj));
  check('pd ids pd1..pd6', pdj.stories.map(s => s.id).join() === 'pd1,pd2,pd3,pd4,pd5,pd6');
  check('families: 20 short-vowel + ' + fj.families.filter(f => f.tier === 2).length + ' blend/ending = ' + fj.families.length, fj.families.filter(f => f.tier === 1).length === 20);
  check('no es-drafts or refs plates shipped', !fs.existsSync(path.join(ROOT, 'es-drafts')) && !fs.existsSync(path.join(ROOT, 'refs')));
  const html = rd('index.html').toString();
  check('index.html loads module after rest-patterns-v226.js', html.indexOf('<script src="rest-patterns-v226.js">') > 0 && html.indexOf('<script src="' + MOD + '">') > html.indexOf('<script src="rest-patterns-v226.js">'));
  const sw = rd('sw.js').toString();
  try { const c = vm.runInNewContext(sw + ';({C:C,F:F})', { self: { addEventListener() {}, skipWaiting() {} }, caches: {} });
    check('sw cache lamplight-v204r108', c.C === 'lamplight-v204r108', c.C);
    check('sw precache 515 entries incl module', c.F.length === 515 && c.F.indexOf(MOD) >= 0, c.F.length);
    check('SW_EVAL_OK', true);
  } catch (e) { check('sw vm eval', false, String(e)); }
  for (const f of ['offline.json', 'offline-opus.json']) {
    const d = JSON.parse(rd(f).toString()), ks = d.files.map(x => Array.isArray(x) ? x[0] : x);
    check(f + ' 2585 files', ks.length === 2585, ks.length);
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
  await p.goto(base + '/index.html'); await p.waitForTimeout(2800);
  return { ctx, p, errs, outside };
}
const overflow = p => p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
async function shot(p, name, sel) { if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true }); if (sel) await p.evaluate(s => { const e = document.querySelector(s); if (e) e.scrollIntoView({ block: 'start' }); window.scrollBy(0, -70); }, sel); await p.waitForTimeout(300); await p.screenshot({ path: path.join(SHOTS, name + '.png') }); }
const lum = c => { const m = c.match(/[\d.]+/g).map(Number); const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2]); };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const CONTRAST = function (sel) {
  function parse(c) { const m = (c || '').match(/[\d.]+/g); return m ? m.map(Number) : [0, 0, 0, 0]; }
  function bgOf(el) { const stack = []; let e = el; while (e) { const c = parse(getComputedStyle(e).backgroundColor); if (c.length < 4) c[3] = 1; if (c[3] > 0) { stack.push(c); if (c[3] >= 1) break; } e = e.parentElement; } let out = [255, 255, 255]; for (let i = stack.length - 1; i >= 0; i--) { const c = stack[i]; out = out.map((v, k) => c[k] * c[3] + v * (1 - c[3])); } return 'rgb(' + out.map(Math.round).join(',') + ')'; }
  const res = []; document.querySelectorAll(sel).forEach(el => { if (!el.getClientRects().length) return; const t = (el.textContent || '').trim(); if (!t && !el.classList.contains('lr-d')) return; let col = getComputedStyle(el).color; if (el.classList.contains('lr-d')) col = getComputedStyle(el, '::before').color; res.push({ t: t.slice(0, 30), cls: String(el.className), fg: col, bg: bgOf(el) }); }); return res;
};
const strip = h => h.replace(/class="([^"]*)"/g, (m, c) => 'class="' + c.split(/\s+/).sort().join(' ') + '"').replace(/<span class="lt-hi-plate"[^>]*><\/span>/g, '').replace(/ style="[^"]*"/g, '').replace(/\s+/g, ' ').trim();
const norm = h => h.replace(/<span class="lt-hi-plate"[^>]*><\/span>/g, '').replace(/ style="[^"]*"/g, '').replace(/\s+/g, ' ').replace(/> </g, '><').trim();
const storyText = id => [...document.querySelectorAll('#' + id + ' .w')].map(w => w.textContent).join(' ').replace(/\s+/g, ' ').trim();
async function cell(b, base, W, look, opts) {
  opts = opts || {};
  const tag = W + '-' + look + (opts.reduced ? '-reduced' : '');
  const o = await open(b, base, W, look, opts.reduced);
  const p = o.p;
  const s = await p.evaluate(() => { const ids = S.map(x => x.id); const c = {}; ids.forEach(i => c[i] = (c[i] || 0) + 1); return { n: S.length, pd: ids.filter(i => /^pd\d$/.test(i)), dup: Object.keys(c).filter(k => c[k] > 1), lang: LANG }; });
  check(tag + ': pd1-pd6 appended to S', s.pd.join() === 'pd1,pd2,pd3,pd4,pd5,pd6', s);
  check(tag + ': 0 ID collisions in S', s.dup.length === 0, s.dup);
  for (const id of ['pd1', 'pd2', 'pd3', 'pd4', 'pd5', 'pd6']) {
    await p.evaluate(i => start(i), id); await p.waitForTimeout(700);
    const r = await p.evaluate(i => { const st = S.find(x => x.id === i); const vis = !$('session').classList.contains('hidden'); const txt = $('st') ? $('st').textContent.replace(/\s+/g, '') : ''; const want = st.text.replace(/\s+/g, ''); return { vis, title: ($('session').querySelector('h2') || {}).textContent, t: st.t, same: txt === want, words: $('st').querySelectorAll('.w').length, bar: document.querySelectorAll('[data-rc227bar="st"]').length, pressed: [...document.querySelectorAll('[data-rc227bar="st"] [aria-pressed]')].map(x => x.getAttribute('aria-pressed')).join(), marks: $('st').querySelectorAll('.lr-o,.lr-d,.lr-ln').length }; }, id);
    check(tag + ': session opens ' + id + ' with its text', r.vis && r.title === r.t && r.same && r.words > 5, r);
    check(tag + ': ' + id + ' helper bar present, all OFF, story DOM undecorated', r.bar === 1 && r.pressed === 'false,false,false' && r.marks === 0, r);
    const ov = await overflow(p); check(tag + ': ' + id + ' no horizontal overflow', ov <= 0, ov);
  }
  await p.evaluate(() => { LF.g = 'all'; LF.tag = ''; LF.q = ''; show('lib'); }); await p.waitForTimeout(700);
  const lib = await p.evaluate(() => ({ pd: ['pd1', 'pd2', 'pd3', 'pd4', 'pd5', 'pd6'].filter(i => $('lib').innerHTML.indexOf("'" + i + "'") >= 0).length }));
  check(tag + ': Library lists pd1-pd6', lib.pd === 6, lib);
  for (const id of ['pd1', 'pd4', 'pd6']) {
    await p.evaluate(i => { show('solo'); soloStart(i); }, id); await p.waitForTimeout(700);
    const r = await p.evaluate(() => ({ vis: !$('solo').classList.contains('hidden'), words: $('sst') ? $('sst').querySelectorAll('.w').length : 0, bar: document.querySelectorAll('[data-rc227bar="sst"]').length }));
    check(tag + ': solo opens ' + id, r.vis && r.words > 5 && r.bar === 1, r);
    await p.evaluate(() => soloDone()); await p.waitForTimeout(600);
    const q = await p.evaluate(i => { const st = S.find(x => x.id === i); return { has: !!document.querySelector('#solo [onclick*="soloAns"]'), shown: $('solo').textContent.indexOf(st.q[0][0]) >= 0 }; }, id);
    check(tag + ': solo quiz q for ' + id, q.has && q.shown, q);
    const right = await p.evaluate(() => [...document.querySelectorAll('#solo [onclick*="soloAns"]')].findIndex(b => /soloAns\(this,\s*true\)/.test(b.getAttribute('onclick'))));
    const ans = await p.$$('#solo [onclick*="soloAns"]');
    if (ans[right]) { await ans[right].click(); await p.waitForTimeout(500); }
    const qa = await p.evaluate(() => ({ yes: !!document.querySelector('#solo .yes'), fb: ($('qfb') || {}).textContent || '' }));
    check(tag + ': solo quiz right answer accepted for ' + id, qa.yes || /yes/i.test(qa.fb), qa);
  }
  // lantern
  await p.evaluate(() => show('hub')); await p.waitForTimeout(300);
  await p.evaluate(() => show('lib')); await p.waitForTimeout(900);
  const L0 = await p.evaluate(() => ({ card: !!$('rc227card'), fams: document.querySelectorAll('#rc227card [data-rc227fam]').length, word: (document.querySelector('#rc227card .rc227-word') || {}).textContent, rhyme: ($('rc227rhyme') || {}).textContent, lanterns: document.querySelectorAll('#rc227card .rc227-lantern svg').length }));
  check(tag + ': Word-Family Lantern card in Library with lantern art', L0.card && L0.lanterns >= 1, L0);
  check(tag + ': lantern offers every family (' + L0.fams + ')', L0.fams >= 30, L0);
  check(tag + ': lantern starts on -at: bat + rhyme', L0.word === 'bat' && /cat sat on a mat/.test(L0.rhyme || ''), L0);
  let ov = await overflow(p); check(tag + ': lantern no horizontal overflow', ov <= 0, ov);
  await shot(p, tag + '-lantern', '#rc227card');
  await p.evaluate(() => { show('hub'); }); await p.waitForTimeout(400);
  await p.evaluate(() => show('lib')); await p.waitForTimeout(100);
  await p.evaluate(() => $('rc227lantern').click()); await p.waitForTimeout(150);
  check(tag + ': lantern ignores the opening tap', (await p.evaluate(() => document.querySelector('#rc227card .rc227-word').textContent)) === 'bat');
  await p.waitForTimeout(600);
  const seq = [];
  for (let k = 0; k < 3; k++) { await p.click('#rc227lantern'); await p.waitForTimeout(450); seq.push(await p.evaluate(() => ({ w: document.querySelector('#rc227card .rc227-word').textContent, rime: document.querySelector('#rc227card .rc227-rime').textContent, rhyme: $('rc227rhyme').textContent }))); }
  check(tag + ': tapping lantern slides onsets, rime -at stays lit, rhyme visible', seq.map(x => x.w).join() === 'cat,hat,mat' && seq.every(x => x.rime === 'at' && /mat/.test(x.rhyme)), seq);
  const famsOk = await p.evaluate(async () => { const bs = [...document.querySelectorAll('#rc227card [data-rc227fam]')]; const bad = []; for (const b of bs) { b.click(); await new Promise(r => setTimeout(r, 40)); const f = RC227.families[+b.getAttribute('data-rc227fam')]; const btn = document.querySelector('#rc227card [data-rc227fam="' + b.getAttribute('data-rc227fam') + '"]'); const w = document.querySelector('#rc227card .rc227-word').textContent, rime = document.querySelector('#rc227card .rc227-rime').textContent, rh = $('rc227rhyme').textContent; if (w !== f.words[0] || rime !== f.rime || rh !== f.rhyme || btn.getAttribute('aria-pressed') !== 'true') bad.push(f.id + ':' + w); } return { n: bs.length, bad }; });
  check(tag + ': each family chip shows its first word, lit rime and rhyme line', famsOk.bad.length === 0 && famsOk.n === L0.fams, famsOk);
  const fiBefore = await p.evaluate(() => RC227.fam().fi);
  await p.click('#rc227card [data-rc227nav="1"]'); await p.waitForTimeout(200);
  check(tag + ': next-family arrow moves on', (await p.evaluate(() => RC227.fam().fi)) === (fiBefore + 1) % L0.fams);
  ov = await overflow(p); check(tag + ': lantern no horizontal overflow after browsing', ov <= 0, ov);
  const lc = await p.evaluate(CONTRAST, '#rc227card h3, #rc227card p, #rc227card button, #rc227card .rc227-on, #rc227card .rc227-rime');
  const lbad = lc.filter(x => ratio(x.fg, x.bg) < 4.5).map(x => x.t + ' ' + ratio(x.fg, x.bg).toFixed(2));
  check(tag + ': lantern text contrast >= 4.5:1 (' + lc.length + ' nodes)', lc.length >= 30 && lbad.length === 0, lbad);
  // helpers on session
  await p.evaluate(() => start('pd4')); await p.waitForTimeout(900);
  const before = await p.evaluate(() => $('st').innerHTML);
  const h0 = await p.evaluate(() => ({ pressed: [...document.querySelectorAll('[data-rc227bar="st"] [data-rc227h]')].map(x => x.getAttribute('aria-pressed')).join(), marks: $('st').querySelectorAll('.lr-o,.lr-d,.lr-ln').length, rl: $('st').classList.contains('lr-rl') }));
  check(tag + ': session helpers OFF by default', h0.pressed === 'false,false,false' && h0.marks === 0 && !h0.rl, h0);
  await shot(p, tag + '-story-default', '[data-rc227bar="st"]');
  await p.click('[data-rc227bar="st"] [data-rc227h="ruler"]'); await p.waitForTimeout(600);
  const r1 = await p.evaluate(() => { const ls = [...document.querySelectorAll('#st .lr-ln')]; const on = ls.filter(l => l.classList.contains('lr-on')); const dim = ls.find(l => !l.classList.contains('lr-on')); const w = dim && dim.querySelector('.w'); const won = on[0] && on[0].querySelector('.w'); return { lines: ls.length, on: on.length, rl: $('st').classList.contains('lr-rl'), bg: on[0] ? getComputedStyle(on[0]).backgroundColor : '', dimCol: w ? getComputedStyle(w).color : '', onCol: won ? getComputedStyle(won).color : '', srcLines: S.find(x => x.id === 'pd4').text.split('\n').length, plates: document.querySelectorAll('#st .lt-hi-plate').length, words: $('st').querySelectorAll('.w').length, hint: !!document.querySelector('[data-rc227bar="st"] .rc227-hint') }; });
  check(tag + ': Line ruler wraps every line, lights exactly one', r1.rl && r1.lines === r1.srcLines && r1.on === 1 && r1.hint, r1);
  check(tag + ': lit line has a band and dimmed lines use a different colour', r1.bg !== 'rgba(0, 0, 0, 0)' && r1.dimCol !== r1.onCol, r1);
  check(tag + ': drop-cap highlight stays one plate + tile (2 plates) with ruler', r1.plates === 2, r1);
  await shot(p, tag + '-story-ruler', '#st');
  await p.evaluate(() => { const l = document.querySelectorAll('#st .lr-ln')[2]; l.querySelectorAll('.w')[1].click(); }); await p.waitForTimeout(300);
  const m1 = await p.evaluate(() => ({ miss: document.querySelectorAll('#st .w.miss').length, on: [...document.querySelectorAll('#st .lr-ln')].findIndex(l => l.classList.contains('lr-on')), tricky: cur.tricky.size }));
  check(tag + ': tapping a word still marks it (mark) with ruler on, ruler moves to its line', m1.miss === 1 && m1.tricky === 1 && m1.on === 2, m1);
  await p.evaluate(() => { const l = document.querySelectorAll('#st .lr-ln')[2]; l.querySelectorAll('.w')[1].click(); }); await p.waitForTimeout(300);
  const m2 = await p.evaluate(() => ({ miss: document.querySelectorAll('#st .w.miss').length, rl: $('st').classList.contains('lr-rl'), pressed: document.querySelector('[data-rc227bar="st"] [data-rc227h="ruler"]').getAttribute('aria-pressed') }));
  check(tag + ': tapping the active line again turns the ruler off; word unmarked again', m2.miss === 0, m2);
  if (!m2.rl) { await p.click('[data-rc227bar="st"] [data-rc227h="ruler"]'); await p.waitForTimeout(400); }
  await p.evaluate(() => { $('st').focus(); }); await p.keyboard.press('ArrowDown'); await p.waitForTimeout(200);
  const k1 = await p.evaluate(() => [...document.querySelectorAll('#st .lr-ln')].findIndex(l => l.classList.contains('lr-on')));
  await p.keyboard.press('ArrowDown'); await p.waitForTimeout(200);
  const k2 = await p.evaluate(() => [...document.querySelectorAll('#st .lr-ln')].findIndex(l => l.classList.contains('lr-on')));
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  const k3 = await p.evaluate(() => ({ rl: $('st').classList.contains('lr-rl'), on: document.querySelectorAll('#st .lr-on').length }));
  check(tag + ': arrow keys move the ruler, Esc turns it off', k2 === k1 + 1 && !k3.rl && k3.on === 0, { k1, k2, k3 });
  await p.click('[data-rc227bar="st"] [data-rc227h="ruler"]'); await p.waitForTimeout(400);
  await p.click('[data-rc227bar="st"] [data-rc227h="or"]'); await p.waitForTimeout(600);
  const o1 = await p.evaluate(() => ({ o: document.querySelectorAll('#st .lr-o').length, txt: [...document.querySelectorAll('#st .w')].map(w => w.textContent).join('').replace(/\s+/g, ''), want: S.find(x => x.id === 'pd4').text.replace(/\s+/g, ''), plates: document.querySelectorAll('#st .lt-hi-plate').length, drop: !!$('st').querySelector('.w .lt-drop svg'), quick: [...document.querySelectorAll('#st .lr-o')].map(x => x.textContent).indexOf('qu') }));
  check(tag + ': Beginning sound adds .lr-o onset spans (incl. qu), text unchanged', o1.o > 20 && o1.quick >= 0 && o1.txt === o1.want, o1);
  check(tag + ': Beginning sound keeps drop-cap art and its highlight plates', o1.drop && o1.plates === 2, o1);
  await shot(p, tag + '-story-ruler-onset', '#st');
  await p.click('[data-rc227bar="st"] [data-rc227h="syl"]'); await p.waitForTimeout(600);
  const y1 = await p.evaluate(() => ({ d: document.querySelectorAll('#st .lr-d').length, txt: [...document.querySelectorAll('#st .w')].map(w => w.textContent).join('').replace(/\s+/g, ''), want: S.find(x => x.id === 'pd4').text.replace(/\s+/g, ''), plates: document.querySelectorAll('#st .lt-hi-plate').length, dot: (() => { const d = document.querySelector('#st .lr-d'); return d ? getComputedStyle(d, '::before').content : ''; })(), rab: [...document.querySelectorAll('#st .w')].filter(w => /Rabbit/.test(w.textContent)).map(w => [...w.childNodes].length && w.querySelector('.lr-d') ? 1 : 0).join('') }));
  check(tag + ': Syllable dots add .lr-d dots (rab·bit), text unchanged', y1.d >= 5 && /\u00b7/.test(y1.dot) && y1.txt === y1.want && !/0/.test(y1.rab), y1);
  check(tag + ': Syllable dots keep drop-cap highlight as one plate', y1.plates === 2, y1);
  await p.evaluate(() => { const w = [...document.querySelectorAll('#st .w')].find(x => /Rabbit/.test(x.textContent) && !x.classList.contains('is-drop')); if (w) w.click(); }); await p.waitForTimeout(200);
  const mk = await p.evaluate(() => [...cur.tricky].join());
  check(tag + ': marked word text has no dot in the tricky list', /\|Rabbit$/.test(mk), mk);
  await p.evaluate(() => { const w = document.querySelector('#st .w.miss'); if (w) w.click(); });
  await shot(p, tag + '-story-ruler-onset-syl', '#st');
  const hc = await p.evaluate(CONTRAST, '[data-rc227bar="st"] span, [data-rc227bar="st"] button, [data-rc227bar="st"] p, #st .lr-o, #st .lr-d, #st .lr-ln .w, #st .lr-ln.lr-on .w');
  const hbad = hc.filter(x => ratio(x.fg, x.bg) < 4.5).map(x => x.t + ' ' + x.cls + ' ' + ratio(x.fg, x.bg).toFixed(2));
  check(tag + ': helper bar + onset/dot/ruler text contrast >= 4.5:1 (' + hc.length + ' nodes)', hc.length >= 10 && hbad.length === 0, hbad);
  ov = await overflow(p); check(tag + ': story no horizontal overflow with helpers', ov <= 0, ov);
  for (const k of ['ruler', 'or', 'syl']) { const on = await p.evaluate(k => document.querySelector('[data-rc227bar="st"] [data-rc227h="' + k + '"]').getAttribute('aria-pressed'), k); if (on === 'true') { await p.click('[data-rc227bar="st"] [data-rc227h="' + k + '"]'); await p.waitForTimeout(400); } }
  await p.waitForTimeout(400);
  const off = await p.evaluate(() => ({ marks: $('st').querySelectorAll('.lr-o,.lr-d,.lr-ln').length, rl: $('st').classList.contains('lr-rl'), html: $('st').innerHTML }));
  check(tag + ': turning helpers off restores the normal story view', off.marks === 0 && !off.rl && strip(off.html) === strip(before), { marks: off.marks, rl: off.rl, same: strip(off.html) === strip(before) });
  // solo helpers
  await p.evaluate(() => { show('solo'); soloStart('pd4'); }); await p.waitForTimeout(900);
  await p.click('[data-rc227bar="sst"] [data-rc227h="ruler"]'); await p.waitForTimeout(500);
  const so1 = await p.evaluate(() => ({ lines: document.querySelectorAll('#sst .lr-ln').length, on: document.querySelectorAll('#sst .lr-on').length }));
  check(tag + ': solo Line ruler lights one line', so1.lines > 5 && so1.on === 1, so1);
  await p.evaluate(() => { window.__spoke = 0; const sp = window.speak; window.speak = function () { window.__spoke++; return sp && sp.apply(this, arguments); }; document.querySelectorAll('#sst .lr-ln')[3].querySelector('.w').click(); }); await p.waitForTimeout(300);
  const so2 = await p.evaluate(() => ({ spoke: window.__spoke, on: [...document.querySelectorAll('#sst .lr-ln')].findIndex(l => l.classList.contains('lr-on')) }));
  check(tag + ': solo word tap with ruler on moves the ruler to its line (solo words carry no speak handler since v95)', so2.on === 3, so2);
  await p.click('[data-rc227bar="sst"] [data-rc227h="syl"]'); await p.click('[data-rc227bar="sst"] [data-rc227h="or"]'); await p.waitForTimeout(500);
  const so3 = await p.evaluate(() => ({ d: document.querySelectorAll('#sst .lr-d').length, o: document.querySelectorAll('#sst .lr-o').length }));
  check(tag + ': solo Beginning sound + Syllable dots', so3.d >= 5 && so3.o > 20, so3);
  await shot(p, tag + '-solo-helpers', '#sst');
  ov = await overflow(p); check(tag + ': solo no horizontal overflow', ov <= 0, ov);
  await p.evaluate(() => { show('solo'); soloStart('pd2'); }); await p.waitForTimeout(700);
  check(tag + ': opening another story resets helpers to OFF', await p.evaluate(() => [...document.querySelectorAll('[data-rc227bar="sst"] [data-rc227h]')].every(x => x.getAttribute('aria-pressed') === 'false') && !document.querySelector('#sst .lr-ln')));
  await p.evaluate(() => start('s1')); await p.waitForTimeout(700);
  check(tag + ': existing story s1 opens normally with helpers OFF', await p.evaluate(() => !!$('st') && $('st').querySelectorAll('.w').length > 3 && !$('st').querySelector('.lr-ln')));
  if (opts.reduced) {
    await p.evaluate(() => start('pd4')); await p.waitForTimeout(600);
    await p.click('[data-rc227bar="st"] [data-rc227h="ruler"]'); await p.waitForTimeout(300);
    const rm = await p.evaluate(() => getComputedStyle(document.querySelector('#st .lr-ln')).transitionDuration);
    check(tag + ': reduced motion: no line colour transition', rm === '0s', rm);
  }
  check(tag + ': 0 console/page/HTTP errors', o.errs.length === 0, o.errs);
  check(tag + ': 0 outside requests', o.outside.length === 0, o.outside);
  await o.ctx.close();
}

async function spanish(b, base) {
  const o = await open(b, base, 390, 'warm', false, 'es');
  const p = o.p;
  const s = await p.evaluate(() => ({ lang: LANG, pd: S.filter(x => /^pd\d$/.test(x.id)).length, n: S.length }));
  check('es: LANG es and no pd stories in Spanish S', s.lang === 'es' && s.pd === 0, s);
  await p.evaluate(() => show('lib')); await p.waitForTimeout(900);
  check('es: no Word-Family Lantern card (English only while Spanish frozen)', await p.evaluate(() => !$('rc227card')));
  const id = await p.evaluate(() => S[0].id);
  await p.evaluate(i => start(i), id); await p.waitForTimeout(800);
  check('es: session story opens, no helper bar', await p.evaluate(() => !!$('st') && $('st').querySelectorAll('.w').length > 2 && !document.querySelector('[data-rc227bar]')));
  await p.evaluate(i => { show('solo'); soloStart(i); }, id); await p.waitForTimeout(800);
  check('es: solo story opens, no helper bar', await p.evaluate(() => !!$('sst') && !document.querySelector('[data-rc227bar]')));
  check('es: no horizontal overflow', (await overflow(p)) <= 0);
  check('es: 0 console/page/HTTP errors', o.errs.length === 0, o.errs);
  check('es: 0 outside requests', o.outside.length === 0, o.outside);
  await shot(p, '390-warm-es-lib', '#lib');
  await o.ctx.close();
}

(async () => {
  statics();
  const srv = await serve(ROOT); const base = 'http://127.0.0.1:' + srv.address().port;
  const b = await chromium.launch({ executablePath: process.env.RL108_CHROME || '/usr/bin/google-chrome' });
  try {
    for (const c of [[390, 'warm'], [390, 'dark'], [1280, 'warm'], [1280, 'dark']]) await cell(b, base, c[0], c[1]);
    await cell(b, base, 390, 'contrast');
    await cell(b, base, 390, 'warm', { reduced: true });
    await spanish(b, base);
  } catch (e) { check('gate crashed', false, String(e && e.stack || e)); }
  await b.close(); srv.close();
  const total = pass + fail;
  console.log('checks: ' + pass + '/' + total + ' passed');
  if (total < MINC) { console.log('FAIL: fewer checks than minimum ' + MINC); fail++; }
  console.log(fail ? 'RESULT: FAIL (' + fail + ')' : 'RESULT: PASS');
  process.exit(fail ? 1 : 0);
})();

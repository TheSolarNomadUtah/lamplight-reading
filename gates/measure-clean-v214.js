#!/usr/bin/env node
/* Gate: Measure game cleanup (v214, cache lamplight-v204r56, /workspace/measure-spec/SPEC.md).
   usage: MS_BASE=http://127.0.0.1:PORT MS_TREE=<dir> [MS_MIN_CHECKS=370] [MS_SHOTS=<dir>] node gates/measure-clean-v214.js
   Fails on base c7ae5cd, fails if any check fails, or if fewer than MS_MIN_CHECKS checks run. */
const { chromium } = require('playwright-core');
const fs = require('fs'), path = require('path'), cp = require('child_process'), os = require('os');

const BASE = process.env.MS_BASE || 'http://127.0.0.1:9894';
const TREE = path.resolve(process.env.MS_TREE || path.join(__dirname, '..'));
const MIN = +(process.env.MS_MIN_CHECKS || 370); /* r56: was 250; the r56 prompt section adds 27 checks (old run 351 total) */
const SHOTS = process.env.MS_SHOTS || '';
const PIX = path.join(__dirname, 'measure-clean-v214-pix.py');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'ms214-'));

let pass = 0, fail = 0;
const fails = [];
function ok(cond, name, detail) {
  if (cond) pass++;
  else {
    fail++;
    fails.push(name + (detail !== undefined ? ' :: ' + String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 220) : ''));
  }
}

function pix(mode, arg1, arg2) {
  const args = [PIX, mode, arg1];
  if (arg2 !== undefined) args.push(arg2);
  return JSON.parse(cp.execFileSync('python3', args, { maxBuffer: 1e8 }).toString());
}

const seed = (lang, look) =>
  "try{localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_whatsnew101','1');localStorage.setItem('lamp_lang','" +
  lang + "');localStorage.setItem('lamp_look',JSON.stringify({theme:'" + look + "'}))}catch(e){}";

async function newPage(b, w, look, lang, opts) {
  opts = opts || {};
  const ctx = await b.newContext({
    viewport: { width: w, height: w <= 420 ? 844 : 800 },
    hasTouch: !!opts.touch,
    isMobile: !!opts.touch,
    serviceWorkers: opts.sw ? 'allow' : 'block',
    deviceScaleFactor: opts.dpr || 2
  });
  await ctx.addInitScript(seed(lang, look));
  const p = await ctx.newPage();
  p._errs = []; p._out = []; p._nonGet = [];
  p.on('pageerror', e => p._errs.push(String(e.message || e)));
  p.on('request', r => {
    const u = r.url();
    if (!u.startsWith(BASE) && !/^(data|blob):/.test(u)) p._out.push(u);
    if (r.method() !== 'GET') p._nonGet.push(r.method() + ' ' + u);
  });
  await p.goto(BASE + '/index.html', { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => typeof pOpen71 === 'function', { timeout: 30000 });
  await p.waitForTimeout(1400);
  return { ctx, p };
}

async function openMeasure(p) {
  await p.evaluate(() => {
    try { gStop(); } catch (e) {}
    GM.v = null;
    if (typeof AR !== 'undefined') AR.v = null;
    show('games');
  });
  await p.waitForTimeout(450);
  const tile = await p.$('#games .hubtile[data-g="ms"]');
  if (!tile) return false;
  await tile.click();
  await p.waitForTimeout(550);
  const ph = await p.evaluate(() => MS206 && MS206.s && MS206.s.phase);
  if (ph === 'demo') {
    await p.waitForFunction(() => MS206 && MS206.s && MS206.s.phase !== 'demo', { timeout: 6000 }).catch(() => {});
  }
  const nextBtn = await p.$('#games [data-ms="next"]');
  if (nextBtn) {
    await nextBtn.click();
    await p.waitForTimeout(300);
  }
  return true;
}

async function tapCenter(p, el, useTouch) {
  await el.scrollIntoViewIfNeeded();
  await p.waitForTimeout(80);
  const bb = await el.boundingBox();
  if (!bb || bb.width < 1 || bb.height < 1) return { hit: false, bb };
  const cx = bb.x + bb.width / 2, cy = bb.y + bb.height / 2;
  const hit = await p.evaluate(({ x, y, el }) => {
    const top = document.elementFromPoint(x, y);
    return !!(top && (top === el || el.contains(top)));
  }, { x: cx, y: cy, el });
  if (useTouch) await p.touchscreen.tap(cx, cy);
  else await p.mouse.click(cx, cy);
  await p.waitForTimeout(220);
  return { hit, bb };
}

async function solveLevel(p, lv, useTouch) {
  const lvBtn = await p.$('#games [data-ms="lv"][data-v="' + lv + '"]');
  if (!lvBtn) return { solved: false, hitOk: false, reason: 'no lv btn' };
  const t0 = await tapCenter(p, lvBtn, useTouch);
  if (!t0.hit) return { solved: false, hitOk: false, reason: 'lv btn obscured' };
  await p.waitForTimeout(200);

  let ph = await p.evaluate(() => MS206.s && MS206.s.phase);
  if (ph === 'demo' || ph === 'demodone') {
    await p.waitForFunction(() => MS206.s.phase !== 'demo', { timeout: 5000 }).catch(() => {});
    const nb = await p.$('#games [data-ms="next"]');
    if (nb) await tapCenter(p, nb, useTouch);
  }

  let allHits = true;
  if (lv === 1) {
    const it = await p.evaluate(() => MS206.s.it);
    if (it.kind === 'wt') {
      for (const side of ['a', 'b']) {
        const b = await p.$('#games [data-ms="pick"][data-v="' + side + '"]');
        if (b) { const r = await tapCenter(p, b, useTouch); if (!r.hit) allHits = false; }
      }
    }
    const ans = await p.evaluate(() => MS206.s.it.ans);
    const b = await p.$('#games [data-ms="pick"][data-v="' + ans + '"]');
    if (!b) return { solved: false, hitOk: false, reason: 'no l1 pick' };
    const r = await tapCenter(p, b, useTouch);
    if (!r.hit) allHits = false;
  } else if (lv === 2) {
    for (let k = 0; k < 4; k++) {
      const done = await p.evaluate(() => MS206.s.phase === 'won');
      if (done) break;
      const nextIdx = await p.evaluate(() => {
        const it = MS206.s.it;
        const left = it.v.map((v, i) => ({ v, i })).filter(x => it.done.indexOf(x.i) < 0);
        left.sort((a, b) => it.dir === 'up' ? a.v - b.v : b.v - a.v);
        return left[0] ? left[0].i : -1;
      });
      const b = await p.$('#games [data-ms="pick"][data-v="' + nextIdx + '"]');
      if (!b) break;
      const r = await tapCenter(p, b, useTouch);
      if (!r.hit) allHits = false;
    }
  } else if (lv === 3) {
    const n = await p.evaluate(() => MS206.s.it.n);
    for (let k = 0; k < n; k++) {
      const tray = await p.$('#games [data-ms="tray"]');
      if (!tray) return { solved: false, hitOk: false, reason: 'no tray' };
      const r = await tapCenter(p, tray, useTouch);
      if (!r.hit) allHits = false;
    }
    await p.waitForFunction(() => MS206.s && MS206.s.it && !MS206.s.it.counting && document.querySelector('#games [data-ms="num"]'), { timeout: 6000 });
    const nb = await p.$('#games [data-ms="num"][data-v="' + n + '"]');
    if (!nb) return { solved: false, hitOk: false, reason: 'no l3 num' };
    const r = await tapCenter(p, nb, useTouch);
    if (!r.hit) allHits = false;
  } else if (lv === 4) {
    const it = await p.evaluate(() => MS206.s.it);
    if (it.kind === 'rows') {
      const b = await p.$('#games [data-ms="pick"][data-v="good"]');
      if (!b) return { solved: false, hitOk: false, reason: 'no l4 good row' };
      const r = await tapCenter(p, b, useTouch);
      if (!r.hit) allHits = false;
    } else {
      const nb = await p.$('#games [data-ms="num"][data-v="' + it.n + '"]');
      if (!nb) return { solved: false, hitOk: false, reason: 'no l4 num' };
      const r = await tapCenter(p, nb, useTouch);
      if (!r.hit) allHits = false;
    }
  } else if (lv === 5) {
    const n = await p.evaluate(() => MS206.s.it.n);
    const nb = await p.$('#games [data-ms="num"][data-v="' + n + '"]');
    if (!nb) return { solved: false, hitOk: false, reason: 'no l5 num' };
    const r = await tapCenter(p, nb, useTouch);
    if (!r.hit) allHits = false;
  }
  const won = await p.evaluate(() => MS206.s && MS206.s.phase === 'won');
  return { solved: won, hitOk: allHits };
}

(async () => {
  // ---------- A. Files, ES5, Cache, Offline manifest ----------
  const sw = fs.readFileSync(path.join(TREE, 'sw.js'), 'utf8');
  ok(/const C='lamplight-v204r56'/.test(sw), 'A sw cache is lamplight-v204r56', (sw.match(/const C='[^']+'/) || [])[0]);
  ok(/'measure\.js'/.test(sw), 'A sw precaches measure.js');

  for (const f of ['offline.json', 'offline-opus.json']) {
    const j = JSON.parse(fs.readFileSync(path.join(TREE, f), 'utf8'));
    const names = j.files.map(x => x[0]);
    ok(names.indexOf('measure.js') >= 0, 'A ' + f + ' lists measure.js');
    const tot = j.files.reduce((a, x) => a + x[1], 0);
    if (f === 'offline.json') ok(tot <= 20971520, 'A offline.json total <= 20,971,520 B', tot);
  }

  const mSrc = fs.readFileSync(path.join(TREE, 'measure.js'), 'utf8');
  ok(!/=>/.test(mSrc) && !/\b(let|const)\s+[A-Za-z_$]/.test(mSrc) && mSrc.indexOf(String.fromCharCode(96)) < 0, 'A measure.js is ES5 only');
  ok(!/P71\.challenge/.test(mSrc), 'A no P71.challenge reads left in measure.js');
  ok(!/Look,\s*then\s*tap/i.test(mSrc), 'A no "Look, then tap." in measure.js');
  ok(!/data-mode71/.test(mSrc), 'A no data-mode71 in measure.js');
  const marks = mSrc.match(/_lpMS206\w+/g) || [];
  const uniqMarks = [...new Set(marks)];
  ok(uniqMarks.length === 3, 'A unique wrap marks present', uniqMarks.join(','));

  let esD = null;
  try { esD = JSON.parse(fs.readFileSync(path.join(TREE, 'es-drafts-measure.json'), 'utf8')); } catch (e) {}
  ok(!!(esD && esD.strings), 'A es-drafts-measure.json exists');
  const wantDrafts = {
    'Compare': 'Compara', 'Order': 'Ordena', 'Lay': 'Coloca', 'Count': 'Cuenta', 'Ruler': 'Regla',
    'Which row is laid right?': '¿Qué fila está bien colocada?', 'Take one back': 'Quita uno'
  };
  for (const [k, v] of Object.entries(wantDrafts)) {
    ok(esD && esD.strings && esD.strings[k] === v, 'A es-drafts-measure has ' + k, esD && esD.strings && esD.strings[k]);
  }
  try {
    const baseEs = cp.execSync('git -C ' + JSON.stringify(TREE) + ' show c7ae5cd2e0b210a780cd6e72ae6fe2defc2c40e9:lang/es.json', { maxBuffer: 1e8 }).toString();
    ok(baseEs === fs.readFileSync(path.join(TREE, 'lang/es.json'), 'utf8'), 'A lang/es.json unchanged vs c7ae5cd');
  } catch (e) {
    ok(false, 'A lang/es.json unchanged vs c7ae5cd', e.message);
  }

  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-dev-shm-usage'] });

  try {
    // ---------- B. Levels, Distinct Icons, Counts, Prompt Icons, Tray & Undo ----------
    {
      const { ctx, p } = await newPage(b, 390, 'warm', 'en', { touch: true });
      ok(await openMeasure(p), 'B Measure opens from Games list');

      const lvInfo = await p.$$eval('#games .ms-levels button', bs => bs.map(b => ({
        v: b.getAttribute('data-v'),
        text: b.innerText.replace(/\s+/g, ' ').trim(),
        lab: (b.querySelector('.ms-lv-lab') || {}).textContent || '',
        ic: (b.querySelector('.ms-ic') || { getAttribute: () => '' }).getAttribute('data-ms-ic')
      })));
      ok(lvInfo.length === 5, 'B 5 level buttons present', lvInfo.length);
      const wantLabs = ['Compare', 'Order', 'Lay', 'Count', 'Ruler'];
      for (let i = 0; i < 5; i++) {
        ok(lvInfo[i] && lvInfo[i].lab === wantLabs[i], 'B level ' + (i + 1) + ' label is ' + wantLabs[i], lvInfo[i] && lvInfo[i].lab);
      }

      const iconPaths = {};
      await p.click('#games [data-ms="lv"][data-v="5"]');
      await p.waitForTimeout(200);
      for (let i = 1; i <= 4; i++) {
        const ic = await p.$('#games [data-ms="lv"][data-v="' + i + '"] .ms-ic');
        iconPaths[i] = path.join(TMP, 'ic-' + i + '.png');
        if (ic) await ic.screenshot({ path: iconPaths[i] });
      }
      await p.click('#games [data-ms="lv"][data-v="1"]');
      await p.waitForTimeout(200);
      const ic5 = await p.$('#games [data-ms="lv"][data-v="5"] .ms-ic');
      iconPaths[5] = path.join(TMP, 'ic-5.png');
      if (ic5) await ic5.screenshot({ path: iconPaths[5] });

      for (let i = 1; i <= 5; i++) {
        for (let j = i + 1; j <= 5; j++) {
          if (fs.existsSync(iconPaths[i]) && fs.existsSync(iconPaths[j])) {
            const d = pix('diff', iconPaths[i], iconPaths[j]);
            ok(d.diffRatio > 0.03, 'B level icon ' + i + ' vs ' + j + ' distinct', d);
          } else {
            ok(false, 'B level icon ' + i + ' vs ' + j + ' screenshot missing');
          }
        }
      }

      const genCheck = await p.evaluate(() => {
        const T = MS206._t;
        const l3Max = [], l4Max = [], choicesOk = [];
        for (let s = 1; s <= 4; s++) {
          const a3 = T.l3Items(s);
          l3Max.push(Math.max.apply(null, a3.map(x => x.n)));
          a3.forEach(x => choicesOk.push(x.ch && x.ch.every(v => v >= 1 && v <= 7)));
          const a4 = T.l4Items(s);
          l4Max.push(Math.max.apply(null, a4.map(x => x.n)));
          a4.filter(x => x.kind === 'count').forEach(x => choicesOk.push(x.ch && x.ch.every(v => v >= 1 && v <= 7)));
        }
        const s4Seq = T.gen(4, 4, 10);
        const kinds = s4Seq.map(x => x.kind);
        const alternating = kinds.every((k, i) => i === 0 || k !== kinds[i - 1]);
        const rowLensOk = s4Seq.filter(x => x.kind === 'rows').every(x => x.n >= 3 && x.n <= 6 && x.rows.length >= 3 && x.rows.length <= 4);
        return { l3Max, l4Max, allChoicesIn1to7: choicesOk.length > 0 && choicesOk.every(Boolean), kinds, alternating, rowLensOk };
      });
      ok(genCheck.l3Max.every(m => m <= 6), 'B L3 Lay max count <= 6 across all steps', genCheck.l3Max);
      ok(genCheck.l4Max.every(m => m <= 6), 'B L4 Count max count <= 6 across all steps', genCheck.l4Max);
      ok(genCheck.allChoicesIn1to7, 'B all Lay/Count answer choices within 1..7');
      ok(genCheck.alternating && genCheck.kinds.includes('count') && genCheck.kinds.includes('rows'), 'B L4 step 4 alternates count and rows every other round', genCheck.kinds);
      ok(genCheck.rowLensOk, 'B L4 step 4 rows have 3-6 units and 3-4 rows');

      await p.click('#games [data-ms="lv"][data-v="3"]');
      await p.waitForTimeout(250);
      const l3Before = await p.evaluate(() => ({
        hasTray: !!document.querySelector('#games [data-ms="tray"]'),
        hasHintCls: !!document.querySelector('#games .ms-tray-hint'),
        hasHand: !!document.querySelector('#games .ms-tray-hand'),
        hasUndo: !!document.querySelector('#games [data-ms="undo"]'),
        promptIc: (document.querySelector('#games .ms-prompt .ms-ic') || { getAttribute: () => '' }).getAttribute('data-ms-ic'),
        promptTxt: (document.querySelector('#games .ms-prompt span') || {}).textContent.trim(),
        trayAria: (document.querySelector('#games [data-ms="tray"]') || { getAttribute: () => '' }).getAttribute('aria-label'),
        hasLookThenTap: /Look,\s*then\s*tap/i.test(document.querySelector('#games').innerText),
        mode71: document.querySelectorAll('#games [data-mode71]').length
      }));
      ok(l3Before.hasTray, 'B L3 opens Lay (tray present)');
      ok(l3Before.hasHintCls && l3Before.hasHand, 'D L3 tray hint (dashed outline + hand) visible before first placement', l3Before);
      ok(!l3Before.hasUndo, 'D L3 Undo hidden before first placement');
      ok(l3Before.promptIc === 'lay', 'B L3 prompt icon is lay while laying', l3Before.promptIc);
      ok(l3Before.trayAria === 'Put the next one here', 'D tray aria-label is "Put the next one here"', l3Before.trayAria);
      ok(!l3Before.hasLookThenTap, 'B no "Look, then tap." on L3');
      ok(l3Before.mode71 === 0, 'B no [data-mode71] on Measure');

      if (SHOTS) {
        fs.mkdirSync(SHOTS, { recursive: true });
        await p.screenshot({ path: path.join(SHOTS, 'l3-lay-390-warm.png'), fullPage: true });
      }

      if (l3Before.hasTray) {
        await p.click('#games [data-ms="tray"]');
        await p.waitForTimeout(250);
      }
      const l3After1 = await p.evaluate(() => {
        const u = document.querySelector('#games [data-ms="undo"]');
        const r = u ? u.getBoundingClientRect() : null;
        return {
          placed: MS206.s.it.placed,
          hasHintCls: !!document.querySelector('#games .ms-tray-hint'),
          hasHand: !!document.querySelector('#games .ms-tray-hand'),
          hasUndo: !!u,
          undoAria: u ? u.getAttribute('aria-label') : '',
          undoW: r ? r.width : 0,
          undoH: r ? r.height : 0,
          undoInLane: !!document.querySelector('#games .ms-lane [data-ms="undo"]')
        };
      });
      ok(l3After1.placed === 1, 'D L3 tap tray places 1 unit', l3After1.placed);
      ok(!l3After1.hasHintCls && !l3After1.hasHand, 'D L3 tray hint gone after first placement', l3After1);
      ok(l3After1.hasUndo && !l3After1.undoInLane, 'D visible Undo button outside lane after placement', l3After1);
      ok(l3After1.undoW >= 48 && l3After1.undoH >= 48, 'D Undo button >= 48x48 px', { w: l3After1.undoW, h: l3After1.undoH });
      ok(l3After1.undoAria === 'Take one back', 'D Undo aria-label is "Take one back"', l3After1.undoAria);

      if (SHOTS) await p.screenshot({ path: path.join(SHOTS, 'l3-lay-placed-390-warm.png'), fullPage: true });

      const lane = await p.$('#games .ms-lay');
      if (lane) {
        const lb = await lane.boundingBox();
        await p.mouse.click(lb.x + lb.width * 0.15, lb.y + lb.height * 0.65);
        await p.waitForTimeout(250);
      }
      const placedAfterLaneTap = await p.evaluate(() => MS206.s.it.placed);
      ok(placedAfterLaneTap === 1, 'D tapping last laid unit does NOT undo', placedAfterLaneTap);

      if (l3After1.hasUndo) {
        await p.click('#games [data-ms="undo"]');
        await p.waitForTimeout(250);
      }
      const placedAfterUndo = await p.evaluate(() => MS206.s.it.placed);
      ok(placedAfterUndo === 0, 'D visible Undo button takes one unit back', placedAfterUndo);

      if (l3Before.hasTray) {
        const n3 = await p.evaluate(() => MS206.s.it.n);
        for (let k = 0; k < n3; k++) { await p.click('#games [data-ms="tray"]'); await p.waitForTimeout(180); }
        await p.waitForFunction(() => MS206.s && MS206.s.it && !MS206.s.it.counting && document.querySelector('#games [data-ms="num"]'), { timeout: 6000 }).catch(() => {});
      }
      const l3Full = await p.evaluate(() => ({
        promptIc: (document.querySelector('#games .ms-prompt .ms-ic') || { getAttribute: () => '' }).getAttribute('data-ms-ic'),
        promptTxt: (document.querySelector('#games .ms-prompt span') || {}).textContent.trim(),
        numArias: [...document.querySelectorAll('#games [data-ms="num"]')].map(b => b.getAttribute('aria-label')),
        numTexts: [...document.querySelectorAll('#games [data-ms="num"]')].map(b => b.textContent.trim())
      }));
      ok(l3Full.promptIc === 'count' && l3Full.promptTxt === 'How long?', 'B L3 full row prompt uses count icon + "How long?"', l3Full);
      ok(l3Full.numArias.length === 3 && l3Full.numArias.every(a => /^\d+\s+(step|steps|leaf|leaves|clip|clips)$/i.test(a || '')), 'B L3 answer buttons have unit screen-reader labels', l3Full.numArias);
      ok(l3Full.numTexts.length === 3 && l3Full.numTexts.every(t => /^\d+$/.test(t)), 'B L3 answer buttons add no visible unit text', l3Full.numTexts);

      await p.click('#games [data-ms="lv"][data-v="4"]');
      await p.waitForTimeout(250);
      const l4S1 = await p.evaluate(() => ({
        hasTray: !!document.querySelector('#games [data-ms="tray"]'),
        hasNums: document.querySelectorAll('#games [data-ms="num"]').length,
        promptIc: (document.querySelector('#games .ms-prompt .ms-ic') || { getAttribute: () => '' }).getAttribute('data-ms-ic'),
        promptTxt: (document.querySelector('#games .ms-prompt span') || {}).textContent.trim(),
        numArias: [...document.querySelectorAll('#games [data-ms="num"]')].map(b => b.getAttribute('aria-label'))
      }));
      ok(!l4S1.hasTray && l4S1.hasNums === 3, 'B L4 opens Count (no tray, 3 number buttons)', l4S1);
      ok(l4S1.promptIc === 'count' && l4S1.promptTxt === 'How long?', 'B L4 count prompt uses count icon + "How long?"', l4S1);
      ok(l4S1.numArias.length === 3 && l4S1.numArias.every(a => /^\d+\s+(step|steps|leaf|leaves|clip|clips)$/i.test(a || '')), 'B L4 answer buttons have unit screen-reader labels', l4S1.numArias);
      if (SHOTS) await p.screenshot({ path: path.join(SHOTS, 'l4-count-390-warm.png'), fullPage: true });

      await p.evaluate(() => {
        MS206.s.lad[4] = { step: 4, run: 0, items: 0, miss: 0 };
        MS206.s.l4alt = true;
        document.querySelector('#games [data-ms="lv"][data-v="4"]').click();
      });
      await p.waitForTimeout(250);
      const l4RowState = await p.evaluate(() => ({
        kind: MS206.s.it.kind,
        promptIc: (document.querySelector('#games .ms-prompt .ms-ic') || { getAttribute: () => '' }).getAttribute('data-ms-ic'),
        promptTxt: (document.querySelector('#games .ms-prompt span') || {}).textContent.trim(),
        nRows: document.querySelectorAll('#games [data-ms="pick"]').length
      }));
      ok(l4RowState.kind === 'rows' && l4RowState.promptIc === 'edge' && l4RowState.promptTxt === 'Which row is laid right?', 'B L4 step 4 rows round uses edge icon + "Which row is laid right?"', l4RowState);
      ok(l4RowState.nRows >= 3 && l4RowState.nRows <= 4, 'B L4 step 4 rows round shows 3-4 rows', l4RowState.nRows);
      if (SHOTS) await p.screenshot({ path: path.join(SHOTS, 'l4-rows-390-warm.png'), fullPage: true });

      for (const lv of [1, 2, 3, 4]) {
        await p.click('#games [data-ms="lv"][data-v="' + lv + '"]');
        await p.waitForTimeout(180);
        const pIc = await p.evaluate(() => (document.querySelector('#games .ms-prompt .ms-ic') || { getAttribute: () => '' }).getAttribute('data-ms-ic'));
        ok(pIc !== 'ruler', 'B no ruler prompt icon on level ' + lv, pIc);
      }
      await p.click('#games [data-ms="lv"][data-v="5"]');
      await p.waitForTimeout(200);
      const l5Ic = await p.evaluate(() => (document.querySelector('#games .ms-prompt .ms-ic') || { getAttribute: () => '' }).getAttribute('data-ms-ic'));
      ok(l5Ic === 'ruler', 'B Level 5 uses ruler prompt icon', l5Ic);

      ok(p._errs.length === 0, 'B 0 page errors', p._errs);
      ok(p._out.length === 0, 'B 0 outside requests', p._out);
      ok(p._nonGet.length === 0, 'B 0 non-GET requests', p._nonGet);
      await ctx.close();
    }

    // ---------- C. Unit Art (Step, Leaf, Clip) at 22, 24, 30 px + Live Base Step Fails Toe Test ----------
    {
      const { ctx, p } = await newPage(b, 600, 'warm', 'en', { dpr: 2 });
      const unitData = await p.evaluate(() => {
        const sizes = [22, 24, 30];
        const cell = MS206._t && MS206._t.cell;
        if (!cell) return { missing: true };
        function baseStepCell(s) {
          const cx = s / 2, cy = s / 2, r = s * 0.3, INK = '#2b2740';
          return '<g><rect x="1" y="0" width="' + (s - 2) + '" height="' + s + '" rx="3" fill="#ffe4a4" stroke="#2b2740" stroke-width="2"/>' +
            '<path d="M' + (cx - r * .45) + ' ' + (cy + r) + ' q-' + (r * .3) + ' -' + (r * 1.1) + ' ' + (r * .2) + ' -' + (r * 1.8) + ' q' + (r * .8) + ' ' + (r * .3) + ' ' + (r * .4) + ' ' + (r * 1.8) + 'z" fill="' + INK + '"/>' +
            '<circle cx="' + (cx + r * .55) + '" cy="' + (cy - r * .95) + '" r="' + (r * .2) + '" fill="' + INK + '"/></g>';
        }
        const host = document.createElement('div');
        host.id = 'unitSheet';
        host.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;background:#fff;padding:12px;display:flex;flex-direction:column;gap:12px;';
        const rows = [
          { name: 'step', fn: s => cell(0, 0, s, s, 0) },
          { name: 'leaf', fn: s => cell(0, 0, s, s, 1) },
          { name: 'clip', fn: s => cell(0, 0, s, s, 2) },
          { name: 'baseStep', fn: s => baseStepCell(s) }
        ];
        const clipSws = [];
        for (const row of rows) {
          const rEl = document.createElement('div');
          rEl.style.cssText = 'display:flex;gap:16px;align-items:center;';
          for (const s of sizes) {
            const box = document.createElement('div');
            box.setAttribute('data-unit-id', row.name + '-' + s);
            box.setAttribute('data-unit-kind', row.name === 'baseStep' ? 'step' : row.name);
            box.style.cssText = 'width:' + s + 'px;height:' + s + 'px;line-height:0;';
            box.innerHTML = '<svg viewBox="0 0 ' + s + ' ' + s + '" width="' + s + '" height="' + s + '">' + row.fn(s) + '</svg>';
            rEl.appendChild(box);
            if (row.name === 'clip') {
              const sw = parseFloat(box.querySelector('.ms-clip').getAttribute('stroke-width'));
              clipSws.push({ size: s, sw });
            }
          }
          host.appendChild(rEl);
        }
        document.body.appendChild(host);
        const rects = [...host.querySelectorAll('[data-unit-id]')].map(el => {
          const r = el.getBoundingClientRect();
          return { id: el.getAttribute('data-unit-id'), kind: el.getAttribute('data-unit-kind'), x: r.x * 2, y: r.y * 2, w: r.width * 2, h: r.height * 2 };
        });
        const hb = host.getBoundingClientRect();
        return { rects, clipSws, hb: { x: hb.x, y: hb.y, width: hb.width, height: hb.height } };
      });
      if (unitData.missing) {
        ok(false, 'C MS206._t.cell exposed for unit art check');
      } else {
        const sheetPng = path.join(TMP, 'units-raw.png');
        await p.screenshot({ path: sheetPng });
        const res = pix('units', sheetPng, JSON.stringify(unitData.rects));

        for (const s of [22, 24, 30]) {
          const st = res['step-' + s];
          ok(st && st.toes === 4 && st.ballW > st.heelW && st.ok, 'C Step at ' + s + 'px has 4 separate toes and ball wider than heel', st);
          const bst = res['baseStep-' + s];
          ok(bst && !bst.ok && bst.toes !== 4, 'C live base Step at ' + s + 'px FAILS 4-toe test (proves gate catches bug)', bst);
          const lf = res['leaf-' + s];
          ok(lf && lf.ok, 'C Leaf at ' + s + 'px has blade + stem + vein', lf);
          const cl = res['clip-' + s];
          ok(cl && cl.ok, 'C Clip at ' + s + 'px has wire + open cream loops', cl);
        }
        for (const c of unitData.clipSws) {
          ok(c.sw >= 2, 'C Clip stroke-width >= 2 px at ' + c.size + 'px', c.sw);
        }

        if (SHOTS) {
          fs.mkdirSync(SHOTS, { recursive: true });
          cp.execFileSync('python3', ['-c',
            'import sys; from PIL import Image; im=Image.open(sys.argv[1]).crop((0,0,int(float(sys.argv[3])*2),int(float(sys.argv[4])*2))); ' +
            'im=im.resize((im.width*4, im.height*4), Image.NEAREST); im.save(sys.argv[2])',
            sheetPng, path.join(SHOTS, 'units-closeup.png'), String(unitData.hb.width), String(unitData.hb.height)
          ]);
        }
      }
      await ctx.close();
    }

    // ---------- D. Touch (320, 360, 390, 412 x warm/dark x en/es) + Layout ----------
    for (const w of [320, 360, 390, 412]) {
      for (const look of ['warm', 'dark']) {
        for (const lang of ['en', 'es']) {
          const C = w + ' ' + look + ' ' + lang;
          const { ctx, p } = await newPage(b, w, look, lang, { touch: true });
          ok(await openMeasure(p), 'E ' + C + ' opens Measure');

          const lay = await p.evaluate(() => {
            const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
            const btns = [...document.querySelectorAll('#games .ms-card button')].filter(b => {
              const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0;
            });
            const small = btns.filter(b => { const r = b.getBoundingClientRect(); return r.width < 43.5 || r.height < 43.5; }).map(b => ({ t: b.textContent.trim().slice(0, 20), w: Math.round(b.getBoundingClientRect().width), h: Math.round(b.getBoundingClientRect().height) }));
            const lvs = [...document.querySelectorAll('#games .ms-levels button')].map(b => {
              const r = b.getBoundingClientRect();
              const lab = b.querySelector('.ms-lv-lab');
              const lr = lab ? lab.getBoundingClientRect() : null;
              return { w: r.width, h: r.height, clipped: lr ? (lr.left < r.left - 1 || lr.right > r.right + 1) : false };
            });
            const hasLtt = /Look,\s*then\s*tap/i.test(document.querySelector('#games').innerText);
            return { overflow, small, lvs, hasLtt };
          });
          ok(!lay.overflow, 'G ' + C + ' no sideways scrolling');
          ok(lay.small.length === 0, 'G ' + C + ' no button under 44px', lay.small);
          ok(lay.lvs.length === 5 && lay.lvs.every(x => x.w >= 47.5 && x.h >= 64 && !x.clipped), 'G ' + C + ' level buttons >= 48px wide, >= 64px tall, unclipped', lay.lvs);
          ok(!lay.hasLtt, 'B ' + C + ' no "Look, then tap."');

          if (SHOTS && w === 320 && lang === 'en') {
            const lvEl = await p.$('#games .ms-levels');
            if (lvEl) await lvEl.screenshot({ path: path.join(SHOTS, 'level-row-320-' + look + '.png') });
          }
          if (SHOTS && w === 390 && look === 'dark' && lang === 'en') {
            await p.click('#games [data-ms="lv"][data-v="3"]');
            await p.waitForTimeout(200);
            await p.screenshot({ path: path.join(SHOTS, 'l3-lay-390-dark.png'), fullPage: true });
          }

          for (let lv = 1; lv <= 5; lv++) {
            const r = await solveLevel(p, lv, true);
            ok(r.solved && r.hitOk, 'E ' + C + ' L' + lv + ' solved by real touch taps', r);
          }
          ok(p._errs.length === 0 && p._out.length === 0 && p._nonGet.length === 0, 'E ' + C + ' 0 errors/outside/non-GET');
          await ctx.close();
        }
      }
    }

    // ---------- E. Real-Pixel Contrast >= 4.5:1 at 320, 390, 1280 x warm/dark ----------
    for (const w of [320, 390, 1280]) {
      for (const look of ['warm', 'dark']) {
        const C = w + ' ' + look;
        const { ctx, p } = await newPage(b, w, look, 'en', { dpr: 2 });
        await openMeasure(p);
        await p.click('#games [data-ms="lv"][data-v="3"]');
        await p.waitForTimeout(200);
        const tray = await p.$('#games [data-ms="tray"]');
        if (tray) { await tray.click(); await p.waitForTimeout(250); }

        const png = path.join(TMP, 'cr-' + w + '-' + look + '.png');
        await p.screenshot({ path: png, fullPage: true });
        const boxes = await p.evaluate(() => {
          const out = [];
          const dpr = window.devicePixelRatio || 2;
          const add = (name, el) => {
            if (!el) return;
            const r = el.getBoundingClientRect();
            if (r.width < 2 || r.height < 2) return;
            out.push({ name, x: (r.x + window.scrollX) * dpr, y: (r.y + window.scrollY) * dpr, w: r.width * dpr, h: r.height * dpr });
          };
          document.querySelectorAll('#games .ms-levels button').forEach((bt, i) => {
            const lit = bt.classList.contains('p') ? 'lit' : 'unlit';
            add('lv' + (i + 1) + '-lab-' + lit, bt.querySelector('.ms-lv-lab'));
            add('lv' + (i + 1) + '-num-' + lit, bt.querySelector('.ms-lv-n'));
          });
          add('prompt', document.querySelector('#games .ms-prompt span'));
          add('undo', document.querySelector('#games [data-ms="undo"]'));
          add('back', document.querySelector('#games [data-ms="back"]'));
          return out;
        });
        if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); fs.copyFileSync(png, path.join(SHOTS, 'contrast-l3-placed-' + w + '-' + look + '.png')); }
        const crs = pix('contrast', png, JSON.stringify(boxes));
        for (const item of crs) {
          ok(item.ratio >= 4.5, 'F ' + C + ' contrast >= 4.5:1 on ' + item.name, item);
        }
        await ctx.close();
      }
    }

    // ---------- F. Storage Byte-Identical on Leave & Reload Across Every Level ----------
    {
      const { ctx, p } = await newPage(b, 390, 'warm', 'en');
      await openMeasure(p);
      // The app itself stamps lamp_companion@<kid> lastSeen/hiddenAt with the current time on every page load (Home included,
      // and on base c7ae5cd too). Those two clock fields are masked; every other byte of every key must stay identical.
      const snapLS = (mask) => p.evaluate((mask) => {
        const o = {};
        for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); let v = localStorage.getItem(k);
          if (mask && /^lamp_companion@/.test(k)) v = v.replace(/"(lastSeen|hiddenAt)":\d+/g, '"$1":T');
          o[k] = v; }
        return JSON.stringify(Object.keys(o).sort().map(k => [k, o[k]]));
      }, mask);
      const keyDiff = (a, c) => { try { const ma = Object.fromEntries(JSON.parse(a)), mc = Object.fromEntries(JSON.parse(c)); return [...new Set([...Object.keys(ma), ...Object.keys(mc)])].filter(k => ma[k] !== mc[k]).join(','); } catch (e) { return 'parse'; } };
      const before = await snapLS(true); const beforeRaw = await snapLS(false);
      for (let lv = 1; lv <= 5; lv++) {
        await p.click('#games [data-ms="lv"][data-v="' + lv + '"]');
        await p.waitForTimeout(150);
        await p.reload({ waitUntil: 'domcontentloaded' });
        await p.waitForFunction(() => typeof pOpen71 === 'function', { timeout: 30000 });
        await p.waitForTimeout(800);
        const after = await snapLS(true); const afterRaw = await snapLS(false); if (beforeRaw !== afterRaw) console.log('STORAGE_RAW L' + lv + ' differs only in: ' + keyDiff(beforeRaw, afterRaw) + (before === after ? ' (clock fields only)' : ''));
        let diff = '';
        if (before !== after) { try { const a = JSON.parse(before), c = JSON.parse(after); const ma = Object.fromEntries(a), mc = Object.fromEntries(c); const ks = [...new Set([...Object.keys(ma), ...Object.keys(mc)])].filter(k => ma[k] !== mc[k]); diff = JSON.stringify(ks.map(k => [k, String(ma[k]).slice(0, 60), String(mc[k]).slice(0, 60)])); } catch (e) { diff = 'parse'; } }
        ok(before === after, 'H storage identical (lamp clock fields masked) after leave+reload on L' + lv, keyDiff(before, after));
        await openMeasure(p);
      }
      // Control: reload on Home without Measure, same comparison, to tell app-wide load writes from Measure writes
      // Measure play itself writes nothing: snapshot before and after playing on each level, no reload
      await openMeasure(p);
      const pBefore = await snapLS(false);
      for (let lv = 1; lv <= 5; lv++) { await p.click('#games [data-ms="lv"][data-v="' + lv + '"]'); await p.waitForTimeout(200); }
      const pAfter = await snapLS(false);
      ok(pBefore === pAfter, 'H Measure writes nothing while playing all 5 levels (raw bytes)', keyDiff(pBefore, pAfter));
      await p.evaluate(() => show('hub')); await p.waitForTimeout(400);
      const cBefore = await snapLS();
      await p.reload({ waitUntil: 'domcontentloaded' });
      await p.waitForFunction(() => typeof pOpen71 === 'function', { timeout: 30000 });
      await p.waitForTimeout(800);
      const cAfter = await snapLS();
      let cdiff = '';
      if (cBefore !== cAfter) { try { const a = JSON.parse(cBefore), c = JSON.parse(cAfter); const ma = Object.fromEntries(a), mc = Object.fromEntries(c); const ks = [...new Set([...Object.keys(ma), ...Object.keys(mc)])].filter(k => ma[k] !== mc[k]); cdiff = JSON.stringify(ks.map(k => [k, String(ma[k]).slice(0, 60), String(mc[k]).slice(0, 60)])); } catch (e) { cdiff = 'parse'; } }
      console.log('STORAGE_CONTROL home reload identical=' + (cBefore === cAfter) + ' ' + cdiff);
      await ctx.close();
    }

    // ---------- G. Offline Fresh & Upgrade ----------
    {
      const { ctx, p } = await newPage(b, 390, 'warm', 'en', { sw: true });
      const swReady = await p.evaluate(async () => {
        if (!('serviceWorker' in navigator)) return false;
        const reg = await navigator.serviceWorker.ready;
        const keys = await caches.keys();
        return { active: !!(reg && reg.active), keys };
      });
      ok(swReady && swReady.active && swReady.keys.includes('lamplight-v204r56'), 'H SW active with lamplight-v204r56', swReady);
      await ctx.setOffline(true);
      await p.reload({ waitUntil: 'domcontentloaded' });
      await p.waitForFunction(() => typeof pOpen71 === 'function', { timeout: 20000 });
      await p.waitForTimeout(1000);
      const openedOff = await openMeasure(p);
      ok(openedOff, 'H Measure opens offline');
      await p.click('#games [data-ms="lv"][data-v="3"]');
      await p.waitForTimeout(200);
      const hasTrayOff = await p.evaluate(() => !!document.querySelector('#games [data-ms="tray"]'));
      ok(hasTrayOff, 'H Measure L3 Lay works offline');
      ok(p._errs.length === 0, 'H 0 page errors offline', p._errs);
      await ctx.close();
    }
    // ---------- P. r56 Level 3 laying prompt (Ignacio 2026-12-18 5:22 PM MT: fix the prompt; keep "Which row is laid right?") ----------
    {
      ok(!/Edge to edge/.test(mSrc), 'P measure.js no longer has "Edge to edge"');
      ok(/'Put them in a row\.'/.test(mSrc), 'P measure.js has "Put them in a row."');
      ok(/'Which row is laid right\?'/.test(mSrc), 'P measure.js keeps "Which row is laid right?"');
      const rd = () => ({
        lv: MS206.s.lv, step: MS206.s.it.step, n: MS206.s.it.n, placed: MS206.s.it.placed || 0, phase: MS206.s.phase,
        ic: (document.querySelector('#games .ms-prompt .ms-ic') || { getAttribute: () => '' }).getAttribute('data-ms-ic'),
        txt: ((document.querySelector('#games .ms-prompt span') || {}).textContent || '').trim()
      });
      for (const w of [320, 390]) {
        const { ctx, p } = await newPage(b, w, 'warm', 'en', { touch: true });
        ok(await openMeasure(p), 'P' + w + ' Measure opens');
        for (const st of [1, 2, 3, 4]) {
          const how = st === 1 ? 'tap' : 'drag';
          await p.evaluate((st) => { MS206.s.lad[3] = { step: st, run: 0, items: 0, miss: 0 }; document.querySelector('#games [data-ms="lv"][data-v="3"]').click(); }, st);
          await p.waitForTimeout(300);
          const a = await p.evaluate(rd);
          ok(a.lv === 3 && a.step === st && a.placed === 0 && a.ic === 'lay' && a.txt === 'Put them in a row.', 'P' + w + ' L3 step ' + st + ' (' + how + ') before first unit: lay icon + "Put them in a row."', a);
          const tb = await p.$('#games [data-ms="tray"]');
          if (tb) { const bb = await tb.boundingBox(); if (bb) { await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.waitForTimeout(300); } }
          const m = await p.evaluate(rd);
          ok(m.placed === 1 && m.placed < m.n && m.ic === 'lay' && m.txt === 'Put them in a row.', 'P' + w + ' L3 step ' + st + ' (' + how + ') mid-lay after 1 placed: lay icon + "Put them in a row."', m);
          let guard = 0;
          while (guard++ < 8) {
            const t2 = await p.$('#games [data-ms="tray"]');
            if (!t2) break;
            const bb2 = await t2.boundingBox();
            if (!bb2) break;
            await p.touchscreen.tap(bb2.x + bb2.width / 2, bb2.y + bb2.height / 2);
            await p.waitForTimeout(250);
          }
          await p.waitForFunction(() => MS206.s && MS206.s.it && !MS206.s.it.counting && document.querySelector('#games [data-ms="num"]'), { timeout: 8000 }).catch(() => {});
          const f = await p.evaluate(rd);
          ok(f.placed >= f.n && f.ic === 'count' && f.txt === 'How long?', 'P' + w + ' L3 step ' + st + ' (' + how + ') row full: count icon + "How long?"', f);
        }
        await ctx.close();
      }
    }

  } finally {
    await b.close();
    fs.rmSync(TMP, { recursive: true, force: true });
  }

  const total = pass + fail;
  ok(total >= MIN, 'MIN checks ran (' + total + ' >= ' + MIN + ')');
  console.log('MEASURE_CLEAN_V214: pass=' + pass + ' fail=' + fail + ' total=' + (pass + fail));
  if (fails.length) {
    console.log('FAILS:\n' + fails.map(x => '  - ' + x).join('\n'));
  }
  process.exit(fail > 0 ? 1 : 0);
})();

#!/usr/bin/env node
/* Gate: grownups-help-v217.js
   Usage: GH_BASE=http://127.0.0.1:PORT GH_TREE=<dir> [GH_MIN_CHECKS=n] [GH_SHOTS=dir] node gates/grownups-help-v217.js */

const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const cp = require('child_process');

const BASE = process.env.GH_BASE || 'http://127.0.0.1:9877';
const TREE = path.resolve(process.env.GH_TREE || path.join(__dirname, '..'));
const MIN = +(process.env.GH_MIN_CHECKS || 300);
const SHOTS = process.env.GH_SHOTS || '';
const WIDTHS = [[320, 568], [390, 844], [1280, 800]];
const THEMES = ['warm', 'dark', 'contrast']; // warm, Night (dark), High contrast
const NEED = 4.5;

let pass = 0, fail = 0;
const fails = [];
function ok(cond, name, detail) {
  if (cond) pass++;
  else {
    fail++;
    fails.push(name + (detail !== undefined ? ' :: ' + String(detail).slice(0, 200) : ''));
  }
}

function decodePng(buf) {
  let pos = 8, w = 0, h = 0, ct = 0;
  const idat = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString('ascii', pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + len);
    pos += 12 + len;
    if (type === 'IHDR') {
      w = data.readUInt32BE(0);
      h = data.readUInt32BE(4);
      ct = data[9];
    } else if (type === 'IDAT') {
      idat.push(data);
    } else if (type === 'IEND') break;
  }
  const bpp = ct === 6 ? 4 : ct === 2 ? 3 : 4;
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = w * bpp;
  const out = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)];
    const srcOff = y * (stride + 1) + 1;
    const dstOff = y * stride;
    for (let x = 0; x < stride; x++) {
      const v = raw[srcOff + x];
      const a = x >= bpp ? out[dstOff + x - bpp] : 0;
      const b = y > 0 ? out[dstOff - stride + x] : 0;
      const c = (x >= bpp && y > 0) ? out[dstOff - stride + x - bpp] : 0;
      let val;
      if (f === 0) val = v;
      else if (f === 1) val = (v + a) & 255;
      else if (f === 2) val = (v + b) & 255;
      else if (f === 3) val = (v + ((a + b) >> 1)) & 255;
      else {
        const p = a + b - c;
        const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
        const pr = (pa <= pb && pa <= pc) ? a : (pb <= pc ? b : c);
        val = (v + pr) & 255;
      }
      out[dstOff + x] = val;
    }
  }
  return { w, h, bpp, data: out };
}

function srgbLin(c) {
  c = c / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}
function lum(r, g, b) {
  return 0.2126 * srgbLin(r) + 0.7152 * srgbLin(g) + 0.0722 * srgbLin(b);
}
function ratio(l1, l2) {
  const hi = Math.max(l1, l2), lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}
function parseRgb(str) {
  const m = /rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i.exec(str || '');
  return m ? [+m[1], +m[2], +m[3]] : null;
}

function checkContrastFromPng(png, boxes) {
  const bad = [];
  let checked = 0;
  for (const box of boxes) {
    const fg = parseRgb(box.color);
    if (!fg) continue;
    const fgL = lum(fg[0], fg[1], fg[2]);
    const x0 = Math.max(0, Math.floor(box.x));
    const y0 = Math.max(0, Math.floor(box.y));
    const x1 = Math.min(png.w - 1, Math.ceil(box.x + box.w));
    const y1 = Math.min(png.h - 1, Math.ceil(box.y + box.h));
    if (x1 <= x0 || y1 <= y0) continue;
    const bgSamples = [];
    function sample(px, py) {
      if (px < 0 || py < 0 || px >= png.w || py >= png.h) return;
      const idx = (py * png.w + px) * png.bpp;
      const r = png.data[idx], g = png.data[idx + 1], b = png.data[idx + 2];
      bgSamples.push([r, g, b, lum(r, g, b)]);
    }
    const stepX = Math.max(1, Math.floor((x1 - x0) / 12));
    for (let x = x0; x <= x1; x += stepX) {
      sample(x, Math.max(0, y0 - 1));
      sample(x, Math.min(png.h - 1, y1 + 1));
    }
    const stepY = Math.max(1, Math.floor((y1 - y0) / 6));
    for (let y = y0; y <= y1; y += stepY) {
      sample(Math.max(0, x0 - 1), y);
      sample(Math.min(png.w - 1, x1 + 1), y);
    }
    if (!bgSamples.length) continue;
    bgSamples.sort((a, b) => a[3] - b[3]);
    const med = bgSamples[Math.floor(bgSamples.length / 2)];
    const cr = ratio(fgL, med[3]);
    checked++;
    if (cr < NEED) {
      bad.push({ text: box.text, ratio: +cr.toFixed(2), fg: box.color, bg: 'rgb(' + med[0] + ',' + med[1] + ',' + med[2] + ')' });
    }
  }
  return { checked, bad };
}

async function collectTextBoxes(page, sel) {
  return page.evaluate((selector) => {
    const boxes = [];
    function hidden(el) {
      if (!el) return true;
      if (el.closest('[hidden], .hidden, [aria-hidden="true"]')) return true;
      let d = el.closest('details');
      while (d) {
        if (!d.open && !el.closest('summary')) return true;
        d = d.parentElement ? d.parentElement.closest('details') : null;
      }
      let n = el;
      while (n && n.nodeType === 1) {
        const cs = getComputedStyle(n);
        if (!cs || cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return true;
        n = n.parentElement;
      }
      return false;
    }
    const roots = [...document.querySelectorAll(selector)];
    for (const r of roots) {
      if (!r || hidden(r)) continue;
      const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT, null);
      let node;
      while ((node = w.nextNode())) {
        const txt = String(node.nodeValue || '').replace(/\s+/g, ' ').trim();
        if (!txt) continue;
        const el = node.parentElement;
        if (!el || ['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'OPTION'].includes(el.tagName)) continue;
        if (hidden(el)) continue;
        const cs = getComputedStyle(el);
        const range = document.createRange();
        range.selectNodeContents(node);
        const rects = [...range.getClientRects()];
        const sx = window.scrollX || 0, sy = window.scrollY || 0;
        for (const rc of rects) {
          if (rc.width < 2 || rc.height < 2) continue;
          boxes.push({
            text: txt.slice(0, 60),
            color: cs.color,
            x: rc.left + sx,
            y: rc.top + sy,
            w: rc.width,
            h: rc.height
          });
        }
      }
    }
    return boxes;
  }, sel);
}

(async () => {
  if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

  // 1. Static checks on TREE
  const swPath = path.join(TREE, 'sw.js');
  const sw = fs.existsSync(swPath) ? fs.readFileSync(swPath, 'utf8') : '';
  ok(/const C='lamplight-v204r80'/.test(sw), 'S sw.js cache is lamplight-v204r80', (sw.match(/const C='[^']+'/) || [])[0]);
  ok(/'grownups-help-v217\.js'/.test(sw), 'S sw.js precaches grownups-help-v217.js');

  const idxPath = path.join(TREE, 'index.html');
  const idx = fs.existsSync(idxPath) ? fs.readFileSync(idxPath, 'utf8') : '';
  ok(idx.includes('<script src="grownups-help-v217.js"><\/script>'), 'S index.html loads grownups-help-v217.js');

  const nf = path.join(TREE, 'grownups-help-v217.js');
  const hasNf = fs.existsSync(nf);
  ok(hasNf, 'S grownups-help-v217.js exists');
  if (hasNf) {
    let parseOk = true;
    try { cp.execSync('node --check ' + JSON.stringify(nf)); } catch (e) { parseOk = false; }
    ok(parseOk, 'S grownups-help-v217.js passes node --check');
    const src = fs.readFileSync(nf, 'utf8');
    const noComments = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
    ok(!/(?:^|[;{\n])\s*(?:let|const|class)\s+[A-Za-z_$]/m.test(noComments), 'S ES5 no let/const/class');
    ok(!/=>/.test(noComments), 'S ES5 no arrow functions');
    ok(noComments.indexOf('\x60') < 0, 'S ES5 no template literals');
  }

  for (const mf of ['offline.json', 'offline-opus.json']) {
    const mp = path.join(TREE, mf);
    const raw = fs.existsSync(mp) ? fs.readFileSync(mp, 'utf8') : '';
    ok(raw.includes('grownups-help-v217.js'), 'S ' + mf + ' lists grownups-help-v217.js');
    ok(!raw.includes('es-drafts-grownups-help.json'), 'S ' + mf + ' excludes es-drafts-grownups-help.json');
    if (mf === 'offline.json' && raw) {
      const obj = JSON.parse(raw);
      const files = Array.isArray(obj) ? obj : (obj.files || []);
      let total = 0, missing = 0;
      for (const item of files) {
        const p = typeof item === 'string' ? item : (Array.isArray(item) ? item[0] : (item.p || item.path));
        if (!p) continue;
        if (p === './' || p === '.') { total += Array.isArray(item) ? item[1] : 0; continue; }
        try { total += fs.statSync(path.join(TREE, p)).size; } catch (e) { missing++; }
      }
      const declared = Array.isArray(obj) ? 0 : (obj.bytes || 0);
      ok(files.length > 100 && missing === 0 && total > 1000000 && total < 20971520 && declared === total, 'S offline.json payload < 20MiB (' + total + ' B, declared ' + declared + ', files ' + files.length + ', missing ' + missing + ')', total);
    }
  }

  const esDraftPath = path.join(TREE, 'es-drafts-grownups-help.json');
  let esDraftOk = false;
  if (fs.existsSync(esDraftPath)) {
    try { const d = JSON.parse(fs.readFileSync(esDraftPath, 'utf8')); esDraftOk = Object.keys(d).length >= 10; } catch (e) {}
  }
  ok(esDraftOk, 'S es-drafts-grownups-help.json exists and valid');

  // 2. Browser checks
  let baseHasNorma = false;
  const browser = await chromium.launch({
    executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--disable-dev-shm-usage']
  });

  const pageErrors = [];
  const outsideReqs = [];
  const baseOrigin = new URL(BASE).origin;

  for (const [w, h] of WIDTHS) {
    for (const theme of THEMES) {
      const tag = w + '-' + theme;
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block' });
      const page = await ctx.newPage();
      page.on('pageerror', (e) => pageErrors.push(tag + ': ' + e.message));
      page.on('request', (req) => {
        const u = req.url();
        if (/^https?:\/\//i.test(u) && !u.startsWith(baseOrigin)) outsideReqs.push(tag + ': ' + u);
      });
      await page.addInitScript((th) => {
        try { localStorage.setItem('lamp_look', JSON.stringify({ theme: th, fs: 1.6 })); } catch (e) {}
        try { localStorage.setItem('lamp_theme', th); localStorage.setItem('lamp_tour148', '1'); } catch (e) {}
      }, theme);

      await page.goto(BASE + '/', { waitUntil: 'load' });
      await page.waitForTimeout(700);
      await page.evaluate((th) => {
        if (typeof setTheme === 'function') setTheme(th);
        else { document.documentElement.dataset.theme = th; document.body.dataset.theme = th; }
      }, theme);
      await page.waitForTimeout(300);

      const homeInfo = await page.evaluate(() => {
        const navBtn = document.querySelector('header nav button[data-gh217-nav]');
        const navRect = navBtn ? navBtn.getBoundingClientRect() : null;
        const printBtn = document.querySelector('#hub .hubgrid.small button[data-gh217-print]');
        const helpBtns = [...document.querySelectorAll('#hub button[onclick*="show(\'about\')"], #hub button[onclick*="show(\\"about\\")"]')];
        const scrollOverflow = document.documentElement.scrollWidth > window.innerWidth + 1;
        return {
          hasNavBtn: !!navBtn,
          navText: navBtn ? navBtn.textContent.replace(/\s+/g, ' ').trim() : '',
          navHasSvg: !!(navBtn && navBtn.querySelector('svg')),
          navFits: !!(navRect && navRect.width > 40 && navRect.height >= 44 && navRect.right <= window.innerWidth + 1),
          hasPrintBtn: !!printBtn,
          printText: printBtn ? printBtn.textContent.replace(/\s+/g, ' ').trim() : '',
          printHasSvg: !!(printBtn && printBtn.querySelector('svg')),
          helpBtnCount: helpBtns.length,
          scrollOverflow
        };
      });

      ok(homeInfo.hasNavBtn && /Grown-ups\s*\/\s*Help/i.test(homeInfo.navText), 'H[' + tag + '] Grown-ups / Help nav button', homeInfo.navText);
      ok(homeInfo.navHasSvg && homeInfo.navFits, 'H[' + tag + '] nav button has SVG and fits viewport', JSON.stringify(homeInfo));
      ok(homeInfo.hasPrintBtn && homeInfo.printText === 'Printed pages' && homeInfo.printHasSvg, 'H[' + tag + '] Printed pages button with SVG in Help spot', JSON.stringify(homeInfo));
      ok(homeInfo.helpBtnCount === 0, 'H[' + tag + '] no separate Help button on Home', homeInfo.helpBtnCount);
      ok(!homeInfo.scrollOverflow, 'H[' + tag + '] Home no sideways scroll');

      const tileInfo = await page.evaluate(() => {
        const small = document.querySelector('#hub .hubgrid.small');
        const tiles = small ? [...small.querySelectorAll('button.hubtile')] : [];
        const labels = tiles.map(t => t.textContent.replace(/\s+/g, ' ').trim());
        const story = tiles.find(t => t.getAttribute('data-gh217-storyprint'));
        const np = tiles.find(t => t.getAttribute('data-gh217-print'));
        const idx = np ? tiles.indexOf(np) : -1;
        return {
          labels,
          storyPrintTiles: tiles.filter(t => { const o = t.getAttribute('onclick') || ''; const x = t.textContent.replace(/\s+/g, ' ').trim(); return t.hasAttribute('data-gh217-storyprint') || ((o === "show('lib')" || o === 'show("lib")') && /print/i.test(x)); }).length,
          storyLabel: story ? story.textContent.replace(/\s+/g, ' ').trim() : '',
          storyOn: story ? story.getAttribute('onclick') : '',
          newIdx: idx,
          lastIsNew: idx >= 0 && idx === tiles.length - 1,
          newPlate: !!(np && np.querySelector('svg .art-plate63')),
          othersPlates: tiles.filter(t => t !== np && t.querySelector('svg .art-plate63')).length,
          others: tiles.filter(t => t !== np).length,
          barePrint: labels.filter(l => l === 'Print').length
        };
      });
      ok(tileInfo.storyPrintTiles === 0 && !tileInfo.labels.some(l => /^Print( stories| pages)?$/i.test(l)), 'H[' + tag + '] story-print tile (Print stories) removed from Home Grown-ups / Help grid', JSON.stringify(tileInfo));
      ok(tileInfo.newPlate && tileInfo.othersPlates === tileInfo.others, 'H[' + tag + '] Printed pages icon has the round badge plate like the other tiles', JSON.stringify(tileInfo));
      ok(tileInfo.barePrint === 0 && tileInfo.lastIsNew, 'H[' + tag + '] no bare Print label; new tile sits in Help spot (last)', JSON.stringify(tileInfo));

      const homeShot = await page.screenshot({ fullPage: true });
      const homePng = decodePng(homeShot);
      const homeBoxes = await collectTextBoxes(page, 'header nav, #hub .hubgrid.small');
      const homeC = checkContrastFromPng(homePng, homeBoxes);
      ok(homeC.checked >= 4 && homeC.bad.length === 0, 'H[' + tag + '] Home nav & tiles contrast >=4.5:1 (' + homeC.checked + ' boxes)', JSON.stringify(homeC.bad.slice(0, 3)));

      if (SHOTS && ((w === 390 && (theme === 'warm' || theme === 'dark')) || (w === 320 && theme === 'warm'))) {
        fs.writeFileSync(path.join(SHOTS, 'home-after-' + w + '-' + theme + '.png'), homeShot);
        if (w === 390 && theme === 'warm') fs.writeFileSync(path.join(SHOTS, 'home-r65-390-warm.png'), homeShot);
      }

      if ((w === 390 && theme === 'warm') || (w === 320 && theme === 'dark')) {
        if (homeInfo.hasPrintBtn) {
          await page.click('#hub .hubgrid.small button[data-gh217-print]');
          await page.waitForTimeout(350);
          const prInfo = await page.evaluate(() => {
            const sec = document.getElementById('printables');
            const tiles = sec ? sec.querySelectorAll('.print133-hub .hubtile, [data-print-id]').length : 0;
            return {
              visible: !!(sec && !sec.classList.contains('hidden')),
              tiles,
              scrollOverflow: document.documentElement.scrollWidth > window.innerWidth + 1
            };
          });
          ok(prInfo.visible && prInfo.tiles >= 5, 'P[' + tag + '] Print button opens Printables with >=5 tiles', JSON.stringify(prInfo));
          ok(!prInfo.scrollOverflow, 'P[' + tag + '] Printables no sideways scroll');
          if (SHOTS && w === 390 && theme === 'warm') {
            await page.screenshot({ path: path.join(SHOTS, 'printables-after-390-warm.png'), fullPage: true });
          }
        } else {
          ok(false, 'P[' + tag + '] Print button opens Printables with >=5 tiles', 'missing print button');
          ok(false, 'P[' + tag + '] Printables no sideways scroll', 'missing print button');
        }
      }

      // r65: Story library print tip (every width/theme)
      {
        await page.evaluate(() => show('hub'));
        await page.waitForTimeout(250);
        const libBtn = await page.$('header nav button[onclick="show(\'lib\')"]');
        if (libBtn) await libBtn.click(); else await page.evaluate(() => show('lib'));
        await page.waitForTimeout(400);
        const li = await page.evaluate(() => {
          const lib = document.getElementById('lib');
          const tips = [...lib.querySelectorAll('[data-gh217-libtip]')];
          const tip = tips[0];
          const h2 = lib.querySelector(':scope > .card h2');
          const vis = [...document.querySelectorAll('main section')].filter(x => !x.classList.contains('hidden')).map(x => x.id);
          const r = tip ? tip.getBoundingClientRect() : null;
          return {
            vis,
            n: tips.length,
            text: tip ? tip.textContent.trim() : '',
            shown: !!(tip && r.width > 0 && r.height > 0 && getComputedStyle(tip).visibility !== 'hidden'),
            afterHeading: !!(tip && h2 && tip.previousElementSibling === h2),
            inTop: !!(r && r.top < window.innerHeight),
            right: r ? Math.round(r.right) : -1,
            note: !!document.getElementById('printnote'),
            look: document.documentElement.dataset.lookTheme || '',
            scrollOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            scrollW: document.documentElement.scrollWidth
          };
        });
        ok(li.vis.includes('lib') && !li.vis.includes('hub') && !li.vis.includes('adults'), 'L[' + tag + '] Library nav opens the Story library', JSON.stringify(li.vis));
        ok(li.n === 1 && li.shown && li.text === 'Tap Print on any story to print a one-page sheet from this device.', 'L[' + tag + '] Story library shows the one-line print tip once', JSON.stringify(li));
        ok(li.afterHeading && li.inTop && !li.note, 'L[' + tag + '] tip sits right under the Story library heading, no print-mode note', JSON.stringify(li));
        ok(li.look === theme, 'L[' + tag + '] theme applied (' + li.look + ')');
        ok(!li.scrollOverflow && li.right <= w + 1, 'L[' + tag + '] Story library no sideways scroll', JSON.stringify(li));
        // re-render keeps exactly one tip
        await page.evaluate(() => { renderLib(); renderLib(); });
        await page.waitForTimeout(200);
        const again = await page.evaluate(() => document.querySelectorAll('#lib [data-gh217-libtip]').length);
        ok(again === 1, 'L[' + tag + '] tip not duplicated after re-rendering the Library (' + again + ')');
        const libShot = await page.screenshot({ fullPage: true });
        const libPng = decodePng(libShot);
        const libBoxes = await collectTextBoxes(page, '#lib > .card');
        const libC = checkContrastFromPng(libPng, libBoxes);
        ok(libC.checked >= 5 && libC.bad.length === 0, 'L[' + tag + '] Story library top card & tip contrast >=4.5:1 (' + libC.checked + ' boxes)', JSON.stringify(libC.bad.slice(0, 3)));
        if (SHOTS && w === 390 && theme === 'warm') fs.writeFileSync(path.join(SHOTS, 'lib-r65-390-warm.png'), libShot);
        if (SHOTS && w === 320 && theme === 'contrast') fs.writeFileSync(path.join(SHOTS, 'lib-r65-320-contrast.png'), libShot);
        if (SHOTS && w === 390 && theme === 'dark') fs.writeFileSync(path.join(SHOTS, 'lib-r65-390-dark.png'), libShot);

        // PRINTMODE set: old print-mode note shows, our tip does not stack on it
        await page.evaluate(() => { PRINTMODE = 1; renderLib(); });
        await page.waitForTimeout(200);
        const pm = await page.evaluate(() => ({
          note: !!document.getElementById('printnote'),
          tips: document.querySelectorAll('#lib [data-gh217-libtip]').length
        }));
        ok(pm.note && pm.tips === 0, 'L[' + tag + '] PRINTMODE: print-mode note shown, tip not duplicated', JSON.stringify(pm));
        await page.evaluate(() => { PRINTMODE = 0; renderLib(); });
        await page.waitForTimeout(200);
        const pm2 = await page.evaluate(() => ({
          note: !!document.getElementById('printnote'),
          tips: document.querySelectorAll('#lib [data-gh217-libtip]').length
        }));
        ok(!pm2.note && pm2.tips === 1, 'L[' + tag + '] leaving PRINTMODE brings back exactly one tip', JSON.stringify(pm2));

        if (w === 390 && theme === 'warm') {
          // LANG is a const fixed at load: switch to Spanish the way the app does (device language + reload)
          await page.evaluate(() => { localStorage.setItem('lamp_lang_device', 'es'); });
          await page.reload();
          await page.waitForFunction(() => typeof show === 'function', { timeout: 30000 });
          await page.waitForTimeout(1200);
          await page.evaluate(() => show('lib'));
          await page.waitForTimeout(400);
          const es = await page.evaluate(() => {
            const t = document.querySelector('#lib [data-gh217-libtip]');
            return { lang: typeof LANG !== 'undefined' ? LANG : '', txt: t ? t.textContent.trim() : '', n: document.querySelectorAll('#lib [data-gh217-libtip]').length,
              overflow: document.documentElement.scrollWidth > window.innerWidth + 1 };
          });
          ok(es.lang === 'es' && es.n === 1 && es.txt === 'Toca Imprimir en cualquier cuento para imprimir una hoja de una p\u00e1gina desde este dispositivo.' && !es.overflow, 'L Spanish Story library tip text (once, no sideways scroll)', JSON.stringify(es));
          await page.evaluate(() => { localStorage.removeItem('lamp_lang_device'); });
          await page.reload();
          await page.waitForFunction(() => typeof show === 'function', { timeout: 30000 });
          await page.waitForTimeout(1000);
        }
        await page.evaluate(() => show('hub'));
        await page.waitForTimeout(300);
      }

      if (w === 390 && theme === 'warm') {
        await page.evaluate(() => show('about'));
        await page.waitForTimeout(250);
        const redir = await page.evaluate(() => ({
          adultsVis: !document.getElementById('adults').classList.contains('hidden'),
          aboutHidden: document.getElementById('about').classList.contains('hidden')
        }));
        ok(redir.adultsVis && redir.aboutHidden, 'R show("about") redirects cleanly to #adults', JSON.stringify(redir));
      }

      if (homeInfo.hasNavBtn) {
        await page.click('header nav button[data-gh217-nav]');
      } else {
        await page.evaluate(() => show('adults'));
      }
      await page.waitForTimeout(400);

      const guClosed = await page.evaluate(() => {
        const sec = document.getElementById('adults');
        const guide = sec.querySelector('[data-gh217-guide]');
        const items = guide ? [...guide.querySelectorAll('.gh217-guide-item p')].map(p => p.textContent.trim()) : [];
        const maxLen = items.reduce((m, s) => Math.max(m, s.length), 0);
        const move = sec.querySelector('[data-gh217-move]');
        const credBtn = sec.querySelector('[data-gh217-credits-btn]');
        const credPanel = document.getElementById('gh217CreditsPanel');
        const helpInGrid = sec.querySelectorAll('.hubgrid button[onclick*="show(\'about\')"]').length;
        const printInGrid = !!sec.querySelector('.hubgrid button[data-gh217-print]');
        const storyPrintInAdults = [...sec.querySelectorAll('button')].filter(t => { const o = t.getAttribute('onclick') || ''; const x = t.textContent.replace(/\s+/g, ' ').trim(); return t.hasAttribute('data-gh217-storyprint') || ((o === "show('lib')" || o === 'show("lib")') && /print/i.test(x)) || /^Print stories$/i.test(x); }).length;
        const printStoriesAnywhere = /Print stories/i.test(document.body.innerText || '');
        return {
          visible: !sec.classList.contains('hidden'),
          h2: (sec.querySelector('h2') || {}).textContent || '',
          guideItems: items.length,
          maxGuideParaLen: maxLen,
          hasMove: !!move,
          hasCredBtn: !!credBtn,
          credHidden: !!(credPanel && credPanel.hidden),
          helpInGrid,
          printInGrid,
          storyPrintInAdults,
          printStoriesAnywhere,
          hasGrid: !!sec.querySelector('.hubgrid'),
          scrollOverflow: document.documentElement.scrollWidth > window.innerWidth + 1
        };
      });

      ok(guClosed.visible && /Grown-ups\s*\/\s*Help/i.test(homeInfo.navText), 'G[' + tag + '] Grown-ups / Help screen visible', guClosed.h2);
      ok(guClosed.guideItems === 4 && guClosed.maxGuideParaLen <= 220, 'G[' + tag + '] Quick guide 4 concise blocks', JSON.stringify(guClosed));
      ok(guClosed.hasMove, 'G[' + tag + '] Backups & moving devices card present');
      const tidy = await page.evaluate(() => {
        const sec = document.getElementById('adults');
        const guide = sec.querySelector('[data-gh217-guide]');
        const gt = guide ? guide.innerText : '';
        const seed = sec.querySelector('[data-seed145]');
        const sky = sec.querySelector('[data-skyhelp112]');
        const vis = el => el && getComputedStyle(el).display !== 'none';
        const saveBtn = [...sec.querySelectorAll('button')].some(b => /Save everything/i.test(b.textContent) && vis(b) && !b.closest('[hidden]'));
        return {
          challenge: /Challenge/i.test(gt),
          timers: /no timers and no scores/i.test(gt),
          saveMention: /Save everything/i.test(gt),
          saveBtn,
          seedLen: seed ? seed.innerText.trim().length : -1,
          skyLen: sky ? sky.innerText.trim().length : -1,
          skyKochab: sky ? /Kochab/i.test(sky.innerText) : false,
          seedText: seed ? seed.innerText.trim().slice(0, 400) : '',
          skyText: sky ? sky.innerText.trim().slice(0, 400) : ''
        };
      });
      ok(!tidy.challenge && tidy.timers, 'G[' + tag + '] Quick guide has no stale Challenge mention', JSON.stringify(tidy));
      ok(!tidy.saveMention || tidy.saveBtn, 'G[' + tag + '] Quick guide mentions Save everything only if that button is on the page', JSON.stringify(tidy));
      ok(tidy.seedLen > 0 && tidy.seedLen <= 520, 'G[' + tag + '] Keep the Seed card is short (' + tidy.seedLen + ' chars)', tidy.seedText);
      ok(tidy.skyLen > 0 && tidy.skyLen <= 420 && !tidy.skyKochab, 'G[' + tag + '] Sky Tonight card is short and does not repeat the Kochab note (' + tidy.skyLen + ' chars)', tidy.skyText);
      ok(guClosed.helpInGrid === 0 && (!guClosed.hasGrid || guClosed.printInGrid), 'G[' + tag + '] no Help tile in Grown-ups; Printed pages tile if the grid exists', JSON.stringify(guClosed));
      ok(guClosed.storyPrintInAdults === 0 && !guClosed.printStoriesAnywhere, 'G[' + tag + '] story-print tile (Print stories) removed from Grown-ups / Help', JSON.stringify(guClosed));
      ok(guClosed.hasCredBtn && guClosed.credHidden, 'G[' + tag + '] Credits button present & panel closed by default');
      ok(!guClosed.scrollOverflow, 'G[' + tag + '] Grown-ups (credits closed) no sideways scroll');

      const guShot = await page.screenshot({ fullPage: true });
      const guPng = decodePng(guShot);
      const guBoxes = await collectTextBoxes(page, '#adults');
      const guC = checkContrastFromPng(guPng, guBoxes);
      ok(guC.checked >= 15 && guC.bad.length === 0, 'G[' + tag + '] Grown-ups contrast >=4.5:1 (' + guC.checked + ' boxes)', JSON.stringify(guC.bad.slice(0, 3)));

      if (SHOTS && ((w === 390 && (theme === 'warm' || theme === 'dark')) || (w === 1280 && theme === 'warm'))) {
        fs.writeFileSync(path.join(SHOTS, 'grownups-after-' + w + '-' + theme + '.png'), guShot);
        if (w === 390 && theme === 'warm') fs.writeFileSync(path.join(SHOTS, 'grownups-r65-390-warm.png'), guShot);
      }

      if (guClosed.hasCredBtn) {
        await page.click('#adults [data-gh217-credits-btn]');
        await page.waitForTimeout(300);

        const credInfo = await page.evaluate(() => {
          const panel = document.getElementById('gh217CreditsPanel');
          const btn = document.querySelector('#adults [data-gh217-credits-btn]');
          const txt = panel ? panel.innerText : '';
          const links = panel ? [...panel.querySelectorAll('a[href]')].map(a => a.getAttribute('href')) : [];
          return {
            open: !!(panel && !panel.hidden),
            expanded: btn ? btn.getAttribute('aria-expanded') : '',
            hasKokoro: /Kokoro-82M/i.test(txt),
            hasLuna: /Singing:\s*Luna/i.test(txt),
            hasKenney: /Kenney/i.test(txt),
            hasFreePats: /FreePats/i.test(txt),
            hasVCSL: /Versilian Community Sample Library/i.test(txt),
            hasHYG: /HYG Star Database|Astronomy Nexus/i.test(txt),
            hasNorma: /Norma/i.test(txt),
            hasCottier: /Daniel Cottier/i.test(txt),
            hasHall: /Sidney Hall|Urania/i.test(txt),
            hasCellarius: /Andreas Cellarius/i.test(txt),
            hasHaeckelAudubon: /Ernst Haeckel/i.test(txt) && /Audubon/i.test(txt),
            hasGPL: /GPL-3\.0/i.test(txt),
            hasCCBYSA: /CC BY-SA 4\.0/i.test(txt),
            links,
            scrollOverflow: document.documentElement.scrollWidth > window.innerWidth + 1
          };
        });

        ok(credInfo.open && credInfo.expanded === 'true', 'C[' + tag + '] Credits panel opens cleanly');
        ok(credInfo.hasKokoro && credInfo.hasLuna && credInfo.hasKenney && credInfo.hasFreePats && credInfo.hasVCSL, 'C[' + tag + '] all voice/audio credits present', JSON.stringify(credInfo));
        ok(credInfo.hasHYG && (!baseHasNorma || credInfo.hasNorma), 'C[' + tag + '] Star friends HYG public data credit present', JSON.stringify(credInfo));
        const dup = await page.evaluate(() => {
          const panel = document.getElementById('gh217CreditsPanel');
          const txt = panel ? panel.innerText : '';
          const heads = panel ? [...panel.querySelectorAll('h4')].map(h => h.textContent.replace(/\s+/g, ' ').trim()).filter(h => /^Star friends (and|&) Sky Tonight$/i.test(h)) : [];
          const norma = panel ? panel.querySelector('[data-il-credit123], [data-gh217-ck="norma"]') : null;
          return {
            hyg: (txt.match(/HYG Star Database/gi) || []).length,
            starHeads: heads,
            norma: norma ? norma.textContent.replace(/\s+/g, ' ').trim() : '',
            pi: /Professor Pi/i.test(txt),
            cc: /creativecommons\.org\/licenses\/by-sa/i.test(txt)
          };
        });
        ok(dup.hyg === 1, 'C[' + tag + '] HYG Star Database credit appears once in Credits (' + dup.hyg + ')', JSON.stringify(dup));
        ok(dup.starHeads.length === 1, 'C[' + tag + '] one Star friends & Sky Tonight heading in Credits', JSON.stringify(dup.starHeads));
        ok(/^Norma, the Carpenter/.test(dup.norma) && /square is turned/.test(dup.norma) && /southern horizon/.test(dup.norma) && !/HYG/.test(dup.norma), 'C[' + tag + '] Norma credit keeps its own sentences', dup.norma);
        ok(dup.pi && dup.cc, 'C[' + tag + '] Star friends credit keeps Professor Pi note and CC BY-SA link', JSON.stringify(dup));
        ok(credInfo.hasCottier && credInfo.hasHall && credInfo.hasCellarius && credInfo.hasHaeckelAudubon, 'C[' + tag + '] all art credits present', JSON.stringify(credInfo));
        ok(credInfo.hasCCBYSA && credInfo.links.some(l => /LICENSE/i.test(l)), 'C[' + tag + '] licenses & links present', JSON.stringify(credInfo.links));
        ok(!credInfo.scrollOverflow, 'C[' + tag + '] Credits open no sideways scroll');

        if (w === 390 && theme === 'warm') {
          const licLinks = credInfo.links.filter(l => /LICENSE/i.test(l) && !/^https?:/i.test(l));
          ok(licLinks.length >= 1, 'C license links found', licLinks.join(', '));
          for (const href of [...new Set(licLinks)]) {
            const st = await page.evaluate(async (u) => {
              const r = await fetch(u);
              return r.status;
            }, href);
            ok(st === 200, 'C license link HTTP 200: ' + href, st);
          }
        }

        const overlap = await page.evaluate(async () => {
          const panel = document.getElementById('gh217CreditsPanel');
          const fh = document.getElementById('fhome');
          if (!panel || !fh || getComputedStyle(fh).display === 'none') return { checked: false, overlap: false };
          panel.scrollIntoView({ block: 'center' });
          await new Promise(r => setTimeout(r, 150));
          const a = panel.getBoundingClientRect(), b = fh.getBoundingClientRect();
          const hit = !(b.right <= a.left || b.left >= a.right || b.bottom <= a.top || b.top >= a.bottom);
          return { checked: true, overlap: hit, panel: [a.left, a.top, a.right, a.bottom].map(Math.round), fh: [b.left, b.top, b.right, b.bottom].map(Math.round) };
        });
        ok(!overlap.overlap, 'C[' + tag + '] floating Home button does not overlap the open Credits panel', JSON.stringify(overlap));
        await page.evaluate(() => window.scrollTo(0, 0));

        const credShot = await page.screenshot({ fullPage: true });
        const credPng = decodePng(credShot);
        const credBoxes = await collectTextBoxes(page, '#gh217CreditsPanel');
        const credC = checkContrastFromPng(credPng, credBoxes);
        ok(credC.checked >= 10 && credC.bad.length === 0, 'C[' + tag + '] Credits panel contrast >=4.5:1 (' + credC.checked + ' boxes)', JSON.stringify(credC.bad.slice(0, 3)));

        if (SHOTS && w === 390 && (theme === 'warm' || theme === 'dark')) {
          fs.writeFileSync(path.join(SHOTS, 'credits-after-' + w + '-' + theme + '.png'), credShot);
        }

        await page.click('#gh217CreditsPanel [data-gh217-credits-close]');
        await page.waitForTimeout(200);
        const closedAgain = await page.evaluate(() => {
          const p = document.getElementById('gh217CreditsPanel');
          const b = document.querySelector('#adults [data-gh217-credits-btn]');
          return !!(p && p.hidden && b && b.getAttribute('aria-expanded') === 'false');
        });
        ok(closedAgain, 'C[' + tag + '] Credits Close button closes panel');
      } else {
        ok(false, 'C[' + tag + '] Credits panel opens cleanly', 'missing credits button');
      }

      await ctx.close();
    }
  }

  // r65: eggs-no-loss reload check on every non-Home screen (slow later scripts), incl. the new Grown-ups / Help and Printed pages screens
  {
    const KINDS = ['dragon', 'bee', 'turtle', 'fern', 'owl', 'fox', 'moth', 'phoenix', 'lamp', 'suntiger', 'lioncub', 'firefly', 'mosshedgehog', 'glowcap', 'axolotl', 'highlandcow'];
    const snap = () => {
      const f = JSON.parse(localStorage.getItem('lamp_friends101@p1') || '{}');
      const o = {};
      for (const k of ['dragon', 'bee', 'turtle', 'fern', 'owl', 'fox', 'moth', 'phoenix', 'lamp', 'suntiger', 'lioncub', 'firefly', 'mosshedgehog', 'glowcap', 'axolotl', 'highlandcow']) {
        const r = f[k] || {};
        o[k] = { st: r.stage || 1, mo: r.moments || 0, sx: r.sex || '', E: r.inEgg ? 1 : 0, L: r.legacy ? 1 : 0, fill: r.eggFill || 0 };
      }
      o._keys = Object.keys(f).length;
      o._act = f.active;
      return o;
    };
    for (const hash of ['kids', 'lib', 'adults', 'printables', 'about']) {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
      const page = await ctx.newPage();
      const errs = [];
      page.on('pageerror', e => errs.push(e.message));
      await page.addInitScript(() => { try { localStorage.setItem('lamp_tour148', '1'); localStorage.setItem('o191', '1'); } catch (e) {} });
      await page.goto(BASE + '/', { waitUntil: 'load' });
      await page.waitForFunction(() => typeof show === 'function', { timeout: 30000 });
      await page.waitForTimeout(2000);
      await page.evaluate(() => {
        const prog = [['turtle', 12, 3], ['owl', 6, 2], ['fox_m', 9, 3], ['suntiger_f', 5, 2], ['dragon', 3, 2], ['lioncub', 4, 2], ['glowcap', 2, 2], ['bee', 3, 2], ['moth', 2, 2], ['phoenix', 2, 2]];
        for (const [id, mo, st] of prog) { friendPick101(id, curPid()); const s = lampLoad73(); s.moments = mo; s.stage = st; s.shown = st; s.lastSeen = Date.now() - 86400000; lampPut73(s); }
        friendPick101('axolotl', curPid()); IL199.save('axolotl', curPid(), { inEgg: 1, eggFill: 1 });
        friendPick101('turtle', curPid());
      });
      await page.waitForTimeout(1500);
      const s0 = await page.evaluate(snap);
      ok(s0.fox.mo === 9 && s0.suntiger.mo === 5 && s0.turtle.mo >= 3 && s0.axolotl.E === 1, 'N[#' + hash + '] app-made save has progress and the egg before reload', JSON.stringify({ fox: s0.fox, sun: s0.suntiger, axo: s0.axolotl }));
      await page.evaluate(h => { location.hash = '#' + h; }, hash);
      await page.waitForTimeout(800);
      for (const f of ['**/v165-174.js', '**/v199.js']) await ctx.route(f, async r => { await new Promise(t => setTimeout(t, 600)); r.continue(); });
      for (let i = 1; i <= 2; i++) {
        await page.reload();
        await page.waitForFunction(() => typeof show === 'function', { timeout: 30000 });
        await page.waitForTimeout(2500);
        const s1 = await page.evaluate(snap);
        const lost = [], egg = [], sex = [];
        for (const k of KINDS) {
          const x = s0[k], y = s1[k];
          if (y.st < x.st || y.mo < x.mo) lost.push(k + ' ' + x.st + '/' + x.mo + '->' + y.st + '/' + y.mo);
          if (x.E && !y.E) egg.push(k + ' egg gone');
          if (x.E && !x.L && y.E && y.L) egg.push(k + ' egg+legacy');
          if (x.sx && y.sx !== x.sx) sex.push(k + ' ' + x.sx + '->' + y.sx);
        }
        const h = await page.evaluate(() => location.hash);
        ok(lost.length === 0, 'N[#' + hash + '] reload ' + i + ': no friend lost stage or moments', lost.join(', '));
        ok(egg.length === 0 && s1.axolotl.E === 1, 'N[#' + hash + '] reload ' + i + ': a live egg stays an egg', JSON.stringify({ egg, axo: s1.axolotl }));
        ok(sex.length === 0, 'N[#' + hash + '] reload ' + i + ': sex/look kept', sex.join(', '));
        ok(s1._keys >= s0._keys, 'N[#' + hash + '] reload ' + i + ': no friend record dropped (' + s0._keys + ' -> ' + s1._keys + ')');
        const want = hash === 'about' ? '#adults' : '#' + hash;
        const known = await page.evaluate(h => { try { return typeof knownId99 === 'function' ? !!knownId99(h) : true; } catch (e) { return true; } }, hash);
        if (known) ok(h === want || h === '#' + hash, 'N[#' + hash + '] reload ' + i + ': still on the screen (' + h + ')');
        else ok(true, 'N[#' + hash + '] reload ' + i + ': #' + hash + ' is not a restorable route (lands on ' + h + '); save checked above');
        if (!known && i === 1) console.log('note: #' + hash + ' not restored on reload, landed on ' + h);
      }
      ok(errs.length === 0, 'N[#' + hash + '] no page errors', errs.join('; '));
      await ctx.close();
    }
  }

  ok(pageErrors.length === 0, 'E zero page errors', pageErrors.join('; '));
  ok(outsideReqs.length === 0, 'E zero outside requests', outsideReqs.join('; '));

  const total = pass + fail;
  ok(total >= MIN, 'M total checks >= ' + MIN, total);

  await browser.close();

  console.log('SUMMARY: ' + pass + ' passed, ' + fail + ' failed (total ' + total + ', min ' + MIN + ')');
  if (fails.length) {
    console.log('FAILURES:');
    for (const f of fails) console.log('  - ' + f);
    process.exit(1);
  }
})();

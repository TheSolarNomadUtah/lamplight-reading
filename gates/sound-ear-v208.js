#!/usr/bin/env node
/* gates/sound-ear-v208.js - Sound Cards Explore tile icon -> friendly ear (Art Director option H; Ignacio picked it 2026-12-13 2:28 PM).
   Run: NODE_PATH=... node gates/sound-ear-v208.js
   Unique env names: SEAR_BASE (default http://127.0.0.1:9862), SEAR_TREE (served tree, default cwd), SEAR_OUT,
     SEAR_SHOTS (optional dir for shots), SEAR_MIN_CHECKS (default 300), SEAR_THEMES, SEAR_WIDTHS.
   Controls are found by data attribute / onclick, never by title text.
   Matrix A: en/es x 390/1280 x warm,sepia,dark,contrast,pastel,mint (24 combos), Explore grid on Home:
     1 tile [data-sc101] visible inside .explore71
     2 its svg is the ear: ear outline path + both sound arcs present, old speaker paths absent
     3 rendered pixels of the tile icon match Art Director's sound-icon-ear.svg rendered at the same size (>= 97% of pixels within 24)
     4 pixel-diff vs the OLD speaker icon rendered at the same size: clearly different (>= 8% of pixels differ), so a no-op fails
     5 label in the app language
     6 icon is 44 px (Explore rule v71.js:65 unchanged) and gap icon bottom -> label top >= 6 px (never covers text)
     7 icon contrast from real pixels: darkest ink vs the plate >= 3:1; plate rim vs plate fill >= 3:1
     8 label text contrast from real pixels >= 4.5:1
   Matrix B (390 and 1280, en/es, warm and dark): other paths
     9 tileSvg101 other kinds carry no ear art; sound is the ear
     10 tile removed and Home re-rendered by renderHub: the new tile is the ear
     11 language switched and re-rendered: tile is the ear
     12 real tap on the tile opens Sound Cards; the card pictures there are not replaced by the ear
     13 back Home from Sound Cards: tile still the ear; reload: tile still the ear
     14 every section visited: the only sound101 svg in the app is the Explore tile, and it is the ear
     15 Library (Read) view has no old speaker icon
   Static: script loaded after endless.js, unique marks, sw cache lamplight-v204r30, precached, offline lists under 20,971,520 B.
   Plus 0 page errors and 0 outside requests.
   FAILS on base ab0a4fe and FAILS when it runs fewer than SEAR_MIN_CHECKS checks. */
const {chromium}=require('playwright-core');const fs=require('fs');const path=require('path');
const BASE=process.env.SEAR_BASE||'http://127.0.0.1:9862',TREE=process.env.SEAR_TREE||process.cwd(),OUT=process.env.SEAR_OUT||'/workspace/ear-work/gate';
const SHOTS=process.env.SEAR_SHOTS||'';const MIN=+(process.env.SEAR_MIN_CHECKS||300);
const THEMES=(process.env.SEAR_THEMES||'warm,sepia,dark,contrast,pastel,mint').split(',');
const WIDTHS=(process.env.SEAR_WIDTHS||'390,1280').split(',').map(Number);
fs.mkdirSync(OUT,{recursive:true});if(SHOTS)fs.mkdirSync(SHOTS,{recursive:true});
let n=0,fails=0;const lines=[];
function check(ok,name,info){n++;if(!ok)fails++;const l=(ok?'PASS ':'FAIL ')+name+(info!==undefined?' '+JSON.stringify(info):'');lines.push(l);console.log(l)}
const EAR_PATH='M46 16 Q76 12 78 42';
const OLD_PATHS=['M58 36 L78 26 V66 L58 56Z','M34 64 Q50 80 66 64'];
const OLD_INNER='<g fill="#e8c894" stroke="#72583f" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><rect x="22" y="28" width="36" height="28" rx="4" fill="#e8c894"/><path d="M58 36 L78 26 V66 L58 56Z" fill="#d5ac87"/><path d="M34 64 Q50 80 66 64" fill="none"/></g>';
let outside=[],perrs=[];
async function newCtx(b,o){const mobile=o.w<=400;
 const ctx=await b.newContext({viewport:{width:o.w,height:mobile?844:800},hasTouch:mobile,isMobile:mobile,serviceWorkers:'block',deviceScaleFactor:2,locale:o.lang==='es'?'es-ES':'en-US'});
 await ctx.route(u=>{try{const x=new URL(u);if(x.protocol==='blob:'||x.protocol==='data:')return false;const bad=x.protocol.startsWith('http')&&x.hostname!=='127.0.0.1';if(bad)outside.push(u);return bad}catch(e){return false}},r=>r.abort());
 await ctx.addInitScript("(()=>{try{if(localStorage.getItem('sear_seed'))return;localStorage.setItem('sear_seed','1');localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_lang_device','"+o.lang+"');localStorage.setItem('lamp_lang','"+o.lang+"');localStorage.setItem('lamp_look',JSON.stringify({theme:'"+o.theme+"',fs:1.6,lh:2,ff:'serif'}))}catch(e){}})()");
 return ctx}
async function boot(p){await p.goto(BASE+'/index.html',{timeout:60000});await p.waitForFunction(()=>typeof show==='function',{timeout:45000}).catch(()=>{});await p.waitForTimeout(1500);await p.evaluate(()=>{try{show('hub')}catch(e){}});await p.waitForTimeout(700)}
const PIX=`async function loadImg(b64){const img=new Image();img.src='data:image/png;base64,'+b64;await img.decode();const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const x=c.getContext('2d');x.drawImage(img,0,0);return {d:x.getImageData(0,0,c.width,c.height).data,w:c.width,h:c.height}}
function lin(v){v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)}
function L(r,g,b){return 0.2126*lin(r)+0.7152*lin(g)+0.0722*lin(b)}
function cr(a,b){return (Math.max(a,b)+0.05)/(Math.min(a,b)+0.05)}`;
async function svgShot(p,handle){await handle.scrollIntoViewIfNeeded();await p.waitForTimeout(200);return (await handle.screenshot()).toString('base64')}
async function refShot(p,inner,w,h){
 await p.evaluate(([inner,w,h])=>{let d=document.getElementById('searRef');if(d)d.remove();d=document.createElement('div');d.id='searRef';d.style.cssText='position:fixed;left:0;top:0;z-index:99999;background:#ffffff;padding:0;margin:0;line-height:0';
  d.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" class="lamp-art63" viewBox="0 0 100 100" style="display:block;width:'+w+'px;height:'+h+'px"><circle cx="50" cy="50" r="47" fill="#fff2d8" stroke="#72583f" stroke-width="2"/>'+inner+'</svg>';document.body.appendChild(d)},[inner,w,h]);
 await p.waitForTimeout(150);const b=(await p.locator('#searRef svg').screenshot()).toString('base64');await p.evaluate(()=>{const d=document.getElementById('searRef');if(d)d.remove()});return b}
async function cmp(p,a,b){return p.evaluate(async ([a,b,PIX])=>{eval(PIX);const A=await loadImg(a),B=await loadImg(b);
  /* B = reference rendering (44 css px = 88 device px). A = tile svg screenshot, which can be 1-2 device px larger from rounding.
     Compare inside the plate circle only (corners show the tile behind), trying small offsets; keep the best alignment. */
  const ox=Math.round((A.w-B.w)/2),oy=Math.round((A.h-B.h)/2);let best=null;
  for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){let ok=0,diff=0,tot=0;
   for(let y=0;y<B.h;y++)for(let x=0;x<B.w;x++){if(Math.hypot(x-B.w/2+0.5,y-B.h/2+0.5)>B.w*0.47)continue;
    const ax=x+ox+dx,ay=y+oy+dy;if(ax<0||ay<0||ax>=A.w||ay>=A.h)continue;
    const i=(y*B.w+x)*4,j=(ay*A.w+ax)*4;const m=Math.max(Math.abs(A.d[j]-B.d[i]),Math.abs(A.d[j+1]-B.d[i+1]),Math.abs(A.d[j+2]-B.d[i+2]));tot++;if(m<=24)ok++;if(m>40)diff++}
   const r={same:Math.round(ok/tot*1000)/10,diff:Math.round(diff/tot*1000)/10,off:[dx,dy],size:[A.w,A.h,B.w,B.h]};if(!best||r.same>best.same)best=r}
  return best},[a,b,PIX])}
async function iconContrast(p,b64){return p.evaluate(async ([b64,PIX])=>{eval(PIX);const A=await loadImg(b64);const {d,w,h}=A;const cx=w/2,cy=h/2,R=w*0.47;
 const px=(x,y)=>{const i=(Math.round(y)*w+Math.round(x))*4;return [d[i],d[i+1],d[i+2]]};
 const plate=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const r=Math.hypot(x-cx,y-cy);if(r>R*0.84&&r<R*0.93&&y<cy-R*0.6)plate.push(px(x,y))}
 plate.sort((a,b)=>L(...a)-L(...b));const pc=plate[Math.floor(plate.length/2)]||[255,242,216];const lp=L(...pc);
 const ins=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const r=Math.hypot(x-cx,y-cy);if(r<R*0.9)ins.push(L(...px(x,y)))}
 ins.sort((a,b)=>a-b);const ink=ins[Math.floor(ins.length*0.03)];
 /* rim: darkest pixel on the top of the rim */let rim=1;for(let y=0;y<cy;y++){const l=L(...px(cx,y));if(l<rim)rim=l}
 return {plate:pc.join(','),inkVsPlate:Math.round(cr(ink,lp)*100)/100,rimVsPlate:Math.round(cr(rim,lp)*100)/100}},[b64,PIX])}
async function tileInfo(p){return p.evaluate(()=>{const t=document.querySelector('#hub [data-sc101]');if(!t)return null;const s=t.querySelector('svg');const r=s?s.getBoundingClientRect():null;
 const lab=[...t.childNodes].filter(x=>x.nodeType===3&&x.nodeValue.trim()).map(x=>x.nodeValue.trim()).join(' ');
 let labTop=null;for(const x of t.childNodes){if(x.nodeType===3&&x.nodeValue.trim()){const q=document.createRange();q.selectNodeContents(x);labTop=q.getBoundingClientRect().top;break}}
 return {vis:t.checkVisibility(),inExplore:!!t.closest('.explore71'),html:s?s.outerHTML:'',w:r?r.width:0,h:r?r.height:0,gap:r&&labTop!=null?Math.round((labTop-r.bottom)*10)/10:null,label:lab,lang:document.documentElement.lang}})}
async function labelContrast(p){const box=await p.evaluate(()=>{const t=document.querySelector('#hub [data-sc101]');for(const x of t.childNodes){if(x.nodeType===3&&x.nodeValue.trim()){const q=document.createRange();q.selectNodeContents(x);const r=q.getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height}}}return null});
 if(!box)return null;const png=(await p.screenshot({clip:{x:box.x,y:box.y,width:box.w,height:box.h}})).toString('base64');
 return p.evaluate(async ([b64,PIX])=>{eval(PIX);const A=await loadImg(b64);const d=A.d;const cnt=new Map();for(let i=0;i<d.length;i+=4){const k=d[i]+','+d[i+1]+','+d[i+2];cnt.set(k,(cnt.get(k)||0)+1)}let bk='',bc=0;cnt.forEach((v,k)=>{if(v>bc){bc=v;bk=k}});const bg=bk.split(',').map(Number),lb=L(...bg);
  const ds=[];for(let i=0;i<d.length;i+=4)ds.push(L(d[i],d[i+1],d[i+2]));ds.sort((a,b)=>Math.abs(b-lb)-Math.abs(a-lb));const li=ds[Math.floor(ds.length*0.05)];return {ratio:Math.round(cr(li,lb)*100)/100,bg:bk}},[png,PIX])}
(async()=>{
 try{const idx=fs.readFileSync(path.join(TREE,'index.html'),'utf8');const sw=fs.readFileSync(path.join(TREE,'sw.js'),'utf8');
  const ie=idx.indexOf('src="endless.js"'),is=idx.indexOf('src="sound-ear-v208.js"');
  check(is>0&&ie>0&&is>ie,'static sound-ear-v208.js loaded after endless.js',{ie,is});
  const f=fs.existsSync(path.join(TREE,'sound-ear-v208.js'))?fs.readFileSync(path.join(TREE,'sound-ear-v208.js'),'utf8'):'';
  check(f.includes('_lpSoundEar208')&&f.includes('_lpSoundEar208Icon'),'static wrap file carries unique marks _lpSoundEar208 / _lpSoundEar208Icon');
  const m=sw.match(/const C='([^']+)'/);check(!!m&&m[1]==='lamplight-v204r30','static sw cache is lamplight-v204r30',m&&m[1]);
  check(sw.includes("'sound-ear-v208.js'"),'static sw precaches sound-ear-v208.js');
  for(const o of ['offline.json','offline-opus.json']){const d=JSON.parse(fs.readFileSync(path.join(TREE,o),'utf8'));check(d.files.some(x=>x[0]==='sound-ear-v208.js')&&d.bytes<20971520,'static '+o+' lists sound-ear-v208.js and < 20,971,520 B',d.bytes)}
 }catch(e){check(false,'static error',String(e.message))}
 const earInner=(()=>{try{const s=fs.readFileSync('/workspace/art/soundcards-v1/handoff-ear/sound-icon-ear.svg','utf8');const a=s.indexOf('</circle>')+9;return s.slice(a,s.lastIndexOf('</svg>'))}catch(e){return null}})();
 check(!!earInner&&earInner.includes(EAR_PATH),'reference ear svg from Art Director package readable');
 const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 try{
 for(const lang of ['en','es'])for(const w of WIDTHS)for(const th of THEMES){
  const tag='A '+lang+' '+w+' '+th;const ctx=await newCtx(browser,{w,lang,theme:th});const p=await ctx.newPage();
  p.on('pageerror',e=>perrs.push(tag+' '+String(e).slice(0,120)));
  try{
   await boot(p);const t=await tileInfo(p);
   check(!!t&&t.vis&&t.inExplore,tag+' Sound Cards tile visible in Explore grid',t&&{vis:t.vis,inExplore:t.inExplore});
   if(!t){await ctx.close();continue}
   const isEar=t.html.includes(EAR_PATH)&&(t.html.match(/A(16|27) \1 0 0 0/g)||[]).length>=2&&!OLD_PATHS.some(o=>t.html.includes(o));
   check(isEar,tag+' tile icon is the ear (ear outline + 2 arcs, no speaker)',{head:t.html.slice(140,230)});
   const sv=p.locator('#hub [data-sc101] svg');const shot=await svgShot(p,sv);
   if(SHOTS)fs.writeFileSync(SHOTS+'/icon-'+lang+'-'+w+'-'+th+'.png',Buffer.from(shot,'base64'));
   const earRef=await refShot(p,earInner,t.w,t.h),oldRef=await refShot(p,OLD_INNER,t.w,t.h);
   const ce=await cmp(p,shot,earRef),co=await cmp(p,shot,oldRef);
   check(ce.same>=97,tag+' rendered icon pixels match Art Director ear svg',ce);
   check(co.diff>=8,tag+' rendered icon differs from the old speaker (no-op fails)',co);
   const wantLab=lang==='es'?/tarjeta/i:/^sound cards$/i;
   check(wantLab.test(t.label)&&t.lang===lang,tag+' label in '+lang,{label:t.label,htmlLang:t.lang});
   check(Math.abs(t.w-44)<1.5&&Math.abs(t.h-44)<1.5,tag+' icon is 44 px',{w:t.w,h:t.h});
   check(t.gap!=null&&t.gap>=6,tag+' gap icon to label >= 6 px',t.gap);
   const ic=await iconContrast(p,shot);check(ic.inkVsPlate>=3,tag+' icon ink contrast vs plate >= 3:1 (real pixels)',ic);
   check(ic.rimVsPlate>=3,tag+' plate rim contrast vs plate >= 3:1 (real pixels)',ic);
   const lc=await labelContrast(p);check(!!lc&&lc.ratio>=4.5,tag+' label contrast >= 4.5:1 (real pixels)',lc);
   if(SHOTS){const tl=p.locator('#hub [data-sc101]');await tl.scrollIntoViewIfNeeded();await tl.screenshot({path:SHOTS+'/tile-'+lang+'-'+w+'-'+th+'.png'});}
  }catch(e){check(false,tag+' run error',String(e.message).slice(0,160))}
  await ctx.close();
 }
 for(const lang of ['en','es'])for(const w of WIDTHS)for(const th of ['warm','dark']){
  const tag='B '+lang+' '+w+' '+th;const ctx=await newCtx(browser,{w,lang,theme:th});const p=await ctx.newPage();
  p.on('pageerror',e=>perrs.push(tag+' '+String(e).slice(0,120)));
  try{
   await boot(p);
   const kinds=await p.evaluate(()=>{const o={};for(const k of ['glow','wind','rain','stream','waves'])o[k]=tileSvg101(k);o.sound=tileSvg101('sound');return o});
   check(['glow','wind','rain','stream','waves'].every(k=>!kinds[k].includes(EAR_PATH))&&kinds.sound.includes(EAR_PATH),tag+' tileSvg101 other kinds carry no ear art; sound is the ear');
   await p.evaluate(()=>{document.querySelectorAll('#hub [data-sc101]').forEach(e=>e.remove());renderHub()});await p.waitForTimeout(300);
   const rr=await p.evaluate(()=>{const s=document.querySelector('#hub [data-sc101] svg');return s?{ear:s.outerHTML.includes('M46 16 Q76 12 78 42'),n:document.querySelectorAll('#hub [data-sc101]').length}:null});
   check(!!rr&&rr.ear&&rr.n===1,tag+' tile rebuilt by renderHub is the ear',rr);
   const other=lang==='es'?'en':'es';
   await p.evaluate(l=>{try{localStorage.setItem('lamp_lang',l)}catch(e){};try{if(typeof setLang==='function')setLang(l)}catch(e){};try{renderHub()}catch(e){}},other);await p.waitForTimeout(500);
   await p.evaluate(()=>show('hub'));await p.waitForTimeout(400);
   const ls=await p.evaluate(l=>{const s=document.querySelector('#hub [data-sc101] svg');return {ear:s?s.outerHTML.includes('M46 16 Q76 12 78 42'):null,lang:document.documentElement.lang,label:(document.querySelector('#hub [data-sc101]')||{}).textContent}},other);
   check(!!ls&&ls.ear===true&&ls.lang===other,tag+' after switching language to '+other+' and re-rendering, tile is the ear',ls);
   await p.evaluate(l=>{try{localStorage.setItem('lamp_lang',l)}catch(e){};try{if(typeof setLang==='function')setLang(l)}catch(e){};try{renderHub()}catch(e){}},lang);await p.waitForTimeout(500);
   await p.evaluate(()=>show('hub'));await p.waitForTimeout(300);
   const tl=p.locator('#hub [data-sc101]').first();await tl.scrollIntoViewIfNeeded();if(w<=400)await tl.tap();else await tl.click();await p.waitForTimeout(900);
   const sc=await p.evaluate(()=>{const v=[...document.querySelectorAll('main>section')].filter(e=>!e.classList.contains('hidden')).map(e=>e.id).join(',');const cards=[...document.querySelectorAll('#soundcards .sc101-card svg')];return {v,cards:cards.length,earInCards:cards.filter(s=>s.outerHTML.includes('M46 16 Q76 12 78 42')).length}});
   check(sc.v==='soundcards',tag+' real tap on the tile opens Sound Cards',sc.v);
   check(sc.cards>=12&&sc.earInCards===0,tag+' Sound Card pictures unchanged (none replaced by the ear)',{cards:sc.cards,earInCards:sc.earInCards});
   if(SHOTS)await p.screenshot({path:SHOTS+'/cards-'+lang+'-'+w+'-'+th+'.png'});
   const hb=p.locator("#soundcards button[onclick*=\"show('hub')\"]").first();
   if(await hb.count()){await hb.scrollIntoViewIfNeeded();if(w<=400)await hb.tap();else await hb.click()}else await p.evaluate(()=>show('hub'));
   await p.waitForTimeout(800);
   const bk=await p.evaluate(()=>{const s=document.querySelector('#hub [data-sc101] svg');return {v:[...document.querySelectorAll('main>section')].filter(e=>!e.classList.contains('hidden')).map(e=>e.id).join(','),ear:s?s.outerHTML.includes('M46 16 Q76 12 78 42'):null}});
   check(bk.v==='hub'&&bk.ear===true,tag+' back Home from Sound Cards: tile is the ear',bk);
   await p.reload();await p.waitForTimeout(1800);await p.evaluate(()=>show('hub'));await p.waitForTimeout(600);
   const rl=await p.evaluate(()=>{const s=document.querySelector('#hub [data-sc101] svg');return s?s.outerHTML.includes('M46 16 Q76 12 78 42'):null});
   check(rl===true,tag+' after reload: tile is the ear',rl);
   const ids=await p.evaluate(()=>[...document.querySelectorAll('main>section')].map(e=>e.id));const odd=[];
   for(const id of ids){await p.evaluate(i=>{try{show(i)}catch(e){}},id);await p.waitForTimeout(150);
    const r=await p.evaluate(()=>[...document.querySelectorAll('svg[data-original-art="sound101"]')].map(s=>({tile:!!s.closest('[data-sc101]'),explore:!!s.closest('.explore71'),ear:s.outerHTML.includes('M46 16 Q76 12 78 42')})));
    if(r.length!==1||!r[0].tile||!r[0].explore||!r[0].ear)odd.push(id+':'+JSON.stringify(r))}
   check(odd.length===0,tag+' all '+ids.length+' sections: the only sound101 icon is the Explore tile and it is the ear',odd.slice(0,4));
   await p.evaluate(()=>{try{pLibrary71()}catch(e){show('lib')}});await p.waitForTimeout(600);
   const lib=await p.evaluate(()=>({v:[...document.querySelectorAll('main>section')].filter(e=>!e.classList.contains('hidden')).map(e=>e.id).join(','),spk:[...document.querySelectorAll('#lib svg')].filter(s=>s.innerHTML.includes('M58 36 L78 26')).length}));
   check(lib.v==='lib'&&lib.spk===0,tag+' Library view has no old speaker icon',lib);
  }catch(e){check(false,tag+' run error',String(e.message).slice(0,160))}
  await ctx.close();
 }
 }finally{await browser.close()}
 check(perrs.length===0,'0 page errors',perrs.slice(0,5));
 check(outside.length===0,'0 outside requests',outside.slice(0,5));
 if(n<MIN){fails++;console.log('FAIL ran '+n+' checks, below minimum '+MIN)}
 fs.writeFileSync(path.join(OUT,'results.txt'),lines.join('\n')+'\n');
 console.log('SOUND-EAR '+(fails?'FAIL':'PASS')+' '+(n-fails)+'/'+n+(n<MIN?' (below min '+MIN+')':''));
 process.exit(fails?1:0);
})().catch(e=>{console.log('GATE ERROR',e);process.exit(2)});

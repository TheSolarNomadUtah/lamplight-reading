// gates/polish-v206.js — Lamplight polish RC (Year Wheel Home, Grow button/Twist/Float/Keep, Endless Honeycomb removal).
// Run: node gates/polish-v206.js with POL_BASE=http://127.0.0.1:PORT POL_TREE=/path/to/served/tree POL_OUT=dir
// Unique env names: POL_BASE, POL_TREE, POL_OUT, POL_MIN_CHECKS, POL_WIDTHS, POL_THEMES, POL_SHAPES.
// Controls are found by data attribute or onclick, never by title or text. It FAILS on 0a60907 and FAILS when it runs fewer than POL_MIN_CHECKS checks.
const {chromium}=require('playwright-core');const fs=require('fs');const path=require('path');
const BASE=process.env.POL_BASE||'http://127.0.0.1:9500',TREE=process.env.POL_TREE||'',OUT=process.env.POL_OUT||'/tmp/pol-out';
const WIDTHS=(process.env.POL_WIDTHS||'320,390,1280').split(',').map(Number);
const THEMES=(process.env.POL_THEMES||'warm,sepia,dark,contrast,pastel,mint').split(',');
const MINC=+(process.env.POL_MIN_CHECKS||255);
fs.mkdirSync(OUT,{recursive:true});
let pass=0,fail=0;const fails=[];
function check(name,ok,detail){if(ok)pass++;else{fail++;fails.push(name+(detail!==undefined?' :: '+JSON.stringify(detail).slice(0,260):''));console.log('FAIL',name,detail!==undefined?JSON.stringify(detail).slice(0,260):'')}}
const errs=[],outside=[],bad=[];
const SEED=(theme,av,lang,extra)=>"(()=>{if(localStorage.getItem('pol_seed'))return;localStorage.setItem('pol_seed','1');localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_whatsnew101','1');localStorage.setItem('lamp_move_seen','1');localStorage.setItem('lamp_v181_cleared','1');"+(lang?"localStorage.setItem('lamp_lang','"+lang+"');localStorage.setItem('lamp_lang_device','"+lang+"');":"")+"localStorage.setItem('lamp_profiles',JSON.stringify({cur:'p1',list:[{id:'p1',name:'Reader 1',band:'k',av:'"+(av||'fox')+"'}]}));localStorage.setItem('lamp_look',JSON.stringify({theme:'"+theme+"'}));"+(extra||'')+"})()";
let browser;
async function ctxFor(w,theme,lang,extra,yw){
 const ctx=await browser.newContext({viewport:{width:w,height:w<=400?844:800},serviceWorkers:'block',hasTouch:w<=400,colorScheme:theme==='dark'?'dark':'light'});
 await ctx.route(u=>{try{const x=new URL(u);const b=x.protocol.startsWith('http')&&x.hostname!=='127.0.0.1';if(b)outside.push(u);return b}catch(e){return false}},r=>r.abort());
 await ctx.addInitScript(SEED(theme,'fox',lang,extra));
 return ctx;
}
async function page(ctx,tag){
 const p=await ctx.newPage();
 p.on('pageerror',e=>errs.push(tag+': '+String(e).slice(0,200)));
 p.on('console',m=>{if(m.type()==='error')errs.push(tag+' console: '+m.text().slice(0,200))});
 p.on('response',r=>{if(r.status()>=400)bad.push(r.status()+' '+r.url())});
 return p;
}
async function openApp(ctx,tag,p0){
 const p=p0||await page(ctx,tag);
 await p.goto(BASE+'/index.html');
 await p.waitForFunction(()=>typeof show==='function'&&window.__lampArtReady181,{timeout:45000});
 await p.waitForTimeout(400);return p;
}
async function growOpen(p){await p.evaluate(()=>{show('patterns');patOpen106('grow')});await p.waitForTimeout(700)}
// ---- real-pixel contrast: screenshot the text rectangle, background = most common colour, ink = farthest luminance ----
async function contrastOf(p,sel,nth){
 const box=await p.evaluate(([sel,nth])=>{const els=[...document.querySelectorAll(sel)].filter(e=>e.getClientRects().length);const e=els[nth||0];if(!e)return null;e.scrollIntoView({block:'center'});
  const r=document.createRange();r.selectNodeContents(e);let rects=[...r.getClientRects()].filter(q=>q.width>2&&q.height>2);if(!rects.length)return null;const q=rects[0];return {x:q.left,y:q.top,w:q.width,h:q.height}},[sel,nth]);
 if(!box)return null;
 await p.waitForTimeout(120);
 const b2=await p.evaluate(([sel,nth])=>{const els=[...document.querySelectorAll(sel)].filter(e=>e.getClientRects().length);const e=els[nth||0];const r=document.createRange();r.selectNodeContents(e);const q=[...r.getClientRects()].filter(q=>q.width>2&&q.height>2)[0];return {x:q.left,y:q.top,w:q.width,h:q.height}},[sel,nth]);
 const vp=p.viewportSize();
 const clip={x:Math.max(0,b2.x),y:Math.max(0,b2.y),width:Math.min(b2.w,vp.width-Math.max(0,b2.x)),height:Math.min(b2.h,vp.height-Math.max(0,b2.y))};
 if(clip.width<2||clip.height<2)return null;
 const png=await p.screenshot({clip});
 return p.evaluate(async b64=>{const img=new Image();img.src='data:image/png;base64,'+b64;await img.decode();const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const x=c.getContext('2d');x.drawImage(img,0,0);const d=x.getImageData(0,0,c.width,c.height).data;
  const lin=v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)};const L=(r,g,b)=>0.2126*lin(r)+0.7152*lin(g)+0.0722*lin(b);
  const cnt=new Map();for(let i=0;i<d.length;i+=4){const k=d[i]+','+d[i+1]+','+d[i+2];cnt.set(k,(cnt.get(k)||0)+1)}
  let bk='',bc=0;cnt.forEach((v,k)=>{if(v>bc){bc=v;bk=k}});const bg=bk.split(',').map(Number),lb=L(bg[0],bg[1],bg[2]);
  let best=0,bl=lb;for(let i=0;i<d.length;i+=4){const l=L(d[i],d[i+1],d[i+2]);const df=Math.abs(l-lb);if(df>best){best=df;bl=l}}
  const hi=Math.max(lb,bl),lo=Math.min(lb,bl);return {ratio:(hi+0.05)/(lo+0.05),bg:bk}},png.toString('base64'));
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
// ---- canvas hash ----
const SNAP="(()=>{const c=document.getElementById('patGrowCv');if(!c)return null;const x=c.getContext('2d');const d=x.getImageData(0,0,c.width,c.height).data;let h=0;for(let i=0;i<d.length;i+=4){h=(h*31+d[i]+d[i+1]*3+d[i+2]*7+d[i+3]*11)>>>0}return h})()";
const VIS="(sel)=>[...document.querySelectorAll(sel)].filter(e=>{const r=e.getBoundingClientRect();const cs=getComputedStyle(e);return r.width>0&&r.height>0&&cs.display!=='none'&&cs.visibility!=='hidden'})";
async function visCount(p,sel){return p.evaluate("("+VIS+")('"+sel+"').length")}

(async()=>{
 browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const t0=Date.now();
 // ======================= 1. YEAR WHEEL HOME =======================
 for(const lang of ['en','es']){
  for(const w of WIDTHS){
   const ctx=await ctxFor(w,'warm',lang==='es'?'es':null);
   const p=await page(ctx,'yw-'+lang+'-'+w);
   await p.goto(BASE+'/year-wheel/index.html'+(lang==='es'?'?lang=es':''));await p.waitForTimeout(500);
   const h=await p.evaluate("(()=>{const b=document.querySelector('[data-lp206home]');if(!b)return null;const r=b.getBoundingClientRect();return {w:r.width,h:r.height,t:(b.textContent||'').trim(),tag:b.tagName,vis:r.width>0&&r.height>0,inView:r.left>=0&&r.right<=innerWidth,ovf:document.documentElement.scrollWidth<=innerWidth+1,svg:!!b.querySelector('svg'),emoji:/[\\u{1F300}-\\u{1FAFF}\\u{2600}-\\u{27BF}]/u.test(b.textContent||'')}})()");
   check('YW '+lang+' '+w+' Home button exists (data-lp206home)',!!h,h);
   if(h){
    check('YW '+lang+' '+w+' Home label',h.t===(lang==='es'?'Inicio':'Home'),h.t);
    check('YW '+lang+' '+w+' Home target >=48px',h.w>=48&&h.h>=48,[h.w,h.h]);
    check('YW '+lang+' '+w+' Home fully in view, no sideways scroll',h.inView&&h.ovf,h);
    check('YW '+lang+' '+w+' Home has house art and no emoji',h.svg&&!h.emoji,h);
    // tap
    if(w<=400){const bb=await p.evaluate("(()=>{const r=document.querySelector('[data-lp206home]').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()");await p.touchscreen.tap(bb[0],bb[1])}
    else await p.click('[data-lp206home]');
    await p.waitForFunction(()=>!/year-wheel/.test(location.pathname),{timeout:15000}).catch(()=>{});
    let u=new URL(p.url());
    check('YW '+lang+' '+w+' tap Home leaves Year Wheel for the app',!/year-wheel/.test(u.pathname)&&/(index\.html|\/)$/.test(u.pathname),p.url());
    await p.waitForFunction(()=>typeof show==='function',{timeout:20000}).catch(()=>{});
    check('YW '+lang+' '+w+' app booted after Home',await p.evaluate("typeof show==='function'"));
    // keyboard (first width only for speed: Tab then Enter, then Space)
    if(w===WIDTHS[1]||WIDTHS.length===1){
     for(const key of ['Enter','Space']){
      await p.goto(BASE+'/year-wheel/index.html'+(lang==='es'?'?lang=es':''));await p.waitForTimeout(400);
      let reached=false;for(let i=0;i<10;i++){await p.keyboard.press('Tab');if(await p.evaluate("document.activeElement&&document.activeElement.hasAttribute('data-lp206home')")){reached=true;break}}
      check('YW '+lang+' Home reachable by Tab ('+key+')',reached);
      if(reached){await p.keyboard.press(key==='Space'?'Space':'Enter');await p.waitForFunction(()=>!/year-wheel/.test(location.pathname),{timeout:15000}).catch(()=>{});
       check('YW '+lang+' keyboard '+key+' on Home leaves Year Wheel',!/year-wheel/.test(new URL(p.url()).pathname),p.url())}
     }
    }
   }
   await ctx.close();
  }
 }
 // Year Wheel contrast (light + dark page theme) at 390 and 1280
 for(const th of ['light','dark']){for(const w of [390,1280]){
  const ctx=await ctxFor(w,th==='dark'?'dark':'warm',null,"localStorage.setItem('yw_theme','"+th+"');");
  const p=await page(ctx,'ywc');await p.goto(BASE+'/year-wheel/index.html');await p.waitForTimeout(500);
  for(const sel of ['[data-lp206home] span','#back','#theme','#lang','h1','h2','details.tell > summary']){const c=await contrastOf(p,sel,0);check('YW contrast '+th+' '+w+' '+sel+' >=4.5',!!c&&c.ratio>=4.5,c)}
  await ctx.close();
 }}
 console.log('after yearwheel',Math.round((Date.now()-t0)/1000)+'s');
 // ======================= 2. GROW: button size, layout, targets =======================
 for(const w of WIDTHS){
  const ctx=await ctxFor(w,'warm',null);const p=await openApp(ctx,'grow-'+w);await growOpen(p);
  const m=await p.evaluate("(()=>{const g=document.querySelector('[onclick*=\"patGrowStep106\"]');if(!g)return null;const r=g.getBoundingClientRect();const row=[...g.parentElement.querySelectorAll('button')].filter(b=>b.getBoundingClientRect().width>0);const boxes=row.map(b=>{const q=b.getBoundingClientRect();return [q.left,q.top,q.right,q.bottom]});let ov=0;for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){const a=boxes[i],b=boxes[j];if(a[0]<b[2]-1&&b[0]<a[2]-1&&a[1]<b[3]-1&&b[1]<a[3]-1)ov++}return {w:r.width,h:r.height,fs:parseFloat(getComputedStyle(g).fontSize),right:r.right,left:r.left,vw:innerWidth,ov,n:row.length,sx:document.documentElement.scrollWidth}})()");
  check('Grow '+w+' button exists',!!m,m);
  if(m){
   check('Grow '+w+' button bigger than before (>=64 tall, >=104 wide, font >=19px)',m.h>=64&&m.w>=104&&m.fs>=19,m);
   check('Grow '+w+' button inside the screen',m.left>=0&&m.right<=m.vw,m);
   check('Grow '+w+' controls row: no overlaps',m.ov===0,m);
   check('Grow '+w+' no sideways scroll',m.sx<=m.vw+1,m);
  }
  // every visible target >=48
  const small=await p.evaluate("(()=>{return ("+VIS+")('#patterns button,#patterns a,#patterns input,#patterns select,#patterns [role=button]').map(e=>{const r=e.getBoundingClientRect();return {t:(e.textContent||'').trim().slice(0,20),oc:(e.getAttribute('onclick')||'').slice(0,30),w:Math.round(r.width),h:Math.round(r.height)}}).filter(x=>x.w<48||x.h<48)})()");
  check('Grow '+w+' every visible target >=48px',small.length===0,small.slice(0,5));
  if(w===320||w===390||w===1280){await p.evaluate("document.querySelector('[onclick*=\"patGrowStep106\"]').scrollIntoView({block:'center'})");await p.waitForTimeout(200);await p.screenshot({path:OUT+'/grow-'+w+'.png'})}
  // Keep gone + nothing odd where it was
  const k=await p.evaluate("(()=>{const bs=[...document.querySelectorAll('#patterns button')];return {fn:typeof patGrowKeep106,byClick:bs.filter(b=>/patGrowKeep106/.test(b.getAttribute('onclick')||'')).length,byText:bs.filter(b=>/^\\s*(Keep|Guardar)\\s*$/.test(b.textContent)&&b.getBoundingClientRect().width>0).length}})()");
  check('Grow '+w+' Keep is gone (no handler, no button)',k.fn==='undefined'&&k.byClick===0&&k.byText===0,k);
  await ctx.close();
 }
 console.log('after grow size',Math.round((Date.now()-t0)/1000)+'s');
 // ======================= 3. TWIST per fractal (pixel-diff truth) =======================
 {
  const ctx=await ctxFor(390,'warm',null);const p=await openApp(ctx,'twist');await growOpen(p);
  const shapes=await p.evaluate("PAT_SHAPES106.slice()");
  const want=(process.env.POL_SHAPES||'').split(',').filter(Boolean);const list=want.length?want:shapes;
  const keepers=[],dropped=[];
  check('Twist: all 17 shapes known',shapes.length>=17,shapes.length);
  for(const s of list){
   await p.evaluate(s=>{patGrowSet106('shape',s);const g=PAT106.grow;g.depth=4;g.q=[];g.busy=false;patGrowDraw106()},s);await p.waitForTimeout(900);
   const vis=await visCount(p,'#patterns [onclick*=\"patGrowTwist106\"]');
   const a=await p.evaluate(SNAP);
   await p.evaluate("patGrowTwist106(-4)");await p.waitForTimeout(900);const b=await p.evaluate(SNAP);
   await p.evaluate("patGrowTwist106(4)");await p.waitForTimeout(900);const c=await p.evaluate(SNAP);
   await p.evaluate("patGrowTwist106(4)");await p.waitForTimeout(900);const d=await p.evaluate(SNAP);
   const changes=(a!==b)||(a!==c)||(a!==d);
   check('Twist '+s+': buttons shown (2) exactly when the twist changes the drawing (changes='+changes+')',changes?vis===2:vis===0,{vis,changes});
   (changes?keepers:dropped).push(s);
  }
  console.log('TWIST KEEPERS:',keepers.join(','),' | NO TWIST:',dropped.join(','));
  fs.writeFileSync(OUT+'/twist-keepers.json',JSON.stringify({keepers,dropped}));
  check('Twist: some fractals keep it and some do not',keepers.length>=3&&dropped.length>=3,{keepers,dropped});
  // real taps on the visible buttons for a keeper, and switching via the real picker tiles
  await p.evaluate(()=>{patGrowSet106('shape','tree');PAT106.grow.depth=4;patGrowDraw106()});await p.waitForTimeout(900);
  const h0=await p.evaluate(SNAP);
  await p.evaluate("document.querySelector('[onclick*=\"patGrowTwist106(-4)\"]').click()");await p.waitForTimeout(900);
  check('Twist real tap on Bendier (tree) changes the picture',(await p.evaluate(SNAP))!==h0);
  await p.evaluate("document.querySelector('[data-v198seed]:not(.on)')&&1");
  const seeds=await p.evaluate("[...document.querySelectorAll('[data-v198seed]')].map(b=>b.getAttribute('data-v198seed'))");
  check('Twist picker tiles found by data attribute',seeds.length>=10,seeds.length);
  for(const id of ['koch','sunflower','fern']){
   const has=await p.evaluate(id=>{const b=document.querySelector('[data-v198seed="'+id+'"]');if(!b)return false;b.click();return true},id);
   if(!has){check('Twist tile '+id+' present',false);continue}
   await p.waitForTimeout(900);
   const v=await visCount(p,'#patterns [onclick*=\"patGrowTwist106\"]');
   check('Twist picker tile '+id+' -> buttons '+(id==='koch'||id==='fern'?'hidden':'shown'),(id==='koch'||id==='fern')?v===0:v===2,v);
  }
  await ctx.close();
 }
 console.log('after twist',Math.round((Date.now()-t0)/1000)+'s');
 // ======================= 4. FLOAT TO THE SKY gone =======================
 for(const lang of ['en','es']){
  const ctx=await ctxFor(390,'warm',lang==='es'?'es':null);const p=await openApp(ctx,'float-'+lang);await growOpen(p);
  const bad2=[];
  for(const s of ['tree','sunflower','fern','koch','dragon','hilbert']){
   await p.evaluate(s=>{patGrowSet106('shape',s)},s);await p.waitForTimeout(500);
   // real path to the cap: tap the Grow button until the cap line appears (max 12 taps)
   for(let i=0;i<9;i++){await p.evaluate("document.querySelector('[onclick*=\"patGrowStep106\"]')&&document.querySelector('[onclick*=\"patGrowStep106\"]').click()");await p.waitForTimeout(520);}
   await p.waitForTimeout(1500);
   const f=await p.evaluate("(()=>{const t=document.body.innerText;return {btn:document.querySelectorAll('[data-gaf3float],[data-v198float]').length,txt:/Float to the Sky|Flotar al Cielo/i.test(t),depth:PAT106.grow.depth}})()");
   if(f.btn||f.txt)bad2.push([s,f]);
  }
  check('Float to the Sky gone at the cap on 6 fractals ('+lang+')',bad2.length===0,bad2);
  // Breathe at the end, and a rest state
  await p.evaluate(()=>{const g=PAT106.grow;g._rest=1;patGrowDraw106()});await p.waitForTimeout(900);
  check('Float to the Sky gone in the rest state ('+lang+')',(await p.evaluate("document.querySelectorAll('[data-gaf3float],[data-v198float]').length===0&&!/Float to the Sky|Flotar al Cielo/i.test(document.body.innerText)")));
  const fns=await p.evaluate("({a:typeof IL154==='object'?typeof IL154.floatSky:'x'})");
  check('Float function not exported ('+lang+')',fns.a!=='function',fns);
  await ctx.close();
 }
 // ======================= 5. KEEP gone, gallery data stays =======================
 {
  const GAL={items:[{id:'pa1',t:'Tree',recipe:{kind:'grow',shape:'tree',pal:1,angle:28,depth:4},made:1},{id:'pa2',t:'Fern',recipe:{kind:'grow',shape:'fern',pal:0,angle:28,depth:3},made:2}],firstKeep:true};
  const SKY={rings:[{shape:'tree',dots:[[0.1,0.2],[0.4,0.5],[0.7,0.2]],when:'2026-12-01'}]};
  const extra="localStorage.setItem('lamp_fractals106@p1',"+JSON.stringify(JSON.stringify(GAL))+");localStorage.setItem('lamp_gaf3sky@p1',"+JSON.stringify(JSON.stringify(SKY))+");";
  const ctx=await ctxFor(390,'warm',null,extra);const p=await openApp(ctx,'keep');
  const read=()=>p.evaluate("({g:localStorage.getItem('lamp_fractals106@p1'),s:localStorage.getItem('lamp_gaf3sky@p1')})");
  const before=await read();
  check('Keep: old gallery data present at start',before.g===JSON.stringify(GAL),before.g&&before.g.slice(0,60));
  await growOpen(p);
  for(const sel of ['[onclick*="patGrowStep106"]','[onclick*="patGrowTwist106(-4)"]','[data-g181reset]','[data-gaf3season]','[data-gaf3breathe]']){
   await p.evaluate(s=>{const b=document.querySelector(s);if(b&&b.getBoundingClientRect().width>0)b.click()},sel);await p.waitForTimeout(650);
  }
  await p.evaluate(()=>{show('hub')});await p.waitForTimeout(500);
  await p.reload();await p.waitForFunction(()=>typeof show==='function'&&window.__lampArtReady181,{timeout:45000});await p.waitForTimeout(600);
  const after=await read();
  check('Keep: gallery data byte-identical after Grow taps and a reload',after.g===before.g,{a:after.g&&after.g.slice(0,50)});
  check('Keep: floated sky ring data byte-identical after reload',after.s===before.s);
  const gal=await p.evaluate("typeof patGalLoad==='function'?patGalLoad().items.map(x=>x.id).join(','):'nofn'");
  check('Keep: old gallery items still load after reload (patGalLoad)',gal==='pa1,pa2',gal);
  await p.evaluate(()=>{show('hub')});await p.waitForTimeout(900);
  const sky=await p.evaluate("(()=>{const s=document.querySelector('[data-gaf3sky]');return s?{n:s.querySelectorAll('*').length,vis:s.getBoundingClientRect().height>0}:null})()");
  check('Keep: the old star ring still shows on Home after reload',!!sky&&sky.n>1,sky);
  await growOpen(p);
  check('Keep: Grow screen draws after reload with old gallery saved',await p.evaluate("!!document.getElementById('patGrowCv')"));
  // after a Grow the hidden save is still intact
  const after2=await read();check('Keep: gallery data still intact after revisiting Grow',after2.g===before.g);
  await ctx.close();
 }
 console.log('after keep',Math.round((Date.now()-t0)/1000)+'s');
 // ======================= 6. ENDLESS HONEYCOMB gone =======================
 for(const lang of ['en','es']){
  const extra="localStorage.setItem('lamp_earn124@p1',JSON.stringify({hex:true,sunflower:true}));";
  const ctx=await ctxFor(390,'warm',lang==='es'?'es':null,extra);const p=await openApp(ctx,'honey-'+lang);
  const e0=errs.length;
  await p.evaluate(()=>{show('patterns');patOpen106(null)});await p.waitForTimeout(800);
  const hub=await p.evaluate("(()=>{const t=document.getElementById('patterns').innerText;return {tile:document.querySelectorAll('[data-pat=\"endless\"]').length,txt:/Endless Honeycomb|Panal sin fin/i.test(t),tiles:document.querySelectorAll('#patterns .pat-units [data-pat]').length,g:{eh:typeof EH181,o:typeof ehOpen181,d:typeof ehDraw181,f:typeof ehFill182,s:typeof stopEhSound185},patch:!!(window.AudioScheduledSourceNode&&AudioScheduledSourceNode.prototype.start._v185)}})()");
  check('Honeycomb ('+lang+'): no Endless tile on Patterns',hub.tile===0&&!hub.txt,hub);
  check('Honeycomb ('+lang+'): code is gone (no EH181/ehOpen181/ehDraw181/ehFill182/stopEhSound185)',hub.g.eh==='undefined'&&hub.g.o==='undefined'&&hub.g.d==='undefined'&&hub.g.f==='undefined'&&hub.g.s==='undefined',hub.g);
  check('Honeycomb ('+lang+'): no oscillator capture patch left on Web Audio',!hub.patch,hub.patch);
  check('Honeycomb ('+lang+'): other Patterns tiles remain (>=8)',hub.tiles>=8,hub.tiles);
  // every remaining tile opens cleanly and returns
  const ids=await p.evaluate("[...document.querySelectorAll('#patterns .pat-units [data-pat]')].map(b=>b.getAttribute('data-pat'))");
  let opened=0;
  for(const id of ids){
   if(id==='year')continue;
   await p.evaluate(()=>{show('patterns');patOpen106(null)});await p.waitForTimeout(350);
   const ok=await p.evaluate(id=>{const b=document.querySelector('#patterns .pat-units [data-pat="'+id+'"]');if(!b)return false;b.click();return true},id);
   await p.waitForTimeout(700);if(ok)opened++;
  }
  check('Honeycomb ('+lang+'): every remaining Patterns tile opens ('+ids.length+')',opened>=ids.length-1,{opened,ids});
  // saved/old state pointing at Endless Honeycomb falls back to the list
  await p.evaluate(()=>{show('patterns');PAT106.unit='endless';if(RENDER&&RENDER.patterns)RENDER.patterns()});await p.waitForTimeout(800);
  const fb=await p.evaluate("(()=>({unit:PAT106.unit,stage:!!document.getElementById('eh181stage'),tiles:document.querySelectorAll('#patterns .pat-units [data-pat]').length}))()");
  check('Honeycomb ('+lang+'): saved Endless unit re-render falls back to the Patterns list',!fb.unit&&!fb.stage&&fb.tiles>=8,fb);
  await p.evaluate(()=>{show('patterns');patOpen106('endless')});await p.waitForTimeout(800);
  const fb2=await p.evaluate("(()=>({unit:PAT106.unit,stage:!!document.getElementById('eh181stage'),tiles:document.querySelectorAll('#patterns .pat-units [data-pat]').length}))()");
  check('Honeycomb ('+lang+'): opening the old Endless unit id falls back to the list',!fb2.unit&&!fb2.stage&&fb2.tiles>=8,fb2);
  // leaving patterns / going home with no leftover
  await p.evaluate(()=>{show('hub')});await p.waitForTimeout(500);
  await p.reload();await p.waitForFunction(()=>typeof show==='function'&&window.__lampArtReady181,{timeout:45000});await p.waitForTimeout(500);
  const earn=await p.evaluate("localStorage.getItem('lamp_earn124@p1')");
  check('Honeycomb ('+lang+'): earned flags (incl. hex) survive visits and a reload',earn===JSON.stringify({hex:true,sunflower:true}),earn);
  await p.evaluate(()=>{show('patterns');patOpen106(null)});await p.waitForTimeout(500);
  check('Honeycomb ('+lang+'): no console errors through all of the above',errs.length===e0,errs.slice(e0,e0+3));
  await ctx.close();
 }
 // loom (shares v184-185 with the removed sound) still opens, spins and stops
 {
  const ctx=await ctxFor(390,'warm',null);const p=await openApp(ctx,'loom');const e0=errs.length;
  await p.evaluate(()=>{show('patterns');patOpen106('loom')});await p.waitForTimeout(900);
  check('Loom still opens (v184-185 untouched parts)',await p.evaluate("!!document.querySelector('.loom181-stage,[data-g181reset=\"loom\"]')"));
  await p.evaluate(()=>{show('hub')});await p.waitForTimeout(400);
  check('Loom: leaving to Home has no errors',errs.length===e0,errs.slice(e0,e0+2));
  await ctx.close();
 }
 // ======================= 7. shipped files: removed strings, removed files =======================
 if(TREE){
  const skipDir=new Set(['_archive','gates','tools','docs','.git','lang','audio','fonts','packs','print','flg','sky','gallery','looks','story-styles','u14-notes','lyrics','grow-modes']);
  const files=[];(function walk(d,rel){for(const e of fs.readdirSync(d,{withFileTypes:true})){if(e.isDirectory()){if(rel===''&&skipDir.has(e.name))continue;walk(path.join(d,e.name),rel+e.name+'/')}else if(/\.(js|html)$/.test(e.name)||e.name==='sw.js')files.push(rel+e.name)}})(TREE,'');
  const strip=s=>s.replace(/\/\*[\s\S]*?\*\//g,'').replace(/^\s*\/\/.*$/gm,'');
  const RE=/Float to the Sky|Flotar al Cielo|data-gaf3float|data-v198float|floatSky|patGrowKeep106|EH181|ehOpen181|ehDraw181|ehFill18[25]|ehTile181|eh181|stopEhSound185|data-pat=["']endless|council-honey|Endless Honeycomb|Panal sin fin|ehChime18/;
  const hits=[];for(const f of files){let s;try{s=strip(fs.readFileSync(path.join(TREE,f),'utf8'))}catch(e){continue}const m=s.match(RE);if(m)hits.push(f+' :: '+m[0])}
  check('Files: no shipped code or text mentions Float to the Sky / Keep handler / Endless Honeycomb ('+files.length+' files checked)',hits.length===0&&files.length>150,hits.slice(0,6));
  check('Files: council-honey.js and council-honey-scroll.js are gone',!fs.existsSync(path.join(TREE,'council-honey.js'))&&!fs.existsSync(path.join(TREE,'council-honey-scroll.js')));
  const idx=fs.readFileSync(path.join(TREE,'index.html'),'utf8');const srcs=[...idx.matchAll(/<script[^>]+src="([^"]+)"/g)].map(m=>m[1]).filter(x=>!/^https?:/.test(x));
  const miss=srcs.filter(x=>!fs.existsSync(path.join(TREE,x.split('?')[0])));check('Files: every script tag in index.html exists ('+srcs.length+')',miss.length===0&&srcs.length>100,miss);
  check('Files: polish-v206.js is loaded by index.html',srcs.includes('polish-v206.js'));
  const sw=fs.readFileSync(path.join(TREE,'sw.js'),'utf8');const F=(sw.match(/const F=\[([^\]]*)\]/)||[,''])[1].split(',').map(x=>x.trim().replace(/^'|'$/g,'')).filter(Boolean);
  const miss2=F.filter(x=>x!=='./'&&!fs.existsSync(path.join(TREE,x)));check('Files: every sw.js precache entry exists ('+F.length+')',miss2.length===0&&F.length>200,miss2.slice(0,5));
  check('Files: sw.js precaches polish-v206.js',F.includes('polish-v206.js'));
  const cn=(sw.match(/const C='([^']+)'/)||[])[1];check('Files: sw cache is lamplight-v204r24',cn==='lamplight-v204r24',cn);
  for(const n of ['offline.json','offline-opus.json']){const o=JSON.parse(fs.readFileSync(path.join(TREE,n),'utf8'));const m3=o.files.filter(f=>f[0]!=='./'&&!fs.existsSync(path.join(TREE,f[0]))).map(f=>f[0]);
   check('Files: '+n+' lists only files that exist, has polish-v206.js, under 20,971,520 B ('+o.bytes+')',m3.length===0&&o.files.some(f=>f[0]==='polish-v206.js')&&o.bytes<20971520,{m3:m3.slice(0,4),b:o.bytes})}
  const es=JSON.parse(fs.readFileSync(path.join(TREE,'lang/es.json'),'utf8'));check('lang/es.json untouched shape (parses)',Object.keys(es).length>1000,Object.keys(es).length);
 }else check('Files: POL_TREE given',false,'set POL_TREE');
 // ======================= 8. contrast from real pixels, every look, light and dark =======================
 for(const th of THEMES){for(const w of [390,1280]){
  const ctx=await ctxFor(w,th==='dark'?'dark':'warm',null);
  await ctx.addInitScript("(()=>{try{const k='lamp_look';const o=JSON.parse(localStorage.getItem(k)||'{}');o.theme='"+th+"';localStorage.setItem(k,JSON.stringify(o))}catch(e){}})()");
  const p=await openApp(ctx,'c9-'+th+'-'+w);await growOpen(p);
  await p.evaluate(()=>{patGrowSet106('shape','tree');PAT106.grow.depth=3;patGrowDraw106()});await p.waitForTimeout(900);
  const sels=['[onclick*="patGrowStep106"]','[onclick*="patGrowTwist106(-4)"]','[onclick*="patGrowTwist106(4)"]','[data-g181reset]','[data-gaf3season]','[data-gaf3breathe]','#patterns h2','#patterns p.soft'];
  for(const sel of sels){const c=await contrastOf(p,sel,0);check('Contrast '+th+' '+w+' '+sel+' >=4.5',!!c&&c.ratio>=4.5,c&&{r:+c.ratio.toFixed(2),bg:c.bg})}
  await ctx.close();
 }}
 console.log('after contrast',Math.round((Date.now()-t0)/1000)+'s');
 // ======================= 9. global =======================
 check('No console or page errors in the whole run',errs.length===0,errs.slice(0,5));
 check('No request failed with 4xx/5xx (no request to a removed file)',bad.length===0,bad.slice(0,5));
 check('No outside request',outside.length===0,outside.slice(0,3));
 await browser.close();
 const total=pass+fail;
 console.log('\nPOLISH-V206 GATE: '+pass+'/'+total+' passed, '+fail+' failed (min '+MINC+')');
 if(fails.length)console.log(fails.map(x=>' - '+x).join('\n'));
 fs.writeFileSync(OUT+'/result.json',JSON.stringify({pass,fail,total,fails}));
 if(total<MINC){console.log('FAIL: ran fewer than the minimum '+MINC+' checks');process.exit(2)}
 process.exit(fail?1:0);
})().catch(e=>{console.log('GATE CRASH',e&&e.stack||e);process.exit(3)});

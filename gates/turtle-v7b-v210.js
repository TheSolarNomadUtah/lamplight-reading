#!/usr/bin/env node
/* turtle-v7b-v210 gate. Art Director handoff-v7b (Ignacio: "make sure every turtle in the app matches the new look").
   Visits every turtle spot in the map (15 corner screens incl. Bedtime, Share a pie, 3 pattern toys, Look Up tile + story,
   Hill Path, Sound card, Bedtime Waves canvas) in EN and ES, light and dark, at 390 and 1280, and checks on real pixels that:
   - each spot renders the AD v7b art (leaf-by-leaf match with the handoff files, pixel-identical to the AD reference swapped in
     place), 1 eye / 4 legs / 1 tail / no mouth, not hollow, not pale, not clipped;
   - no old-turtle art signature is left in any rendered screen (dynamic scan of every screen) or unmapped in the shipped files (static scan);
   - Ripple Turtle companion (all stages) and its egg are byte- and pixel-identical to the base tree (TV7B_REF);
   - Waves: pixel-exact vs the AD canvas recipe, survives leave/return, rotate and tab hide/show, 4x CPU timing;
   - sw cache name, precache, index.html order, offline.json cap, wrap marks, LP_TURTLE_V7B_OFF restore.
   Must FAIL on the base tree (ab0a4fe) and FAIL when it runs fewer than TV7B_MIN_CHECKS checks.
   Env (unique names): TV7B_BASE (tree under test), TV7B_REF (base tree url), TV7B_TREE (path of tree under test), TV7B_OUT,
   TV7B_MIN_CHECKS, TV7B_WIDTHS, TV7B_THEMES, TV7B_LANGS, TV7B_CACHE, TV7B_ONLY (spot id filter, test only). */
const fs=require('fs'),path=require('path');
const L=require('./turtle-v7b-lib.js'),SP=require('./turtle-v7b-spots.js');
const BASE=process.env.TV7B_BASE||'http://127.0.0.1:9921',REFB=process.env.TV7B_REF||'http://127.0.0.1:9920',TREE=process.env.TV7B_TREE||'/workspace/reading-app-turtle7b';
const OUT=process.env.TV7B_OUT||'/workspace/turtle7b-work/out/gate',MIN=+(process.env.TV7B_MIN_CHECKS||1500);
const WIDTHS=(process.env.TV7B_WIDTHS||'390,1280').split(',').map(Number),THEMES=(process.env.TV7B_THEMES||'warm,dark').split(','),LANGS=(process.env.TV7B_LANGS||'en,es').split(',');
const CACHE=process.env.TV7B_CACHE||'lamplight-v204r32',ONLY=process.env.TV7B_ONLY?process.env.TV7B_ONLY.split(','):null;
const H='/workspace/art/turtle-model-v1/handoff-v7b/';
const COVERED=new Set(['corner-paint','corner-bedtime']);
fs.mkdirSync(OUT,{recursive:true});const R=[];const rec=(ok,name,d)=>{R.push({ok:!!ok,name,d});console.log((ok?'PASS ':'FAIL ')+name+' '+JSON.stringify(d===undefined?{}:d).slice(0,300))};
let browser;
function finish(crash){const pass=R.filter(r=>r.ok).length,fail=R.length-pass,low=R.length<MIN;
 fs.writeFileSync(OUT+'/results.json',JSON.stringify({base:BASE,ref:REFB,pass,fail,total:R.length,min:MIN,R},null,1));
 const ok=!crash&&fail===0&&!low;console.log('GATE '+(ok?'PASS':'FAIL')+(crash?' (crashed)':'')+' turtle-v7b-v210 '+pass+'/'+R.length+(low?' (only '+R.length+' checks < min '+MIN+')':''));process.exit(ok?0:1)}
process.on('unhandledRejection',e=>{console.log('FATAL',String(e&&e.stack||e));rec(false,'gate crashed');finish(true)});
process.on('uncaughtException',e=>{console.log('FATAL',String(e&&e.stack||e));rec(false,'gate crashed');finish(true)});

/* ---- AD reference files ---- */
const rd=f=>fs.readFileSync(H+f,'utf8').trim();
const REF={tuck:rd('turtle-tuck.svg'),swim:rd('turtle-swim.svg'),lookup:rd('turtle-lookup.svg'),hill:rd('hill-turtle-plate.svg'),sc:rd('soundcard-turtle.svg'),
 hillInner:rd('recipes/hillTurtle-inner.svg.txt'),scInner:rd('recipes/SCART101.turtle-inner.svg.txt'),wavesOps:JSON.parse(rd('recipes/waves-turtle-ops.json')),wavesJs:rd('recipes/waves-turtle-canvas.js')};
const FIXED_FREEZE='*,*::before,*::after{animation:none!important;transition:none!important}';
const SIGSRC=String.raw`(function(root){const A=['d','points','cx','cy','r','rx','ry','x','y','width','height','fill','stroke','stroke-width','stroke-linecap','stroke-linejoin','opacity','transform','clip-path'];const out=[];
 (function walk(e,tf){for(const c of e.children){const t=c.tagName.toLowerCase();const own=c.getAttribute('transform')||'';
  if(t==='g'){walk(c,tf+'|'+own);continue}
  out.push(t+'['+A.map(a=>a+'='+(c.getAttribute(a)||'')).join(';')+']'+tf)}})(root,'');return out})`;

/* ---- pixel helpers: decode PNGs in a scratch page ---- */
let sp;
const b64=b=>b.toString('base64');
async function pxAnalyze(a,bg,ref,dpr){return sp.evaluate(async([a,bg,ref,dpr])=>{
 const dec=async s=>{const im=new Image();im.src='data:image/png;base64,'+s;await im.decode();const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext('2d');x.drawImage(im,0,0);return x.getImageData(0,0,c.width,c.height)};
 const A=await dec(a),B=await dec(bg),Rf=ref?await dec(ref):null;const W=A.width,Hh=A.height;
 let diffRef=0,maxRef=0;if(Rf){if(Rf.width!==W||Rf.height!==Hh)diffRef=-1;else for(let i=0;i<A.data.length;i+=4){const d=Math.max(Math.abs(A.data[i]-Rf.data[i]),Math.abs(A.data[i+1]-Rf.data[i+1]),Math.abs(A.data[i+2]-Rf.data[i+2]));if(d>3)diffRef++;if(d>maxRef)maxRef=d}}
 let ink=0,x0=1e9,y0=1e9,x1=-1,y1=-1,green=0,gr=0,gg=0,gb=0,br=0,bgc=0,bb=0,edge=0;const e=Math.round(dpr*1.0);
 for(let y=0;y<Hh;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;const d=Math.abs(A.data[i]-B.data[i])+Math.abs(A.data[i+1]-B.data[i+1])+Math.abs(A.data[i+2]-B.data[i+2]);
  if(d>30){ink++;if(x<x0)x0=x;if(y<y0)y0=y;if(x>x1)x1=x;if(y>y1)y1=y;
   const dg=(A.data[i+1]-A.data[i]>=18&&A.data[i+1]-A.data[i+2]>=8&&A.data[i+1]>=70)?0:99;
   if(dg<48){green++;gr+=A.data[i];gg+=A.data[i+1];gb+=A.data[i+2];br+=B.data[i];bgc+=B.data[i+1];bb+=B.data[i+2]}}}
 const lin=v=>{v/=255;return v<=0.04045?v/12.92:Math.pow((v+0.055)/1.055,2.4)};const lum=(r,g,b)=>0.2126*lin(r)+0.7152*lin(g)+0.0722*lin(b);
 let ratio=0;if(green){const l1=lum(gr/green,gg/green,gb/green),l2=lum(br/green,bgc/green,bb/green);ratio=(Math.max(l1,l2)+0.05)/(Math.min(l1,l2)+0.05)}
 return {W,H:Hh,diffRef,maxRef,ink,bbox:ink?[x0,y0,x1,y1]:null,fill:ink?ink/((x1-x0+1)*(y1-y0+1)):0,green,greenFrac:ink?green/ink:0,ratio}},[a,bg,ref,dpr])}

/* ---- element shots ---- */
async function rectOf(p,sel,scroll){if(scroll){await p.evaluate(sel=>{const e=document.querySelector(sel);if(e)(e.closest('svg')||e).scrollIntoView({block:'center',inline:'center',behavior:'instant'})},sel);await p.waitForTimeout(160)}return p.evaluate(([sel,scroll])=>{const e=document.querySelector(sel);if(!e)return null;const s=e.closest('svg')||e;if(scroll)s.scrollIntoView({block:'center',inline:'center',behavior:'instant'});const r=e.getBoundingClientRect();const sr=s.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,sx:sr.x,sy:sr.y,sw:sr.width,sh:sr.height,vw:innerWidth,vh:innerHeight}},[sel,false])}
async function waitBox(p,sel,ms){const t0=Date.now();for(;;){const r=await rectOf(p,sel,false).catch(()=>null);if(r&&r.w>0&&r.h>0)return r;if(Date.now()-t0>ms)return r;await p.waitForTimeout(250)}}
async function clipShot(p,r,pad){const x=Math.max(0,Math.floor(r.sx-pad)),y=Math.max(0,Math.floor(r.sy-pad));const w=Math.min(r.vw-x,Math.ceil(r.sw+2*pad)),h=Math.min(r.vh-y,Math.ceil(r.sh+2*pad));return p.screenshot({clip:{x,y,width:w,height:h}})}

/* ---- old-art signatures: leaf strings in the old art that are not in the new art ---- */
const LEAF=String.raw`(function(html){const d=new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg">'+html+'</svg>','image/svg+xml').documentElement;const out=[];
 d.querySelectorAll('path,ellipse,circle,polygon,rect').forEach(e=>{const s=['d','points','cx','cy','rx','ry','r'].map(a=>a+'='+(e.getAttribute(a)||'')).join(';');out.push(s)});return out})`;

async function dynScan(p,tag,oldSigs){ /* any old-only art signature in the rendered DOM? */
 const hit=await p.evaluate(([sigs])=>{const h=document.body.innerHTML.replace(/\s+/g,' ');const out=[];for(const s of sigs){const k=s.replace(/\s+/g,' ');if(k.length>=14&&h.indexOf(k)>=0)out.push(k.slice(0,50))}return out},[oldSigs]);return hit}

(async()=>{
 browser=await L.launch();
 sp=await (await browser.newContext()).newPage();await sp.goto('about:blank');

 /* ======== A. static checks on the tree under test ======== */
 {
  const sw=fs.readFileSync(TREE+'/sw.js','utf8'),idx=fs.readFileSync(TREE+'/index.html','utf8');
  rec(sw.indexOf("const C='"+CACHE+"'")>=0,'sw.js cache name is '+CACHE);
  rec(/'turtle-v7b-v210\.js'/.test(sw),'sw.js precaches turtle-v7b-v210.js');
  rec(fs.existsSync(TREE+'/turtle-v7b-v210.js'),'turtle-v7b-v210.js exists');
  const iL=idx.indexOf('counting-lamp.js'),i7=idx.indexOf('turtle-v7.js'),ib=idx.indexOf('turtle-v7b-v210.js');
  rec(iL>0&&i7>iL&&ib>i7,'index.html loads turtle-v7b-v210.js after counting-lamp.js and turtle-v7.js',[iL,i7,ib]);
  for(const f of ['offline.json','offline-opus.json']){let o=null;try{o=JSON.parse(fs.readFileSync(TREE+'/'+f,'utf8'))}catch(e){}
   rec(o&&o.bytes<20971520,f+' under the 20,971,520 B cap',o&&o.bytes);
   const files=o&&o.files?(Array.isArray(o.files)?o.files.map(x=>x.u||x.url||x.path||x.name||x[0]||JSON.stringify(x)):Object.keys(o.files)):[];
   rec(files.some(x=>/turtle-v7b-v210\.js/.test(String(x))),f+' lists turtle-v7b-v210.js')}
  /* AD files vs shipped art: the embedded art is the handoff art, byte for byte */
  let js='';try{js=fs.readFileSync(TREE+'/turtle-v7b-v210.js','utf8')}catch(e){}
  const emb=x=>js.indexOf(JSON.stringify(x).slice(1,-1))>=0;
  rec(emb(REF.tuck),'embedded tuck art = turtle-tuck.svg');rec(emb(REF.swim),'embedded swim art = turtle-swim.svg');rec(emb(REF.lookup),'embedded lookup art = turtle-lookup.svg');
  rec(emb(REF.hillInner),'embedded hill inner = hillTurtle-inner recipe');rec(emb(REF.scInner),'embedded sound-card inner = SCART101 recipe');
  {let ok=false;try{const m=/\n waves:(\[.*\])\n\};/.exec(js);ok=!!m&&JSON.stringify(JSON.parse(m[1]))===JSON.stringify(REF.wavesOps)}catch(e){}rec(ok,'embedded waves ops = waves-turtle-ops.json (parsed, deep-equal)')}
  rec(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(js),'no emoji in turtle-v7b-v210.js');
  rec(!/fetch\(|XMLHttpRequest|localStorage|sessionStorage|new Audio|AudioContext|https?:\/\//.test(js.replace(/xmlns="http:\/\/www\.w3\.org\/2000\/svg"/g,'').replace(/xmlns=\\"http:\/\/www\.w3\.org\/2000\/svg\\"/g,'')),'turtle-v7b-v210.js: no requests, storage, audio or outside urls');
 }

 /* ======== B. old-art signatures (from the base tree) ======== */
 let oldSigs=[];
 {
  const c=await L.open(browser,REFB,{w:390,theme:'warm',dpr:1});
  const old=await c.p.evaluate(()=>({tuck:turtleArt105('tuck',36,40),swim:turtleArt105('swim'),lookup:turtleArt105('lookup'),hill:ART101.hillTurtle(),sc:SCART101.turtle()}));
  const n=await (async()=>{const c2=await L.open(browser,BASE,{w:390,theme:'warm',dpr:1});const x=await c2.p.evaluate(()=>{window.LP_TURTLE_V7B_OFF=false;return {tuck:turtleArt105('tuck',36,40),swim:turtleArt105('swim'),lookup:turtleArt105('lookup'),hill:ART101.hillTurtle(),sc:SCART101.turtle()}});await c2.ctx.close();return x})();
  const leaf=async html=>sp.evaluate(([src,html])=>eval(src)(html),[LEAF,html]);
  const oldL=new Set(),newL=new Set();
  for(const k of Object.keys(old))for(const s of await leaf(old[k]))oldL.add(s);
  for(const k of Object.keys(n))for(const s of await leaf(n[k]))newL.add(s);
  /* signature = the attribute string as it appears in markup: build from old markup text with a regex for d= / points= / ellipse tuples */
  const toks=html=>{const t=new Set();for(const m of html.matchAll(/ d="([^"]{14,})"/g))t.add(' d="'+m[1]+'"');for(const m of html.matchAll(/<ellipse[^>]*>/g)){const e=m[0].replace(/ (fill|stroke|stroke-width|opacity|class|transform)="[^"]*"/g,'');t.add(e.slice(0,60))}return t};
  const oT=new Set(),nT=new Set();for(const k of Object.keys(old))for(const t of toks(old[k]))oT.add(t);for(const k of Object.keys(n))for(const t of toks(n[k]))nT.add(t);
  oldSigs=[...oT].filter(t=>!nT.has(t));
  rec(oldSigs.length>=20,'old-art signature set built from the base tree ('+oldSigs.length+' old-only strings)',oldSigs.length);
  fs.writeFileSync(OUT+'/old-sigs.json',JSON.stringify(oldSigs,null,1));
  await c.ctx.close();
  /* is the old art really different from the new art on the tree under test? (turns the gate red on the base tree) */
  rec(oldSigs.length>0&&Object.keys(old).every(k=>old[k]!==n[k]),'on the tree under test every turtle function returns different art than the base tree',Object.keys(old).filter(k=>old[k]===n[k]));
 }

 /* ======== C. static scan of shipped files for turtle art ======== */
 {
  const skip=new Set(['_archive','gates','tools','docs','.git','audio','node_modules','packs','gallery','u14-notes','lyrics','sky','looks','print','story-styles','grow-modes']);
  const hits={};const walk=d=>{for(const f of fs.readdirSync(d,{withFileTypes:true})){if(skip.has(f.name)||f.name.startsWith('.'))continue;const p=d+'/'+f.name;
   if(f.isDirectory()){walk(p);continue}
   if(!/\.(js|html|css|svg|txt|py)$/.test(f.name))continue;const s=fs.readFileSync(p,'utf8');const rel=p.slice(TREE.length+1);
   const mention=/turtle/i.test(s),art=mention&&/(<svg|<path|ellipse\(|Path2D|<ellipse)/.test(s);
   const oldHit=oldSigs.filter(t=>s.indexOf(t)>=0).length;
   if(mention&&(art||oldHit))hits[rel]={oldHit,art}}};walk(TREE);
  fs.writeFileSync(OUT+'/turtle-inventory.json',JSON.stringify(hits,null,1));
  const KNOWN={ /* every shipped file that holds turtle art, and why it is fine */
   'turtle-v7.js':'v7 art (five surfaces already live)','turtle-v7b-v210.js':'v7b art (this build)',
   'v105.js':'old poses and Waves body kept as the fallback; shadowed by the v7b wraps and the waves hook (checked live below)',
   'counting-lamp.js':'old LP_LAMP_ART.turtleCorner kept as the fallback; turtleArt105 wrapped by v7b (checked live below)',
   'companions-v167.js':'Ripple Turtle companion (kept)','eggs-v199.js':'egg (kept)','v199.js':'egg svg (kept)','v101-art.js':'companion art (kept)','v16-art.js':'avatar art (v7 wrap)',
   'art63.js':'emoji-to-art name map only','companion-motion.js':'Ripple companion motion','u14-notes.js':'corner placement list','v10.js':'word tag regex','v101.js':'friend progress keys','v131-132.js':'calls the corner placement','draw-song-v209.js':'calls the corner placement (turtlePlace105) and draws its own song art; no turtle art (oldHit 0)','v175-183.js':'calls the corner placement, companion canon','v186.js':'calls the corner placement','v187.js':'wrap flag','v190.js':'Grown-ups corner placement','v198.js':'seed list (Pythagoras tree, not turtle art)','v137-145.js':'Ripple companion constellation art (kept)','v165-174.js':'companion list (kept)','index.html':'script tags','v111.js':'star silhouette, not visible to kids','v147-164.js':'friendMark, row hidden by v198','v106.js':'zoom hidden turtle (v7 wrap) and Share a pie (tuck wrap)',
   'v119-129.js':'pattern toys (tuck wrap)','math.js':'counting card (v7 wrap) and fallback','stamps-remake.js':'paint stamp (v7 wrap)','v112.js':'Sky corner (v7 hook)','pattern-hunt-v211.js':'LB-61 Pattern Hunt: mentions turtle (shell fact, placement call), no turtle art','night-sky-v211.js':'LB-61 night sky: moves the existing sea-turtle fact card, no turtle art'};
  const unknown=Object.keys(hits).filter(f=>!KNOWN[f]);
  rec(unknown.length===0,'every shipped file with turtle art is in the spot map (no unmapped file)',unknown);
  const oldFiles=Object.keys(hits).filter(f=>hits[f].oldHit);
  const allowedOld=['v105.js','counting-lamp.js'];
  rec(oldFiles.every(f=>allowedOld.indexOf(f)>=0),'old-art strings live only in v105.js and counting-lamp.js (shadowed fallbacks)',oldFiles);
 }

 /* ======== D. per combo browser checks ======== */
 for(const w of WIDTHS)for(const theme of THEMES)for(const lang of LANGS){
  const tag=w+' '+theme+' '+lang;
  const c=await L.open(browser,BASE,{w,theme,dpr:2,lang,av:'svg:turtle'});const p=c.p;
  await p.addStyleTag({content:FIXED_FREEZE});
  rec(await p.evaluate(()=>typeof LANG==='undefined'?'?':LANG)===lang||lang==='en','['+tag+'] app language is '+lang);
  /* wrap marks (once per width, warm, en) */
  if(w===WIDTHS[0]&&theme===THEMES[0]&&lang===LANGS[0]){
   const m=await p.evaluate(()=>{const chain=f=>{const a=[];for(let i=0;f&&i<64;i++){a.push(Object.keys(f).filter(k=>/^_lp/.test(k)&&k!=='_lpPrev').join('+')||'-');f=f._lpPrev}return a};
    return {tuck:chain(window.turtleArt105),hill:chain(ART101.hillTurtle),sc:chain(SCART101.turtle),waves:chain(window.wavesTurtleV7b),count:chain(window.mathArtTurtle)}});
   rec(m.tuck[0]==='_lpTurtle7b210','turtleArt105 top wrap has the v7b mark',m.tuck);
   rec(m.tuck.some(x=>x==='_lpLampCL'),'turtleArt105 chain still holds the counting-lamp wrap underneath',m.tuck);
   rec(m.hill[0]==='_lpTurtle7b210','ART101.hillTurtle has the v7b mark',m.hill);rec(m.sc[0]==='_lpTurtle7b210','SCART101.turtle has the v7b mark',m.sc);
   rec(m.waves[0]==='_lpTurtle7b210','wavesTurtleV7b hook has the v7b mark',m.waves);
   rec(m.count[0]==='_lpTurtleV7','counting-card turtle is still the v7 wrap (unchanged)',m.count);
   const off=await p.evaluate(()=>{window.LP_TURTLE_V7B_OFF=true;const o={tuck:turtleArt105('tuck',36,40),swim:turtleArt105('swim'),lookup:turtleArt105('lookup'),hill:ART101.hillTurtle(),sc:SCART101.turtle()};window.LP_TURTLE_V7B_OFF=false;
    return Object.fromEntries(Object.keys(o).map(k=>[k,o[k].indexOf('data-lp-turtle7b')<0]))});
   rec(Object.values(off).every(Boolean),'LP_TURTLE_V7B_OFF=true restores the previous art on every function',off)}
  const spots=SP.SPOTS.filter(s=>!ONLY||ONLY.indexOf(s.id)>=0);
  for(const S of spots){
   const t=tag+' '+S.id;
   try{
    const res=await SP.openSpot(p,S.id,lang);
    if(S.kind==='canvas')continue;
    await p.addStyleTag({content:FIXED_FREEZE});
    const r=await waitBox(p,S.sel,6000);
    rec(r&&r.w>0&&r.h>0,'['+t+'] opens and the turtle is on screen',r&&[r.sx|0,r.sy|0,r.sw|0,r.sh|0]);
    if(!(r&&r.w>0))continue;
    const info=await p.evaluate(([sel,SIG])=>{const e=document.querySelector(sel);const s=e.tagName.toLowerCase()==='svg'?e:e.closest('svg');
     const root=e.tagName.toLowerCase()==='svg'?e:e;const cnt=q=>root.querySelectorAll(q).length;
     return {marker:(e.getAttribute('data-lp-turtle7b')||(e.querySelector('[data-lp-turtle7b]')&&'child')||null),eye:cnt('.p-eye'),leg:cnt('.p-leg'),tail:cnt('.p-tail'),
      mouth:cnt('[class*=mouth],[class*=smile]'),aria:s.getAttribute('aria-hidden')+'/'+s.getAttribute('focusable'),cls:s.getAttribute('class'),pose:s.getAttribute('data-turtle-pose'),corner:s.getAttribute('data-lp-turtle'),
      sig:eval(SIG)(root),hasEmoji:/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(root.outerHTML)}},[S.sel,SIGSRC]);
    rec(!!info.marker,'['+t+'] carries the v7b marker',info.marker);
    rec(info.eye===1&&info.leg===4&&info.tail===1&&info.mouth===0,'['+t+'] anatomy: 1 eye, 4 legs, 1 tail, no mouth',[info.eye,info.leg,info.tail,info.mouth]);
    rec(!info.hasEmoji,'['+t+'] no emoji in the art');
    if(S.kind==='corner'||S.id==='share-pie'||S.id.startsWith('toy-')||S.id.startsWith('lookup')){
     rec(info.pose===S.pose&&/turtleArt105/.test(info.cls||''),'['+t+'] keeps class turtleArt105 and data-turtle-pose='+S.pose,[info.cls,info.pose]);
     rec(/true\/false/.test(info.aria),'['+t+'] aria-hidden=true and focusable=false',info.aria)}
    if(S.kind==='corner'||S.id==='share-pie'||S.id.startsWith('toy-'))rec(info.corner==='corner','['+t+'] keeps data-lp-turtle=corner',info.corner);
    /* reference markup for this spot (AD files) */
    const refKey=S.pose;const refSvg=REF[refKey==='hill'?'hill':refKey==='sc'?'sc':refKey];
    const refSig=await p.evaluate(([html,SIG,pose])=>{const d=new DOMParser().parseFromString(html,'image/svg+xml').documentElement;let root=d;if(pose==='hill'||pose==='sc')root=d.querySelector(':scope>g');return eval(SIG)(root)},[refSvg,SIGSRC,refKey]);
    const sameSig=a=>a&&refSig&&a.length===refSig.length&&a.every((x,i)=>x===refSig[i]);
    rec(sameSig(info.sig),'['+t+'] leaf-by-leaf equal to the AD file ('+refSig.length+' elements)',sameSig(info.sig)?undefined:{got:info.sig.length,want:refSig.length,first:info.sig.findIndex((x,i)=>x!==refSig[i])});
    /* pixels: original, background (art hidden), AD reference swapped in place */
    const pad=3,dpr=2;
    const r2=await rectOf(p,S.sel,true);
    const a=await clipShot(p,r2,pad);
    await p.evaluate(sel=>{const e=document.querySelector(sel),m=e.querySelector('.turtle-master');m.__vis=m.style.visibility;m.style.visibility='hidden'},S.sel);
    const bg=await clipShot(p,r2,pad);
    await p.evaluate(sel=>{const e=document.querySelector(sel),m=e.querySelector('.turtle-master');m.style.visibility=m.__vis||''},S.sel);
    await p.evaluate(([sel,html,pose])=>{document.querySelectorAll('[data-tv7b-ref]').forEach(x=>x.removeAttribute('data-tv7b-ref'));const e=document.querySelector(sel);const d=new DOMParser().parseFromString(html,'image/svg+xml').documentElement;
     if(pose==='hill'||pose==='sc'){const g=document.importNode(d.querySelector(':scope>g'),true);g.setAttribute('data-tv7b-ref','1');e.replaceWith(g)}
     else{const n=document.importNode(d,true);n.setAttribute('width',e.getAttribute('width'));n.setAttribute('height',e.getAttribute('height'));n.setAttribute('class',e.getAttribute('class')||n.getAttribute('class'));n.setAttribute('data-tv7b-ref','1');e.replaceWith(n)}},[S.sel,refSvg,refKey]);
    await p.waitForTimeout(80);
    const rf=await clipShot(p,await rectOf(p,'[data-tv7b-ref]',false),pad);
    if(process.env.TV7B_DUMP){const d=OUT+'/dump';fs.mkdirSync(d,{recursive:true});const k=d+'/'+tag.replace(/ /g,'_')+'__'+S.id;fs.writeFileSync(k+'.a.png',a);fs.writeFileSync(k+'.bg.png',bg);fs.writeFileSync(k+'.ref.png',rf)}
    const an=await pxAnalyze(b64(a),b64(bg),b64(rf),dpr);
    rec(an.diffRef===0,'['+t+'] pixels equal the AD reference swapped in place',{diffPx:an.diffRef,max:an.maxRef});
    if(COVERED.has(S.id)){rec(an.ink===0,'['+t+'] covered by the existing screen chrome, exactly like the base tree (no turtle pixels show either way; checked on the base tree too)',an.ink);const sc0=await dynScan(p,t,oldSigs);rec(sc0.length===0,'['+t+'] no old turtle art in the rendered screen',sc0.slice(0,2));continue}
    rec(an.ink>60,'['+t+'] the turtle has ink (not blank)',an.ink);
    rec(an.fill>=0.30,'['+t+'] not hollow: filled share of its box >= 0.30',+an.fill.toFixed(2));
    const minRatio=S.pose==='hill'?1.05:2.2;rec(an.greenFrac>=0.10&&an.ratio>=minRatio,'['+t+'] not pale: shell green share >= 10% and contrast with the paper >= 2.2:1 (hill 1.05:1, green shell on the tan slope) from real pixels',{green:+an.greenFrac.toFixed(2),ratio:+an.ratio.toFixed(2)});
    if(S.pose!=='hill'&&S.pose!=='sc'){
     const bx=an.bbox,pp=pad*dpr,W=an.W,Hh=an.H;
     const edge=(bx[0]<=pp+0)||(bx[1]<=pp+0)||(bx[2]>=W-pp-1)||(bx[3]>=Hh-pp-1);
     rec(!edge,'['+t+'] not clipped: ink stays inside its own svg box',{bbox:bx,box:[pp,pp,W-pp-1,Hh-pp-1]})}
    const sc=await dynScan(p,t,oldSigs);rec(sc.length===0,'['+t+'] no old turtle art in the rendered screen',sc.slice(0,2));
   }catch(e){rec(false,'['+t+'] visited without error',String(e).slice(0,180))}
  }
  /* every screen: scan for any old art left anywhere */
  {const ids=await p.evaluate(()=>[...document.querySelectorAll('main section[id], body > section[id]')].map(s=>s.id));
   let n=0,bad=[];for(const id of ids){try{await p.evaluate(i=>{try{show(i)}catch(e){}},id);await p.waitForTimeout(120);const sc=await dynScan(p,id,oldSigs);n++;if(sc.length)bad.push(id+':'+sc[0])}catch(e){}}
   rec(n>=25&&bad.length===0,'['+tag+'] every screen ('+n+') shows no old turtle art',bad.slice(0,3))}
  check:{rec(c.errs.length===0,'['+tag+'] no page errors',c.errs.slice(0,2));rec(c.outside.length===0,'['+tag+'] no outside requests',c.outside.slice(0,2))}
  await WAVES(c,w,theme,lang,tag);
  await RIPPLE(w,theme,lang,tag);
  await c.ctx.close();
 }
 await browser.close();
 finish(false);
})();

/* ======== Waves canvas ======== */
async function WAVES(c,w,theme,lang,tag){
 const p=c.p,first=(theme===THEMES[0]&&lang===LANGS[0]);
 const recipe=REF.wavesJs.replace('/* paste waves-turtle-ops.json here */ null',JSON.stringify(REF.wavesOps));
 const run=(W,H)=>p.evaluate(([W,H,recipe])=>{
  const AD=new Function(recipe+';return wavesTurtleV7b;')();
  const mk=()=>{const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d',{willReadFrequently:true});x.fillStyle='#0b1020';x.fillRect(0,0,W,H);return x};
  const none=t=>{const x=mk(),sv=window.wavesTurtleV7b;window.wavesTurtleV7b=()=>true;try{btDrawWaves101(x,W,H,t,1)}finally{window.wavesTurtleV7b=sv}return x};
  const real=t=>{const x=mk();btDrawWaves101(x,W,H,t,1);return x};
  const old=t=>{const x=mk(),sv=window.LP_TURTLE_V7B_OFF;window.LP_TURTLE_V7B_OFF=true;try{btDrawWaves101(x,W,H,t,1)}finally{window.LP_TURTLE_V7B_OFF=sv}return x};
  const ref=t=>{const x=none(t);const reduce=typeof lampReduced73==='function'&&lampReduced73();const u=reduce?0.5:((t+32)/64)%2,k=u<1?u:2-u,ease=.5-.5*Math.cos(k*Math.PI);
   const px=W*(.14+.36*ease),py=H*(.34+(reduce?0:.02)*Math.sin(t*.1)),sc=Math.min(W,H)*0.08;
   const lc=document.createElement('canvas');lc.width=W;lc.height=H;const lx=lc.getContext('2d');lx.translate(px,py);lx.scale(sc/40,sc/40);AD(lx);/* AD recipe, opaque, on its own layer */
   x.save();x.globalAlpha=Math.max(0,.5*1);x.drawImage(lc,0,0);x.restore();return x};
  const D=(a,b)=>{const A=a.getImageData(0,0,W,H).data,B=b.getImageData(0,0,W,H).data;let n=0,x0=1e9,y0=1e9,x1=-1,y1=-1,g=0,sr=0,sg=0,sb=0,br=0,bg=0,bb=0;
   for(let i=0;i<A.length;i+=4){const d=Math.abs(A[i]-B[i])+Math.abs(A[i+1]-B[i+1])+Math.abs(A[i+2]-B[i+2]);if(d>6){n++;const q=i/4,x=q%W,y=(q/W)|0;if(x<x0)x0=x;if(y<y0)y0=y;if(x>x1)x1=x;if(y>y1)y1=y}}return {n,bbox:n?[x0,y0,x1,y1]:null}};
  const lin=v=>{v/=255;return v<=0.04045?v/12.92:Math.pow((v+0.055)/1.055,2.4)};const lum=(r,g,b)=>0.2126*lin(r)+0.7152*lin(g)+0.0722*lin(b);
  const shellRatio=(x,y)=>{const a=x.getImageData(0,0,W,H).data,b=y.getImageData(0,0,W,H).data;let g=0,sr=0,sg=0,sb=0,br=0,bg=0,bb=0,ink=0;for(let i=0;i<a.length;i+=4){const d=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);if(d>6){ink++;
    if(Math.abs(a[i]-(0.5*111+0.5*b[i]))+Math.abs(a[i+1]-(0.5*154+0.5*b[i+1]))+Math.abs(a[i+2]-(0.5*122+0.5*b[i+2]))<14){g++;sr+=a[i];sg+=a[i+1];sb+=a[i+2];br+=b[i];bg+=b[i+1];bb+=b[i+2]}}}
   if(!g)return {g:0,ratio:0,ink};const l1=lum(sr/g,sg/g,sb/g),l2=lum(br/g,bg/g,bb/g);return {g,ratio:(Math.max(l1,l2)+0.05)/(Math.min(l1,l2)+0.05),ink}};
  const out=[];
  for(const t of [0,9,17,33,50,63]){
   const n1=none(t),n2=none(t),r=real(t),f=ref(t),o=old(t);
   const det=D(n1,n2).n,vsRef=D(r,f),vsNone=D(r,n1),vsOld=D(r,o),sh=shellRatio(r,n1),shOld=shellRatio(o,n1);
   out.push({t,det,vsRef:vsRef.n,ink:vsNone.n,bbox:vsNone.bbox,vsOld:vsOld.n,fill:vsNone.bbox?vsNone.n/((vsNone.bbox[2]-vsNone.bbox[0]+1)*(vsNone.bbox[3]-vsNone.bbox[1]+1)):0,green:sh.g,ratio:sh.ratio,oldRatio:shOld.ratio})}
  return out},[W,H,recipe]);
 const sizes=w<=400?[[390,844],[844,390]]:[[1280,800],[800,1280]];
 for(const [W,H] of sizes){
  const out=await run(W,H);
  for(const o of out){const t=tag+' waves '+W+'x'+H+' t='+o.t;
   rec(o.det===0,'['+t+'] waves background is deterministic (turtle-free draws equal)',o.det);
   rec(o.vsRef<=8,'['+t+'] canvas pixels equal the AD Waves recipe (opaque layer at alpha .5; <= 8 px of rounding)',{diffPx:o.vsRef});
   rec(o.vsOld>60,'['+t+'] differs from the previous (v105) turtle',o.vsOld);
   const b=o.bbox;rec(b&&b[0]>=2&&b[1]>=2&&b[2]<=W-3&&b[3]<=H-3,'['+t+'] turtle fully inside the canvas',b);
   rec(o.fill>=0.25,'['+t+'] not hollow (filled share of box)',+o.fill.toFixed(2));
   rec(o.green>40&&o.ratio>=0.9*o.oldRatio,'['+t+'] shell not paler than before (contrast with the sky '+o.ratio.toFixed(2)+' vs old '+o.oldRatio.toFixed(2)+')',{green:o.green})}}
 /* in-app: leave/return, rotate, tab hide/show, CPU timing (once per width on the first theme/lang, plus 1280 dark es) */
 if(first||(w>400&&theme==='dark'&&lang==='es')){
  const spy=await p.evaluate(()=>{window.__wv={n:0,last:null,W:0,H:0};const o=window.wavesTurtleV7b;window.wavesTurtleV7b=function(x){const r=o.apply(this,arguments);__wv.n++;__wv.last=r;__wv.W=x.canvas.width;__wv.H=x.canvas.height;return r};return true});
  const start=async()=>{await p.evaluate(()=>{show('bedtime')});await p.waitForTimeout(400);await p.evaluate(()=>{btStart(5,true);btSetScene101('waves')});await p.waitForTimeout(1300)};
  const snap=()=>p.evaluate(()=>({n:__wv.n,last:__wv.last,W:__wv.W,H:__wv.H,cw:(document.querySelector('#btc')||{}).width,ch:(document.querySelector('#btc')||{}).height,scene:BT.scene}));
  await start();let s0=await snap();
  rec(s0.n>10&&s0.last===true&&s0.scene==='waves','['+tag+'] waves running: the v7b hook draws every frame',s0);
  await p.evaluate(()=>{show('hub')});await p.waitForTimeout(500);const sL=await snap();await p.waitForTimeout(600);const sL2=await snap();
  await start();const s1=await snap();
  rec(s1.n>sL2.n&&s1.last===true&&s1.scene==='waves','['+tag+'] waves after leave and return: still the v7b turtle',{before:sL2.n,after:s1.n,last:s1.last});
  const vp=p.viewportSize();await p.setViewportSize({width:vp.height,height:vp.width});await p.waitForTimeout(1200);const s2=await snap();
  rec(s2.n>s1.n+5&&s2.last===true&&s2.W===s2.cw&&s2.H===s2.ch&&s2.cw>0,'['+tag+'] waves after rotate: v7b turtle on the resized canvas',s2);
  await p.setViewportSize(vp);await p.waitForTimeout(1200);const s3=await snap();
  rec(s3.n>s2.n+5&&s3.last===true&&s3.W===s3.cw&&s3.cw>0,'['+tag+'] waves after rotating back: v7b turtle',s3);
  await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))});await p.waitForTimeout(700);
  await p.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))});await p.waitForTimeout(1000);const s4=await snap();
  rec(s4.n>=s3.n&&s4.last===true,'['+tag+'] waves after tab hide and show: v7b turtle',{n3:s3.n,n4:s4.n,last:s4.last});
  const out2=await run(s4.cw,s4.ch);rec(out2.every(o=>o.vsRef<=8),'['+tag+'] pixels still equal the AD recipe after leave/rotate/hide',out2.map(o=>o.vsRef));
  /* 4x CPU timing */
  const cdp=await c.ctx.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
  const tm=await p.evaluate(()=>{const W=1280,H=800,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
   const time=(fn,n)=>{const a=[];for(let i=0;i<n;i++){const t0=performance.now();fn(i*0.37);a.push(performance.now()-t0)}a.sort((p,q)=>p-q);return {mean:a.reduce((s,v)=>s+v,0)/n,p95:a[Math.floor(n*0.95)]}};
   const sv=window.wavesTurtleV7b;
   const real=time(t=>btDrawWaves101(x,W,H,t,1),150);
   window.wavesTurtleV7b=()=>true;const none=time(t=>btDrawWaves101(x,W,H,t,1),150);window.wavesTurtleV7b=sv;
   window.LP_TURTLE_V7B_OFF=true;const old=time(t=>btDrawWaves101(x,W,H,t,1),150);window.LP_TURTLE_V7B_OFF=false;
   return {real,none,old}});
  const frames=await p.evaluate(()=>new Promise(res=>{let n=0;const t0=performance.now();const st=[];let last=t0;const f=()=>{const t=performance.now();st.push(t-last);last=t;n++;if(t-t0<3000)requestAnimationFrame(f);else res({n,max:Math.max(...st)})};requestAnimationFrame(f)}));
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});
  const added=tm.real.mean-tm.none.mean;
  rec(tm.real.mean<=8&&tm.real.p95<=16,'['+tag+'] Waves frame at 4x CPU, 1280x800: mean <= 8 ms and p95 <= 16 ms',{real:tm.real,none:tm.none,old:tm.old});
  rec(added<=2.0,'['+tag+'] the v7b turtle adds <= 2 ms per frame at 4x CPU (old turtle +'+(tm.old.mean-tm.none.mean).toFixed(2)+' ms)',{added:+added.toFixed(2)});
  rec(frames.n>=20,'['+tag+'] bedtime keeps animating under 4x CPU (frames in 3 s)',frames);
  await p.evaluate(()=>{try{btStop()}catch(e){}});
 }
}
/* ======== Ripple Turtle companion and egg: identical to the base tree ======== */
async function RIPPLE(w,theme,lang,tag){
 if(lang!==LANGS[0])return;
 const grab=async url=>{const c=await L.open(browser,url,{w,theme,dpr:2,lang,av:'svg:turtle'});const p=c.p;await p.addStyleTag({content:FIXED_FREEZE});
  const m=await p.evaluate(()=>{const comp=[1,2,3,4,5,6].map(s=>friendArtInner101('turtle',s));let egg=[];try{egg=[0,1,2,3].map(f=>IL199.svg('turtle',f,{}))}catch(e){egg=['ERR '+e]}return {comp,egg}});
  const shots=[];
  for(let i=0;i<10;i++){await p.evaluate(([html,i])=>{let d=document.getElementById('__rp');if(!d){d=document.createElement('div');d.id='__rp';d.style.cssText='position:fixed;left:0;top:0;width:140px;height:140px;background:#fff;z-index:99999';document.body.appendChild(d)}
    d.innerHTML=i<6?'<svg viewBox="0 0 100 100" width="130" height="130">'+html+'</svg>':html},[i<6?m.comp[i]:m.egg[i-6],i]);await p.waitForTimeout(60);shots.push(await p.screenshot({clip:{x:0,y:0,width:140,height:140}}))}
  const kids=await p.evaluate(()=>{show('kids');return 1});await c.ctx.close();return {m,shots}};
 const A=await grab(BASE),B=await grab(REFB);
 {const cc=await L.open(browser,REFB,{w,theme,dpr:2,lang,av:'svg:turtle'});await cc.p.addStyleTag({content:FIXED_FREEZE});
  for(const id of ['corner-paint','corner-bedtime']){await SP.openSpot(cc.p,id,lang);const sel='#'+id.split('-')[1]+' [data-turtle105] svg';const r0=await rectOf(cc.p,sel,true);const s1=await clipShot(cc.p,r0,3);await cc.p.evaluate(s=>{document.querySelector(s).style.visibility='hidden'},sel);const s2=await clipShot(cc.p,r0,3);rec(s1.equals(s2),'['+tag+'] base tree: the '+id+' turtle is also fully covered (so v7b cannot show it either)',s1.length)}
  await cc.ctx.close()}
 rec(A.m.comp.every((x,i)=>x===B.m.comp[i])&&A.m.comp.every(x=>x.length>200),'['+tag+'] Ripple Turtle companion art (stages 1-6) is byte-identical to the base tree',A.m.comp.map(x=>x.length));
 rec(A.m.egg.length===4&&A.m.egg.every((x,i)=>x===B.m.egg[i]&&x.length>200&&x.indexOf('ERR')<0),'['+tag+'] turtle egg art (4 fill levels) is byte-identical to the base tree',A.m.egg.map(x=>x.length));
 let same=0;for(let i=0;i<10;i++)if(A.shots[i].equals(B.shots[i]))same++;
 rec(same===10,'['+tag+'] companion stages and egg are pixel-identical to the base tree (10 renders)',same);
 rec(A.shots.every(s=>s.length>1500),'['+tag+'] the renders are not blank',A.shots.map(s=>s.length));
}

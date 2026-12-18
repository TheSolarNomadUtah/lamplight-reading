#!/usr/bin/env node
/* gates/art3-sky-songs-notes-v216.js : three art changes (Sky word cards navy ring + cream corners, Songs hub tile cream plate,
   Notes hub tile gold ring removed in dark/contrast/night/bedtime), test copy on live c7ae5cd, cache lamplight-v204r55. TEST COPY, NOT FOR SHIP.
   usage: ART3_BASE=http://127.0.0.1:9861 ART3_TREE=/workspace/reading-app-art3 node gates/art3-sky-songs-notes-v216.js
   env (unique names): ART3_BASE (local server only), ART3_TREE (files of the tree under test), ART3_MIN (default 65), ART3_OUT, ART3_TAG.
   Fails when fewer checks than ART3_MIN ran. Must FAIL on live c7ae5cd. */
const {chromium}=require('/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core');
const fs=require('fs'),path=require('path');
const BASE=process.env.ART3_BASE||'http://127.0.0.1:9861';
const TREE=process.env.ART3_TREE||path.join(__dirname,'..');
const MIN=+(process.env.ART3_MIN||65);
const OUT=process.env.ART3_OUT||'/workspace/art3-sky-songs-notes/out';
const TAG=process.env.ART3_TAG||'fix';
const CACHE='lamplight-v204r55';
fs.mkdirSync(OUT,{recursive:true});
let pass=0,fail=0;const results=[];
function check(name,ok,info){if(ok)pass++;else fail++;results.push({name,ok:!!ok,info:info===undefined?'':info});console.log((ok?'PASS ':'FAIL ')+name+(info===undefined?'':' '+JSON.stringify(info).slice(0,300)))}
const rd=f=>fs.readFileSync(path.join(TREE,f),'utf8');
const PIXFN="window.__art3px=async function(b64){const img=new Image();img.src=b64;await img.decode();const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const g=c.getContext('2d');g.drawImage(img,0,0);return {w:c.width,h:c.height,d:Array.from(g.getImageData(0,0,c.width,c.height).data)}};";
function rgbOf(s){if(!s)return null;const m=/rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(s);if(m)return [+m[1],+m[2],+m[3]];const h=s.replace('#','');if(h.length===6)return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];return null}
function near(p,hex,tol){const c=rgbOf(hex);return !!p&&!!c&&Math.abs(p[0]-c[0])<=tol&&Math.abs(p[1]-c[1])<=tol&&Math.abs(p[2]-c[2])<=tol}
function P(im,x,y){x=Math.max(0,Math.min(im.w-1,Math.round(x)));y=Math.max(0,Math.min(im.h-1,Math.round(y)));const i=(y*im.w+x)*4;return [im.d[i],im.d[i+1],im.d[i+2],im.d[i+3]]}
async function shotB64(loc){const buf=await loc.screenshot({animations:'disabled'});return 'data:image/png;base64,'+buf.toString('base64')}
async function decode(p,b64){return p.evaluate(b=>window.__art3px(b),b64)}
function save(b64,name){fs.writeFileSync(path.join(OUT,name),Buffer.from(b64.split(',')[1],'base64'))}

async function open(b,W,look,sw){
 const ctx=await b.newContext({viewport:{width:W,height:W<700?844:900},deviceScaleFactor:2,serviceWorkers:sw?'allow':'block',reducedMotion:'reduce',hasTouch:true});
 const outside=[];
 ctx.on('request',q=>{const u=q.url();if(/^https?:/.test(u)&&!/^https?:\/\/(127\.0\.0\.1|localhost)[:/]/.test(u))outside.push(u)});
 await ctx.addInitScript(PIXFN);
 await ctx.addInitScript("try{if(!localStorage.getItem('art3_seeded')){localStorage.setItem('art3_seeded','1');localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_whatsnew101','1');localStorage.setItem('lamp_lang_device','en');localStorage.setItem('lamp_lang','en');localStorage.setItem('lamp_look',JSON.stringify({theme:'"+(look==='night'||look==='bedtime'?'dark':look)+"',fs:1,lh:1.6,ff:'serif'}))}}catch(e){}");
 const p=await ctx.newPage();const errs=[];
 p.on('pageerror',e=>errs.push('ERR '+String(e).slice(0,160)));
 p.on('response',r=>{if(r.status()>=400)errs.push(r.status()+' '+r.url())});
 await p.goto(BASE+'/index.html?art3='+Date.now(),{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>typeof show==='function'&&typeof renderCards==='function'&&typeof cardSVG==='function',null,{timeout:30000});
 await p.waitForTimeout(1500);
 await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>{try{d.close()}catch(e){}}));
 if(look==='night'||look==='bedtime')await p.evaluate(l=>document.body.classList.add(l),look);
 return {ctx,p,errs,outside};
}

async function skyCards(p,label,shotName){
 for(let i=0;i<5;i++){
  await p.evaluate(i=>{show('cards');CD={deck:'sky',i};renderCards()},i);await p.waitForTimeout(700);
  const meta=await p.evaluate(()=>{const s=document.querySelector('#cards svg.cardart:not(.mini)');if(!s)return null;const r=s.querySelector('rect');
   const sky=CARDS.filter(c=>c[0]==='sky');return {rect:r&&r.getAttribute('fill'),rx:r&&r.getAttribute('rx'),ring:[...s.querySelectorAll('circle')].some(c=>c.getAttribute('r')==='146'&&c.getAttribute('cx')==='150'&&(c.getAttribute('fill')||'').toLowerCase()==='#1f2a44'),word:(sky[CD.i]||[])[1]}});
  if(!meta){check(label+' sky card '+i+' corners are Home cream',false,'no card svg');check(label+' sky card '+i+' navy ring',false,'no card svg');continue}
  const b64=await shotB64(p.locator('#cards svg.cardart:not(.mini)').first());
  if(shotName)save(b64,shotName+'-sky'+i+'.png');
  const im=await decode(p,b64);const u=im.w/300;
  const corners=[[24,24],[276,24],[24,276],[276,276]].map(([x,y])=>P(im,x*u,y*u));
  const ring=[[150,9],[150,291],[9,150],[291,150]].map(([x,y])=>P(im,x*u,y*u));
  const cornersCream=corners.every(c=>near(c,'#f3e9dc',10));
  const ringNavy=ring.every(c=>near(c,'#1f2a44',14));
  check(label+' sky card '+i+' ('+meta.word+'): rounded-square corners are Home cream #f3e9dc (pixels)',cornersCream&&(meta.rect||'').toLowerCase()==='#f3e9dc'&&meta.rx==='36',{rect:meta.rect,rx:meta.rx,corners});
  check(label+' sky card '+i+' ('+meta.word+'): navy ring #1f2a44 around the cream circle (pixels)',ringNavy&&meta.ring,{ringEl:meta.ring,ring});
 }
}

async function hub(p,label,shotName,look){
 await p.evaluate(()=>show('hub'));if(look==='night'||look==='bedtime')await p.evaluate(l=>document.body.classList.add(l),look);await p.waitForTimeout(1600);
 const info=await p.evaluate(()=>{
  const songs=document.querySelector('#hub [data-songs88]');const ss=songs&&songs.querySelector('svg');
  const notes=document.querySelector('#hub [data-u14tile]');const ns=notes&&(notes.querySelector('.lamp-art63')||notes.querySelector('svg'));
  const plate=ss&&ss.querySelector('circle.art-plate63');
  const tiles=[...document.querySelectorAll('#hub .hubtile')].filter(t=>t.getBoundingClientRect().width>0&&t!==songs&&t!==notes);
  const neigh=tiles.map(t=>{const s=t.querySelector('svg');const pl=s&&s.querySelector('.art-plate63');if(!pl||!s.viewBox)return null;const cs=getComputedStyle(pl);const r=pl.getBoundingClientRect();const scale=s.getBoundingClientRect().width/s.viewBox.baseVal.width;return {label:t.textContent.trim().slice(0,18),dia:+r.width.toFixed(1),stroke:cs.stroke,px:+(parseFloat(cs.strokeWidth)*scale).toFixed(2)}}).filter(Boolean);
  const pl=plate?(()=>{const cs=getComputedStyle(plate);const r=plate.getBoundingClientRect();const scale=ss.getBoundingClientRect().width/ss.viewBox.baseVal.width;return {fill:cs.fill,stroke:cs.stroke,dia:+r.width.toFixed(1),px:+(parseFloat(cs.strokeWidth)*scale).toFixed(2)}})():null;
  return {songs:!!songs,plate:pl,songsColor:ss&&getComputedStyle(ss).color,notes:!!notes,notesShadow:ns&&getComputedStyle(ns).boxShadow,neigh,theme:document.documentElement.getAttribute('data-look-theme'),body:document.body.className};
 });
 if(shotName){await p.screenshot({path:path.join(OUT,shotName+'-hub.png'),fullPage:true});
  for(const [k,sel] of [['songs','#hub [data-songs88]'],['notes','#hub [data-u14tile]']]){const el=p.locator(sel).first();if(await el.count()){await el.scrollIntoViewIfNeeded().catch(()=>{});await el.screenshot({path:path.join(OUT,shotName+'-'+k+'.png'),animations:'disabled'}).catch(e=>{})}}}
 let spx=null;
 if(info.songs){const b64=await shotB64(p.locator('#hub [data-songs88] svg').first());const im=await decode(p,b64);spx=[P(im,im.w*0.07,im.h*0.5),P(im,im.w*0.93,im.h*0.5),P(im,im.w*0.5,im.h*0.93)]}
 check(label+' Songs tile has the cream plate #fff2d8 (element + pixels)',!!info.plate&&near(rgbOf(info.plate.fill),'#fff2d8',6)&&!!spx&&spx.filter(c=>near(c,'#fff2d8',12)).length>=2,{plate:info.plate,px:spx,color:info.songsColor});
 return info;
}

async function notesRing(p,label,info){
 const el=p.locator('#hub [data-u14tile] .lamp-art63').first();let gold=null;
 if(await el.count()){const bb=await el.boundingBox();if(bb){const pad=8;const buf=await p.screenshot({clip:{x:Math.max(0,bb.x-pad),y:Math.max(0,bb.y-pad),width:bb.width+2*pad,height:bb.height+2*pad},animations:'disabled'});
  save('data:image/png;base64,'+buf.toString('base64'),TAG+'-'+label.replace(/ /g,'-')+'-notesring.png');
  const im=await decode(p,'data:image/png;base64,'+buf.toString('base64'));const cx=im.w/2,cy=im.h/2;const R=bb.width*2;gold=0;let band=0;
  for(let y=0;y<im.h;y++)for(let x=0;x<im.w;x++){const d=Math.hypot(x+0.5-cx,y+0.5-cy);if(d>R/2+0.5&&d<R/2+8){band++;const c=P(im,x,y);if(c[0]>185&&c[1]>135&&c[1]<220&&c[2]<135&&c[0]-c[2]>75)gold++}}
  gold={gold,band}}}
 const shadowNone=!info.notesShadow||info.notesShadow==='none';
 check(label+' Notes tile has no gold ring (box-shadow none + no gold pixels outside the plate)',info.notes&&shadowNone&&!!gold&&gold.gold<=Math.max(3,gold.band*0.02),{shadow:info.notesShadow,gold,theme:info.theme,body:info.body});
}

async function oddFoot(p,label){
 const l97=rd('v16-art.js').split('\n')[96];
 await p.evaluate(()=>{if(typeof pOpen71==='function')pOpen71('odd');l63Start('odd',2);show('games');
  const i=L63.s.deck.findIndex(r=>r[4]==='Three pictures are parts of the body.');if(i>=0){const d=L63.s.deck;[d[0],d[i]]=[d[i],d[0]]}L63.s.round=0;l63Round();l63Render()});
 await p.waitForTimeout(900);
 const t=await p.evaluate(()=>{const s=[...document.querySelectorAll('#games .l63choices button[data-l63-pick] svg.lamp-art63')].find(s=>s.dataset.originalArt==='foot');
  const ks=[...document.querySelectorAll('#games .l63choices button[data-l63-pick] svg.lamp-art63')].map(s=>s.dataset.originalArt);
  return {present:!!s,html:s?s.innerHTML:'',ks}});
 const m=/d="(M 120\.11 134\.88[^"]*)"/.exec(l97);const liveD=m?m[1].slice(0,120):null;
 const old=/M90 70 Q80 160/.test(t.html);
 if(t.present){const b64=await shotB64(p.locator('#games .l63choices button[data-l63-pick] svg.lamp-art63[data-original-art="foot"]').first());save(b64,TAG+'-'+label.replace(/ /g,'-')+'-oddfoot.png')}
 check(label+' Odd One Out foot tile shows the live 70% foot drawing, not the old foot',t.present&&!!liveD&&t.html.includes(liveD)&&!old,{present:t.present,ks:t.ks,hasLive:!!liveD&&t.html.includes(liveD),old});
}

(async()=>{
 const sw=rd('sw.js');const cm=/const C='([^']+)'/.exec(sw);
 check('sw cache is '+CACHE,!!cm&&cm[1]===CACHE,cm&&cm[1]);
 const F=(/const F=\[([^\]]*)\]/.exec(sw)||[])[1]||'';
 check('sw precache still lists v16-art.js, v89.js and u14-notes.js',["'v16-art.js'","'v89.js'","'u14-notes.js'"].every(x=>F.includes(x)));
 for(const f of ['offline.json','offline-opus.json']){const j=JSON.parse(rd(f));const bad=j.files.filter(([n,s])=>{const q=n==='./'?'index.html':n;try{return fs.statSync(path.join(TREE,q)).size!==s}catch(e){return true}});
  check(f+' sizes match the files on disk',bad.length===0,bad.slice(0,5));
  const names=j.files.map(x=>x[0]);check(f+' lists v16-art.js, v89.js and u14-notes.js',['v16-art.js','v89.js','u14-notes.js'].every(x=>names.includes(x)));
  if(f==='offline.json'){const tot=j.files.reduce((a,x)=>a+x[1],0);check('offline.json total <= 20,971,520 B',tot<=20971520&&j.bytes===tot,{tot,bytes:j.bytes})}}
 const l97=rd('v16-art.js').split('\n')[96];
 check('v16-art.js line 97 is the live 70% foot (starts M 120.11 134.88, no old M90 70 Q80 160 path)',/foot:\(f\)=>`<path d="M 120\.11 134\.88/.test(l97)&&!/M90 70 Q80 160/.test(rd('v16-art.js')));
 {const B='/workspace/art3-sky-songs-notes/base-c7ae5cd/v16-art.js';const a=rd('v16-art.js').split('\n'),b=fs.readFileSync(B,'utf8').split('\n');const diff=a.map((l,i)=>l!==b[i]?i+1:-1).filter(i=>i>0);check('v16-art.js differs from live c7ae5cd only on line 113 (Sky star brown heart eyes not included)',a.length===b.length&&diff.length===1&&diff[0]===113,{diff,lines:[a.length,b.length]})}

 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 const allErr=[],allOut=[];const summary={};
 try{
  for(const look of ['warm','dark','contrast','night','bedtime']){
   const A=await open(b,390,look,false);
   const lab='390 '+look;
   if(look==='warm'||look==='dark')await skyCards(A.p,lab,TAG+'-390-'+look);
   const info=await hub(A.p,lab,TAG+'-390-'+look,look);
   summary[look]={plate:info.plate,neigh:info.neigh,notesShadow:info.notesShadow};
   if(look!=='warm'){if((look==='night'||look==='bedtime')&&!info.body.split(/\s+/).includes(look))check(lab+' body has the '+look+' class while the hub is measured',false,{body:info.body});else if(look==='night'||look==='bedtime')check(lab+' body has the '+look+' class while the hub is measured',true,{body:info.body});await notesRing(A.p,lab,info);}
   else check(lab+' Notes tile warm unchanged: box-shadow none',info.notes&&(!info.notesShadow||info.notesShadow==='none'),{shadow:info.notesShadow});
   if(look==='warm'||look==='dark'){
    const tap=async sel=>{await A.p.evaluate(()=>show('hub'));await A.p.waitForTimeout(700);const el=A.p.locator('#hub '+sel).first();await el.scrollIntoViewIfNeeded();await el.tap();await A.p.waitForTimeout(1200);return A.p.evaluate(()=>[...document.querySelectorAll('section')].filter(s=>s.offsetParent).map(s=>s.id))};
    const s1=await tap('[data-songs88]');check(lab+' tapping the Songs tile opens Songs',s1.some(id=>/song/i.test(id))&&!s1.includes('hub'),s1);
    const s2=await tap('[data-u14tile]');check(lab+' tapping the Notes tile leaves the hub and opens its screen',s2.length>0&&!s2.includes('hub'),s2);
    await oddFoot(A.p,lab);
   }
   allErr.push(...A.errs.map(e=>lab+' '+e));allOut.push(...A.outside.map(e=>lab+' '+e));
   await A.ctx.close();
  }
  const O=await open(b,390,'dark',true);
  let keys=[],n=0,ctl0=false;
  for(let k=0;k<45;k++){keys=await O.p.evaluate(()=>caches.keys());if(keys.includes(CACHE)){n=await O.p.evaluate(c=>caches.open(c).then(x=>x.keys()).then(a=>a.length),CACHE);ctl0=await O.p.evaluate(()=>!!navigator.serviceWorker.controller);if(n>50&&ctl0)break}await O.p.waitForTimeout(1000)}
  const cached=keys.includes(CACHE)?await O.p.evaluate(c=>caches.open(c).then(x=>x.keys()).then(a=>a.map(r=>new URL(r.url).pathname.split('/').pop())),CACHE):[];
  check('offline: service worker installed cache '+CACHE+' and controls the page',keys.includes(CACHE)&&ctl0,{keys,n});
  check('offline: cache '+CACHE+' holds v16-art.js, v89.js and u14-notes.js',['v16-art.js','v89.js','u14-notes.js'].every(x=>cached.includes(x)),{n:cached.length});
  await O.ctx.setOffline(true);
  await O.p.reload({waitUntil:'domcontentloaded'}).catch(()=>{});
  let loaded=true;try{await O.p.waitForFunction(()=>typeof show==='function'&&typeof renderCards==='function'&&typeof cardSVG==='function',null,{timeout:30000})}catch(e){loaded=false}
  await O.p.waitForTimeout(1500);
  const ctl=await O.p.evaluate(()=>!!navigator.serviceWorker.controller).catch(()=>false);
  check('offline: reload loads the app from the service worker',loaded&&ctl,{loaded,ctl});
  if(loaded){await O.p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>{try{d.close()}catch(e){}}));
   await skyCards(O.p,'offline dark',TAG+'-offline-dark');
   const info=await hub(O.p,'offline dark',TAG+'-offline-dark','dark');
   await notesRing(O.p,'offline dark',info);
   await oddFoot(O.p,'offline dark');}
  else {for(let i=0;i<5;i++){check('offline dark sky card '+i+' corners',false,'offline load failed');check('offline dark sky card '+i+' ring',false,'offline load failed')}check('offline dark Songs plate',false,'offline load failed');check('offline dark Notes ring',false,'offline load failed');check('offline dark foot',false,'offline load failed')}
  allErr.push(...O.errs.map(e=>'offline '+e));allOut.push(...O.outside.map(e=>'offline '+e));
  await O.ctx.close();
 }catch(e){check('gate ran to the end without crashing',false,String(e&&e.stack||e).slice(0,400))}
 finally{await b.close()}
 check('0 page errors and 0 HTTP errors',allErr.length===0,allErr.slice(0,6));
 check('0 outside requests',allOut.length===0,allOut.slice(0,6));
 const ran=pass+fail;
 if(ran<MIN){fail++;console.log('FAIL only '+ran+' checks ran, minimum is '+MIN)}
 fs.writeFileSync(path.join(OUT,TAG+'-gate.json'),JSON.stringify({pass,fail,ran,MIN,results,summary},null,1));
 console.log('RESULT '+TAG+': '+pass+' passed, '+fail+' failed, '+ran+' checks ran (min '+MIN+')');
 process.exit(fail?1:0);
})().catch(e=>{console.log('FAIL gate crashed '+String(e&&e.stack||e));process.exit(1)});

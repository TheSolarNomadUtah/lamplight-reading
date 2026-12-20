#!/usr/bin/env node
/* Gate: tour-eggs-v222.js (r88). The first-visit picker ("A first look", dialog.tour148) shows all 6 starter friends as their own eggs
   while they have not hatched; tapping any egg picks that friend and Home shows it as an egg; hatched friends show hatched art;
   reload keeps the pick; offline SW upgrade r86 -> r88 and an offline fresh visit.
   Usage: TE_BASE=http://127.0.0.1:PORT [TE_OLD=http://127.0.0.1:PORT_serving_r86] [TE_OUT=dir] [TE_SHOTS=dir] [TE_MIN_CHECKS=n] node gates/tour-eggs-v222.js
   Unique env names TE_*. Fails below TE_MIN_CHECKS (default 300). FAILS on live 3f2e5b7 (r86). Gate file stays out of manifests/precache. */
const {chromium}=require(process.env.TE_PW||'/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core');
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const BASE=process.env.TE_BASE||'http://127.0.0.1:9888',OLD=process.env.TE_OLD||'',OUT=process.env.TE_OUT||'/tmp/te-out',SHOTS=process.env.TE_SHOTS||'';
const OLDDIR=process.env.TE_OLD_DIR||'';
const SERVE=process.env.TE_SERVE_DIR||'';let swapped=false;
const MINC=+(process.env.TE_MIN_CHECKS||300),NEWC='lamplight-v204r88',OLDC='lamplight-v204r86';
const CORE=['lamp','moth','owl','turtle','dragon','phoenix'];
const W=[320,390,1280],TH=['warm','dark','contrast'],LG=['en','es'];
const TOUR_TITLE={en:'A first look'};
fs.mkdirSync(OUT,{recursive:true});if(SHOTS)fs.mkdirSync(SHOTS,{recursive:true});
let pass=0,fail=0;const fails=[];
function check(name,ok,detail){if(ok)pass++;else{fail++;fails.push(name+(detail!==undefined?' :: '+JSON.stringify(detail).slice(0,300):''));console.log('FAIL',name,detail!==undefined?JSON.stringify(detail).slice(0,300):'')}}
const allErr=[],allOut=[],allBad=[];
let browser;
function seed(theme,lang){return "(()=>{try{localStorage.setItem('o191','1');localStorage.setItem('lamp_whatsnew101','1');localStorage.setItem('lamp_v181_cleared','1');localStorage.setItem('lamp_look',JSON.stringify({theme:'"+theme+"'}));localStorage.setItem('lamp_theme','"+theme+"');localStorage.setItem('lamp_lang_device','"+lang+"');}catch(e){}})()"}
async function open(w,theme,lang,opt){opt=opt||{};
 const ctx=await browser.newContext({viewport:{width:w,height:w<700?844:900},hasTouch:w<700,serviceWorkers:opt.sw?'allow':'block',locale:lang==='es'?'es-ES':'en-US'});
 const tag=w+'-'+theme+'-'+lang+(opt.tag?'-'+opt.tag:'');
 await ctx.route(u=>{try{const x=new URL(u);const b=x.protocol.startsWith('http')&&x.hostname!=='127.0.0.1';if(b)allOut.push(tag+' '+u);return b}catch(e){return false}},r=>r.abort());
 if(!opt.keep)await ctx.addInitScript(seed(theme,lang));
 const p=await ctx.newPage();
 p.on('pageerror',e=>allErr.push(tag+': '+String(e).slice(0,200)));
 p.on('console',m=>{if(m.type()==='error')allErr.push(tag+' console: '+m.text().slice(0,200))});
 p.on('response',r=>{if(r.status()>=400)allBad.push(tag+' '+r.status()+' '+r.url())});
 await p.goto((opt.base||BASE)+'/index.html');
 await p.waitForFunction(()=>typeof show==='function',{timeout:60000});
 await p.waitForTimeout(opt.wait||3500);
 return {ctx,p,tag};
}
const READ=`(()=>{const d=document.querySelector('dialog.tour148');if(!d||!d.open)return {open:false};
 const norm=h=>h.replace(/e199\d+_/g,'ID_').replace(/id="[^"]*"/g,'');
 const tiles=[...d.querySelectorAll('[data-tour-friend]')].map(b=>{const s=b.querySelector('svg');const r=b.getBoundingClientRect();
  return {k:b.dataset.tourFriend,stage:b.dataset.stage148,egg:!!(s&&s.classList.contains('egg199')),kind:s?s.getAttribute('data-il-kind'):null,svg:!!s,
   sig:s?norm(s.innerHTML):'',w:Math.round(r.width),h:Math.round(r.height),label:(b.textContent||'').trim(),aria:b.getAttribute('aria-label')}});
 return {open:true,title:(d.querySelector('h2')||{}).textContent||'',tiles,lang:document.documentElement.lang,
  hscroll:document.documentElement.scrollWidth>window.innerWidth+1,theme:document.documentElement.dataset.theme||document.body.dataset.theme||'',body:document.body.className};})()`;
function friends(){const f=JSON.parse(localStorage.getItem('lamp_friends101@p1')||'{}');const o={active:f.active};['lamp','moth','owl','turtle','dragon','phoenix'].forEach(k=>{const r=f[k]||{};o[k]={E:r.inEgg?1:0,H:r.hatched199?1:0,L:r.legacy199?1:0,st:r.stage||1,mo:r.moments||0}});return o}
function tourChecks(tag,t,lang){
 check(tag+': fresh visit opens dialog.tour148',t.open,t);
 if(!t.open){for(let i=0;i<6;i++)check(tag+': tour check '+i+' (tour missing)',false);return}
 check(tag+': 6 starter friend tiles',t.tiles.length===6&&CORE.every(k=>t.tiles.some(x=>x.k===k)),t.tiles.map(x=>x.k));
 const eggs=t.tiles.filter(x=>x.egg&&x.svg),grown=t.tiles.filter(x=>!x.egg);
 check(tag+': all 6 starter friends render as eggs (svg.egg199)',eggs.length===6,t.tiles.map(x=>x.k+':'+(x.egg?'egg':'grown')));
 check(tag+': 0 grown companions on the fresh first visit',grown.length===0,grown.map(x=>x.k));
 const sigs=new Set(t.tiles.map(x=>x.sig));
 check(tag+': all 6 eggs are distinct art (6 different drawings)',sigs.size===6&&t.tiles.every(x=>x.sig.length>200),{distinct:sigs.size});
 check(tag+': each egg is its own friend\'s egg (data-il-kind)',t.tiles.every(x=>x.kind===x.k),t.tiles.map(x=>x.k+'='+x.kind));
 check(tag+': tiles are >= 44px and labelled',t.tiles.every(x=>x.w>=44&&x.h>=44&&x.label&&x.aria),t.tiles.map(x=>[x.k,x.w,x.h,x.label]));
 check(tag+': no horizontal scroll',!t.hscroll,{});
 if(lang==='en')check(tag+': title is "A first look"',t.title.trim()===TOUR_TITLE.en,t.title);
 else check(tag+': Spanish page (html lang es)',/^es/.test(t.lang||''),t.lang);
}
async function tapThrough(S,k){const p=S.p;
 await p.click('dialog.tour148 [data-tour-friend="'+k+'"]');await p.waitForTimeout(600);
 const s2=await p.evaluate(()=>{const d=document.querySelector('dialog.tour148');return !!d&&!!d.querySelector('[data-tour-style]')});
 await p.click('dialog.tour148 [data-tour-style]').catch(()=>{});await p.waitForTimeout(500);
 await p.click('dialog.tour148 [data-tour-go]').catch(()=>{});await p.waitForTimeout(1800);
 const r=await p.evaluate(()=>{const d=document.querySelector('dialog.tour148');const hero=[...document.querySelectorAll('.lamp76-hero svg.lamp73-svg, [data-lamp73-slot] svg.lamp73-svg')].filter(s=>s.getBoundingClientRect().width>0);
  return {tourOpen:!!(d&&d.open),hero:hero.map(s=>({egg:s.classList.contains('egg199'),kind:s.getAttribute('data-il-kind')})),hash:location.hash,f:null}});
 r.f=await p.evaluate(friends);r.s2=s2;return r;
}
async function kidsTiles(p){await p.evaluate(()=>location.hash='#kids');await p.waitForTimeout(2500);
 return p.evaluate(()=>[...document.querySelectorAll('[data-friends101] .friendPick101 button[data-friend]')].map(b=>{const s=b.querySelector('svg');return {k:b.dataset.friend,egg:!!(s&&s.classList.contains('egg199'))}}))}
(async()=>{
 browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 const summary={cells:{}};
 try{
 let ci=0;
 for(const w of W)for(const th of TH)for(const lg of LG){
  const S=await open(w,th,lg);const tag=S.tag;
  const t=await S.p.evaluate(READ);tourChecks(tag,t,lg);summary.cells[tag]=t.open?t.tiles.map(x=>x.k+':'+(x.egg?'egg':'grown')).join(' '):'no tour';
  if(SHOTS&&t.open&&((w===390&&lg==='en')||(w===1280&&th==='warm'&&lg==='en')||(w===320&&th==='contrast'&&lg==='es'))){
   const d=await S.p.$('dialog.tour148');if(d)await d.screenshot({path:path.join(SHOTS,'tour-'+tag+'.png')});
   await S.p.screenshot({path:path.join(SHOTS,'page-'+tag+'.png')});}
  const before=await S.p.evaluate(friends);
  check(tag+': showing the tour saves no egg flags for the other 5 (display only)',CORE.slice(1).every(k=>!before[k].E),before);
  const k=CORE[ci%6];ci++;
  if(t.open){
   const r=await tapThrough(S,k);
   check(tag+': tapping the '+k+' egg moves to the style step, then closes the tour',r.s2&&!r.tourOpen,r);
   check(tag+': '+k+' is the friend with the kid after the pick',r.f.active===k,r.f);
   check(tag+': Home shows '+k+' as an egg',r.hero.length>0&&r.hero.every(h=>h.egg),r.hero);
   await S.p.reload();await S.p.waitForFunction(()=>typeof show==='function');await S.p.waitForTimeout(3000);
   const f2=await S.p.evaluate(friends);
   const again=await S.p.evaluate(()=>{const d=document.querySelector('dialog.tour148');return !!(d&&d.open)});
   const hero2=await S.p.evaluate(()=>[...document.querySelectorAll('.lamp76-hero svg.lamp73-svg, [data-lamp73-slot] svg.lamp73-svg')].filter(s=>s.getBoundingClientRect().width>0).map(s=>s.classList.contains('egg199')));
   check(tag+': reload keeps '+k+' picked and its egg, and the tour does not come back',f2.active===k&&f2[k].E===1&&!again&&hero2.length>0&&hero2.every(Boolean),{f2,again,hero2});
   check(tag+': reload loses no friend progress',CORE.every(x=>f2[x].st>=r.f[x].st&&f2[x].mo>=r.f[x].mo&&(!r.f[x].E||f2[x].E||f2[x].H)),{a:r.f,b:f2});
  }else{for(let i=0;i<5;i++)check(tag+': tap/reload check '+i+' (tour missing)',false)}
  await S.ctx.close();
 }
 // every one of the 6 eggs, 390 warm EN and 320 dark ES
 for(const [w,th,lg] of [[390,'warm','en'],[320,'dark','es']])for(const k of CORE){
  const S=await open(w,th,lg,{tag:'tap-'+k});
  const t=await S.p.evaluate(READ);
  if(!t.open){check(S.tag+': tour open',false);await S.ctx.close();continue}
  const r=await tapThrough(S,k);
  check(S.tag+': tapping the '+k+' egg picks '+k+' and Home shows it as an egg',r.f.active===k&&!r.tourOpen&&r.hero.length>0&&r.hero.every(h=>h.egg),r);
  await S.ctx.close();
 }
 // Skip on the tour keeps Lamp as an egg on Home
 {const S=await open(390,'warm','en',{tag:'skip'});
  await S.p.click('dialog.tour148 [data-tour-skip]').catch(()=>{});await S.p.waitForTimeout(1500);
  const r=await S.p.evaluate(()=>{const d=document.querySelector('dialog.tour148');return {open:!!(d&&d.open),hero:[...document.querySelectorAll('.lamp76-hero svg.lamp73-svg')].filter(s=>s.getBoundingClientRect().width>0).map(s=>s.classList.contains('egg199'))}});
  check('skip: Skip closes the tour and Home still shows Lamp as an egg',!r.open&&r.hero.length>0&&r.hero.every(Boolean),r);
  await S.ctx.close();}
 // after hatching: reopen the picker (IL148.startTour) with one friend hatched -> hatched art for it, eggs for the rest
 for(const [w,th,lg,hk] of [[390,'warm','en','moth'],[1280,'dark','es','owl'],[320,'contrast','en','lamp']]){
  const S=await open(w,th,lg,{tag:'hatched-'+hk});
  const k0=hk==='lamp'?'lamp':'moth';
  await tapThrough(S,k0);
  await S.p.evaluate(h=>{const f=friendsLoad101(curPid());f[h]=f[h]||{};f[h].inEgg=0;f[h].pendingHatch199=0;f[h].hatched199=1;f[h].eggFill=3;friendsPut101(f,curPid())},hk);
  await S.p.reload();await S.p.waitForFunction(()=>typeof show==='function');await S.p.waitForTimeout(3000);
  const hero=await S.p.evaluate(()=>[...document.querySelectorAll('.lamp76-hero svg.lamp73-svg')].filter(s=>s.getBoundingClientRect().width>0).map(s=>({egg:s.classList.contains('egg199'),kind:s.getAttribute('data-il-kind')})));
  if(hk===k0)check(S.tag+': Home shows the hatched '+hk+' as its companion, not an egg',hero.length>0&&hero.every(h=>!h.egg),hero);
  await S.p.evaluate(()=>IL148.startTour());await S.p.waitForTimeout(1200);
  const t=await S.p.evaluate(READ);
  const m={};(t.tiles||[]).forEach(x=>m[x.k]=x.egg?'egg':'grown');
  check(S.tag+': reopened picker shows hatched '+hk+' as its hatched companion',t.open&&m[hk]==='grown',m);
  check(S.tag+': reopened picker shows every other unhatched starter as its egg',t.open&&CORE.filter(x=>x!==hk).every(x=>m[x]==='egg'),m);
  if(SHOTS&&w===390){const d=await S.p.$('dialog.tour148');if(d)await d.screenshot({path:path.join(SHOTS,'tour-reopened-hatched-'+hk+'-390.png')})}
  const kt=await kidsTiles(S.p);const km={};kt.forEach(x=>km[x.k]=x.egg?'egg':'grown');
  summary['kids-'+S.tag]=km;
  console.log('INFO',S.tag,'Kids picker (unchanged by r88):',JSON.stringify(km),'tour:',JSON.stringify(m));
  await S.ctx.close();
 }
 // offline: fresh install of r88, go offline, fresh visit shows 6 eggs
 {const S=await open(390,'warm','en',{sw:true,tag:'offline'});
  let keys=[];for(let i=0;i<60;i++){keys=await S.p.evaluate(()=>caches.keys());const ctl=await S.p.evaluate(()=>!!navigator.serviceWorker.controller);if(keys.includes(NEWC)&&ctl)break;await S.p.waitForTimeout(1000)}
  check('offline: r88 service worker installed '+NEWC+' and controls the page',keys.includes(NEWC)&&await S.p.evaluate(()=>!!navigator.serviceWorker.controller),keys);
  await S.ctx.setOffline(true);
  // a brand-new offline profile in a new tab of the same (offline) context
  const p2=await S.ctx.newPage();p2.on('pageerror',e=>allErr.push('offline-fresh: '+String(e).slice(0,200)));p2.on('console',m=>{if(m.type()==='error')allErr.push('offline-fresh console: '+m.text().slice(0,200))});
  await p2.goto(BASE+'/index.html',{waitUntil:'domcontentloaded'}).catch(()=>{});await p2.waitForTimeout(4500);
  const t=await p2.evaluate(READ);S.p2=p2;
  check('offline: fresh visit opens the tour',t.open,t);
  check('offline: all 6 starter friends render as eggs, 6 distinct',t.open&&t.tiles.length===6&&t.tiles.every(x=>x.egg)&&new Set(t.tiles.map(x=>x.sig)).size===6,t.open?t.tiles.map(x=>x.k+':'+(x.egg?'egg':'grown')):t);
  if(SHOTS&&t.open){const d=await S.p2.$('dialog.tour148');if(d)await d.screenshot({path:path.join(SHOTS,'tour-offline-fresh-390.png')})}
  await S.ctx.close();}
 // offline SW upgrade r86 -> r88
 if(OLD){
  const S=await open(390,'dark','en',{sw:true,base:OLD,tag:'upgrade'});
  let keys=[];for(let i=0;i<60;i++){keys=await S.p.evaluate(()=>caches.keys());if(keys.includes(OLDC)&&await S.p.evaluate(()=>!!navigator.serviceWorker.controller))break;await S.p.waitForTimeout(1000)}
  check('upgrade: base r86 installed '+OLDC,keys.includes(OLDC),keys);
  const t0=await S.p.evaluate(READ);
  console.log('INFO base r86 fresh tour:',t0.open?t0.tiles.map(x=>x.k+':'+(x.egg?'egg':'grown')).join(' '):'no tour');
  // swap the served files on disk: TE_SERVE_DIR is the folder the TE_OLD server serves (a copy of r86); put the RC files there
  if(!SERVE){check('upgrade: TE_SERVE_DIR given',false,'not set')}
  else{const rc=path.resolve(__dirname,'..');
   for(const f of fs.readdirSync(rc)){if(f==='.git'||f==='gates')continue;const src=path.join(rc,f);fs.rmSync(path.join(SERVE,f),{recursive:true,force:true});fs.cpSync(src,path.join(SERVE,f),{recursive:true})}
   swapped=true;
   check('upgrade: served folder now holds the r88 service worker',fs.readFileSync(path.join(SERVE,'sw.js'),'utf8').includes("const C='"+NEWC+"'"),{});}
  await S.p.reload();await S.p.waitForTimeout(3000);
  await S.p.evaluate(()=>navigator.serviceWorker.getRegistration().then(r=>r&&r.update())).catch(()=>{});
  for(let i=0;i<60;i++){keys=await S.p.evaluate(()=>caches.keys());if(keys.includes(NEWC))break;await S.p.waitForTimeout(1000)}
  await S.p.reload();await S.p.waitForTimeout(4000);
  for(let i=0;i<20;i++){keys=await S.p.evaluate(()=>caches.keys());if(!keys.includes(OLDC))break;await S.p.waitForTimeout(1000)}
  check('upgrade: r88 cache installed after update',keys.includes(NEWC),keys);
  check('upgrade: old r86 cache pruned',!keys.includes(OLDC),keys);
  await S.ctx.setOffline(true);
  const p3=await S.ctx.newPage();p3.on('pageerror',e=>allErr.push('upgrade-fresh: '+String(e).slice(0,200)));p3.on('console',m=>{if(m.type()==='error')allErr.push('upgrade-fresh console: '+m.text().slice(0,200))});
  await p3.goto(OLD+'/index.html',{waitUntil:'domcontentloaded'}).catch(()=>{});await p3.waitForTimeout(4500);
  const t=await p3.evaluate(READ);
  check('upgrade: offline fresh visit after r86 -> r88 shows all 6 eggs, 6 distinct',t.open&&t.tiles.length===6&&t.tiles.every(x=>x.egg)&&new Set(t.tiles.map(x=>x.sig)).size===6,t.open?t.tiles.map(x=>x.k+':'+(x.egg?'egg':'grown')):t);
  await S.ctx.close();
 } else check('upgrade: TE_OLD base server given',false,'TE_OLD not set');
 }catch(e){check('gate ran to the end without crashing',false,String(e&&e.stack||e).slice(0,500))}
 finally{await browser.close();
  if(swapped&&OLDDIR){try{for(const f of fs.readdirSync(SERVE))fs.rmSync(path.join(SERVE,f),{recursive:true,force:true});for(const f of fs.readdirSync(OLDDIR))fs.cpSync(path.join(OLDDIR,f),path.join(SERVE,f),{recursive:true})}catch(e){console.log('WARN restore',e)}}}

 check('0 page/console errors',allErr.length===0,allErr.slice(0,6));
 check('0 HTTP >= 400',allBad.length===0,allBad.slice(0,6));
 check('0 outside requests',allOut.length===0,allOut.slice(0,6));
 const ran=pass+fail;
 if(ran<MINC){fail++;console.log('FAIL only '+ran+' checks ran, minimum is '+MINC)}
 fs.writeFileSync(path.join(OUT,'tour-eggs-v222.json'),JSON.stringify({pass,fail,ran,MINC,fails,summary},null,1));
 console.log('tour-eggs-v222 '+(fail?'FAIL':'PASS')+' '+pass+'/'+ran+' (minimum '+MINC+')');
 process.exit(fail?1:0);
})().catch(e=>{console.log('FAIL gate crashed '+String(e&&e.stack||e));process.exit(1)});

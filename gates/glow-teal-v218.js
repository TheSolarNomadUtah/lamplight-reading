#!/usr/bin/env node
/* gates/glow-teal-v218.js : Lamp glow unlock tweak (TEST COPY glow-teal r58).
   Ignacio approved "Yes lets go with 3 at the start" (Council chat t387u, 2026-12-18 7:31 PM MT):
   Hearth Amber, Ember Coral and Copper Teal open at Stage 1; Lilac, Moss, Starfire unlock through the stages;
   Stage 6 gathers all six into the ring; locked glows stay hidden.
   usage: GT218_BASE=http://127.0.0.1:8858 [GT218_TAG=fix] node gates/glow-teal-v218.js
   env (unique names): GT218_BASE (local app under test), GT218_TAG, GT218_MIN (minimum checks, default 60),
     GT218_OUT (output dir), GT218_CACHE (expected sw cache; default lamplight-v204r58, 'skip' to not check).
   Fails when fewer checks than GT218_MIN ran. Must FAIL on live c7ae5cd (Stage 1 Teal checks).
   Checks use the real Kids > Edit kid Lamp glow picker (real clicks), real reloads, and the rendered home friend. */
const {chromium}=require('playwright-core');
const fs=require('fs'),path=require('path');
const BASE=process.env.GT218_BASE||'http://127.0.0.1:8858';
const TAG=process.env.GT218_TAG||'fix';
const MIN=+(process.env.GT218_MIN||80);
const OUT=process.env.GT218_OUT||'/workspace/glow-teal-shots/gate';
const CACHE=process.env.GT218_CACHE||'lamplight-v204r58';
fs.mkdirSync(OUT,{recursive:true});
let pass=0,fail=0;const results=[];
function check(name,ok,info){if(ok)pass++;else fail++;results.push({name,ok:!!ok,info:info===undefined?'':info});console.log((ok?'PASS ':'FAIL ')+name+(info===undefined?'':' '+JSON.stringify(info).slice(0,400)))}
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const EXPECT={1:['amber','coral','teal'],2:['amber','coral','teal'],3:['amber','coral','teal','lilac'],4:['amber','coral','teal','lilac','moss'],5:['amber','coral','teal','lilac','moss','starfire'],6:['amber','coral','teal','lilac','moss','starfire']};

async function newCtx(b,W,look){
 const ctx=await b.newContext({viewport:{width:W||390,height:844},serviceWorkers:'block',colorScheme:'light'});
 const outside=[];
 await ctx.route(u=>{try{const x=new URL(u);const o=x.protocol.startsWith('http')&&x.hostname!=='127.0.0.1'&&x.hostname!=='localhost';if(o)outside.push(u);return o}catch(e){return false}},r=>r.abort());
 await ctx.addInitScript("try{localStorage.setItem('lamp_tour148','1');if("+JSON.stringify(look||'')+"==='dark')localStorage.setItem('lamp_look_theme','dark')}catch(e){}");
 const p=await ctx.newPage();const bad=[];
 p.on('pageerror',e=>bad.push('ERR '+e));
 p.on('response',r=>{if(r.status()>=400)bad.push(r.status()+' '+r.url())});
 await p.goto(BASE+'/index.html');await p.waitForFunction(()=>typeof lampPickerHTML81==='function'&&typeof editP==='function');await p.waitForTimeout(1500);
 return {ctx,p,bad,outside};
}
async function setStage(p,stage){
 await p.evaluate(st=>{const pid=curPid();const raw=JSON.parse(localStorage.getItem('lamp_companion@'+pid)||'null')||{schema:1,gen:76,name:'',moments:0,pending:[],kinds:[]};
  raw.schema=1;raw.gen=76;raw.stage=st;raw.shown=st;raw.pending=[];localStorage.setItem('lamp_companion@'+pid,JSON.stringify(raw));},stage);
 await p.reload();await p.waitForFunction(()=>typeof lampPickerHTML81==='function'&&typeof editP==='function');await p.waitForTimeout(1500);
}
async function openPicker(p){
 await p.evaluate(async()=>{const pid=curPid();show('kids');await new Promise(r=>setTimeout(r,500));
  const b=[...document.querySelectorAll('#kids button')].find(b=>(b.getAttribute('onclick')||'')==="editP('"+pid+"')");if(b)b.click();else editP(pid);await new Promise(r=>setTimeout(r,900));});
}
async function picker(p){
 return p.evaluate(()=>{const pid=curPid();const xs=[...document.querySelectorAll('[data-flame81-picker]')].filter(x=>x.dataset.pid===pid);
  const x=xs.find(x=>x.offsetParent)||xs[0];if(!x)return null;
  const sw=[...x.querySelectorAll('.lamp81-swatch')];
  return {n:xs.length,count:x.dataset.count94,sel:x.dataset.sel,ring:x.classList.contains('ring'),vis:!!x.offsetParent,
   shown:sw.filter(s=>s.offsetParent&&!s.classList.contains('locked')&&!s.disabled).map(s=>s.dataset.flameId),
   lockedShown:sw.filter(s=>s.classList.contains('locked')&&s.offsetParent).map(s=>s.dataset.flameId),
   on:sw.filter(s=>s.classList.contains('on')).map(s=>s.dataset.flameId),
   labels:Object.fromEntries(sw.map(s=>[s.dataset.flameId,s.getAttribute('aria-label')])),
   stage:(typeof _lampLoad73_101==='function'?_lampLoad73_101(pid):lampLoad73(pid)).stage,
   stages:Object.fromEntries(FLAME81.map(f=>[f.id,f.stage]))}});
}
async function clickSwatch(p,id){
 const h=await p.evaluateHandle(id=>{const pid=curPid();const xs=[...document.querySelectorAll('[data-flame81-picker]')].filter(x=>x.dataset.pid===pid);const x=xs.find(x=>x.offsetParent)||xs[0];return x&&x.querySelector('.lamp81-swatch[data-flame-id="'+id+'"]')},id);
 const el=h.asElement();if(!el)return false;await el.scrollIntoViewIfNeeded();await el.click();await p.waitForTimeout(500);return true;
}
async function homeGlow(p){
 await p.evaluate(async()=>{show('hub');await new Promise(r=>setTimeout(r,700));if(typeof lampMountAll73==='function')lampMountAll73();await new Promise(r=>setTimeout(r,400))});
 return p.evaluate(()=>{const pid=curPid();const hero=document.querySelector('#hub .today64');const els=hero?[...hero.querySelectorAll('[data-flame81]')]:[];
  const pal=lampFlamePal81(pid);return {pal:pal.id,hero:hero?hero.dataset.flame81||null:null,els:els.map(e=>e.dataset.flame81),
   saved:localStorage.getItem('lamp_flame@'+pid),mid:hero?getComputedStyle(hero).getPropertyValue('--f81-mid').trim():''}});
}

(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  if(CACHE!=='skip'){const sw=await (await fetch(BASE+'/sw.js')).text();const m=/const C='([^']+)'/.exec(sw);check('sw cache is '+CACHE,!!m&&m[1]===CACHE,m&&m[1])}
  // ---- Stage 1: brand new reader ----
  const A=await newCtx(b,390);
  const p=A.p;
  await openPicker(p);
  let k=await picker(p);
  check('S1 fresh reader is Stage 1',!!k&&k.stage===1,k&&k.stage);
  check('S1 picker is visible',!!k&&k.vis);
  check('S1 exactly 3 glow colors shown and selectable',!!k&&k.shown.length===3,k&&k.shown);
  check('S1 Stage 1 Teal is open (Copper Teal shown)',!!k&&k.shown.includes('teal'),k&&k.shown);
  check('S1 shown glows are Hearth Amber, Ember Coral, Copper Teal',!!k&&eq(k.shown,['amber','coral','teal']),k&&k.shown);
  check('S1 Lilac stays hidden',!!k&&!k.shown.includes('lilac')&&!k.lockedShown.includes('lilac'));
  check('S1 Moss stays hidden',!!k&&!k.shown.includes('moss')&&!k.lockedShown.includes('moss'));
  check('S1 Starfire stays hidden',!!k&&!k.shown.includes('starfire')&&!k.lockedShown.includes('starfire'));
  check('S1 no locked swatches shown at all',!!k&&k.lockedShown.length===0,k&&k.lockedShown);
  check('S1 labels',!!k&&k.labels.amber==='Hearth Amber'&&k.labels.coral==='Ember Coral'&&k.labels.teal==='Copper Teal',k&&k.labels);
  check('S1 unpicked lamp starts on Hearth Amber',!!k&&eq(k.on,['amber']),k&&k.on);
  let h=await homeGlow(p);check('S1 home friend glow is amber before picking',h.pal==='amber'&&(h.hero===null||h.hero==='amber'),h);
  const amberMid=h.mid;
  // each of the 3 can be selected at Stage 1
  for(const id of ['coral','amber','teal']){
   await openPicker(p);const c=await clickSwatch(p,id);k=await picker(p);
   check('S1 tap '+id+' selects it',c&&!!k&&eq(k.on,[id]),k&&k.on);
  }
  h=await homeGlow(p);
  check('S1 Teal saved as picked',h.saved&&JSON.parse(h.saved).id==='teal'&&JSON.parse(h.saved).picked===true,h.saved);
  check('S1 Teal updates the Lamp glow (palette teal)',h.pal==='teal',h);
  check('S1 Teal updates the rendered home friend (data-flame81 teal)',h.hero==='teal'||h.els.includes('teal'),h);
  check('S1 home glow color changed from amber',!!h.mid&&h.mid!==amberMid,{amberMid,mid:h.mid});
  const tealMid=h.mid;
  // reload persistence
  await p.reload();await p.waitForFunction(()=>typeof lampPickerHTML81==='function');await p.waitForTimeout(1500);
  h=await homeGlow(p);
  check('S1 after reload Teal persists (palette)',h.pal==='teal',h);
  check('S1 after reload home friend still teal',h.hero==='teal'||h.els.includes('teal'),h);
  check('S1 after reload home glow color still the teal color',h.mid===tealMid,{tealMid,mid:h.mid});
  await openPicker(p);k=await picker(p);
  check('S1 after reload picker shows Teal selected',!!k&&eq(k.on,['teal'])&&k.sel==='teal',k&&{on:k.on,sel:k.sel});
  check('S1 after reload still exactly the 3 Stage 1 glows',!!k&&eq(k.shown,['amber','coral','teal']),k&&k.shown);
  // progress save must not drop the glow choice
  await p.evaluate(()=>{const s=lampLoad73();lampPut73(s)});await p.reload();await p.waitForTimeout(1500);
  h=await homeGlow(p);check('S1 Teal survives a progress save (lampPut73) and reload',h.pal==='teal',h);
  check('S1 no page errors / 404s',A.bad.length===0,A.bad.slice(0,5));
  check('S1 no outside requests',A.outside.length===0,A.outside.slice(0,5));
  await A.ctx.close();

  // ---- Stages 2-6 ----
  const B=await newCtx(b,390);const q=B.p;
  const table={};
  for(const st of [2,3,4,5,6]){
   await setStage(q,st);await openPicker(q);k=await picker(q);table[st]=k&&k.shown;
   check('S'+st+' lamp is Stage '+st,!!k&&k.stage===st,k&&k.stage);
   check('S'+st+' open glows are '+EXPECT[st].join(','),!!k&&eq(k.shown,EXPECT[st]),k&&k.shown);
   check('S'+st+' locked glows hidden',!!k&&k.lockedShown.length===0,k&&k.lockedShown);
   if(st===2)check('S2 Teal still open, Lilac not yet',!!k&&k.shown.includes('teal')&&!k.shown.includes('lilac'),k&&k.shown);
   if(st===3)check('S3 Lilac newly open',!!k&&k.shown.includes('lilac')&&!k.shown.includes('moss'),k&&k.shown);
   if(st===4)check('S4 Moss newly open',!!k&&k.shown.includes('moss')&&!k.shown.includes('starfire'),k&&k.shown);
   if(st===5)check('S5 Starfire newly open (all six)',!!k&&k.shown.includes('starfire')&&k.shown.length===6,k&&k.shown);
   if(st<6)check('S'+st+' not a ring yet',!!k&&!k.ring,k&&k.ring);
   if(st===6){check('S6 ring gathers all six glows',!!k&&k.ring&&k.shown.length===6,{ring:k&&k.ring,shown:k&&k.shown});
    for(const id of ['teal','lilac','moss','starfire','coral','amber']){const c=await clickSwatch(q,id);k=await picker(q);check('S6 tap '+id+' selects it',c&&!!k&&eq(k.on,[id]),k&&k.on)}}
  }
  // no glow is ever taken away as stages rise
  let mono=true;for(let s=2;s<=6;s++)for(const id of (table[s-1]||EXPECT[s-1]))if(!(table[s]||[]).includes(id))mono=false;
  check('Stages 2-6 never take a glow away',mono,table);
  // unlock stages themselves
  const st=await q.evaluate(()=>Object.fromEntries(FLAME81.map(f=>[f.id,f.stage])));
  check('unlock table amber1 coral1 teal1 lilac3 moss4 starfire5',eq(st,{amber:1,coral:1,teal:1,lilac:3,moss:4,starfire:5}),st);
  // a locked glow cannot be selected by code either
  await setStage(q,1);await q.evaluate(()=>{lampFlameSet81('lilac')});
  let hh=await homeGlow(q);check('S1 lampFlameSet81(lilac) refused while locked',hh.pal!=='lilac',hh);
  check('S2-6 no page errors / 404s',B.bad.length===0,B.bad.slice(0,5));
  check('S2-6 no outside requests',B.outside.length===0,B.outside.slice(0,5));
  await B.ctx.close();

  // ---- stage-up dialog text: Stage 2 no longer claims a new glow; Stage 3 names Lilac ----
  // ---- "A small color" (il-accent163) removed from Look & feel; saved accents fall back to the default glow ----
  for(const W of [390,1280]){
   const D=await newCtx(b,W);const d=D.p;
   const lookCards=async()=>d.evaluate(async()=>{show('look');await new Promise(r=>setTimeout(r,800));
    return {cards:document.querySelectorAll('[data-accent163-card]').length,chips:document.querySelectorAll('[data-accent163-card] [data-accent163], .accent163 button').length,
     smallText:[...document.querySelectorAll('#look h2,#look h3')].filter(h=>/A small color|Un color peque/.test(h.textContent)).length,
     heads:[...document.querySelectorAll('#look .card')].filter(c=>c.offsetParent).map(c=>((c.querySelector('h2,h3')||{}).textContent||'').trim())}});
   let L=await lookCards();
   check('ACC'+W+' "A small color" card absent from Look & feel',L.cards===0&&L.smallText===0,L);
   check('ACC'+W+' no accent color chips',L.chips===0,L.chips);
   check('ACC'+W+' other Look & feel cards still there (Looks, Soft sounds)',L.heads.some(h=>/Looks/.test(h))&&L.heads.some(h=>/Soft sounds/.test(h)),L.heads);
   const KINDS=['lamp','fox','bee','turtle','moth','dragon','phoenix'];
   const artNow=()=>d.evaluate(ks=>{const o={};for(const k of ks){try{o[k]=(k==='lamp'&&typeof friendArtInner101==='function')?friendArtInner101(k,3):IL119.art(k,3,{})}catch(e){o[k]='ERR '+e}}return o},KINDS);
   const art0=await artNow();
   const seed=await d.evaluate(()=>{const pid=curPid();const all={lamp:'leaf',fox:'leaf',bee:'honey',turtle:'rose',moth:'sea',dragon:'amber',phoenix:'sage'};
    localStorage.setItem('lamp_accent163@'+pid,JSON.stringify(all));
    localStorage.setItem('lamp_flame@'+pid,JSON.stringify({id:'teal',picked:true}));
    return {accent:localStorage.getItem('lamp_accent163@'+pid),keys:Object.keys(localStorage).sort(),friends:localStorage.getItem('lamp_friends101@'+pid)}});
   await d.reload();await d.waitForFunction(()=>typeof lampPickerHTML81==='function');await d.waitForTimeout(1500);
   const art1=await artNow();
   const withAcc=KINDS.filter(k=>/il-accent163/.test(art1[k]||''));
   check('ACC'+W+' saved accents no longer drawn on any friend art (fall back to default glow)',withAcc.length===0,withAcc);
   const changed=KINDS.filter(k=>art1[k]!==art0[k]);
   check('ACC'+W+' friend art with saved accents equals the default (no-accent) art',changed.length===0&&KINDS.every(k=>art0[k]&&!/^ERR/.test(art0[k])),{changed,lens:KINDS.map(k=>(art0[k]||'').length+'/'+(art1[k]||'').length)});
   const dom=await d.evaluate(async()=>{let n=0;for(const s of ['hub','look','kids']){show(s);await new Promise(r=>setTimeout(r,600));n+=document.querySelectorAll('#'+s+' .il-accent163').length}return n});
   check('ACC'+W+' no accent overlay in Home, Look or Kids DOM',dom===0,dom);
   const st=await d.evaluate(()=>({accent:localStorage.getItem('lamp_accent163@'+curPid()),keys:Object.keys(localStorage).sort(),friends:localStorage.getItem('lamp_friends101@'+curPid()),pal:lampFlamePal81(curPid()).id}));
   check('ACC'+W+' saved accent record kept untouched (no keys dropped)',st.accent===seed.accent,st.accent);
   const missing=seed.keys.filter(k=>!st.keys.includes(k));
   check('ACC'+W+' no saved storage keys dropped after reload',missing.length===0,missing);
   check('ACC'+W+' friends record unchanged by the accent fallback',st.friends===seed.friends);
   check('ACC'+W+' saved Teal Lamp glow still applied alongside the saved accent',st.pal==='teal',st.pal);
   L=await lookCards();
   check('ACC'+W+' "A small color" still absent after reload with a saved accent',L.cards===0&&L.smallText===0&&L.chips===0,L);
   check('ACC'+W+' no page errors / 404s',D.bad.length===0,D.bad.slice(0,5));
   check('ACC'+W+' no outside requests',D.outside.length===0,D.outside.slice(0,5));
   await D.ctx.close();
  }

  const C=await newCtx(b,390);const r=C.p;
  for(const [to,want] of [[2,null],[3,'Lilac'],[4,'Moss'],[5,'Starfire']]){
   const txt=await r.evaluate(async to=>{try{LAMP73.shown=false}catch(e){}try{lampPresent73({stage:to,from:to-1,reason:'rhyme'})}catch(e){return 'ERR '+e}await new Promise(r=>setTimeout(r,400));
    const d=document.querySelector('dialog.lamp73-dialog');const t=d?((d.querySelector('.lamp81-unlock')||{}).textContent||''):'(no dialog)';
    try{if(d&&d.open)d.close()}catch(e){}
    document.querySelectorAll('dialog.lamp73-dialog').forEach(x=>x.remove());return t},to);
   if(want===null)check('stage-up to 2 does not announce a new glow',!/new glow is ready/i.test(txt)&&!/Teal/.test(txt),txt);
   else check('stage-up to '+to+' announces '+want,txt.includes(want),txt);
  }
  check('dialog no page errors',C.bad.length===0,C.bad.slice(0,5));
  await C.ctx.close();
 }catch(e){check('gate ran without exception',false,String(e&&e.stack||e))}
 await b.close();
 const total=pass+fail;
 if(total<MIN){fail++;console.log('FAIL fewer checks than minimum: '+total+' < '+MIN)}
 fs.writeFileSync(path.join(OUT,'glow-teal-v218-'+TAG+'.json'),JSON.stringify({tag:TAG,base:BASE,pass,fail,total,min:MIN,results},null,1));
 console.log('RESULT '+TAG+': '+pass+' passed, '+fail+' failed, '+total+' checks (min '+MIN+')');
 process.exit(fail?1:0);
})();

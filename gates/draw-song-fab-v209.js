#!/usr/bin/env node
/* gates/draw-song-fab-v209.js - floating Home button (#fhome) vs the Draw a song controls (fix mark _lpDrawSongFab209).
   QA on 0724357: at 320 #fhome covered the left ~11x30 px of Stop (a tap there went Home) and part of Try a loop; at 360 part of Try a loop.
   Env (unique names): DSFAB_BASE (default http://127.0.0.1:9213), DSFAB_OUT, DSFAB_MIN_CHECKS (default 380), DSFAB_COMBOS (e.g. "c320:warm:en").
   Matrix: widths 320, 360, 390, 412, 1280 x looks warm, sepia, dark, contrast, pastel, mint x EN, ES = 60 combos.
   Per combo:
     idle: scroll the whole page in 20 px steps; #fhome must show at some scroll; at every scroll where #fhome shows, no visible Draw a song
       control (Back, canvas, Play again/Stop, Draw again, Try a loop) rect may intersect #fhome's rect
     playing (song started with Try a loop, still playing): the same scroll scan
     mid-song taps: for each visible control, at every scroll where it is fully on screen, tap the point of the control nearest to #fhome;
       the app must not go Home (Back may return to the Music Box list, which is its job; any other control must leave the Draw screen in place). Controls are put back to "song playing" before each tap.
     Home still works on this screen: tapping #fhome goes Home (where #fhome never appears because the page is too short to scroll the header away, e.g. 412,
       the header Home button must be visible and tapping it goes Home). Home is never hidden by the fix.
   Plus: 0 page errors, 0 console errors, 0 outside requests.
   Must FAIL on 0724357 and FAIL below DSFAB_MIN_CHECKS. */
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path');
const BASE=process.env.DSFAB_BASE||'http://127.0.0.1:9213',OUT=process.env.DSFAB_OUT||'/workspace/ds209fab/gate',MIN=+(process.env.DSFAB_MIN_CHECKS||380);
fs.mkdirSync(OUT,{recursive:true});
const WIDTHS={c320:{vp:{width:320,height:568},touch:true,dpr:2},c360:{vp:{width:360,height:740},touch:true,dpr:2},c390:{vp:{width:390,height:844},touch:true,dpr:2},c412:{vp:{width:412,height:915},touch:true,dpr:2.625},c1280:{vp:{width:1280,height:800},touch:false,dpr:1}};
const LOOKS=['warm','sepia','dark','contrast','pastel','mint'],LANGS=['en','es'];
let COMBOS=[];for(const w of Object.keys(WIDTHS))for(const l of LOOKS)for(const g of LANGS)COMBOS.push(w+':'+l+':'+g);
if(process.env.DSFAB_COMBOS)COMBOS=process.env.DSFAB_COMBOS.split(',');
let n=0,fails=0;const lines=[];
function check(ok,name,info){n++;if(!ok)fails++;const l=(ok?'PASS ':'FAIL ')+name+(info!==undefined?' '+JSON.stringify(info).slice(0,300):'');lines.push(l);console.log(l)}
const browsers=[];
process.on('unhandledRejection',async e=>{console.error('GATE CRASH',e&&e.stack||e);for(const b of browsers){try{await b.close()}catch(_){}}process.exit(3)});
let outside=[],cerrs=[],perrs=[];
const SCAN="(()=>{const f=document.getElementById('fhome');const o={scrollY:Math.round(scrollY),fab:null,ctrls:[],hits:[]};"+
 "if(f){const fr=f.getBoundingClientRect(),cs=getComputedStyle(f);o.fab={l:fr.left,t:fr.top,r:fr.right,b:fr.bottom,vis:cs.display!=='none'&&cs.visibility!=='hidden'&&+cs.opacity>0.05&&fr.width>0&&fr.height>0}}"+
 "const ds=document.getElementById('lp209ds');if(ds){for(const e of ds.querySelectorAll('button, canvas')){if(e.hidden||e.closest('[hidden]'))continue;const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')continue;const b=e.getBoundingClientRect();if(!b.width||!b.height)continue;"+
 " const c={id:e.id||e.tagName,l:b.left,t:b.top,r:b.right,b:b.bottom};o.ctrls.push(c);"+
 " if(o.fab&&o.fab.vis){const ix=Math.min(o.fab.r,c.r)-Math.max(o.fab.l,c.l),iy=Math.min(o.fab.b,c.b)-Math.max(o.fab.t,c.t);if(ix>0.5&&iy>0.5)o.hits.push(c.id+' '+Math.round(ix)+'x'+Math.round(iy)+' at scroll '+o.scrollY)}}}"+
 "const hb=document.querySelector('header nav button[onclick*=hub]');if(hb){const q=hb.getBoundingClientRect();const t=q.width>0&&q.bottom>0&&q.top<innerHeight?document.elementFromPoint((q.left+q.right)/2,(q.top+q.bottom)/2):null;o.hdrHome=!!(t&&(t===hb||hb.contains(t)))}"+
" o.look=document.documentElement.getAttribute('data-look-theme')||'';o.bodyNight=document.body.classList.contains('night');return o})()";
const WHERE="(()=>({hash:location.hash,hub:!document.getElementById('hub').classList.contains('hidden'),ds:!!(document.getElementById('lp209ds')&&document.getElementById('lp209ds').isConnected),playing:!!(window.LP209&&LP209.state&&LP209.state().playing)}))()";
async function open(b,w,look,lang){
 const P=WIDTHS[w];const co={viewport:P.vp,deviceScaleFactor:P.dpr,serviceWorkers:'block',colorScheme:look==='dark'?'dark':'light',locale:lang==='es'?'es-ES':'en-US'};
 if(P.touch){co.hasTouch=true;co.isMobile=true}
 const ctx=await b.newContext(co);
 await ctx.route(u=>{try{const x=new URL(u);return x.protocol.startsWith('http')&&x.hostname!=='127.0.0.1'}catch(e){return false}},r=>{outside.push(r.request().url());r.abort()});
 await ctx.addInitScript(({look,lang})=>{try{if(!sessionStorage.getItem('dsfab')){sessionStorage.setItem('dsfab','1');localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_whatsnew101','1');
   localStorage.setItem('lamp_profiles',JSON.stringify({cur:'p1',list:[{id:'p1',name:'Reader 1',band:'k',av:'lamp'}]}))}
  localStorage.setItem('lamp_lang_device',lang);localStorage.setItem('lamp_lang',lang);localStorage.setItem('lamp_look',JSON.stringify({theme:look,fs:1,lh:1.6,ff:'serif'}))}catch(e){}},{look,lang});
 const p=await ctx.newPage();p.on('pageerror',e=>perrs.push(String(e.message).slice(0,200)));p.on('console',m=>{if(m.type()==='error')cerrs.push(m.text().slice(0,200))});p.on('dialog',d=>{try{d.accept()}catch(e){}});
 const cdp=await ctx.newCDPSession(p);
 await p.goto(BASE+'/index.html?q='+Date.now(),{waitUntil:'load',timeout:60000});
 await p.waitForFunction(()=>typeof show==='function'&&typeof patOpen106==='function',{timeout:30000});await p.waitForTimeout(1300);
 return {ctx,p,cdp,P,w,look,lang};
}
async function tapAt(S,x,y){if(S.P.touch)await S.p.touchscreen.tap(x,y);else await S.p.mouse.click(x,y)}
async function tapSel(S,sel){const l=S.p.locator(sel).first();await l.scrollIntoViewIfNeeded();await S.p.waitForTimeout(250);if(S.P.touch)await l.tap();else await l.click();await S.p.waitForTimeout(400)}
async function openDraw(S){
 await S.p.evaluate(()=>show('patterns'));await S.p.waitForTimeout(800);
 await S.p.evaluate(()=>patOpen106('mbox'));
 await S.p.waitForFunction(()=>{const l=document.getElementById('mb186list');return l&&l.getAttribute('data-mbg')==='1'&&document.querySelector('[data-lp209tile]')},{timeout:8000}).catch(()=>{});
 await S.p.waitForTimeout(500);
 await tapSel(S,'[data-lp209tile]');await S.p.waitForSelector('#lp209ds',{timeout:5000}).catch(()=>{});
 await S.p.evaluate(()=>scrollTo(0,0));await S.p.waitForTimeout(300);
}
async function scanAll(S){
 const maxS=await S.p.evaluate(()=>Math.max(0,document.documentElement.scrollHeight-innerHeight));
 const hits=[],ids=new Set();let fabSeen=0,hdrSeen=0,steps=0,look='';
 for(let s=0;s<=maxS+20;s+=20){await S.p.evaluate(y=>scrollTo(0,y),s);await S.p.waitForTimeout(90);const m=await S.p.evaluate(SCAN);steps++;if(m.fab&&m.fab.vis)fabSeen++;if(m.hdrHome)hdrSeen++;hits.push(...m.hits);m.ctrls.forEach(c=>ids.add(c.id));look=m.look+(m.bodyNight?' night':'')}
 await S.p.evaluate(()=>scrollTo(0,0));await S.p.waitForTimeout(150);
 return {hits,fabSeen,hdrSeen,steps,ids:[...ids],maxS,look};
}
async function ensurePlaying(S){
 const w=await S.p.evaluate(WHERE);if(!w.ds){await openDraw(S)}
 const playing=await S.p.evaluate(()=>!!(window.LP209&&LP209.state().playing));
 if(!playing){await tapSel(S,'#lp209try');await S.p.waitForTimeout(500)}
 return S.p.evaluate(()=>!!(window.LP209&&LP209.state().playing));
}
async function tapControls(S){
 const res={taps:0,bad:[],notPlaying:0};
 if(!(await S.p.evaluate(WHERE)).ds)await openDraw(S);
 const ids=await S.p.evaluate(()=>[...document.querySelectorAll('#lp209ds button, #lp209cv')].filter(e=>!e.hidden&&getComputedStyle(e).display!=='none').map(e=>e.id));
 for(const id of ids){
  const maxS=await S.p.evaluate(()=>Math.max(0,document.documentElement.scrollHeight-innerHeight));
  for(let s=0;s<=maxS+20;s+=40){
   if(!(await ensurePlaying(S))){res.notPlaying++}
   await S.p.evaluate(y=>scrollTo(0,y),s);await S.p.waitForTimeout(120);
   const pt=await S.p.evaluate(id=>{const e=document.getElementById(id);if(!e||e.hidden)return null;const b=e.getBoundingClientRect();if(b.top<0||b.bottom>innerHeight||b.left<0||b.right>innerWidth)return null;
     let x=b.left+b.width/2,y=b.top+b.height/2;
     const f=document.getElementById('fhome');
     if(f){const fr=f.getBoundingClientRect();const cx=(fr.left+fr.right)/2,cy=(fr.top+fr.bottom)/2;x=Math.max(b.left+2,Math.min(b.right-2,cx));y=Math.max(b.top+2,Math.min(b.bottom-2,cy))}
     const t=document.elementFromPoint(x,y);return {x,y,top:t?(t.id||t.tagName):null}},id);
   if(!pt)continue;
   await tapAt(S,pt.x,pt.y);await S.p.waitForTimeout(450);res.taps++;
   const w=await S.p.evaluate(WHERE);
   if(!w.ds&&(w.hub||id!=='lp209back')){res.bad.push(id+' scroll '+s+' tap '+Math.round(pt.x)+','+Math.round(pt.y)+' top='+pt.top+' -> '+(w.hub?'Home':w.hash));await openDraw(S)}
  }
 }
 return res;
}
async function combo(b,c){
 const [w,look,lang]=c.split(':');const tag=c;const S=await open(b,w,look,lang);
 try{
  await openDraw(S);
  const on=await S.p.evaluate(()=>!!document.getElementById('lp209ds'));
  check(on,tag+' Draw a song screen opens');
  const idle=await scanAll(S);
  check(idle.fabSeen>0||idle.hdrSeen>0,tag+' idle: Home stays reachable (#fhome or the header Home button shows at some scroll)',{fabSeen:idle.fabSeen,hdrSeen:idle.hdrSeen,steps:idle.steps});
  check(idle.hits.length===0&&idle.ids.length>=2,tag+' idle: no Draw a song control intersects #fhome at any scroll',{hits:idle.hits.slice(0,4),ctrls:idle.ids,look:idle.look});
  const started=await ensurePlaying(S);
  const play=await scanAll(S);
  check(started&&(play.fabSeen>0||play.hdrSeen>0),tag+' playing: song started and Home stays reachable (#fhome or the header Home button)',{started,fabSeen:play.fabSeen,hdrSeen:play.hdrSeen});
  check(play.hits.length===0&&play.ids.length>=4,tag+' playing: no Draw a song control intersects #fhome at any scroll',{hits:play.hits.slice(0,4),ctrls:play.ids});
  const tp=await tapControls(S);
  check(tp.taps>=4&&tp.bad.length===0,tag+' mid-song: tapping each control (point nearest #fhome, every scroll) never goes Home or leaves the screen',{taps:tp.taps,bad:tp.bad.slice(0,4)});
  if(!(await S.p.evaluate(WHERE)).ds)await openDraw(S);
  let homeOk=false,hs=null;
  const maxS=await S.p.evaluate(()=>Math.max(0,document.documentElement.scrollHeight-innerHeight));
  for(let s=0;s<=maxS+20&&hs===null;s+=20){await S.p.evaluate(y=>scrollTo(0,y),s);await S.p.waitForTimeout(90);hs=await S.p.evaluate(()=>{const f=document.getElementById('fhome');if(!f)return null;const fr=f.getBoundingClientRect(),cs=getComputedStyle(f);if(cs.display==='none'||cs.visibility==='hidden'||!(fr.width>0))return null;const x=(fr.left+fr.right)/2,y=(fr.top+fr.bottom)/2;const t=document.elementFromPoint(x,y);return t&&(t===f||f.contains(t))?{x,y}:null})}
  if(hs){await tapAt(S,hs.x,hs.y);await S.p.waitForTimeout(700);homeOk=(await S.p.evaluate(WHERE)).hub}
  let via='fhome';
  if(!hs){ /* tall phones (412): the page is too short to scroll the header away, so #fhome never appears and the header Home button is the way Home */
   via='header';
   for(let s=0;s<=maxS+20&&hs===null;s+=20){await S.p.evaluate(y=>scrollTo(0,y),s);await S.p.waitForTimeout(90);hs=await S.p.evaluate(()=>{const hb=document.querySelector('header nav button[onclick*=hub]');if(!hb)return null;const q=hb.getBoundingClientRect();if(!(q.width>0)||q.bottom<=0||q.top>=innerHeight)return null;const x=(q.left+q.right)/2,y=(q.top+q.bottom)/2;const t=document.elementFromPoint(x,y);return t&&(t===hb||hb.contains(t))?{x,y}:null})}
   if(!(await S.p.evaluate(WHERE)).ds)await openDraw(S);
  }
  if(hs&&via==='header'){await tapAt(S,hs.x,hs.y);await S.p.waitForTimeout(700);homeOk=(await S.p.evaluate(WHERE)).hub}
  check(homeOk,tag+' Home still works from Draw a song (#fhome, or the header Home button where #fhome never appears)',{found:!!hs,via});
 } finally {await S.ctx.close()}
}
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});browsers.push(b);
 for(const c of COMBOS){try{await combo(b,c)}catch(e){check(false,c+' combo ran to the end',{error:String(e&&e.message||e).slice(0,200)})}}
 check(perrs.length===0,'0 page errors',perrs.slice(0,3));
 check(cerrs.length===0,'0 console errors',cerrs.slice(0,3));
 check(outside.length===0,'0 outside requests',outside.slice(0,3));
 await b.close();
 const pass=n-fails;fs.writeFileSync(path.join(OUT,'results.txt'),lines.join('\n')+'\n');
 const tail='DS-FAB '+(fails===0&&n>=MIN?'PASS':'FAIL')+' '+pass+'/'+n+' (min '+MIN+') fails='+fails+(n<MIN?' BELOW MINIMUM':'')+' '+BASE;
 console.log(tail);fs.appendFileSync(path.join(OUT,'results.txt'),tail+'\n');
 process.exit(fails===0&&n>=MIN?0:1);
})();

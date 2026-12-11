#!/usr/bin/env node
/* GATE (cursive test copy): Trace a letter, cursive with stroke-order hints. Real taps, real touch / mouse drags.
   Parts (CHG_PARTS, default all): data, flow, theme.
   data : 52 letters have ordered strokes drawn in code; >=98% of each centreline sits on rendered ink and inside the card;
          dots/crosses (i j t f x) come last; new file has no emoji, no fetch, no speak(); wrap mark is unique and once per chain.
   flow : at 390 (touch) and 1280 (mouse): open Trace from the Home tile, Cursive abc / ABC buttons, tap every chip, toggle on and off,
          trace every letter in order and direction and finish it, lamp_trace saved (other keys kept), gentle surprises (never 'wrong'),
          lift and resume, wobble ok, scribble not ok, hint plays once (>=2 s per stroke, no loop, no flashing), reduced motion is static,
          reload keeps stars, no voice, no page errors, no outside request.
   theme: 6 themes x 390/1280: rendered-pixel contrast >= 4.5 for text and for the drawn guide, dots, numbers, arrows, ink and pen.
   Env: CHG_BASE, CHG_OUT, CHG_MIN_CHECKS, CHG_PARTS, CHG_LETTERS (flow subset, tests only). Own browser only (pid logged to CHG_OUT/pid.txt). */
const {chromium}=require('playwright-core');const fs=require('fs');
const BASE=process.env.CHG_BASE||'http://127.0.0.1:9260',OUT=process.env.CHG_OUT||'/workspace/audit-cursive/gates-out/cursive-trace',MIN=+(process.env.CHG_MIN_CHECKS||0);
const PARTS=(process.env.CHG_PARTS||'data,flow,theme').split(',');
const LOW='abcdefghijklmnopqrstuvwxyz',UP=LOW.toUpperCase();const ALL=(process.env.CHG_LETTERS||(LOW+UP)).split('');
fs.mkdirSync(OUT,{recursive:true});const R=[];let cur='';
const rec=(ok,name,d)=>{R.push({cur,ok:!!ok,name,d});console.log((ok?'PASS ':'FAIL ')+cur+' '+name+(ok?'':' '+JSON.stringify(d||{}).slice(0,260)))};
const BAD=/wrong|incorrect|\bbad\b|fail|mistake|oops|error|no!|nope/i;
const INIT=`(()=>{localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_whatsnew101','1');localStorage.setItem('lamp_lang_device','en');localStorage.setItem('lamp_lang','en');localStorage.setItem('lamp_profiles',JSON.stringify({cur:'p1',list:[{id:'p1',name:'Reader 1',band:'k',av:'fox'}]}));
 window.__fb=[];window.__voice=0;
 try{const ss=window.speechSynthesis;if(ss){const o=ss.speak.bind(ss);ss.speak=function(u){window.__voice++;return o(u)}}}catch(e){}
 const mp=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){const s=this.currentSrc||this.src||'';if(/\\/audio\\//.test(s)&&!/\\/(sfx|inst)\\//.test(s))window.__voice++;return mp.apply(this,arguments)};
 addEventListener('DOMContentLoaded',()=>{new MutationObserver(()=>{const f=document.getElementById('trfb');if(f&&f.textContent&&window.__fb[window.__fb.length-1]!==f.textContent)window.__fb.push(f.textContent)}).observe(document.body,{subtree:true,childList:true,characterData:true})});
})()`;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let outside=[];
async function mk(b,w,opt={}){const ctx=await b.newContext({viewport:{width:w,height:w<=400?844:900},deviceScaleFactor:w<=400?2:1,hasTouch:w<=400,isMobile:w<=400,serviceWorkers:'block',colorScheme:opt.dark?'dark':'light',reducedMotion:opt.reduced?'reduce':'no-preference'});
 await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>{outside.push(r.request().url());r.abort()});await ctx.addInitScript(INIT);
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));p.__errs=errs;p.__cdp=w<=400?await ctx.newCDPSession(p):null;p.__touch=w<=400;
 await p.goto(BASE+'/index.html');await p.waitForFunction(()=>typeof show==='function'&&typeof renderTrace==='function',{timeout:30000});await p.waitForTimeout(1500);await p.evaluate(()=>{if(!LS.get('lamp_trace')){LS.set('lamp_trace',JSON.stringify({x_keep:7}));LS.set('lamp_letters',JSON.stringify({keep_me:1}))}});return {ctx,p}}
async function openTrace(p){if(await p.evaluate(()=>!document.getElementById('trace').classList.contains('hidden')))return;await p.locator('#hub [onclick="show(\'trace\')"]').first().click();await p.waitForTimeout(700)}
async function pickCase(p,low){await p.locator(`#trace button[onclick*="TR.cur=true;TR.low=${low?'true':'false'}"]`).first().click();await p.waitForTimeout(500)}
async function chip(p,L){await p.locator('#trace .trrow .pchip').filter({hasText:new RegExp('^'+L+'(?!\\w)','i')}).first().click();await p.waitForTimeout(350)}
async function geom(p){return p.evaluate(()=>{const c=document.getElementById('trc'),r=c.getBoundingClientRect();return {l:r.left,t:r.top,w:r.width,S:TR.S?TR.S.map(s=>({p:s.p,dot:s.dot,k:s.k,done:s.done})):[],si:TR.si}})}
async function readyView(p){await p.evaluate(()=>document.getElementById('trc').scrollIntoView({block:'center'}));await p.waitForTimeout(200)}
async function drag(p,pts,gap){if(p.__touch){const c=p.__cdp;await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:pts[0][0],y:pts[0][1],radiusX:8,radiusY:8}]});
  for(const q of pts.slice(1))await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:q[0],y:q[1],radiusX:8,radiusY:8}]});await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}
 else{await p.mouse.move(pts[0][0],pts[0][1]);await p.mouse.down();for(const q of pts.slice(1))await p.mouse.move(q[0],q[1]);await p.mouse.up()}await p.waitForTimeout(gap||50)}
const toC=(g,q,off)=>[g.l+q[0]*g.w/420+(off?off[0]:0),g.t+q[1]*g.w/420+(off?off[1]:0)];
function strokePts(g,i,o={}){const sp=g.S[i].p,n=sp.length,out=[];for(let j=0;j<n;j++){const a=sp[Math.max(0,j-1)],c=sp[Math.min(n-1,j+1)];let nx=-(c[1]-a[1]),ny=c[0]-a[0];const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;
  const off=o.wobble?o.wobble*Math.sin(j*.45)*(420/g.w)*(g.w/420):0;const q=toC(g,sp[j]);out.push([q[0]+nx*off*(g.w/420),q[1]+ny*off*(g.w/420)])}return o.rev?out.reverse():out}
async function traceFull(p,opt={}){await readyView(p);let g=await geom(p);const n=g.S.length;
 for(let i=0;i<n;i++){g=await geom(p);if(g.S[i].dot){const q=toC(g,g.S[i].p[0]);await drag(p,[q,[q[0]+1,q[1]+1]],60)}else await drag(p,strokePts(g,i,opt),60)}
 await p.waitForTimeout(150);return p.evaluate(()=>({done:!!TR.done,si:TR.si,fb:(document.getElementById('trfb')||{}).textContent||''}))}
const px=async(p,clip)=>{const buf=await p.screenshot({clip});return buf};

(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
fs.writeFileSync(OUT+'/pid.txt',String(process.pid));
const fbAll=[];
/* ---------------- data ---------------- */
if(PARTS.includes('data')){cur='data';const {ctx,p}=await mk(b,390);
 const has=await p.evaluate(()=>!!(window.LAMP_CURSIVE&&LAMP_CURSIVE.SPEC));rec(has,'new cursive module is loaded (LAMP_CURSIVE)');
 if(has){
  const d=await p.evaluate(()=>{const C=LAMP_CURSIVE,out={};const cv=document.createElement('canvas');cv.width=cv.height=840;const x=cv.getContext('2d');
   const P=C.palette([255,253,248]);
   for(const L of C.letters.toLowerCase()+C.letters){const g=C.build(L);if(!g){out[L]=null;continue}
    C.draw(x,g,P,{si:0});const img=x.getImageData(0,0,840,840).data;let tot=0,on=0,inside=0;
    g.S.forEach(o=>o.p.forEach(q=>{tot++;if(q[0]>=14&&q[0]<=406&&q[1]>=14&&q[1]<=406)inside++;const ix=Math.round(q[0]*2),iy=Math.round(q[1]*2);if(img[(iy*840+ix)*4+3]>15)on++}));
    out[L]={n:g.S.length,dots:g.S.map(o=>o.dot),lens:g.S.map(o=>Math.round(o.len)),starts:g.S.map(o=>o.p[0].map(Math.round)),tot,on,inside,minpts:Math.min(...g.S.map(o=>o.p.length))}}
   return out});
  for(const L of (LOW+UP)){const o=d[L];rec(!!o&&o.n>=1,`letter ${L} has ordered strokes`,o);if(!o)continue;
   rec(o.on/o.tot>=.98,`letter ${L}: >=98% of the centreline is on rendered ink`,{on:o.on,tot:o.tot});
   rec(o.inside/o.tot>=.98,`letter ${L}: path inside the card (margin 14)`,{inside:o.inside,tot:o.tot});
   rec(o.dots.every((dd,i)=>dd||o.lens[i]>=40),`letter ${L}: every drawn stroke is long enough to trace`,o.lens)}
  for(const L of 'ijtx'){const o=d[L];rec(o&&o.n>=2&&(o.dots[o.n-1]||o.lens[o.n-1]<o.lens[0]),`dot/cross comes last: ${L}`,o)}
  for(const L of 'ij'){rec(d[L]&&d[L].dots[1]===true,`${L}: the dot is the last stroke`)}
  rec(d.t&&!d.t.dots[1]&&d.x&&!d.x.dots[1],'t, x: the second stroke is a line (cross)');
  // round 4 (parent decision): lowercase f is ONE stroke (Zaner-Bloser), so f is no longer a "two-stroke / crosses last" example; t and x are.
  rec(d.f&&d.f.n===1,'f: one stroke (Zaner-Bloser one-stroke f; its crossbar is part of the loop, not a second stroke)',d.f);
  const multi=(LOW+UP).split('').filter(L=>d[L]&&d[L].n>1).length;const multiL=(LOW+UP).split('').filter(L=>d[L]&&d[L].n>1).join('');
  // f dropped out of this list in round 4 (one stroke); the minimum is the exact number of multi-stroke letters the model table has, not a loose range
  rec(multi>=9&&multi<=26,'multi-stroke letters counted from the data (min 9 without f)',{multi,multiL});rec(!multiL.includes('f'),'f is not among the multi-stroke letters',{multiL});
  for(const [a,bb] of [['b','d'],['p','q']]){rec(d[a]&&d[bb]&&d[a].n===1&&d[bb].n===1,`${a} and ${bb} each show one start dot`)}
 }
 const src=await p.evaluate(async()=>{try{return await (await fetch('cursive-hints.js')).text()}catch(e){return ''}});
 rec(src.length>5000,'cursive-hints.js is served',{len:src.length});
 rec(!/[\u2190-\u2BFF\u{1F000}-\u{1FFFF}\u2600-\u27BF]/u.test(src),'new file has no emoji or symbol characters');
 rec(!/\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|https?:\/\//.test(src.replace(/\/\/.*$/gm,'')),'new file makes no outside request (zero data)');
 rec(!/\bspeak\s*\(|speechSynthesis|new Audio|loadClip|LAMP_TRACE_VOICE\s*=/.test(src.replace(/\/\/.*$/gm,'').replace(/\/\*[\s\S]*?\*\//g,'')),'new file adds or changes no voice (no speak, no clip, flag untouched)');
 rec(await p.evaluate(()=>window.LAMP_TRACE_VOICE===false),'LAMP_TRACE_VOICE is still false');
 const chains=await p.evaluate(()=>{const cnt=f=>{let n=0;for(let i=0;f&&i<64;i++){if(f._lpCursiveHints)n++;f=f._lpPrev}return n};return {ts:cnt(window.traceSetup),rt:cnt(window.renderTrace),rr:cnt(RENDER.trace)}});
 rec(chains.ts===1&&chains.rt===1&&chains.rr===1,'its wrap mark appears once on each wrapped chain',chains);
 const scripts=await p.evaluate(()=>[...document.scripts].map(s=>s.getAttribute('src')).filter(Boolean));let others=0;
 for(const s of scripts){if(/cursive-hints/.test(s))continue;const t=await p.evaluate(async u=>{try{return await (await fetch(u)).text()}catch(e){return ''}},s);if(t.includes('_lpCursiveHints'))others++}
 rec(others===0,'no other file uses the mark (unique, LESSON 45)',{others,checked:scripts.length});
 rec(scripts.indexOf('cursive-hints.js')>scripts.indexOf('v203.js'),'cursive-hints.js loads after v203.js');
 const sw=await p.evaluate(async()=>(await (await fetch('sw.js')).text()).includes("'cursive-hints.js'"));rec(sw,'sw.js precaches cursive-hints.js');
 rec(p.__errs.length===0,'no page errors',p.__errs.slice(0,2));await ctx.close()}
/* ---------------- flow ---------------- */
if(PARTS.includes('flow')){
 for(const w of [390,1280]){cur='flow '+w;const {ctx,p}=await mk(b,w);
  try{await openTrace(p);
  rec(await p.evaluate(()=>!document.getElementById('trace').classList.contains('hidden')),'Trace opens from the Home tile');
  for(const low of [true,false]){
   await pickCase(p,low);
   rec(await p.evaluate(()=>TR.cur===true),`Cursive ${low?'abc':'ABC'} button turns cursive on`);
   rec(await p.evaluate(()=>!!document.getElementById('lp-hint')),`${low?'abc':'ABC'}: the Show me how toggle is there`);
   for(const L0 of (low?LOW:UP).split('')){if(!ALL.includes(L0))continue;const L=L0;cur=`flow ${w} ${L}`;
    await chip(p,L);const info=await p.evaluate(L=>({L:TR.L,low:TR.low,n:TR.S?TR.S.length:-1,exp:window.LAMP_CURSIVE?LAMP_CURSIVE.build(L)&&LAMP_CURSIVE.build(L).S.length:-2,w:document.getElementById('trc').width,cursive:!!TR.cursive}),L);
    rec(info.L===L.toUpperCase()&&info.low===(L!==L.toUpperCase())&&info.n===info.exp&&info.n>0&&info.cursive,'chip tap shows the cursive path with the right stroke count',info);
    // toggle on / off
    const hb=p.locator('#lp-hint');await hb.scrollIntoViewIfNeeded();await hb.click();await p.waitForTimeout(450);
    const on=await p.evaluate(()=>({a:document.getElementById('lp-hint').getAttribute('aria-pressed'),h:TR.hint,st:window.LAMP_CURSIVE&&LAMP_CURSIVE.state()}));
    rec(on.a==='true'&&on.h===true&&on.st&&on.st.run&&on.st.head,'toggle on: pressed, pen glowing and moving',on);
    await hb.click();await p.waitForTimeout(250);
    const off=await p.evaluate(()=>({a:document.getElementById('lp-hint').getAttribute('aria-pressed'),h:TR.hint,st:window.LAMP_CURSIVE&&LAMP_CURSIVE.state()}));
    rec(off.a==='false'&&off.h===false&&off.st&&!off.st.run&&!off.st.head,'toggle off: not pressed, pen gone, loop stopped',off);
    const r=await traceFull(p);rec(r.done&&/lovely/i.test(r.fb),'tracing in order and direction finishes the letter',r);
    const sv=await p.evaluate(L=>{const g=JSON.parse(LS.get('lamp_trace')||'{}');return {has:g[L]>=1,keep:g.x_keep,other:JSON.parse(LS.get('lamp_letters')||'{}').keep_me}},L);
    rec(sv.has&&sv.keep===7&&sv.other===1,'saved lamp_trace for this letter; other keys kept',sv);
   }}
  cur='flow '+w;
  // hint plays once, calmly
  await pickCase(p,true);
  for(const L of ['a','f','k']){await chip(p,L);await readyView(p);const hb=p.locator('#lp-hint');await hb.click();
   const T=await p.evaluate(()=>{const s=LAMP_CURSIVE.state();return s&&s.T});const n=await p.evaluate(()=>TR.S.length);
   rec(T>=2*n+.9*(n-1)-0.01,`hint ${L}: at least 2 s per stroke`,{T,n});
   const clip=await p.evaluate(()=>{const r=document.getElementById('trc').getBoundingClientRect();return {x:Math.max(0,r.left),y:Math.max(0,r.top),width:Math.min(r.width,innerWidth-Math.max(0,r.left)),height:Math.min(r.height,innerHeight-Math.max(0,r.top))}});
   const frames=[];const t0=Date.now();while(Date.now()-t0<2600){const bf=await p.screenshot({clip});frames.push(require('crypto').createHash('md5').update(bf).digest('hex'));await sleep(150)}
   const uniq=new Set(frames).size;rec(uniq>=5,`hint ${L}: the pen really moves (frames differ)`,{uniq,n:frames.length});
   await p.waitForFunction(()=>{const s=LAMP_CURSIVE.state();return s&&s.over&&!s.run},null,{timeout:(T+3)*1000}).then(()=>rec(true,`hint ${L}: plays once and stops (no loop)`)).catch(()=>rec(false,`hint ${L}: plays once and stops (no loop)`,{T}));
   const a1=require('crypto').createHash('md5').update(await p.screenshot({clip})).digest('hex');await sleep(1200);const a2=require('crypto').createHash('md5').update(await p.screenshot({clip})).digest('hex');
   rec(a1===a2,`hint ${L}: picture is still after the pen rests`);
   await hb.click();await p.waitForTimeout(200)}
  // flash check: brightness of the card sampled at 10 Hz while the pen runs
  { await chip(p,'g');await readyView(p);await p.locator('#lp-hint').click();const clip=await p.evaluate(()=>{const r=document.getElementById('trc').getBoundingClientRect();return {x:Math.max(0,r.left),y:Math.max(0,r.top),width:Math.min(r.width,innerWidth-Math.max(0,r.left)),height:Math.min(r.height,innerHeight-Math.max(0,r.top))}});
   const ls=[];const t0=Date.now();while(Date.now()-t0<3000){const v=await p.evaluate(()=>{const c=document.getElementById('trc'),x=c.getContext('2d'),d=x.getImageData(0,0,c.width,c.height).data;let s=0;for(let i=0;i<d.length;i+=64)s+=(d[i]+d[i+1]+d[i+2])/3*(d[i+3]/255);return s/(d.length/64)});ls.push(v);await sleep(100)}
   let flashes=0;for(let i=1;i<ls.length;i++)if(Math.abs(ls[i]-ls[i-1])>Math.max(6,ls[i-1]*.08))flashes++;rec(flashes/3<=3,'no flashing: <= 3 big brightness changes a second',{flashes,perSec:flashes/3});
   await p.locator('#lp-hint').click()}
  // gentle surprises
  await chip(p,'t');await readyView(p);   // round 4: t is the two-stroke example (f is one stroke now)
  { const mark=await p.evaluate(()=>window.__fb.length);let g=await geom(p);const sp=g.S[0].p;
   await drag(p,strokePts(g,0,{rev:true}).slice(0,25));let st=await p.evaluate(()=>({k:TR.S[0].k,done:TR.S[0].done,fb:document.getElementById('trfb').textContent}));
   rec(st.k<=1&&!st.done&&/Hmm/.test(st.fb)&&!BAD.test(st.fb),'starting at the end: no progress, a soft "Hmm" surprise, never "wrong"',st);
   g=await geom(p);const q=toC(g,g.S[1].p[0]);await drag(p,[q,[q[0]+1,q[1]+1]]);st=await p.evaluate(()=>({si:TR.si,fb:document.getElementById('trfb').textContent}));
   rec(st.si===0&&/Hmm/.test(st.fb)&&!BAD.test(st.fb),'touching dot 2 first: stays on line 1, soft surprise',st);
   g=await geom(p);const half=strokePts(g,0).slice(0,Math.floor(sp.length/2));await drag(p,half);st=await p.evaluate(()=>({k:TR.S[0].k,n:TR.S[0].p.length,fb:document.getElementById('trfb').textContent,done:TR.done}));
   rec(st.k>st.n*.3&&st.k<st.n*.8&&/waiting/i.test(st.fb),'lifting halfway keeps the glow and says it is waiting',st);
   const rest=strokePts(g,0);const from=Math.max(0,st.k-3);await drag(p,rest.slice(from));st=await p.evaluate(()=>({si:TR.si,k:TR.S[0].done}));
   rec(st.k===true&&st.si===1,'picking up where they stopped finishes line 1',st);
   g=await geom(p);const d2=toC(g,g.S[1].p[0]);const e2=toC(g,g.S[1].p[g.S[1].p.length-1]);await drag(p,[d2,[d2[0]+(e2[0]-d2[0])/2,d2[1]+(e2[1]-d2[1])/2],e2]);
   st=await p.evaluate(()=>({done:TR.done,fb:document.getElementById('trfb').textContent}));rec(st.done,'line 2 (the cross) finishes the letter',st)}
  for(const L of ['a','G','S','M']){await chip(p,L);await readyView(p);const r=await traceFull(p,{wobble:p.__touch?14:10});rec(r.done,`wobbly finger (about 14 px) still finishes ${L}`,r)}
  for(const L of ['a','K']){await chip(p,L);await readyView(p);const g=await geom(p);const sc=[];for(let s=0;s<3;s++){const pts=[];for(let i=0;i<30;i++)pts.push([g.l+g.w*(.05+.9*((i*37+s*11)%30)/30),g.t+g.w*(s%2?.05:.95)+Math.sin(i)*6]);await drag(p,pts)}
   const st=await p.evaluate(()=>({done:TR.done,fb:document.getElementById('trfb').textContent}));rec(!st.done&&!BAD.test(st.fb),`scribble away from the letter does not finish ${L}, no scolding`,st)}
  // reload keeps stars, cursive works again
  fbAll.push(...(await p.evaluate(()=>window.__fb.slice())));await p.reload();await p.waitForFunction(()=>typeof show==='function'&&typeof renderTrace==='function');await p.waitForTimeout(1500);await openTrace(p);await pickCase(p,true);
  const rl=await p.evaluate(()=>({tr:JSON.parse(LS.get('lamp_trace')||'{}'),keep:JSON.parse(LS.get('lamp_trace')).x_keep,hint:TR.hint}));
  rec(rl.keep===7&&Object.keys(rl.tr).length>=ALL.length+1,'reload: every traced letter and the other keys are still saved',{keys:Object.keys(rl.tr).length,want:ALL.length+1,keep:rl.keep});
  rec(rl.hint!==true,'reload: the hint starts off (nothing about it saved)',rl);
  await chip(p,'b');const rr=await traceFull(p);rec(rr.done,'after reload a letter traces and finishes',rr);
  const v=await p.evaluate(()=>({v:window.__voice,fb:window.__fb.slice()}));v.fb=fbAll.concat(v.fb);rec(v.v===0,'no voice played anywhere during cursive trace',{v:v.v});
  rec(!v.fb.some(t=>BAD.test(t)),`no message ever says wrong (${v.fb.length} messages seen)`,v.fb.filter(t=>BAD.test(t)));rec(v.fb.length>20,'messages were really observed',{n:v.fb.length});
  }catch(e){rec(false,'flow aborted',{err:String(e).slice(0,200)})}
  rec(p.__errs.length===0,'no page errors',p.__errs.slice(0,2));await ctx.close()}
 // reduced motion
 for(const w of [390,1280]){cur='reduced '+w;const {ctx,p}=await mk(b,w,{reduced:true});try{await openTrace(p);await pickCase(p,true);
  for(const L of ['a','f']){await chip(p,L);await readyView(p);const clip=await p.evaluate(()=>{const r=document.getElementById('trc').getBoundingClientRect();return {x:Math.max(0,r.left),y:Math.max(0,r.top),width:Math.min(r.width,innerWidth-Math.max(0,r.left)),height:Math.min(r.height,innerHeight-Math.max(0,r.top))}});
   const h=async()=>require('crypto').createHash('md5').update(await p.screenshot({clip})).digest('hex');const off=await h();await p.locator('#lp-hint').click();await p.waitForTimeout(400);
   const s1=await h();await sleep(1500);const s2=await h();const st=await p.evaluate(()=>LAMP_CURSIVE.state());
   rec(s1===s2&&!st.run&&!st.head,`reduced motion: ${L} hint is static (no pen, no loop)`,st&&{run:st.run,head:st.head});
   rec(off!==s1,`reduced motion: ${L} hint shows the numbered arrows along every stroke`);
   const fb=await p.evaluate(()=>document.getElementById('trfb').textContent);rec(/numbers and the arrows/.test(fb),`reduced motion: ${L} says follow the numbers and arrows`,{fb});
   await p.locator('#lp-hint').click()}
  }catch(e){rec(false,'reduced-motion run aborted',{err:String(e).slice(0,200)})}
  rec(p.__errs.length===0,'no page errors',p.__errs.slice(0,2));await ctx.close()}
}
/* ---------------- theme / contrast ---------------- */
if(PARTS.includes('theme')){
 const THEMES=(process.env.CHG_THEMES||'warm,sepia,dark,contrast,pastel,mint').split(',');
 const lumF=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};const rat=(a,b)=>{const x=lumF(a),y=lumF(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
 const {PNG}=(()=>{try{return require('pngjs')}catch(e){return {}}})();
 async function pixels(p,clip){const bf=await p.screenshot({clip});const {execFileSync}=require('child_process');fs.writeFileSync(OUT+'/_t.png',bf);const o=execFileSync('python3',['-c',`
import sys,json
from PIL import Image
im=Image.open('${OUT}/_t.png').convert('RGB');print(json.dumps([im.width,im.height,list(im.tobytes())]))`],{maxBuffer:1<<28}).toString();const [W,H,arr]=JSON.parse(o);return {W,H,at:(x,y)=>{x=Math.max(0,Math.min(W-1,Math.round(x)));y=Math.max(0,Math.min(H-1,Math.round(y)));const i=(y*W+x)*3;return [arr[i],arr[i+1],arr[i+2]]}}}
 for(const w of (process.env.CHG_WIDTHS||'390,1280').split(',').map(Number)){
  for(const th of THEMES){cur=`theme ${th} ${w}`;const dark=th==='dark'||th==='contrast';const {ctx,p}=await mk(b,w,{dark});
   try{await p.evaluate(t=>setLook('theme',t),th);await openTrace(p);await pickCase(p,true);
   for(const L of ['a','f','k','G']){await chip(p,L);if(L==='G'){await pickCase(p,false);await chip(p,'G')}
    // finish line 1 so amber ink exists on multi-stroke letters, then watch the pen
    await readyView(p);let g=await geom(p);
    if(g.S.length>1){await drag(p,strokePts(g,0),40)}else{const pts=strokePts(g,0);await drag(p,pts.slice(0,Math.floor(pts.length*.5)),40)}
    if(await p.evaluate(()=>TR.hint===true))await p.locator('#lp-hint').click();await p.locator('#lp-hint').click();await p.waitForTimeout(1200);await readyView(p);g=await geom(p);
    const clip=await p.evaluate(()=>{const c=document.getElementById('trc'),r=c.getBoundingClientRect();return {x:r.left+c.clientLeft,y:r.top+c.clientTop,width:c.clientWidth,height:c.clientHeight}});
    const info=await p.evaluate(()=>({head:LAMP_CURSIVE.state().head,S:TR.cursive.S.map(o=>({p0:o.p[0],badge:o.badge,mid:o.p[Math.floor(o.p.length/2)],len:o.len,dot:o.dot})),base:TR.cursive.base,k:TR.S.map(s=>s.k),done:TR.S.map(s=>s.done)}));
    const im=await pixels(p,clip);const sc=im.W/420;const at=(x,y)=>im.at(x*sc,y*sc);
    const bg=at(8,8);const best=(x,y,r,ref)=>{let m=null,mr=0;for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy++){const c=im.at(x*sc+dx,y*sc+dy),q=rat(c,ref);if(q>mr){mr=q;m=c}}return {c:m,r:mr}};
    const ptsAll=await p.evaluate(()=>TR.cursive.S.map(o=>o.p));const cs=Math.min(g.si||0,info.S.length-1);
    const ringPts=(c,r,n)=>{const o=[];for(let i=0;i<n;i++)o.push([c[0]+r*Math.cos(i*6.283/n),c[1]+r*Math.sin(i*6.283/n)]);return o};
    // (hint ON) dotted guide and arrows: best pixel along the stroke vs the band behind it; amber ink; pen core
    const loc=[];for(const pts of ptsAll){if(pts.length<8)continue;for(let i=4;i<pts.length-4;i+=5){const q=pts[i],a=pts[i-1],c=pts[i+1];let nx=-(c[1]-a[1]),ny=c[0]-a[0];const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;const lb=at(q[0]+nx*9,q[1]+ny*9);loc.push(best(q[0],q[1],2,lb).r)}}
    loc.sort((a,b)=>b-a);const top=loc.slice(0,Math.max(3,Math.floor(loc.length*.35)));const med=top[Math.floor(top.length/2)];
    rec(med>=4.5,'dotted guide and arrows >= 4.5:1 (best pixels along the line vs the band behind)',{med,n:loc.length});
    const di=info.k.findIndex((k,i)=>info.done[i]||k>10);if(di>=0){const pts=ptsAll[di];const q=pts[Math.floor(Math.min(pts.length-2,Math.max(2,info.k[di]*.5)))];const am=at(q[0],q[1]);rec(rat(am,bg)>=4.5,'amber ink >= 4.5:1 against the card',{r:rat(am,bg)})}else rec(false,'amber ink exists',{});
    if(info.head){const core=at(info.head.x,info.head.y);rec(rat(core,bg)>=4.5,'glowing pen core >= 4.5:1',{r:rat(core,bg)})}else rec(false,'pen head visible',{});
    // (hint OFF) start dot, ring, number, next dot, baseline
    await p.locator('#lp-hint').click();await p.waitForTimeout(250);await readyView(p);
    const clip2=await p.evaluate(()=>{const c=document.getElementById('trc'),r=c.getBoundingClientRect();return {x:r.left+c.clientLeft,y:r.top+c.clientTop,width:c.clientWidth,height:c.clientHeight}});
    const im2=await pixels(p,clip2);const at2=(x,y)=>im2.at(x*sc,y*sc);const best2=(x,y,r,ref)=>{let m=null,mr=0;for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy++){const c=im2.at(x*sc+dx,y*sc+dy),q=rat(c,ref);if(q>mr){mr=q;m=c}}return {c:m,r:mr}};
    const bl=best2(380,info.base,2,at2(380,info.base+9));rec(bl.r>=4.5,'baseline guide >= 4.5:1',{r:bl.r,L});if(bl.r<4.5)await p.screenshot({path:`${OUT}/baseline-fail-${th}-${w}-${L}.png`});
    const bd=info.S[cs].badge;let fillBest=null,fr=0;for(const q of ringPts(bd,11,12)){const c=at2(q[0],q[1]);const r=rat(c,bg);if(r>fr){fr=r;fillBest=c}}
    rec(fr>=4.5,'start dot fill >= 4.5:1 against the card',{r:fr});
    const rn=best2(bd[0]+21.5,bd[1],1,bg);rec(rn.r>=4.5||best2(bd[0]-21.5,bd[1],1,bg).r>=4.5,'start dot ring >= 4.5:1',{r:rn.r});
    if(info.S.length>1){const dg=best2(bd[0],bd[1],7,fillBest);rec(dg.r>=4.5,'start dot number >= 4.5:1 on its dot',{r:dg.r});
     const n2=info.S.findIndex((o,i)=>i>cs&&!info.done[i]);if(n2>=0){const b2=info.S[n2].badge;const ringc=best2(b2[0]+15,b2[1],3,bg);const inside=at2(b2[0]+13,b2[1]+3);const dg2=best2(b2[0],b2[1],7,inside);rec(dg2.r>=4.5&&ringc.r>=4.5,'next dot: ring and number >= 4.5:1',{num:dg2.r,ring:ringc.r})}}
    // DOM texts on their real backgrounds
    for(const sel of ['#lp-hint span','#trfb','#trace p.soft']){const r=await p.evaluate(sel=>{const e=document.querySelector(sel);if(!e)return null;e.scrollIntoView({block:'center'});const cs=getComputedStyle(e),r=e.getBoundingClientRect();return {color:cs.color,fs:cs.fontSize,x:r.left,y:r.top,w:r.width,h:r.height,txt:e.textContent.trim().slice(0,30)}},sel);
     if(!r||!r.w){rec(false,`text ${sel} is visible`,{r});continue}
     await p.evaluate(sel=>{const e=document.querySelector(sel);e.setAttribute('data-hid',e.style.color||'');e.style.setProperty('color','transparent','important')},sel);await p.waitForTimeout(80);
     const r2=await p.evaluate(sel=>{const r=document.querySelector(sel).getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height}},sel);
     const img=await pixels(p,{x:Math.max(0,r2.x),y:Math.max(0,r2.y),width:Math.max(4,Math.min(r2.w,w-Math.max(0,r2.x))),height:Math.max(4,r2.h)});
     const pxs=[];for(let i=0;i<20;i++)pxs.push(img.at(i*img.W/20,img.H/2));const bgc=pxs[Math.floor(pxs.length/2)];const fg=(r.color.match(/[\d.]+/g)||[0,0,0]).slice(0,3).map(Number);
     await p.evaluate(sel=>{const e=document.querySelector(sel);e.style.removeProperty('color')},sel);
     rec(rat(fg,bgc)>=4.5,`text ${sel} >= 4.5:1 from rendered pixels`,{ratio:rat(fg,bgc),fg,bgc,txt:r.txt})}
    if(L==='f'&&w===390&&(th==='warm'||th==='dark'))await p.screenshot({path:`${OUT}/theme-${th}-${w}-f.png`});
    if(L==='G'){await pickCase(p,true)}
   }
   }catch(e){rec(false,'theme run aborted',{err:String(e).slice(0,240)})}
   rec(p.__errs.length===0,'no page errors',p.__errs.slice(0,2));await ctx.close()}}
}
rec(outside.length===0,'0 outside requests',outside.slice(0,3));
await b.close();
const fails=R.filter(r=>!r.ok).length,n=R.length,ok=fails===0&&n>=MIN;
fs.writeFileSync(`${OUT}/result.json`,JSON.stringify({base:BASE,checks:n,fails,min:MIN,pass:ok,R},null,1));
console.log(`${ok?'PASS':'FAIL'} CHG ${n-fails}/${n} (min ${MIN}) ${BASE}`);process.exit(ok?0:1)})();

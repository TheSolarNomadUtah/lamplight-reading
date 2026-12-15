#!/usr/bin/env node
/* gates/draw-song-v209.js - Music Box "Draw a song" (draw-song-v209.js, mark _lpDrawSong209), test copy r31.
   Env (unique names): DS9_BASE (default http://127.0.0.1:9209), DS9_OUT, DS9_MIN_CHECKS (default 280), DS9_TREE (repo dir for the file checks),
   DS9_BASESHA (default ab0a4fe), DS9_SHOTS (optional dir for screenshots), DS9_COMBOS (default all).
   Real input only (mouse drag on desktop, CDP touch drag on the 390 phone profile). Combos: 390 and 1280 x light and dark.
   Per combo:
     tile: exactly one, right after Infinity Lullaby, >= 56 px tall, still one after re-opening the Music Box; tap opens the Draw screen
     screen: canvas >= 280 px, back button, Try a loop shown, Play again / Draw again hidden until a song exists, every button >= 48 px
     melody: a big loop gives 24 notes, a small loop 8, a mid loop in between, every note on the pentatonic set, 8..24 notes always, a short
       scribble makes no song and shows the hint, an upward line never goes down in pitch and a downward line never goes up, a steady hand gives
       steady quarter notes while an uneven pace gives eighths and dotted notes
     same path, same notes: compose() twice, and the same drag twice
     playback: the drag plays by itself with the Music Box voice (MusicBox.isPlaying 'drawsong'), beads light one by one up to N, the pen head
       and beads change the canvas pixels (dim vs middle vs end), Stop works, Play again restarts from dim, Draw again clears
     save: key lamp_drawsong209@<child> holds the song, a foreign field and every other key survive, a reload brings the same song back (ready,
       not playing), garbage and out-of-range saves are ignored
     leave: leaving mid-playback by Back to Patterns, by Home, and by the Music Box back button stops the voice, the screen is gone, no new
       oscillator starts after the leave; coming back shows the song ready, not playing
     other screens after a resize: no Draw screen, no tile, no canvas, no sideways scroll
     0 page errors, 0 console errors, 0 outside requests
   Extra single checks: reduced motion plays and lights all beads; Spanish opens, plays, and Back says Caja de música; loudness within 3 dB of the
   Music Box songs; no audio/ or lang/ file changed; sw cache is lamplight-v204r31 and precaches the new file; offline.json lists it and is under the cap.
   Must FAIL on ab0a4fe and FAIL below DS9_MIN_CHECKS. */
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path');const cp=require('child_process');
const BASE=process.env.DS9_BASE||'http://127.0.0.1:9209',OUT=process.env.DS9_OUT||'/workspace/ds209/gate',MIN=+(process.env.DS9_MIN_CHECKS||280),SHOTS=process.env.DS9_SHOTS||'';
const TREE=process.env.DS9_TREE||'/workspace/reading-app-drawsong',BASESHA=process.env.DS9_BASESHA||'ab0a4fe';
const WANT=(process.env.DS9_COMBOS||'c390:warm,c390:dark,c1280:warm,c1280:dark').split(',');
fs.mkdirSync(OUT,{recursive:true});if(SHOTS)fs.mkdirSync(SHOTS,{recursive:true});
let n=0,fails=0;const lines=[];
function check(ok,name,info){n++;if(!ok)fails++;const l=(ok?'PASS ':'FAIL ')+name+(info!==undefined?' '+JSON.stringify(info).slice(0,260):'');lines.push(l);console.log(l)}
const browsers=[];
const bye=async e=>{console.error('GATE CRASH',e&&e.stack||e);for(const b of browsers){try{await b.close()}catch(_){}}process.exit(3)};
process.on('unhandledRejection',bye);process.on('uncaughtException',bye);
const PENT=[60,62,64,67,69,72,74,76,79,81];
const PROF={c390:{vp:{width:390,height:844},touch:true,dpr:2},c1280:{vp:{width:1280,height:800},touch:false,dpr:1}};
const sl=ms=>new Promise(r=>setTimeout(r,ms));
let outside=[],cerrs=[],perrs=[];
async function open(b,prof,theme,o){
 o=o||{};const P=PROF[prof];
 const co={viewport:P.vp,deviceScaleFactor:P.dpr,serviceWorkers:'block',colorScheme:theme==='dark'?'dark':'light',locale:o.lang==='es'?'es-ES':'en-US'};
 if(P.touch){co.hasTouch=true;co.isMobile=true}
 if(o.reduced)co.reducedMotion='reduce';
 const ctx=await b.newContext(co);
 await ctx.route(u=>{try{const x=new URL(u);return x.protocol.startsWith('http')&&x.hostname!=='127.0.0.1'}catch(e){return false}},r=>{outside.push(r.request().url());r.abort()});
 await ctx.addInitScript(({theme,lang})=>{try{
   if(!sessionStorage.getItem('ds9s')){sessionStorage.setItem('ds9s','1');localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_whatsnew101','1');
    localStorage.setItem('lamp_profiles',JSON.stringify({cur:'p1',list:[{id:'p1',name:'Reader 1',band:'k',av:'lamp'}]}))}
   localStorage.setItem('lamp_lang_device',lang);localStorage.setItem('lamp_lang',lang);
   localStorage.setItem('lamp_look',JSON.stringify({theme:theme==='dark'?'dark':'warm',fs:1,lh:1.6,ff:'serif'}));
   window.__osc=0;const st=OscillatorNode.prototype.start;OscillatorNode.prototype.start=function(){window.__osc++;return st.apply(this,arguments)};
  }catch(e){}},{theme,lang:o.lang||'en'});
 const p=await ctx.newPage();
 p.on('pageerror',e=>perrs.push(String(e.message).slice(0,200)));
 p.on('console',m=>{if(m.type()==='error')cerrs.push(m.text().slice(0,200))});
 p.on('dialog',d=>{try{d.accept()}catch(e){}});
 const cdp=await ctx.newCDPSession(p);
 await p.goto(BASE+'/index.html?q='+Date.now(),{waitUntil:'load',timeout:60000});
 await p.waitForFunction(()=>typeof show==='function'&&typeof patOpen106==='function',{timeout:30000});
 await p.waitForTimeout(1300);
 try{await p.evaluate(th=>{if(typeof setLook==='function')setLook('theme',th==='dark'?'dark':'warm')},theme)}catch(e){}
 return {ctx,p,cdp,P,prof,theme};
}
async function toMusicBox(S){
 await S.p.evaluate(()=>show('patterns'));await S.p.waitForTimeout(800);
 await S.p.evaluate(()=>patOpen106('mbox'));await S.p.waitForFunction(()=>{const l=document.getElementById('mb186list');return l&&l.getAttribute('data-mbg')==='1'&&document.querySelector('[data-lp209tile]')},{timeout:6000}).catch(()=>{});
 await S.p.waitForTimeout(500);
}
async function tapTile(S){const t=S.p.locator('[data-lp209tile]').first();await t.scrollIntoViewIfNeeded();await S.p.waitForTimeout(450);if(S.P.touch)await t.tap();else await t.click();await S.p.waitForTimeout(700)}
async function openDraw(S){await toMusicBox(S);await tapTile(S);await S.p.waitForSelector('#lp209ds',{timeout:4000}).catch(()=>{});await S.p.evaluate(()=>scrollTo(0,0));await S.p.waitForTimeout(250)}
async function tapSel(S,sel){const l=S.p.locator(sel).first();await l.scrollIntoViewIfNeeded();await S.p.waitForTimeout(250);if(S.P.touch)await l.tap();else await l.click();await S.p.waitForTimeout(350)}
async function box(S){return S.p.locator('#lp209cv').boundingBox()}
/* shapes as fractions of the canvas */
const ell=(cx,cy,rx,ry,K)=>Array.from({length:K+1},(_,i)=>{const a=i/K*Math.PI*2;return [cx-rx*Math.cos(a),cy-ry*Math.sin(a)]});
const line=(x0,y0,x1,y1,K)=>Array.from({length:K+1},(_,i)=>[x0+(x1-x0)*i/K,y0+(y1-y0)*i/K]);
const SHAPES={big:()=>ell(.5,.5,.36,.34,70),mid:()=>ell(.5,.5,.2,.2,50),small:()=>ell(.5,.5,.1,.1,30),up:()=>line(.1,.9,.9,.1,40),down:()=>line(.1,.1,.9,.9,40),
  scribble:()=>line(.5,.5,.54,.5,4),wave:()=>Array.from({length:61},(_,i)=>[.08+.84*i/60,.5-.32*Math.sin(i/60*Math.PI*4)])};
async function drag(S,shape,delay){
 const bb=await box(S);const pts=SHAPES[shape]().map(q=>[bb.x+bb.width*q[0],bb.y+bb.height*q[1]]);
 delay=delay==null?9:delay;
 if(S.P.touch){
  await S.cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:pts[0][0],y:pts[0][1],id:1}]});
  for(let i=1;i<pts.length;i++){await S.cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:pts[i][0],y:pts[i][1],id:1}]});await sl(delay)}
  await S.cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sl(700);
 }else{
  await S.p.mouse.move(pts[0][0],pts[0][1]);await S.p.mouse.down();
  for(let i=1;i<pts.length;i++){await S.p.mouse.move(pts[i][0],pts[i][1]);await sl(delay)}
  await S.p.mouse.up();await sl(250);
 }
}
const st=S=>S.p.evaluate(()=>window.LP209?LP209.state():null);
const last=S=>S.p.evaluate(()=>{const s=window.LP209&&LP209.last();return s?{n:s.n,m:s.m,len:s.len,speed:s.speed,notes:s.notes.map(x=>[x.midi,x.dur])}:null});
const playing=S=>S.p.evaluate(()=>window.MusicBox?MusicBox.isPlaying():'nomb');
const SNAP=async(S,k)=>S.p.evaluate(k=>{const c=document.getElementById('lp209cv');if(!c)return false;window.__sn=window.__sn||{};const d=c.getContext('2d').getImageData(0,0,c.width,c.height);window.__sn[k]=d.data.slice();return d.data.length},k);
const DIFF=async(S,a,b)=>S.p.evaluate(([a,b])=>{const x=window.__sn&&window.__sn[a],y=window.__sn&&window.__sn[b];if(!x||!y||x.length!==y.length)return -1;let c=0;for(let i=0;i<x.length;i+=4){if(Math.abs(x[i]-y[i])+Math.abs(x[i+1]-y[i+1])+Math.abs(x[i+2]-y[i+2])>24)c++}return c/(x.length/4)},[a,b]);
const shot=async(S,name)=>{if(SHOTS)await S.p.screenshot({path:path.join(SHOTS,name+'.png')}).catch(()=>{})};
async function waitMode(S,mode,ms){try{await S.p.waitForFunction(m=>window.LP209&&LP209.state().mode===m,mode,{timeout:ms||30000});return true}catch(e){return false}}

async function combo(b,prof,theme){
 const tag=prof+' '+theme+' ';
 const S=await open(b,prof,theme);const p=S.p;
 await p.evaluate(()=>{localStorage.setItem('zz_foreign','keepme');localStorage.setItem('lamp_drawsong209@p1',JSON.stringify({v:1,keepfield:'stay',p:'bad'}))});
 const keysBefore=await p.evaluate(()=>Object.keys(localStorage).sort());
 await toMusicBox(S);
 /* tile */
 const tcount=await p.locator('[data-lp209tile]').count();
 check(tcount===1,tag+'tile: exactly one in the Music Box list',{tcount});
 const tinfo=await p.evaluate(()=>{const t=document.querySelector('[data-lp209tile]');if(!t)return null;const r=t.getBoundingClientRect(),pv=t.previousElementSibling;return {h:Math.round(r.height),w:Math.round(r.width),after:pv&&pv.getAttribute('data-mb'),text:t.innerText.replace(/\s+/g,' ').trim()}});
 check(!!tinfo&&tinfo.after==='infinity',tag+'tile sits right after Infinity Lullaby',tinfo);
 check(!!tinfo&&tinfo.h>=56&&tinfo.w>=200,tag+'tile is a big touch target',tinfo);
 check(!!tinfo&&/Draw a song/.test(tinfo.text),tag+'tile says Draw a song',tinfo);
 /* a song pick re-renders the list; the tile comes back exactly once */
 await p.locator('#mb186list [data-mb="brahms"]').first().scrollIntoViewIfNeeded().catch(()=>{});await p.waitForTimeout(500);
 await p.evaluate(()=>{const b=document.querySelector('#mb186list [data-mb="brahms"]');b&&b.click()});await p.waitForTimeout(1100);
 check(await p.locator('[data-lp209tile]').count()===1,tag+'tile is still exactly one after picking another song');
 await openDraw(S);
 const scr=await p.evaluate(()=>{const g=id=>document.getElementById(id),r=e=>e&&e.getBoundingClientRect();const cv=g('lp209cv');return {has:!!g('lp209ds'),h2:(document.querySelector('#lp209ds h2')||{}).textContent,cw:cv&&Math.round(r(cv).width),ch:cv&&Math.round(r(cv).height),back:(g('lp209back')||{}).textContent,
   playHidden:g('lp209play')&&g('lp209play').hidden,redoHidden:g('lp209redo')&&g('lp209redo').hidden,try:g('lp209try')&&{w:Math.round(r(g('lp209try')).width),h:Math.round(r(g('lp209try')).height)},mode:window.LP209&&LP209.state().mode,pid:typeof curPid==='function'?curPid():''}});
 check(scr.has&&scr.h2==='Draw a song',tag+'tile opens the Draw screen',scr);
 check(scr.cw>=280&&scr.ch>=280,tag+'canvas is big enough to draw on',scr);
 check(/Music Box/.test(scr.back||''),tag+'back button says Music Box',scr);
 check(scr.playHidden===true&&scr.redoHidden===true&&scr.mode==='idle',tag+'Play again and Draw again wait for a song (saved garbage ignored)',scr);
 check(!!scr.try&&scr.try.w>=48&&scr.try.h>=48,tag+'Try a loop is a big touch target',scr.try);
 await shot(S,tag.replace(/ /g,'-')+'a-empty');
 /* too short */
 await drag(S,'scribble');
 const sh=await st(S);const hint=await p.evaluate(()=>(document.getElementById('lp209st')||{}).textContent);
 check(sh&&sh.n===0&&sh.mode==='idle'&&!(await playing(S)),tag+'a short scribble makes no song and no sound',sh);
 check(/short/i.test(hint||''),tag+'short scribble shows the hint',hint);
 /* length -> notes, pitch set, cap */
 const counts={};
 for(const sname of ['small','mid','big']){
  await drag(S,sname);await p.evaluate(()=>{const b=document.getElementById('lp209play');if(b&&b.getAttribute('aria-pressed')==='true')b.click()});
  const L=await last(S);counts[sname]=L;
  check(!!L&&L.n>=8&&L.n<=24,tag+sname+' loop: 8..24 notes',L&&{n:L.n,len:L.len});
  check(!!L&&L.notes.length===L.n&&L.m.split(' ').length===L.n&&L.notes.every(x=>PENT.includes(x[0])),tag+sname+' loop: every note is on the pentatonic set and the piece has N notes',L&&{n:L.n});
  check(!!L&&L.notes.every(x=>[.5,1,1.5,2].includes(x[1]))&&L.notes[L.n-1][1]===2,tag+sname+' loop: durations are eighth/quarter/dotted and the last note rings',L&&L.notes.map(x=>x[1]).join(','));
 }
 check(counts.small&&counts.mid&&counts.big&&counts.small.n===8&&counts.big.n===24&&counts.small.n<counts.mid.n&&counts.mid.n<counts.big.n,tag+'longer path, more notes (8 < mid < 24)',[counts.small&&counts.small.n,counts.mid&&counts.mid.n,counts.big&&counts.big.n]);
 /* height -> pitch */
 await drag(S,'up');let U=await last(S);
 const mono=(a,dir)=>a.every((v,i)=>i===0||(dir>0?v>=a[i-1]:v<=a[i-1]));
 check(!!U&&mono(U.notes.map(x=>x[0]),1)&&U.notes[0][0]<U.notes[U.n-1][0],tag+'an upward line only climbs in pitch',U&&U.m);
 await drag(S,'down');let D=await last(S);
 check(!!D&&mono(D.notes.map(x=>x[0]),-1)&&D.notes[0][0]>D.notes[D.n-1][0],tag+'a downward line only falls in pitch',D&&D.m);
 /* same path, same notes */
 await drag(S,'wave');const W1=await last(S);await p.evaluate(()=>{const b=document.getElementById('lp209redo');b&&b.click()});await p.waitForTimeout(200);
 await drag(S,'wave');const W2=await last(S);
 check(!!W1&&!!W2&&W1.n===W2.n&&W1.notes.map(x=>x[0]).join()===W2.notes.map(x=>x[0]).join(),tag+'the same drag twice gives the same notes',[W1&&W1.m,W2&&W2.m]);
 /* playback */
 await drag(S,'small');
 check((await playing(S))==='drawsong',tag+'the drag plays by itself with the Music Box voice',await playing(S));
 await tapSel(S,'[data-lp209="play"]');   /* Stop */
 await p.waitForTimeout(500);
 const sStop=await st(S);
 check(sStop.mode==='ready'&&!sStop.playing&&sStop.lit===0&&(await playing(S))===null,tag+'Stop silences the song and dims the beads',sStop);
 await SNAP(S,'dim');
 const labelStopped=await p.evaluate(()=>document.getElementById('lp209play').textContent);
 check(/Play again/.test(labelStopped),tag+'the button says Play again when stopped',labelStopped);
 await tapSel(S,'[data-lp209="play"]');   /* Play again */
 const N=(await last(S)).n;
 const seen=[];let t0=Date.now(),midSnap=false;
 while(Date.now()-t0<24000){
  const s=await st(S);seen.push(s.lit);
  if(!midSnap&&s.lit>=Math.ceil(N/2)){await SNAP(S,'mid');midSnap=true;await shot(S,tag.replace(/ /g,'-')+'b-mid')}
  if(s.mode==='ready'&&!s.playing)break;
  await sl(250);
 }
 await p.waitForTimeout(300);await SNAP(S,'end');
 const sEnd=await st(S);
 check(seen.length>=4&&N>=8,tag+'playback was sampled over time',{N,samples:seen.length});
 check(seen[0]<N&&seen.some((v,i)=>i&&v>seen[i-1])&&seen.every((v,i)=>i===0||v>=seen[i-1]),tag+'beads light one after another, never going back',seen.join(','));
 check(Math.max.apply(null,seen)>=N-1||sEnd.lit===N,tag+'every bead is lit by the end',{N,sEnd});
 check(sEnd.mode==='ready'&&!sEnd.playing&&sEnd.lit===N,tag+'it ends by itself on ready with all beads glowing',sEnd);
 const dDimMid=await DIFF(S,'dim','mid'),dMidEnd=await DIFF(S,'mid','end'),dDimEnd=await DIFF(S,'dim','end');
 check(dDimMid>0.003&&dMidEnd>0.0008&&dDimEnd>0.003,tag+'pixel diff: dim vs middle vs end of playback all change the canvas',{dDimMid,dMidEnd,dDimEnd});
 await shot(S,tag.replace(/ /g,'-')+'c-end');
 /* Play again restarts from dim */
 await tapSel(S,'[data-lp209="play"]');await p.waitForTimeout(700);
 const sAgain=await st(S);
 check(sAgain.playing&&sAgain.mode==='playing'&&sAgain.lit<N&&(await playing(S))==='drawsong',tag+'Play again restarts the song with dim beads',sAgain);
 await tapSel(S,'[data-lp209="play"]');await p.waitForTimeout(400);   /* stop */
 /* Draw again */
 await SNAP(S,'before-redo');
 await tapSel(S,'[data-lp209="redo"]');
 const sRedo=await st(S),vis=await p.evaluate(()=>({play:document.getElementById('lp209play').hidden,redo:document.getElementById('lp209redo').hidden,msg:document.getElementById('lp209st').textContent}));
 await SNAP(S,'after-redo');const dRedo=await DIFF(S,'before-redo','after-redo');
 check(sRedo.mode==='idle'&&sRedo.n===0&&vis.play&&vis.redo&&!(await playing(S)),tag+'Draw again clears the song and hides the buttons',{sRedo,vis});
 check(dRedo>0.003,tag+'Draw again clears the beads from the canvas (pixel diff)',dRedo);
 await drag(S,'mid');const D2=await last(S);await p.evaluate(()=>{const b=document.getElementById('lp209play');b&&b.getAttribute('aria-pressed')==='true'&&b.click()});
 check(!!D2&&D2.n===counts.mid.n&&D2.notes.map(x=>x[0]).join()!==(counts.small.notes.map(x=>x[0]).join()),tag+'after Draw again a new path makes a new song',D2&&D2.n);
 /* save */
 const rec=await p.evaluate(()=>{const k=Object.keys(localStorage).filter(k=>/^lamp_drawsong209/.test(k));const v=localStorage.getItem('lamp_drawsong209@p1');let o=null;try{o=JSON.parse(v)}catch(e){}return {k,o:o&&{v:o.v,keep:o.keepfield,np:Array.isArray(o.p)&&o.p.length,at:typeof o.at}}});
 check(rec.k.length===1&&rec.k[0]==='lamp_drawsong209@p1'&&rec.o&&rec.o.v===1&&rec.o.np>=2&&rec.o.at==='number',tag+'the song is saved for this child (lamp_drawsong209@p1)',rec);
 check(rec.o&&rec.o.keep==='stay',tag+'a field the saver does not own survives the save',rec.o);
 const keysAfter=await p.evaluate(()=>Object.keys(localStorage).sort()),lost=keysBefore.filter(k=>!keysAfter.includes(k)),fv=await p.evaluate(()=>localStorage.getItem('zz_foreign'));
 check(lost.length===0&&fv==='keepme',tag+'no other key was lost or changed',{lost,fv});
 const beforeReload=await last(S);
 await p.reload({waitUntil:'load'});await p.waitForFunction(()=>typeof show==='function'&&typeof patOpen106==='function'&&window.LP209,{timeout:30000});await p.waitForTimeout(1300);
 await openDraw(S);
 const afterReload=await last(S),sR=await st(S);
 check(!!afterReload&&afterReload.m===beforeReload.m&&afterReload.n===beforeReload.n,tag+'after a reload the same song comes back',{a:afterReload&&afterReload.m,b:beforeReload.m});
 check(sR.mode==='ready'&&!sR.playing&&(await playing(S))===null,tag+'the saved song waits ready: nothing starts by itself',sR);
 check(await p.evaluate(()=>!document.getElementById('lp209play').hidden&&!document.getElementById('lp209redo').hidden),tag+'Play again and Draw again show for the saved song');
 /* garbage saves */
 for(const [nm,val] of [['not json','{{{'],['out of range',JSON.stringify({v:1,p:[[5000,5,5],[1,1,1]]})],['wrong version',JSON.stringify({v:7,p:[[1,1,1],[900,900,900]]})]]){
  await p.evaluate(v=>localStorage.setItem('lamp_drawsong209@p1',v),val);
  await p.evaluate(()=>patOpen106('mbox'));await p.waitForTimeout(900);await tapTile(S);
  const g=await st(S);check(g&&g.mode==='idle'&&g.n===0,tag+'a '+nm+' save is ignored (screen opens empty)',g);
 }
 /* leave mid-playback, three ways */
 const leaves=[['Back to Patterns',()=>p.evaluate(()=>patOpen106(null))],['Home',()=>p.evaluate(()=>show('hub'))],['the Music Box back button',()=>tapSel(S,'[data-lp209="back"]')]];
 for(const [nm,fn] of leaves){
  await p.evaluate(()=>patOpen106('mbox'));await p.waitForTimeout(900);await tapTile(S);
  await p.evaluate(()=>{const b=document.getElementById('lp209try');b&&b.click()});await p.waitForTimeout(1800);
  const pre=await st(S);
  await fn();await p.waitForTimeout(900);
  const o1=await p.evaluate(()=>window.__osc);await p.waitForTimeout(2200);
  const o2=await p.evaluate(()=>window.__osc);
  const post=await st(S),pp=await playing(S),gone=await p.evaluate(()=>!document.getElementById('lp209ds')),tl=await p.evaluate(()=>MusicBox.tineLive());
  check(pre.playing&&pre.lit>=1,tag+'('+nm+') was playing with lit beads before leaving',pre);
  check(pp===null&&!post.playing&&!post.raf&&gone,tag+'('+nm+') leaving stops the voice, the animation and removes the screen',{pp,post,gone});
  check(o2===o1&&tl===0,tag+'('+nm+') no stray audio: no new oscillator after the leave, no live tines',{o1,o2,tl});
  if(nm!=='the Music Box back button'){await p.evaluate(()=>{show('patterns')});await p.waitForTimeout(500)}
 }
 /* come back: ready, not playing */
 await openDraw(S);
 const back=await st(S);check(back.mode==='ready'&&!back.playing&&back.lit===0&&(await playing(S))===null,tag+'coming back shows the saved song ready, not playing',back);
 /* other screens after a resize */
 const vp=S.P.touch?{width:360,height:640}:{width:1000,height:700};
 await p.evaluate(()=>{const b=document.getElementById('lp209try');b&&b.click()});await p.waitForTimeout(1000);
 await p.setViewportSize(vp);await p.waitForTimeout(500);
 const rs=await st(S);
 await p.evaluate(()=>show('hub'));await p.waitForTimeout(700);
 const visited=[];
 for(const id of ['hub','patterns','games','paint','math','letters','kids','lib','look','about']){
  const ok=await p.evaluate(id=>{try{if(!document.getElementById(id)&&id!=='hub'&&id!=='games'&&id!=='paint'&&id!=='math'&&id!=='patterns')return null;show(id);return true}catch(e){return false}},id);
  if(ok===null)continue;await p.waitForTimeout(500);
  const leak=await p.evaluate(()=>({ds:!!document.getElementById('lp209ds'),cv:!!document.getElementById('lp209cv'),tile:document.querySelectorAll('[data-lp209tile]').length,cls:document.querySelectorAll('.lp209,.lp209-stage,.lp209-row,.lp209-status').length,scroll:document.documentElement.scrollWidth-innerWidth,play:window.MusicBox?MusicBox.isPlaying():null,mode:LP209.state().mode,playing:LP209.state().playing}));
  visited.push(id);
  check(!leak.ds&&!leak.cv&&leak.tile===0&&leak.cls===0&&leak.scroll<=1&&leak.play===null&&!leak.playing,tag+'after a resize, '+id+' has no Draw a song leftovers',leak);
 }
 check(visited.length>=7,tag+'visited at least 7 other screens',visited);
 check(rs.playing===true||rs.mode==='playing'||rs.mode==='ready',tag+'resizing on the Draw screen did not crash it',rs);
 await shot(S,tag.replace(/ /g,'-')+'d-after-resize');
 await S.ctx.close();
}

async function single(b){
 /* reduced motion */
 {const S=await open(b,'c1280','warm',{reduced:true});const p=S.p;await openDraw(S);await drag(S,'small');
  const N=(await last(S)).n,seen=[];const t0=Date.now();
  while(Date.now()-t0<24000){const s=await st(S);seen.push(s.lit);if(s.mode==='ready'&&!s.playing)break;await sl(250)}
  check(Math.max.apply(null,seen)===N||(await st(S)).lit===N,'reduced motion: the song still plays and lights every bead',{N,seen:seen.join(',')});
  check(await p.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),'reduced motion was on in this run');
  await S.ctx.close();}
 /* Spanish */
 {const S=await open(b,'c390','warm',{lang:'es'});const p=S.p;await openDraw(S);
  const es=await p.evaluate(()=>({has:!!document.getElementById('lp209ds'),back:(document.getElementById('lp209back')||{}).textContent,h2:(document.querySelector('#lp209ds h2')||{}).textContent}));
  check(es.has&&/Caja de música/.test(es.back),'Spanish: the Draw screen opens and Back says Caja de música',es);
  await drag(S,'mid');const L=await last(S);
  check(!!L&&L.n>=8&&L.n<=24&&(await playing(S))==='drawsong','Spanish: drawing makes a song and plays it',L&&L.n);
  await S.ctx.close();}
 /* loudness */
 {const S=await open(b,'c1280','warm');const r=await S.p.evaluate(async()=>{
   const rms=async(id)=>{const piece=MusicBox.get(id),ev=MusicBox.events(piece),spb=60/(piece.bpm||80),dur=Math.ceil(ev.len*spb+4),sr=24000;const oc=new OfflineAudioContext(1,sr*dur,sr);MusicBox.renderOffline(oc,id,{});const buf=await oc.startRendering();const d=buf.getChannelData(0);let s=0,c=0;for(let i=0;i<d.length;i++){if(Math.abs(d[i])>1e-4){s+=d[i]*d[i];c++}}return 20*Math.log10(Math.sqrt(s/Math.max(1,c)))};
   const refs=[];for(const id of ['brahms','twinkle','infinity','moonlight','lavender','ode','schlaf','polly'])refs.push(await rms(id));
   const ours=[];const mk=(rx,K)=>Array.from({length:K+1},(_,i)=>{const a=i/K*Math.PI*2;return [Math.round(500-rx*Math.cos(a)),Math.round(500-rx*.8*Math.sin(a)),i*20]});
   for(const rx of [90,200,330]){const s=LP209.compose(mk(rx,60));ours.push({n:s.n,db:await rms({id:'drawsong',bpm:LP209.BPM,g:LP209.GAIN,m:s.m})})}
   return {refs,ours}}).catch(e=>({err:String(e)}));
  if(r.err){check(false,'loudness ran',r)}else{
   const med=r.refs.slice().sort((a,b)=>a-b)[Math.floor(r.refs.length/2)];
   check(r.ours.length===3&&r.ours.every(o=>Math.abs(o.db-med)<=3),'loudness: drawn songs (8, 16 and 24 notes) are within 3 dB of the Music Box songs (RMS of the offline render)',{med:Math.round(med*10)/10,ours:r.ours.map(o=>o.n+':'+(Math.round(o.db*10)/10))});}
  /* rhythm rules */
  const rr=await S.p.evaluate(()=>{
   const mk=(K,f)=>Array.from({length:K+1},(_,i)=>{const a=i/K*Math.PI*2;return [Math.round(500-300*Math.cos(a)),Math.round(500-250*Math.sin(a)),Math.round(f(i/K)*K*30)]});
   const steady=LP209.compose(mk(80,u=>u)),uneven=LP209.compose(mk(80,u=>u<.5?u*.4:.2+(u-.5)*1.6)),again=LP209.compose(mk(80,u=>u)),uneven2=LP209.compose(mk(80,u=>u<.5?u*.4:.2+(u-.5)*1.6));
   return {steady:steady.notes.map(x=>x.dur).join(','),uneven:uneven.notes.map(x=>x.dur).join(','),same:JSON.stringify(steady)===JSON.stringify(again)&&JSON.stringify(uneven)===JSON.stringify(uneven2),us:uneven.speed}});
  const sd=new Set(rr.steady.split(',').slice(0,-1)),ud=new Set(rr.uneven.split(',').slice(0,-1));
  check(sd.size===1&&sd.has('1'),'rhythm: a steady circle gives steady quarter notes',rr.steady);
  check(rr.us===true&&ud.has('0.5')&&(ud.has('1.5')||ud.has('1')),'rhythm: an uneven pace gives eighths and longer notes (speed matters)',rr.uneven);
  check(rr.same,'compose() twice on the same points gives identical notes (steady and uneven)');
  const bounds=await S.p.evaluate(()=>{const o=[];for(const rx of [30,60,100,150,200,300,450]){const K=60,pts=Array.from({length:K+1},(_,i)=>{const a=i/K*Math.PI*2;return [Math.round(500-rx*Math.cos(a)),Math.round(500-rx*Math.sin(a)),i*20]});const s=LP209.compose(pts);o.push(s?s.n:0)}
    const sc=LP209.compose(Array.from({length:30},(_,i)=>[500+i,500,i*10]));return {o,short:sc}});
  check(bounds.o.every(v=>v===0||(v>=8&&v<=24))&&bounds.o[bounds.o.length-1]===24&&bounds.short===null,'cap: loops of every size make 8..24 notes (or none when tiny), a 30-unit line makes none',bounds);
  await S.ctx.close();}
 /* files */
 let diff='';try{diff=cp.execSync('git diff --name-only '+BASESHA+' -- audio lang',{cwd:TREE}).toString().trim()}catch(e){diff='ERR '+e.message}
 check(diff==='','no audio/ or lang/ file changed since '+BASESHA+' (no voice or recording touched)',diff);
 const sw=fs.readFileSync(path.join(TREE,'sw.js'),'utf8'),idx=fs.readFileSync(path.join(TREE,'index.html'),'utf8');
 check(/const C='lamplight-v204r39'/.test(sw),'sw cache is lamplight-v204r39 (Year Wheel rebased on live cdc272a r37)');
 check(/'draw-song-v209\.js'/.test(sw),'sw precaches draw-song-v209.js');
 check(/'sound-ear-v208\.js'/.test(sw)&&idx.indexOf('sound-ear-v208.js')>0,'sw precaches sound-ear-v208.js and index.html loads it (the ear survived the rebase)');
 check(/'turtle-v7b-v210\.js'/.test(sw)&&idx.indexOf('turtle-v7b-v210.js')>0,'sw precaches turtle-v7b-v210.js and index.html loads it (the turtles survived the rebase)');
 const v105=fs.readFileSync(path.join(TREE,'v105.js'),'utf8');
 check(v105===cp.execSync('git show cf3d0f6:v105.js',{cwd:TREE}).toString()&&(v105.match(/wavesTurtleV7b\(x\)/g)||[]).length>=1&&v105.indexOf('turtle-v7b-v210: one hook')>0,'v105.js is byte-identical to live cf3d0f6 and keeps the turtle-v7b waves hook');
 check((idx.match(/draw-song-v209\.js/g)||[]).length===1&&idx.indexOf('draw-song-v209.js')>idx.indexOf('endless.js'),'index.html loads draw-song-v209.js once, after endless.js');
 const off=JSON.parse(fs.readFileSync(path.join(TREE,'offline.json'),'utf8'));
 check(off.files.some(f=>f[0]==='draw-song-v209.js')&&off.bytes<20971520,'offline.json lists the file and stays under 20,971,520 B',{bytes:off.bytes});
 const src=fs.readFileSync(path.join(TREE,'draw-song-v209.js'),'utf8');
 check(!/\bfetch\s*\(|XMLHttpRequest|sendBeacon|new\s+Image\s*\(|https?:\/\//.test(src.replace(/\/\*[\s\S]*?\*\//g,'')),'the wrap file has no fetch, XHR, beacon or URL (zero data)');
 check((src.match(/_lpDrawSong209/g)||[]).length>=1&&!/_lp204|_lpC2|_lp206|_lp203/.test(src),'the wrap mark is unique (_lpDrawSong209)');
}

(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});browsers.push(b);
 for(const c of WANT){const [prof,theme]=c.split(':');try{await combo(b,prof,theme)}catch(e){check(false,prof+' '+theme+' combo ran to the end',{error:String(e&&e.message||e).slice(0,200)})}}
 if(!process.env.DS9_COMBOS){try{await single(b)}catch(e){check(false,'single checks ran to the end',{error:String(e&&e.message||e).slice(0,200)})}}
 check(perrs.length===0,'0 page errors',perrs.slice(0,3));
 check(cerrs.length===0,'0 console errors',cerrs.slice(0,3));
 check(outside.length===0,'0 outside requests',outside.slice(0,3));
 await b.close();
 const pass=n-fails;fs.writeFileSync(path.join(OUT,'results.txt'),lines.join('\n')+'\n');
 const tail='DRAW-SONG '+(fails===0&&n>=MIN?'PASS':'FAIL')+' '+pass+'/'+n+' (min '+MIN+') fails='+fails+(n<MIN?' BELOW MINIMUM':'')+' '+BASE;
 console.log(tail);fs.appendFileSync(path.join(OUT,'results.txt'),tail+'\n');
 process.exit(fails===0&&n>=MIN?0:1);
})();

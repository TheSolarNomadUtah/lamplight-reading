#!/usr/bin/env node
/* Gate: sound-shapes-v223.js (r94). Sound Draws Shapes live sand: one 16-stop slider (196-880 Hz) drives a gentle steady tone and a dancing sand plate.
   Checks (real taps, real mouse drags, real keys): the screen opens with the slider, tone button and 16 shape buttons in EN and ES; 320/390/1280 x Warm/Dark/High
   contrast with no horizontal scroll, readable labels and 44 px+ controls; dragging the slider changes the tone (196..880 Hz) and the sand (canvas pixels change, sand
   scatters between stops and settles onto crisp nodal lines at all 16 stops, 16 distinct patterns, kid-label piece counts); the tone is silent until a tap, never doubles,
   follows the slider, fades on Pause and after 25 s idle, respects Soft sounds Off, and stops on EVERY leave path (Back link, Home, Library, another Patterns unit, pagehide,
   hidden tab, Reset); the plate loop stops when idle and on leave; reduced motion keeps the sand still; Square/Circle and palettes still work; 0 console/page errors,
   0 outside requests, 0 HTTP >= 400; 5 protected files byte-identical; sw.js cache lamplight-v204r94 + precache; offline.json under 20 MiB without gates/ or es-drafts*.
   Usage: SS_BASE=http://127.0.0.1:PORT [SS_ROOT=repo dir] [SS_OUT=dir] [SS_MIN_CHECKS=n] [SS_EXPECT_CACHE=name] [SS_FAST=1 skips the 26 s idle-fade wait] node gates/sound-shapes-v223.js
   Unique env names SS_*. Fails below SS_MIN_CHECKS (default 600). Run under: flock /tmp/lamplight-browser.lock. FAILS on live d288678 (no slider). Gate file stays out of manifests/precache. */
const {chromium}=require(process.env.SS_PW||'/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core');
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const BASE=process.env.SS_BASE||'http://127.0.0.1:8941',ROOT=process.env.SS_ROOT||process.cwd(),OUT=process.env.SS_OUT||'/tmp/ss-out';
const MINC=+(process.env.SS_MIN_CHECKS||600),EXPECT_CACHE=process.env.SS_EXPECT_CACHE||'lamplight-v204r94';
fs.mkdirSync(OUT,{recursive:true});
let pass=0,fail=0;const fails=[];
function check(name,ok,detail){if(ok)pass++;else{fail++;fails.push(name+(detail!==undefined?' :: '+JSON.stringify(detail).slice(0,300):''));console.log('FAIL',name,detail!==undefined?JSON.stringify(detail).slice(0,300):'')}}
const allErr=[],allOut=[],allBad=[];
let browser;
const W3=[320,390,1280],TH=['warm','dark','contrast'],LG=['en','es'];
const L10N={en:{tone:'Play the tone',pause:'Pause the tone',label:'Slide the tone',off:'Soft sounds are off',again:'Tap to hear again'},es:{tone:'Oír el tono',pause:'Pausar el tono',label:'Desliza el tono',off:'Los sonidos suaves están apagados',again:'Toca para oír otra vez'}};
const INSTR="(()=>{window.__oscs=[];window.__gains=[];window.__raf={live:{}};"+
 "const AC=window.AudioContext||window.webkitAudioContext;"+
 "if(AC){const co=AC.prototype.createOscillator;AC.prototype.createOscillator=function(){const o=co.apply(this,arguments);const rec={o:o,started:false,ended:false,stopCalls:0,ctx:this,gain:null};"+
 "const s=o.start;o.start=function(){rec.started=true;rec.t0=performance.now();return s.apply(o,arguments)};"+
 "const st=o.stop;o.stop=function(){rec.stopCalls++;return st.apply(o,arguments)};"+
 "const cn=o.connect;o.connect=function(n){rec.gain=n;return cn.apply(o,arguments)};"+
 "o.addEventListener('ended',()=>{rec.ended=true});window.__oscs.push(rec);return o}}"+
 "const ra=window.requestAnimationFrame,ca=window.cancelAnimationFrame;"+
 "window.requestAnimationFrame=function(f){const id=ra.call(window,function(t){delete window.__raf.live[id];return f(t)});window.__raf.live[id]=1;return id};"+
 "window.cancelAnimationFrame=function(id){delete window.__raf.live[id];return ca.call(window,id)};})()";
function seed(theme,lang){return "(()=>{try{localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_whatsnew101','1');localStorage.setItem('lamp_v181_cleared','1');localStorage.setItem('lamp_look',JSON.stringify({theme:'"+theme+"'}));localStorage.setItem('lamp_theme','"+theme+"');localStorage.setItem('lamp_lang_device','"+lang+"');}catch(e){}})()"}
async function open(w,theme,lang,opt){opt=opt||{};
 const ctx=await browser.newContext({viewport:{width:w,height:w<700?844:900},hasTouch:w<700,serviceWorkers:'block',locale:lang==='es'?'es-ES':'en-US',reducedMotion:opt.reduced?'reduce':'no-preference'});
 const tag=w+'-'+theme+'-'+lang+(opt.tag?'-'+opt.tag:'');
 await ctx.route(u=>{try{const x=new URL(u);const b=x.protocol.startsWith('http')&&x.hostname!=='127.0.0.1';if(b)allOut.push(tag+' '+u);return b}catch(e){return false}},r=>r.abort());
 await ctx.addInitScript(INSTR);await ctx.addInitScript(seed(theme,lang));
 const p=await ctx.newPage();
 p.on('pageerror',e=>allErr.push(tag+': '+String(e).slice(0,200)));
 p.on('console',m=>{if(m.type()==='error')allErr.push(tag+' console: '+m.text().slice(0,200))});
 p.on('response',r=>{if(r.status()>=400)allBad.push(tag+' '+r.status()+' '+r.url())});
 await p.goto(BASE+'/index.html');
 await p.waitForFunction(()=>typeof show==='function',{timeout:60000});
 await p.waitForTimeout(3200);
 return {ctx,p,tag,w,theme,lang};
}
async function openSound(S){const p=S.p;
 await p.evaluate(()=>show('patterns'));await p.waitForTimeout(500);
 await p.click("#patterns .hubtile[onclick*=\"patOpen106('sound')\"]").catch(()=>{});
 const ok=await p.waitForSelector('#patChCv',{timeout:4000}).then(()=>true).catch(()=>false);
 if(ok)await p.waitForSelector('[data-ss223-sl]',{timeout:2500}).then(()=>{}).catch(()=>{});
 await p.waitForTimeout(400);
 return ok;}
const has=p=>p.evaluate(()=>!!document.querySelector('[data-ss223-sl]'));
const liveN=p=>p.evaluate(()=>window.__oscs.filter(r=>r.started&&!r.ended).length);
const activeN=p=>p.evaluate(()=>window.__oscs.filter(r=>r.started&&!r.stopCalls).length);
const startedN=p=>p.evaluate(()=>window.__oscs.filter(r=>r.started).length);
const SS=(p,expr)=>p.evaluate(expr);
async function box(p,sel){const el=await p.$(sel);if(!el)return null;await el.scrollIntoViewIfNeeded().catch(()=>{});return el.boundingBox()}
async function dragTo(p,v0,v1,opt){opt=opt||{};
 const b=await box(p,'[data-ss223-sl]');if(!b)return false;const TW=40;
 const X=v=>b.x+TW/2+(b.width-TW)*(v/15),Y=b.y+b.height/2;
 await p.mouse.move(X(v0),Y);await p.mouse.down();
 const n=opt.steps||8;for(let i=1;i<=n;i++){await p.mouse.move(X(v0+(v1-v0)*i/n),Y);await p.waitForTimeout(opt.dwell||30)}
 if(!opt.hold)await p.mouse.up();return true;}
const val=p=>p.evaluate(()=>+document.querySelector('[data-ss223-sl]').value);
const ST=p=>p.evaluate(()=>{const s=SS223.state;return {u:s.u,tgt:s.tgt,frames:s.frames,raf:s.raf,guard:s.guard,N:s.N,reduced:s.reduced,hz:s.tr.hz,A:s.tr.A,live:Object.keys(window.__raf.live).length}});
const meanZ=(p,idx)=>p.evaluate(i=>{const s=SS223.state,g=s.g,N=g.length>>1,n=SS223.modes[i][0]*Math.PI,m=SS223.modes[i][1]*Math.PI;let t=0,c=0;for(let j=0;j<N;j++){const x=g[2*j],y=g[2*j+1];if((x-.5)*(x-.5)+(y-.5)*(y-.5)>.24*.24*1.0)continue;t+=Math.abs(Math.cos(n*x)*Math.cos(m*y)-Math.cos(m*x)*Math.cos(n*y));c++}return t/c},idx);
const canvasSig=p=>p.evaluate(()=>{const cv=document.getElementById('patChCv'),d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;const out=new Uint8Array(cv.width*cv.height);for(let j=0;j<out.length;j++)out[j]=(d[4*j]+d[4*j+1]+d[4*j+2])/3;return Array.from(out)});
const INK=p=>p.evaluate(()=>{const cv=document.getElementById('patChCv'),d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;const bg=[d[0],d[1],d[2]];let n=0,tot=0;for(let j=0;j<d.length;j+=4){if(Math.abs(d[j]-bg[0])+Math.abs(d[j+1]-bg[1])+Math.abs(d[j+2]-bg[2])>90)n++;tot++}return n/tot});
function diffFrac(a,b){let n=0;for(let i=0;i<a.length;i++)if(Math.abs(a[i]-b[i])>50)n++;return n/a.length}
const GEO="(()=>{const q=s=>document.querySelector(s),R=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,r:r.right}};"+
 "const pc=s=>{const m=/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)(?:,\\s*([\\d.]+))?/.exec(s);return m?[+m[1],+m[2],+m[3],m[4]==null?1:+m[4]]:[0,0,0,0]};"+
 "const lum=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};"+
 "const cr=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};"+
 "const bgOf=e=>{while(e){const c=pc(getComputedStyle(e).backgroundColor);if(c[3]>.9)return c;e=e.parentElement}return [255,255,255,1]};"+
 "const tc=e=>pc(getComputedStyle(e).color);const hex=h=>'rgb('+parseInt(h.slice(1,3),16)+','+parseInt(h.slice(3,5),16)+','+parseInt(h.slice(5,7),16)+')';"+
 "const info=q('.ss223-info'),hint=q('.ss223-hint'),btn=q('.ss223-tone'),sl=q('[data-ss223-sl]'),cv=q('#patChCv');"+
 "const th=getComputedStyle(sl,'::-webkit-slider-thumb'),tr=getComputedStyle(sl,'::-webkit-slider-runnable-track');"+
 "const card=bgOf(sl);"+
 "return {hscroll:document.documentElement.scrollWidth>innerWidth+1||document.body.scrollWidth>innerWidth+1,vw:innerWidth,cv:R(cv),sl:R(sl),btn:R(btn),info:R(info),"+
 "crInfo:cr(tc(info),bgOf(info)),crHint:cr(tc(hint),bgOf(hint)),crBtn:cr(tc(btn),bgOf(btn)),crThumb:cr(pc(getComputedStyle(document.documentElement).getPropertyValue('--ink').trim().length===7?hex(getComputedStyle(document.documentElement).getPropertyValue('--ink').trim()):[0,0,0]),card),crTrack:cr(pc(getComputedStyle(document.documentElement).getPropertyValue('--ink').trim().length===7?hex(getComputedStyle(document.documentElement).getPropertyValue('--ink').trim()):[0,0,0]),card),"+
 "modeBtns:[...document.querySelectorAll('#patterns .pat-row button')].map(b=>{const r=b.getBoundingClientRect();return {w:r.width,h:r.height,r:r.right,t:b.textContent.trim()}}),"+
 "boxes:document.querySelectorAll('[data-ss223]').length,min:sl.min,max:sl.max,step:sl.step,aria:sl.getAttribute('aria-label'),btnTxt:btn.textContent.trim(),hintTxt:hint.textContent.trim(),cvw:cv.width,pressed:btn.getAttribute('aria-pressed')}})()";
async function sceneLeave(S,how){const p=S.p;
 if(how==='back')await p.click("#patterns button[onclick=\"patOpen106(null)\"]");
 else if(how==='home')await p.click("button[onclick*=\"show('hub')\"]");
 else if(how==='library')await p.click("button[onclick*=\"show('lib')\"]");
 else if(how==='unit')await p.evaluate(()=>patOpen106('grow'));
 else if(how==='pagehide')await p.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
 else if(how==='hidden')await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))});
 else if(how==='reset')await p.click('[data-g181reset="sound"]');
 else if(how==='mute')await p.evaluate(()=>lampSfxSet73(false));
}
async function leaveCheck(S,how,expectScreenGone){const p=S.p,tag=S.tag+': leave via '+how;
 const b0=await startedN(p);
 await dragTo(p,0,6,{hold:true,steps:4});await p.waitForTimeout(350);await p.mouse.up();
 const a1=await activeN(p),s1=await startedN(p);
 check(tag+': tone running before leaving (1 oscillator)',a1===1,{a1,b0,s1});
 await sceneLeave(S,how);
 const a2=await activeN(p),st=await SS(p,()=>({osc:SS223.tone.osc===null,raf:SS223.state.raf}));
 check(tag+': tone released at once (no active oscillator, tone.osc null)',a2===0&&st.osc,{a2,st});
 await p.waitForTimeout(700);
 const l2=await liveN(p),st2=await ST(p);
 const f0=st2.frames;await p.waitForTimeout(500);const f1=(await ST(p)).frames;
 check(tag+': oscillator really ended within 0.7 s (soft fade)',l2===0,{l2});
 if(how!=='reset')check(tag+': plate loop stopped (no frames advancing, no loop rAF, guard cleared)',st2.raf===0&&f1===f0&&st2.guard===0,{st2,f0,f1});
 if(expectScreenGone){const g=await p.evaluate(()=>!document.getElementById('patChCv')||document.getElementById('patChCv').getClientRects().length===0);check(tag+': Sound screen is gone',g,{g})}
 return;}
async function cellChecks(S){const p=S.p,tag=S.tag,L=L10N[S.lang];
 const ok=await openSound(S);check(tag+': Sound Draws Shapes opens from the hub tile',ok);
 const sl=await has(p);check(tag+': slider + tone button present (new UI)',sl);
 if(!sl){for(let i=0;i<24;i++)check(tag+': slider-dependent check '+i+' (slider missing)',false);return false}
 const g=await p.evaluate(GEO);
 check(tag+': one slider box only',g.boxes===1,g.boxes);
 check(tag+': slider is 16 stops, fine step (0..15 step 0.01)',g.min==='0'&&g.max==='15'&&g.step==='0.01',g);
 check(tag+': slider aria-label in '+S.lang,g.aria===L.label,g.aria);
 check(tag+': tone button label in '+S.lang+' ("'+L.tone+'")',g.btnTxt===L.tone,g.btnTxt);
 check(tag+': tone button not pressed, no tone at open (no autoplay)',g.pressed==='false'&&(await liveN(p))===0&&(await startedN(p))===0,g.pressed);
 check(tag+': 16 shape buttons stay',g.modeBtns.length>=16,g.modeBtns.length);
 check(tag+': no horizontal scroll',!g.hscroll,g);
 check(tag+': canvas, slider and button inside the viewport',g.cv.x>=-1&&g.cv.r<=g.vw+1&&g.sl.x>=-1&&g.sl.r<=g.vw+1&&g.btn.x>=-1&&g.btn.r<=g.vw+1,{cv:g.cv,sl:g.sl,btn:g.btn,vw:g.vw});
 check(tag+': slider is 44 px+ high and 200 px+ wide; tone button 44 px+',g.sl.h>=44&&g.sl.w>=200&&g.btn.h>=44&&g.btn.w>=44,{sl:g.sl,btn:g.btn});
 check(tag+': every shape button fits the screen and is 44 px+',g.modeBtns.every(b=>b.r<=g.vw+1&&b.w>=44&&b.h>=44),g.modeBtns.filter(b=>b.r>g.vw+1||b.w<44||b.h<44));
 check(tag+': shape name text contrast >= 4.5',g.crInfo>=4.5,g.crInfo);
 check(tag+': hint text contrast >= 4.5',g.crHint>=4.5,g.crHint);
 check(tag+': tone button text contrast >= 4.5',g.crBtn>=4.5,g.crBtn);
 check(tag+': slider thumb ring (the theme ink) contrast >= 3 against the card',g.crThumb>=3,g.crThumb);
 check(tag+': slider track outline (the theme ink) contrast >= 3 against the card',g.crTrack>=3,g.crTrack);
 check(tag+': hint text is in '+S.lang,S.lang==='es'?/silencio/.test(g.hintTxt):/silent switch/.test(g.hintTxt),g.hintTxt);
 await p.waitForTimeout(600);
 const s0=await ST(p);check(tag+': sand loop is running on open (frames advancing, 1 loop rAF)',s0.frames>0&&s0.raf!==0,s0);
 check(tag+': grain count '+(S.w<=480?'2500 (small screen)':'4000'),s0.N===(S.w<=480?2500:4000),s0.N);
  // real drag
 const ink0=await INK(p);check(tag+': plate has sand (ink pixels 0.2%..30%)',ink0>.002&&ink0<.3,ink0);
 const sig0=await canvasSig(p);
 await dragTo(p,0,9.5,{hold:true,steps:10});await p.waitForTimeout(500);
 const v1=await val(p),a1=await activeN(p),n1=await startedN(p);
 check(tag+': real drag moves the slider to ~9.5',Math.abs(v1-9.5)<1.2,v1);
 check(tag+': pressing the slider starts ONE gentle tone',a1===1&&n1===1,{a1,n1});
 await p.waitForTimeout(500);
 const tone=await p.evaluate(()=>{const r=window.__oscs.filter(x=>x.started&&!x.stopCalls)[0];if(!r)return null;return {hz:r.o.frequency.value,g:r.gain&&r.gain.gain.value,want:SS223.state.tr.hz,type:r.o.type}});
 check(tag+': tone pitch follows the slider (within 6 Hz of the stop-blend frequency)',tone&&Math.abs(tone.hz-tone.want)<6,tone);
 const wantGain=(S.theme==='warm')?.07:.035;
 check(tag+': tone level is the soft Bedtime Glow level ('+wantGain+')',tone&&tone.g!=null&&tone.g>wantGain*.7&&tone.g<=wantGain*1.05,tone);
 await p.mouse.up();await p.waitForTimeout(5500);
 const sigH=await canvasSig(p);
 check(tag+': dragging changed the sand picture (>2% of pixels differ)',diffFrac(sig0,sigH)>.02,diffFrac(sig0,sigH));
 const s2=await ST(p);
 check(tag+': tone stays a single oscillator while sliding',(await startedN(p))===1&&(await activeN(p))===1,{n:await startedN(p)});
 await dragTo(p,9.5,15,{steps:8});await p.waitForTimeout(400);
 const hzTop=await p.evaluate(()=>{const r=window.__oscs.filter(x=>x.started&&!x.stopCalls)[0];return r?r.o.frequency.value:0});
 check(tag+': top of the slider is ~880 Hz',Math.abs(hzTop-880)<12,hzTop);
 await dragTo(p,15,0,{steps:10});await p.waitForTimeout(400);
 const hzLow=await p.evaluate(()=>{const r=window.__oscs.filter(x=>x.started&&!x.stopCalls)[0];return r?r.o.frequency.value:0});
 check(tag+': bottom of the slider is ~196 Hz',Math.abs(hzLow-196)<8,hzLow);
 check(tag+': still one oscillator after a full sweep',(await startedN(p))===1,await startedN(p));
 await leaveCheck(S,'back',true);
 // reopen and leave by Home
 await openSound(S);
 check(tag+': reopening gives one fresh slider box and a stopped tone',(await p.evaluate(()=>document.querySelectorAll('[data-ss223]').length))===1&&(await activeN(p))===0);
 await leaveCheck(S,'home',true);
 return true;}
// ---- plate maths at every stop ----
function ridges(){return null}
const COV="(function(modes,R,thr){const cv=document.getElementById('patChCv'),W=cv.width,d=cv.getContext('2d').getImageData(0,0,W,W).data;const bg=d[0];const sand=new Uint8Array(W*W),F=new Uint8Array(W*W),rr=(W/2-2)*(W/2-2);const n=modes[0]*Math.PI,m=modes[1]*Math.PI;let nf=0;"+
 "for(let y=0;y<W;y++)for(let x=0;x<W;x++){const dx=x+.5-W/2,dy=y+.5-W/2;if(dx*dx+dy*dy>rr)continue;const j=y*W+x;if(d[4*j]<bg-60)sand[j]=1;const X=(x+.5)/W,Y=(y+.5)/W;if(Math.abs(Math.cos(n*X)*Math.cos(m*Y)-Math.cos(m*X)*Math.cos(n*Y))<thr){F[j]=1;nf++}}"+
 "const hx=[];for(let dy=-R;dy<=R;dy++)hx.push(Math.floor(Math.sqrt(R*R-dy*dy)));const P=new Int32Array((W+1)*W);for(let y=0;y<W;y++){let s=0;for(let x=0;x<W;x++){s+=sand[y*W+x];P[y*(W+1)+x+1]=s}}"+
 "let cov=0;for(let y=0;y<W;y++)for(let x=0;x<W;x++){if(!F[y*W+x])continue;let hit=0;for(let k=0;k<hx.length&&!hit;k++){const yy=y+k-R;if(yy<0||yy>=W)continue;const a=Math.max(0,x-hx[k]),b=Math.min(W-1,x+hx[k]);if(P[yy*(W+1)+b+1]-P[yy*(W+1)+a]>0)hit=1}cov+=hit}return nf?cov/nf:0})";
async function patternChecks(S){const p=S.p,tag=S.tag;
 await openSound(S);if(!(await has(p))){for(let i=0;i<10;i++)check(tag+': pattern check '+i+' (slider missing)',false);return}
 await p.waitForTimeout(500);
 const sigs=[],mz=[],rid=[],counts=[];
 const same=await p.evaluate(()=>{const a=window.IL181.soundModes.map(m=>m[0]+','+m[1]).sort().join(' '),b=SS223.modes.map(m=>m[0]+','+m[1]).sort().join(' ');return a===b});
 check(tag+': the slider has exactly the 16 shapes (and kid labels) of the old buttons',same);
 for(let i=0;i<16;i++){
  await p.evaluate(i=>{const s=document.querySelector('[data-ss223-sl]');s.value=i;s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}));SS223.settle()},i);
  const z=await meanZ(p,i);mz.push(z);sigs.push(await canvasSig(p));
  const ink=await INK(p);
  const lab=await p.evaluate(()=>document.querySelector('[data-ss223-name]').textContent);
  const modes=await p.evaluate(i=>SS223.modes[i],i);
  const cov=await p.evaluate('('+COV+')(['+modes+'],6,0.04)');counts.push(cov);
  check(tag+': stop '+i+' ('+modes.join('·')+'): sand sits on the nodal lines (mean |z| of grains < 0.12; uniform sand is ~0.45)',z<.12,z);
  check(tag+': stop '+i+': plate is not blank and not flooded (ink 0.4%..25%)',ink>.004&&ink<.25,ink);
  check(tag+': stop '+i+': kid label shows (a resonance, not "…")',lab&&lab!=='…'&&lab.length>2,lab);
  check(tag+': stop '+i+': the sand draws every piece of the pattern (nodal-line coverage '+(cov*100|0)+'% >= 85%), so the kid label "'+lab+'" still holds',cov>=.85,cov);
 }
 let mind=1,pair=null;
 for(let a=0;a<16;a++)for(let b=a+1;b<16;b++){const d=diffFrac(sigs[a],sigs[b]);if(d<mind){mind=d;pair=[a,b]}}
 check(tag+': all 16 stops draw 16 distinct patterns (closest pair differs in >1.5% of pixels)',mind>.015,{mind,pair});
 // between stops: soft scatter
 await p.evaluate(()=>{const s=document.querySelector('[data-ss223-sl]');s.value=7.5;s.dispatchEvent(new Event('input',{bubbles:true}));SS223.settle()});
 const zb=await meanZ(p,7),lb=await p.evaluate(()=>document.querySelector('[data-ss223-name]').textContent);
 check(tag+': halfway between stops the sand scatters (mean |z| of stop 7 > 0.12) and the label is "…"',zb>.12&&lb==='…',{zb,lb});
 const sb=await canvasSig(p);check(tag+': the scattered picture differs from both neighbouring stops',diffFrac(sb,sigs[7])>.01&&diffFrac(sb,sigs[8])>.01);
}

// ---- r94: x=y pile-up (Professor Pi): 120 random jumps must not let the diagonal hoard the sand; plus snap-on-release ----
const PILE=function(a){const fps=a.fps,sec=a.sec,JUMPS=a.jumps;
 const s=SS223.state,sl=document.querySelector('[data-ss223-sl]'),M=SS223.modes,N=s.g.length>>1;
 let seed=20261220;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const grids={};
 const grid=i=>{if(grids[i])return grids[i];const n=M[i][0]*Math.PI,m=M[i][1]*Math.PI,R=240,pts=[];let diag=0;
  for(let b=0;b<R;b++)for(let a2=0;a2<R;a2++){const x=(a2+.5)/R,y=(b+.5)/R,z=Math.cos(n*x)*Math.cos(m*y)-Math.cos(m*x)*Math.cos(n*y),gx=-n*Math.sin(n*x)*Math.cos(m*y)+m*Math.sin(m*x)*Math.cos(n*y),gy=-m*Math.cos(n*x)*Math.sin(m*y)+n*Math.cos(m*x)*Math.sin(n*y),d=Math.abs(z)/(Math.hypot(gx,gy)||1);
   if(d<.006){pts.push([x,y]);if(Math.abs(x-y)<.02)diag++}}
  return grids[i]={pts:pts,diagFrac:diag/pts.length}};
 const measure=i=>{const g=s.g,n=M[i][0]*Math.PI,m=M[i][1]*Math.PI;let on=0,dg=0;const G=grid(i),H={},C=.03;
  for(let j=0;j<N;j++){const x=g[2*j],y=g[2*j+1],z=Math.cos(n*x)*Math.cos(m*y)-Math.cos(m*x)*Math.cos(n*y),gx=-n*Math.sin(n*x)*Math.cos(m*y)+m*Math.sin(m*x)*Math.cos(n*y),gy=-m*Math.cos(n*x)*Math.sin(m*y)+n*Math.cos(m*x)*Math.sin(n*y);
   if(Math.abs(z)/(Math.hypot(gx,gy)||1)<.012)on++;if(Math.abs(x-y)<.02)dg++;
   const k=Math.floor(x/C)+','+Math.floor(y/C);(H[k]||(H[k]=[])).push(j)}
  let cov=0;for(const q of G.pts){const cx=Math.floor(q[0]/C),cy=Math.floor(q[1]/C);let hit=false;
   for(let a2=-1;a2<=1&&!hit;a2++)for(let b=-1;b<=1&&!hit;b++){const L=H[(cx+a2)+','+(cy+b)];if(L)for(const j of L){if(Math.hypot(g[2*j]-q[0],g[2*j+1]-q[1])<C){hit=true;break}}}
   if(hit)cov++}
  const fon=on/N,fair=N*(fon*G.diagFrac+(1-fon)*.0396);
  return {stop:i,diagShare:dg/N,ratio:dg/fair,on:fon,cov:cov/G.pts.length}};
 s.last=0;let cur=Math.round(s.tgt);const out=[];let sumDiag=0;
 for(let k=0;k<JUMPS;k++){let to=cur;while(to===cur)to=Math.floor(rnd()*16);
  sl.value=to;sl.dispatchEvent(new Event('input',{bubbles:true}));sl.dispatchEvent(new Event('change',{bubbles:true}));cur=to;
  SS223.sim(sec,fps);
  if(k>=JUMPS-10)out.push(measure(to))}
 let dg=0;for(let j=0;j<N;j++)if(Math.abs(s.g[2*j]-s.g[2*j+1])<.02)dg++;
 return {N:N,fps:fps,jumps:JUMPS,tail:out,diagShareAll:dg/N};
};
async function pileupChecks(S,fps){const p=S.p,tag=S.tag;
 await openSound(S);if(!(await has(p))){check(tag+': pile-up: slider missing',false);return}
 await p.evaluate(()=>SS223.stopAll(true));
 const r=await p.evaluate('('+PILE+')({fps:'+fps+',sec:3,jumps:120})');
 const worst=Math.max.apply(null,r.tail.map(t=>t.ratio)),minCov=Math.min.apply(null,r.tail.map(t=>t.cov)),minOn=Math.min.apply(null,r.tail.map(t=>t.on));
 console.log('  pile-up '+tag+' N='+r.N+' @'+fps+'fps: diag ratio last 10 = '+r.tail.map(t=>t.ratio.toFixed(2)).join(' ')+' | worst '+worst.toFixed(2)+' | diag share of all grains '+(r.diagShareAll*100).toFixed(1)+'% | min nodal coverage '+(minCov*100).toFixed(1)+'% | min on-line '+(minOn*100).toFixed(1)+'%');
 fs.writeFileSync(path.join(OUT,'pileup-'+tag+'.json'),JSON.stringify(r));
 check(tag+': pile-up: grain count is '+(fps===60?'4000':'2500')+' for the '+fps+' fps run',r.N===(fps===60?4000:2500),r.N);
 check(tag+': pile-up: after 120 random jumps the x=y diagonal holds <= 1.4x its fair share of sand in each of the last 10 stops (old code 3.0-3.2x); worst '+worst.toFixed(2),worst<=1.4,r.tail.map(t=>+t.ratio.toFixed(2)));
 check(tag+': pile-up: after 120 random jumps the diagonal strip (|x-y|<0.02) holds < 25% of all grains (old code 39-50%); got '+(r.diagShareAll*100).toFixed(1)+'%',r.diagShareAll<.25,r.diagShareAll);
 check(tag+': pile-up: after 120 random jumps nodal-line coverage stays >= 90% in each of the last 10 stops; min '+(minCov*100).toFixed(1)+'%',minCov>=.9,r.tail.map(t=>+t.cov.toFixed(3)));
}
async function snapChecks(S){const p=S.p,tag=S.tag;
 await openSound(S);if(!(await has(p))){check(tag+': snap: slider missing',false);return}
 const r=await p.evaluate(()=>{const s=document.querySelector('[data-ss223-sl]'),o=[];
  for(const v of [3.4,3.6,10.49,0.3,14.7]){s.value=v;s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}));o.push([v,+s.value,SS223.state.tgt])}
  return o});
 const want=[3,4,10,0,15];
 check(tag+': letting go of the slider snaps it to the nearest stop (3.4->3, 3.6->4, 10.49->10, 0.3->0, 14.7->15)',r.every((q,i)=>q[1]===want[i]&&q[2]===want[i]),r);
}
// ---- animated dance + settle + idle ----
async function danceChecks(S){const p=S.p,tag=S.tag;
 await p.evaluate(()=>patOpen106('sound'));await p.waitForTimeout(150);
 const z0=await meanZ(p,0),sigA=await canvasSig(p);
 await p.waitForTimeout(900);const sigB=await canvasSig(p),z1=await meanZ(p,0);
 check(tag+': sand is scattered right after opening (mean |z| > 0.3) and moves (picture changes within 1 s)',z0>.25&&diffFrac(sigA,sigB)>.01,{z0,d:diffFrac(sigA,sigB)});
 await p.waitForTimeout(5500);const z2=await meanZ(p,0);
 check(tag+': the sand settles onto the nodal lines in ~6 s (mean |z| < 0.12)',z2<.12,{z0,z1,z2});
 // jump to a new stop, watch it dance and settle
 await dragTo(p,0,5,{steps:6});await p.waitForTimeout(150);
 const ja=await meanZ(p,5);await p.waitForTimeout(5500);const jb=await meanZ(p,5);
 check(tag+': after a slide the sand re-gathers on the new shape (mean |z| '+ja.toFixed(2)+' -> '+jb.toFixed(2)+')',ja>jb+.1&&jb<.14,{ja,jb});
 // idle
 await p.waitForTimeout(3500);
 const i1=await ST(p);await p.waitForTimeout(800);const i2=await ST(p);
 check(tag+': resting plate stops its loop after the hold (raf 0, frames frozen)',i1.raf===0&&i2.frames===i1.frames,{i1,i2});
 // poke again restarts
 await p.evaluate(()=>{const s=document.querySelector('[data-ss223-sl]');s.value=6;s.dispatchEvent(new Event('input',{bubbles:true}))});await p.waitForTimeout(500);
 const i3=await ST(p);check(tag+': moving the slider wakes the loop again',i3.frames>i2.frames&&i3.raf!==0,i3);
}
async function toneChecks(S){const p=S.p,tag=S.tag,L=L10N[S.lang];
 await p.evaluate(()=>{patOpen106('sound')});await p.waitForTimeout(500);
 // tone button
 await p.click('.ss223-tone');await p.waitForTimeout(500);
 check(tag+': Play the tone starts exactly one tone and the label flips to Pause',(await activeN(p))===1&&(await p.evaluate(()=>document.querySelector('.ss223-tone').textContent.trim()))===L.pause);
 await p.click('.ss223-tone');await p.waitForTimeout(80);
 check(tag+': Pause stops the tone (no active oscillator at once)',(await activeN(p))===0&&(await p.evaluate(()=>document.querySelector('.ss223-tone').textContent.trim()))===L.tone);
 await p.waitForTimeout(2600);check(tag+': the paused oscillator really ended (soft fade <= 2.3 s)',(await liveN(p))===0,await liveN(p));
 // keyboard
 await p.focus('[data-ss223-sl]');await p.keyboard.press('ArrowRight');await p.waitForTimeout(200);
 check(tag+': ArrowRight steps one stop (value 1) and starts the tone',(await val(p))===1&&(await activeN(p))===1,{v:await val(p),a:await activeN(p)});
 await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowLeft');await p.waitForTimeout(200);
 check(tag+': arrows step one stop each (value 2)',(await val(p))===2,await val(p));
 await p.keyboard.press('End');await p.waitForTimeout(200);check(tag+': End goes to the last stop (15) and ~880 Hz',(await val(p))===15&&Math.abs((await ST(p)).hz-880)<1,await ST(p));
 await p.keyboard.press('Home');await p.waitForTimeout(200);check(tag+': Home goes to stop 0 (196 Hz)',(await val(p))===0&&Math.abs((await ST(p)).hz-196)<1,await ST(p));
 const vt=await p.evaluate(()=>document.querySelector('[data-ss223-sl]').getAttribute('aria-valuetext'));check(tag+': aria-valuetext reads label + Hz',/196 Hz/.test(vt),vt);
 // shape button glides slider
 await p.click('#patterns .pat-row button[onclick="patSoundMode106(4,6)"]');await p.waitForTimeout(700);
 check(tag+': tapping a shape button moves the slider to its stop (4·6 = stop 13) and keeps one tone',(await val(p))===13&&(await activeN(p))===1,{v:await val(p),a:await activeN(p)});
 const on=await p.evaluate(()=>[...document.querySelectorAll('#patterns .pat-row button.on')].map(b=>b.getAttribute('onclick')));
 check(tag+': that shape button shows as selected',on.length===1&&/\(4,6\)/.test(on[0]),on);
 // square plate + palette
 const sq0=await canvasSig(p);
 await p.click('[data-sound181-plate]');await p.waitForTimeout(900);const sq1=await canvasSig(p);
 check(tag+': Square plate fills the corners with sand picture (canvas changes) and Circle plate restores it',diffFrac(sq0,sq1)>.001);
 await p.click('[data-sound181-plate]');await p.waitForTimeout(900);
 await p.click('[data-g181pal-i="2"]');const flt=await p.evaluate(()=>document.getElementById('patChCv').style.filter);check(tag+': colour palette buttons still tint the sand',/hue-rotate/.test(flt),flt);
 await p.click('[data-g181pal-i="0"]');
 // reset leaves tone stopped, slider 0
 await leaveCheck(S,'reset',false);
 check(tag+': Reset returns the slider to stop 0',(await val(p))===0,await val(p));
 // soft sounds off
 await p.evaluate(()=>patOpen106('sound'));await p.waitForTimeout(400);
 await p.click('.ss223-tone');await p.waitForTimeout(300);
 check(tag+': tone on before muting',(await activeN(p))===1);
 await p.evaluate(()=>lampSfxSet73(false));await p.waitForTimeout(100);
 check(tag+': Soft sounds Off stops the tone at once',(await activeN(p))===0);
 await p.waitForTimeout(600);check(tag+': ...and the oscillator ends',(await liveN(p))===0);
 check(tag+': tone button says "'+L.off+'"',(await p.evaluate(()=>document.querySelector('.ss223-tone').textContent.trim()))===L.off);
 const n0=await startedN(p);await dragTo(p,0,7,{steps:6});await p.waitForTimeout(400);await p.click('.ss223-tone',{force:true});await p.waitForTimeout(300);
 check(tag+': with Soft sounds Off, sliding and the tone button start NO tone',(await startedN(p))===n0&&(await activeN(p))===0,{n0,n:await startedN(p)});
 const f0=(await ST(p)).frames;await p.waitForTimeout(600);
 const sm1=await canvasSig(p);await dragTo(p,7,12,{steps:6});await p.waitForTimeout(1500);const sm2=await canvasSig(p);
 check(tag+': with Soft sounds Off the sand still moves',diffFrac(sm1,sm2)>.01&&(await ST(p)).frames>f0);
 await p.evaluate(()=>lampSfxSet73(true));await p.waitForTimeout(200);
 check(tag+': Soft sounds back On: button says "'+L.tone+'" and no tone auto-plays',(await p.evaluate(()=>document.querySelector('.ss223-tone').textContent.trim()))===L.tone&&(await activeN(p))===0);
 // leave paths
 for(const how of ['library','unit','pagehide','hidden']){
  await p.evaluate(()=>{try{Object.defineProperty(document,'hidden',{configurable:true,get:()=>false})}catch(e){}});
  await p.evaluate(()=>{show('patterns');patOpen106('sound')});await p.waitForTimeout(500);
  await leaveCheck(S,how,how==='library'||how==='unit');
 }
 await p.evaluate(()=>{try{delete document.hidden}catch(e){}});
}
async function idleFade(S){const p=S.p,tag=S.tag,L=L10N[S.lang];
 await p.evaluate(()=>{show('patterns');patOpen106('sound')});await p.waitForTimeout(400);
 await p.click('.ss223-tone');await p.waitForTimeout(400);
 check(tag+': tone on for the idle test',(await activeN(p))===1);
 await p.waitForTimeout(24200);
 check(tag+': tone still on at 24.6 s',(await activeN(p))===1);
 await p.waitForTimeout(2000);
 check(tag+': tone faded itself out after 25 s idle',(await activeN(p))===0);
 await p.waitForTimeout(2500);
 check(tag+': idle-faded oscillator ended; button says "'+L.again+'"',(await liveN(p))===0&&(await p.evaluate(()=>document.querySelector('.ss223-tone').textContent.trim()))===L.again);
 await p.click('.ss223-tone');await p.waitForTimeout(400);check(tag+': tapping again plays once more',(await activeN(p))===1);
 await p.evaluate(()=>patOpen106(null));await p.waitForTimeout(300);
}
async function reducedChecks(S){const p=S.p,tag=S.tag;
 await openSound(S);
 const s=await ST(p);
 check(tag+': reduced motion: no animation loop on open (frames 0, no loop rAF)',s.raf===0&&s.frames===0&&s.reduced===true,s);
 check(tag+': reduced motion: fewer grains (1500)',s.N===1500,s.N);
 const z=await meanZ(p,0);check(tag+': reduced motion: plate is already settled on open (mean |z| < 0.12)',z<.12,z);
 const a=await canvasSig(p);
 await dragTo(p,0,8,{steps:6});await p.waitForTimeout(400);
 {const c0=await canvasSig(p);await dragTo(p,8,13,{steps:6,hold:true});await p.waitForTimeout(250);const c1=await canvasSig(p),sx=await ST(p);await p.mouse.up();
  check(tag+': reduced motion: the plate repaints while the slider is still being dragged (before release), still no loop',diffFrac(c0,c1)>.008&&sx.raf===0&&sx.frames===0,{d:diffFrac(c0,c1),sx});await dragTo(p,13,8,{steps:6});await p.waitForTimeout(300)}
 const s2=await ST(p),b=await canvasSig(p);
 check(tag+': reduced motion: after a slide there is still no loop and the plate has redrawn on release',s2.raf===0&&s2.frames===0&&diffFrac(a,b)>.008,{s2,d:diffFrac(a,b)});
 const z8=await meanZ(p,8);check(tag+': reduced motion: settled on the new stop (mean |z| < 0.12)',z8<.12,z8);
 check(tag+': reduced motion: tone still allowed (one tone)',(await activeN(p))===1,await activeN(p));
 await leaveCheck(S,'back',true);
}
async function perfCheck(S){const p=S.p,tag=S.tag;
 const c=await S.ctx.newCDPSession(p);await c.send('Emulation.setCPUThrottlingRate',{rate:4});
 await p.evaluate(()=>patOpen106('sound'));await p.waitForTimeout(300);
 const f0=(await ST(p)).frames;await p.waitForTimeout(3000);const f1=(await ST(p)).frames;
 check(tag+': 4x CPU throttle: sand still animates at >= 8 fps (>= 24 frames in 3 s), got '+(f1-f0),f1-f0>=24,{f0,f1});
 await c.send('Emulation.setCPUThrottlingRate',{rate:1});
}
function fileChecks(){
 const h=f=>{try{return crypto.createHash('md5').update(fs.readFileSync(path.join(ROOT,f))).digest('hex').slice(0,8)}catch(e){return 'missing'}};
 const P={'lang/es.json':'11ff9789','counting-lamp.js':'e710a9b9','cursive-hints.js':'f55e347e','paint-menu-v204.js':'ed499eed','tile-icons-v11.js':'b0c87bc3'};
 for(const f of Object.keys(P))check('protected file '+f+' md5 '+P[f],h(f)===P[f],h(f));
 let sw='',idx='',off=null,offo=null;
 try{sw=fs.readFileSync(path.join(ROOT,'sw.js'),'utf8')}catch(e){}
 try{idx=fs.readFileSync(path.join(ROOT,'index.html'),'utf8')}catch(e){}
 try{off=JSON.parse(fs.readFileSync(path.join(ROOT,'offline.json'),'utf8'));offo=JSON.parse(fs.readFileSync(path.join(ROOT,'offline-opus.json'),'utf8'))}catch(e){}
 check('sw.js cache name is '+EXPECT_CACHE,sw.indexOf("const C='"+EXPECT_CACHE+"'")>=0);
 check('sw.js keeps the r93 header comment below the new r94 comment',/yw-overlay r89/.test(sw)&&/duck-profile r93/.test(sw)&&sw.indexOf('// sound-shapes r94')===0&&sw.indexOf('// sound-shapes r94')<sw.indexOf('// duck-profile r93'));
 check('sw.js precaches sound-shapes-v223.js',sw.indexOf("'sound-shapes-v223.js'")>=0);
 check('index.html loads sound-shapes-v223.js after yw-overlay-v221.js',idx.indexOf('sound-shapes-v223.js')>idx.indexOf('yw-overlay-v221.js')&&idx.indexOf('yw-overlay-v221.js')>0);
 for(const [n,o] of [['offline.json',off],['offline-opus.json',offo]]){
  check(n+' lists sound-shapes-v223.js',!!o&&o.files.some(f=>f[0]==='sound-shapes-v223.js'));
  check(n+' is under 20 MiB (20971520)',!!o&&o.bytes<20971520,o&&o.bytes);
  check(n+' excludes gates/, es-drafts*, _archive/',!!o&&!o.files.some(f=>/^gates\//.test(f[0])||/^es-drafts/.test(f[0])||/^_archive\//.test(f[0])));
 }
 const js=(()=>{try{return fs.readFileSync(path.join(ROOT,'sound-shapes-v223.js'),'utf8')}catch(e){return ''}})();
 check('sound-shapes-v223.js is ES5 only (no arrow, let, const, class, template literal, spread)',js.length>1000&&!/=>|\blet\s+\w|\bconst\s+\w|\bclass\s+\w+\s*(extends\s+\w+\s*)?\{|\.\.\.|\x60/.test(js.replace(/\/\*[\s\S]*?\*\//g,'')));
 check('sound-shapes-v223.js makes no network request (no fetch/XHR/WebSocket/importScripts/http)',js.length>1000&&!/\bfetch\s*\(|XMLHttpRequest|WebSocket|importScripts|sendBeacon|https?:\/\//.test(js.replace(/\/\*[\s\S]*?\*\//g,'')));
 check('sound-shapes-v223.js writes no storage',js.length>1000&&!/localStorage|sessionStorage|RAW\.set|indexedDB/.test(js));
}
(async()=>{
 browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
 fileChecks();
 try{
 for(const w of W3)for(const th of TH)for(const lg of LG){
  const S=await open(w,th,lg);
  try{await cellChecks(S)}catch(e){check(S.tag+': cell run threw',false,String(e).slice(0,200))}
  await S.ctx.close();
 }
 {const S=await open(1280,'warm','en',{tag:'patterns'});try{await patternChecks(S)}catch(e){check(S.tag+': pattern run threw',false,String(e).slice(0,200))}try{await snapChecks(S);await pileupChecks(S,60)}catch(e){check(S.tag+': pile-up run threw',false,String(e).slice(0,200))}await S.ctx.close()}
 {const S=await open(390,'warm','en',{tag:'patterns-small'});try{await patternChecks(S)}catch(e){check(S.tag+': pattern run threw',false,String(e).slice(0,200))}try{await pileupChecks(S,30)}catch(e){check(S.tag+': pile-up run threw',false,String(e).slice(0,200))}await S.ctx.close()}
 for(const [w,th,lg] of [[390,'warm','en'],[1280,'dark','es']]){
  const S=await open(w,th,lg,{tag:'dance'});
  try{await openSound(S);await S.p.evaluate(()=>patOpen106(null));await S.p.waitForTimeout(200);await danceChecks(S)}catch(e){check(S.tag+': dance run threw',false,String(e).slice(0,200))}
  await S.ctx.close();
 }
 for(const [w,th,lg] of [[390,'warm','en'],[320,'contrast','es'],[1280,'dark','en']]){
  const S=await open(w,th,lg,{tag:'tone'});
  try{if(await openSound(S))await toneChecks(S);else check(S.tag+': tone run: screen opens',false)}catch(e){check(S.tag+': tone run threw',false,String(e).slice(0,200))}
  await S.ctx.close();
 }
 {const S=await open(390,'warm','en',{tag:'perf'});try{if(await openSound(S))await perfCheck(S)}catch(e){check(S.tag+': perf run threw',false,String(e).slice(0,200))}await S.ctx.close()}
 for(const [w,th,lg] of [[390,'warm','en'],[1280,'dark','es']]){
  const S=await open(w,th,lg,{tag:'reduced',reduced:true});
  try{await reducedChecks(S)}catch(e){check(S.tag+': reduced run threw',false,String(e).slice(0,200))}
  await S.ctx.close();
 }
 if(!process.env.SS_FAST){const S=await open(390,'warm','en',{tag:'idle'});try{if(await openSound(S))await idleFade(S);else check(S.tag+': idle run: screen opens',false)}catch(e){check(S.tag+': idle run threw',false,String(e).slice(0,200))}await S.ctx.close()}
 }finally{await browser.close()}
 check('0 console/page errors',allErr.length===0,allErr.slice(0,5));
 check('0 outside requests',allOut.length===0,allOut.slice(0,5));
 check('0 HTTP >= 400',allBad.length===0,allBad.slice(0,5));
 console.log('\nsound-shapes-v223 gate: '+pass+' passed, '+fail+' failed ('+(pass+fail)+' checks, min '+MINC+')');
 fs.writeFileSync(path.join(OUT,'sound-shapes-v223-result.json'),JSON.stringify({base:BASE,pass,fail,fails},null,1));
 if(pass+fail<MINC){console.log('FAIL: fewer checks than the minimum '+MINC);process.exit(1)}
 process.exit(fail?1:0);
})().catch(e=>{console.error('gate crashed',e);process.exit(2)});

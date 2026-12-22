#!/usr/bin/env node
/* Gate: sound-dials-r96.js (r96). Sound Toys up-and-down dials: Option A (vertical ribbed pitch wheel + up/down steppers beside the Sound Draws Shapes plate, driving the r94
   slider through its own events) and Option C (twin vertical 1-6 faders flanking the See Your Sound figure + the 'Almost in tune' drift toggle).
   Checks (real touch via CDP incl. two simultaneous fingers, real mouse, real keys): both screens at 320/390/1280 x Warm/Dark/High contrast x EN/ES with no horizontal scroll,
   44 px+ targets, wheel/faders on the intended side of the picture, touch-action:none only on .udd-trk (and the pre-existing plate canvas), Spanish labels inline;
   A: wheel drag up/down, release snaps to a whole shape, slider stays in step, steppers hop one shape and stop at 0 and 15 (20 rapid taps), the sand canvas changes, the tone
   starts from a stepper tap and never exceeds 0.07 (Day) / 0.035 (Bedtime Glow), loops and the tone stop on Back / Home / Library, wheel destroyed, no duplicates on reopen;
   C: each fader drag + snap, keyboard, both faders at once with two fingers, retune glide, picture changes, Almost in tune off by default, detunes the right tone by <= 1 Hz
   (<= 0.4 Hz Bedtime Glow) and the figure turns, off again restores it, Count turns it off, reduced motion disables it, Back / Home / Library stop tones, loops and faders;
   0 page errors, 0 outside requests, 0 HTTP >= 400; 5 protected files byte-identical to a237154; sw.js cache lamplight-v204r96 + 510 precache entries; offline manifests < 20 MiB, no gates/ or es-drafts*.
   Usage: SD_BASE=http://127.0.0.1:PORT [SD_ROOT=repo dir] [SD_OUT=dir] [SD_MIN_CHECKS=n] [SD_FAST=1 fewer cells] node gates/sound-dials-r96.js
   Run under: flock /tmp/lamplight-browser.lock. Gate file stays out of manifests/precache. Unique env names SD_*. Fails below SD_MIN_CHECKS (default 700). */
const {chromium}=require(process.env.SD_PW||'/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core');
const fs=require('fs'),path=require('path'),cp=require('child_process'),crypto=require('crypto');
const BASE=process.env.SD_BASE||'http://127.0.0.1:9961',ROOT=process.env.SD_ROOT||process.cwd(),OUT=process.env.SD_OUT||'/tmp/sd-out';
const MINC=+(process.env.SD_MIN_CHECKS||700),FAST=!!process.env.SD_FAST;
fs.mkdirSync(OUT,{recursive:true});
let pass=0,fail=0;const fails=[];
function check(name,ok,detail){if(ok)pass++;else{fail++;fails.push(name+(detail!==undefined?' :: '+JSON.stringify(detail).slice(0,300):''));console.log('FAIL',name,detail!==undefined?JSON.stringify(detail).slice(0,300):'')}}
const allErr=[],allOut=[],allBad=[];
let browser;
const W3=FAST?[390]:[320,390,1280],TH=FAST?['warm','dark']:['warm','dark','contrast'],LG=['en','es'];
const ES={up:'Más agudo',down:'Más grave',wheel:'Rueda de tono',drift:'Girar',fl:'Tono izquierdo',fr:'Tono derecho',left:'Izquierda',right:'Derecha'};
const EN={up:'Higher',down:'Lower',wheel:'Pitch wheel',drift:'Spin',fl:'Left tone',fr:'Right tone',left:'Left',right:'Right'};
const INSTR="(()=>{window.__oscs=[];window.__raf={live:{}};"+
 "const AC=window.AudioContext||window.webkitAudioContext;"+
 "if(AC){const co=AC.prototype.createOscillator;AC.prototype.createOscillator=function(){const o=co.apply(this,arguments);const rec={o:o,started:false,ended:false,stopCalls:0,gain:null};"+
 "const s=o.start;o.start=function(){rec.started=true;return s.apply(o,arguments)};"+
 "const st=o.stop;o.stop=function(){rec.stopCalls++;return st.apply(o,arguments)};"+
 "const cn=o.connect;o.connect=function(n){rec.gain=n;return cn.apply(o,arguments)};"+
 "o.addEventListener('ended',()=>{rec.ended=true});window.__oscs.push(rec);return o}}"+
 "const ra=window.requestAnimationFrame,ca=window.cancelAnimationFrame;"+
 "window.requestAnimationFrame=function(f){const id=ra.call(window,function(t){delete window.__raf.live[id];return f(t)});window.__raf.live[id]=1;return id};"+
 "window.cancelAnimationFrame=function(id){delete window.__raf.live[id];return ca.call(window,id)};})()";
function seed(theme,lang){return "(()=>{try{localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_whatsnew101','1');localStorage.setItem('lamp_v181_cleared','1');localStorage.setItem('lamp_look',JSON.stringify({theme:'"+theme+"'}));localStorage.setItem('lamp_theme','"+theme+"');localStorage.setItem('lamp_lang_device','"+lang+"');}catch(e){}})()"}
async function open(w,theme,lang,opt){opt=opt||{};
 const ctx=await browser.newContext({viewport:{width:w,height:w<700?844:900},hasTouch:true,serviceWorkers:'block',locale:lang==='es'?'es-ES':'en-US',reducedMotion:opt.reduced?'reduce':'no-preference'});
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
 return {ctx,p,tag,w,theme,lang,L:lang==='es'?ES:EN};
}
async function openSound(S){const p=S.p;
 await p.evaluate(()=>show('patterns'));await p.waitForTimeout(500);
 await p.click("#patterns .hubtile[onclick*=\"patOpen106('sound')\"]").catch(()=>{});
 const ok=await p.waitForSelector('#patChCv',{timeout:4000}).then(()=>true).catch(()=>false);
 if(ok)await p.waitForSelector('.ss223-side .udd-trk',{timeout:2500}).catch(()=>{});
 await p.waitForTimeout(500);return ok}
async function openSee(S){const p=S.p;
 await p.evaluate(()=>show('patterns'));await p.waitForTimeout(500);
 await p.click("#patterns .hubtile[data-pat=\"seesound\"]").catch(()=>{});
 const ok=await p.waitForSelector('#sys177cv',{timeout:4000}).then(()=>true).catch(()=>false);
 if(ok)await p.waitForSelector('.sys177-fh .udd-trk',{timeout:2500}).catch(()=>{});
 await p.waitForTimeout(500);return ok}
const activeN=p=>p.evaluate(()=>window.__oscs.filter(r=>r.started&&!r.stopCalls).length);
const startedN=p=>p.evaluate(()=>window.__oscs.filter(r=>r.started).length);
const rafLive=p=>p.evaluate(()=>Object.keys(window.__raf.live).length);
async function bb(p,sel,idx){const els=await p.$$(sel);const el=els[idx||0];if(!el)return null;await el.scrollIntoViewIfNeeded().catch(()=>{});return el.boundingBox()}
const sigOf=(p,id)=>p.evaluate(i=>{const cv=document.getElementById(i),d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data,n=cv.width*cv.height,o=[];const st=Math.max(1,Math.floor(n/20000));for(let j=0;j<n;j+=st)o.push((d[4*j]+d[4*j+1]+d[4*j+2])/3);return o},id);
function diffFrac(a,b){let n=0;for(let i=0;i<a.length;i++)if(Math.abs(a[i]-b[i])>40)n++;return n/a.length}
async function cdp(S){return S.cdp||(S.cdp=await S.ctx.newCDPSession(S.p))}
/* real finger(s): each path {x,y,dy}; all move together */
async function fingers(S,paths,opt){opt=opt||{};const c=await cdp(S),n=opt.steps||8;
 await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:paths.map((q,i)=>({x:q.x,y:q.y,id:i+1}))});
 for(let k=1;k<=n;k++){await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:paths.map((q,i)=>({x:q.x,y:q.y+q.dy*k/n,id:i+1}))});await S.p.waitForTimeout(25)}
 if(opt.hold)return;
 await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await S.p.waitForTimeout(opt.after||700)}
async function endFingers(S){const c=await cdp(S);await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await S.p.waitForTimeout(700)}
async function thumbPath(S,sel,idx,dy){const t=await bb(S.p,sel+' .udd-th',idx);return {x:t.x+t.width/2,y:t.y+t.height/2,dy:dy}}
const GEO="(sel)=>{const q=s=>document.querySelector(s),R=e=>{if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,r:r.right,b:r.bottom}};"+
 "const pc=s=>{const m=/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)(?:,\\s*([\\d.]+))?/.exec(s);return m?[+m[1],+m[2],+m[3],m[4]==null?1:+m[4]]:[0,0,0,0]};"+
 "const lum=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};"+
 "const cr=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};"+
 "const bgOf=e=>{while(e){const c=pc(getComputedStyle(e).backgroundColor);if(c[3]>.9)return c;e=e.parentElement}return [255,255,255,1]};"+
 "const ink=e=>pc(getComputedStyle(e).borderTopColor);"+
 "const root=q(sel.root),cvs=q(sel.cv);const trks=[...root.querySelectorAll('.udd-trk')];"+
 "const bad=[];root.querySelectorAll('*').forEach(e=>{if(e!==cvs&&!e.classList.contains('udd-trk')&&getComputedStyle(e).touchAction==='none')bad.push(e.className||e.tagName)});"+
 "const udds=[...root.querySelectorAll('.udd')];"+
 "return {hscroll:document.documentElement.scrollWidth>innerWidth+1||document.body.scrollWidth>innerWidth+1,vw:innerWidth,cv:R(cvs),trks:trks.map(R),ths:trks.map(t=>R(t.querySelector('.udd-th'))),"+
 "btns:[...root.querySelectorAll('.udd-b')].map(R),taTrk:trks.map(t=>getComputedStyle(t).touchAction),taBad:bad,udds:udds.length,"+
 "crTrk:trks.map(t=>cr(ink(t),bgOf(t))),crBtn:[...root.querySelectorAll('.udd-b')].map(b=>cr(pc(getComputedStyle(b).color),bgOf(b))),"+
 "labels:trks.map(t=>t.getAttribute('aria-label')),btnLabels:[...root.querySelectorAll('.udd-b')].map(b=>b.getAttribute('aria-label')),now:trks.map(t=>+t.getAttribute('aria-valuenow')),"+
 "css:(document.getElementById('udd-css')||{textContent:''}).textContent}}";
const geo=(p,root,cv)=>p.evaluate("("+GEO+")({root:"+JSON.stringify(root)+",cv:"+JSON.stringify(cv)+"})");
const night=p=>p.evaluate(()=>typeof patNight==='function'&&!!patNight());
async function leave(S,how){const p=S.p;
 if(how==='back')await p.click("#patterns button[onclick=\"patOpen106(null)\"]");
 else if(how==='home')await p.click("button[onclick*=\"show('hub')\"]");
 else if(how==='library')await p.click("button[onclick*=\"show('lib')\"]");
 await p.waitForTimeout(1100)}

/* ===================== Option A: Sound Draws Shapes ===================== */
async function cellA(S){const p=S.p,t=S.tag+' A: ',L=S.L;
 const base0=await rafLive(p);
 check(t+'opens',await openSound(S));
 const nt=await night(p),ceil=nt?.035:.07;
 let g=await geo(p,'#patterns .ss223-row','#patChCv');
 check(t+'one wheel, no horizontal scroll',g.udds===1&&!g.hscroll,{u:g.udds,h:g.hscroll,vw:g.vw});
 check(t+'wheel sits beside the plate on the right',g.trks[0]&&g.trks[0].x>=g.cv.r-1&&g.trks[0].r<=g.vw+.5,{cv:g.cv,trk:g.trks[0]});
 check(t+'plate stays big enough',g.cv.w>=(S.w<=390?150:300),{w:g.cv.w});
 check(t+'wheel track >= 44 wide, thumb >= 44 tall, track tall enough to see 16 stops',g.trks[0].w>=44&&g.ths[0].h>=44&&g.trks[0].h>=100,{trk:g.trks[0],th:g.ths[0]});
 check(t+'steppers >= 44 x 44',g.btns.length===2&&g.btns.every(b=>b.w>=44&&b.h>=44),g.btns);
 check(t+'touch-action:none only on .udd-trk (and the existing plate canvas)',g.taTrk[0]==='none'&&g.taBad.length===0&&(g.css.match(/touch-action:none/g)||[]).length===1,{ta:g.taTrk,bad:g.taBad,n:(g.css.match(/touch-action:none/g)||[]).length});
 check(t+'wheel and steppers have readable edges and glyphs (>= 3:1)',g.crTrk[0]>=3&&g.crBtn.every(c=>c>=3),{trk:g.crTrk,btn:g.crBtn});
 check(t+(S.lang==='es'?'Spanish':'English')+' labels (wheel, up, down)',g.labels[0]===L.wheel&&g.btnLabels[0]===L.up&&g.btnLabels[1]===L.down,{l:g.labels,b:g.btnLabels});
 const sl=await p.$('[data-ss223-sl]');const slb=sl?await sl.boundingBox():null;
 const slh=await p.evaluate(()=>{const s=document.querySelector('[data-ss223-sl]');if(!s)return null;let tab=false;s.focus();tab=document.activeElement===s;if(tab)s.blur();return {hidden:s.hidden,aria:s.getAttribute('aria-hidden'),ti:s.getAttribute('tabindex'),disp:getComputedStyle(s).display,focusable:tab}});
 check(t+'r100: duplicate horizontal slider kept in the DOM but hidden from layout, tab order and screen readers',!!sl&&!slb&&slh&&slh.hidden&&slh.aria==='true'&&slh.ti==='-1'&&slh.disp==='none'&&!slh.focusable,slh);
 check(t+'wheel value matches slider at start',g.now[0]===0);
 await p.screenshot({path:path.join(OUT,'A-'+S.tag+'.png')});
 /* a stepper tap is a gesture: it starts the tone (silent before) */
 check(t+'silent before any tap',(await startedN(p))===0);
 await p.click('.ss223-side .udd-b:nth-of-type(1)',{force:true}).catch(()=>{});
 await p.evaluate(()=>document.querySelectorAll('.ss223-side .udd-b')[0].blur());
 await p.waitForTimeout(700);
 let v=await p.evaluate(()=>+document.querySelector('[data-ss223-sl]').value);
 check(t+'up arrow hops exactly one shape (0 to 1)',v===1,v);
 check(t+'stepper tap starts one gentle tone',(await activeN(p))===1,await activeN(p));
 const gv=await p.evaluate(()=>{const r=window.__oscs.filter(o=>o.started&&!o.stopCalls)[0];return r&&r.gain&&r.gain.gain?r.gain.gain.value:-1});
 check(t+'tone never above the r94 ceiling '+ceil,gv>=0&&gv<=ceil+1e-3,{gv,ceil});
 /* wheel drag up */
 const sig0=await sigOf(p,'patChCv');
 const y0=(await p.evaluate(()=>+document.querySelector('[data-ss223-sl]').value));
 await fingers(S,[await thumbPath(S,'.ss223-side',0,-60)],{steps:8,after:900});
 let v1=await p.evaluate(()=>+document.querySelector('[data-ss223-sl]').value);
 check(t+'drag up raises the pitch (slider follows)',v1>y0+2,{y0,v1});
 check(t+'release snaps to a whole shape, slider and wheel agree',Number.isInteger(v1)&&(await geo(p,'#patterns .ss223-row','#patChCv')).now[0]===v1,v1);
 check(t+'sand canvas changed after the drag',diffFrac(sig0,await sigOf(p,'patChCv'))>0.01);
 const st1=await p.evaluate(()=>({tgt:SS223.state.tgt,hz:SS223.state.tr.hz}));
 check(t+'engine target equals the snapped stop',st1.tgt===v1,st1);
 await fingers(S,[await thumbPath(S,'.ss223-side',0,+50)],{steps:8,after:900});
 let v2=await p.evaluate(()=>+document.querySelector('[data-ss223-sl]').value);
 check(t+'drag down lowers the pitch and snaps',v2<v1-1&&Number.isInteger(v2),{v1,v2});
 check(t+'still exactly one tone while dragging',(await activeN(p))===1,await activeN(p));
 const gv2=await p.evaluate(()=>{const r=window.__oscs.filter(o=>o.started&&!o.stopCalls)[0];return r&&r.gain&&r.gain.gain?r.gain.gain.value:-1});
 check(t+'tone still under the ceiling after dragging',gv2>=0&&gv2<=ceil+1e-3,{gv2,ceil});
 /* sync both ways */
 await p.focus('.ss223-side .udd-trk');await p.keyboard.press('ArrowUp');await p.waitForTimeout(500);
 const sv=await p.evaluate(()=>+document.querySelector('[data-ss223-sl]').value);
 check(t+'wheel ArrowUp key moves one stop and the hidden slider follows',(await geo(p,'#patterns .ss223-row','#patChCv')).now[0]===sv&&sv===v2+1,{sv,v2});
 await p.focus('.ss223-side .udd-trk');await p.keyboard.press('End');await p.waitForTimeout(500);
 check(t+'wheel End key goes to the top stop (15) and the slider follows',(await p.evaluate(()=>+document.querySelector('[data-ss223-sl]').value))===15);
 for(let k=0;k<3;k++)await p.evaluate(()=>document.querySelectorAll('.ss223-side .udd-b')[0].click());await p.waitForTimeout(500);
 g=await geo(p,'#patterns .ss223-row','#patChCv');
 check(t+'up arrow stops at the top (15)',(await p.evaluate(()=>+document.querySelector('[data-ss223-sl]').value))===15&&await p.evaluate(()=>document.querySelectorAll('.ss223-side .udd-b')[0].getAttribute('aria-disabled'))==='true');
 await p.keyboard.press('Home');await p.waitForTimeout(500);
 for(let k=0;k<3;k++)await p.evaluate(()=>document.querySelectorAll('.ss223-side .udd-b')[1].click());await p.waitForTimeout(500);
 check(t+'down arrow stops at the bottom (0)',(await p.evaluate(()=>+document.querySelector('[data-ss223-sl]').value))===0&&await p.evaluate(()=>document.querySelectorAll('.ss223-side .udd-b')[1].getAttribute('aria-disabled'))==='true');
 await p.evaluate(()=>{for(let k=0;k<20;k++)document.querySelectorAll('.ss223-side .udd-b')[0].click()});await p.waitForTimeout(1400);
 check(t+'20 rapid up taps end exactly on 15',(await p.evaluate(()=>+document.querySelector('[data-ss223-sl]').value))===15);
 await p.evaluate(()=>{for(let k=0;k<20;k++)document.querySelectorAll('.ss223-side .udd-b')[1].click()});await p.waitForTimeout(1400);
 check(t+'20 rapid down taps end exactly on 0',(await p.evaluate(()=>+document.querySelector('[data-ss223-sl]').value))===0);
 const nm=await p.evaluate(()=>document.querySelector('[data-ss223-name]').textContent);
 check(t+'shape name shows',nm.length>0,nm);
 check(t+'still exactly one tone after all that',(await activeN(p))===1,await activeN(p));
 if(S.w===1280&&S.theme==='warm'&&S.lang==='en'){ /* a real mouse drag works too */
  const th=await bb(p,'.ss223-side .udd-th');const sg=await sigOf(p,'patChCv');
  await p.mouse.move(th.x+th.width/2,th.y+th.height/2);await p.mouse.down();for(let k=1;k<=8;k++){await p.mouse.move(th.x+th.width/2,th.y+th.height/2-9*k);await p.waitForTimeout(25)}await p.mouse.up();await p.waitForTimeout(900);
  const vm=await p.evaluate(()=>+document.querySelector('[data-ss223-sl]').value);
  check(t+'mouse drag works too and snaps',vm>=1&&Number.isInteger(vm),vm);
 }
 /* leave: Back */
 await leave(S,'back');
 const aa=await activeN(p),dlGone=await p.evaluate(()=>SS223.state.dl===null);
 check(t+'Back: tone stopped',aa===0,aa);
 check(t+'Back: wheel destroyed (no dial instance)',dlGone);
 check(t+'Back: no animation loop left',(await rafLive(p))<=base0+1,{live:await rafLive(p),base0});
 check(t+'Back: no wheel DOM left',(await p.evaluate(()=>document.querySelectorAll('.udd').length))===0);
 /* reopen */
 await openSound(S);
 g=await geo(p,'#patterns .ss223-row','#patChCv');
 check(t+'reopen gives exactly one fresh wheel',g.udds===1&&(await p.evaluate(()=>document.querySelectorAll('[data-ss223-side] .udd').length))===1);
 return await p.evaluate(()=>1)}
async function leavesA(S,how){const p=S.p,t=S.tag+' A leave '+how+': ';
 await openSound(S);
 await p.evaluate(()=>document.querySelectorAll('.ss223-side .udd-b')[0].click());await p.waitForTimeout(500);
 await fingers(S,[await thumbPath(S,'.ss223-side',0,-40)],{steps:5,hold:true});
 check(t+'tone running while dragging',(await activeN(p))===1);
 await leave(S,how);await endFingers(S).catch(()=>{});
 check(t+'tone stopped',(await activeN(p))===0,await activeN(p));
 check(t+'wheel destroyed',await p.evaluate(()=>SS223.state.dl===null&&document.querySelectorAll('.udd').length===0));
 await p.waitForTimeout(600);
 check(t+'plate loop and guard stopped',await p.evaluate(()=>{const s=SS223.state;return !s.raf&&!s.guard}));
 await openSound(S);
 check(t+'returning gives one wheel again',await p.evaluate(()=>document.querySelectorAll('.ss223-side .udd').length===1));
 await leave(S,'back')}

/* ===================== Option C: See Your Sound ===================== */
const IL=(p,e)=>p.evaluate(e);
async function cellC(S){const p=S.p,t=S.tag+' C: ',L=S.L;
 const base0=await rafLive(p);
 check(t+'opens',await openSee(S));
 const nt=await night(p),cap=nt?.4:1;
 let g=await geo(p,'#sys177wrap .sys177-stage','#sys177cv');
 check(t+'two faders, old - / + buttons gone, no horizontal scroll',g.udds===2&&!g.hscroll&&(await p.evaluate(()=>document.querySelectorAll('#patterns [data-d]').length))===0,{u:g.udds,h:g.hscroll});
 check(t+'faders flank the picture, left and right',g.trks.length===2&&g.trks[0].r<=g.cv.x+1&&g.trks[1].x>=g.cv.r-1&&g.trks[0].x>=-.5&&g.trks[1].r<=g.vw+.5,{cv:g.cv,t:g.trks});
 check(t+'picture stays big enough',g.cv.w>=(S.w<=390?120:300),{w:g.cv.w});
 check(t+'fader tracks >= 44 wide, thumbs >= 44 tall, tracks tall enough',g.trks.every(r=>r.w>=44&&r.h>=100)&&g.ths.every(r=>r.h>=44),{t:g.trks,th:g.ths});
 check(t+'touch-action:none only on .udd-trk (and the picture canvas is not touched by the dials)',g.taTrk.every(x=>x==='none')&&g.taBad.length===0&&(g.css.match(/touch-action:none/g)||[]).length===1,{ta:g.taTrk,bad:g.taBad});
 check(t+'fader edges readable (>= 3:1)',g.crTrk.every(c=>c>=3),g.crTrk);
 check(t+'fader labels',g.labels[0]===L.fl&&g.labels[1]===L.fr,g.labels);
 const lab=await p.evaluate(()=>[...document.querySelectorAll('.sys177-fl')].map(e=>e.textContent));
 check(t+'column labels '+L.left+' / '+L.right,lab[0]===L.left&&lab[1]===L.right,lab);
 const dbtn=await p.evaluate(()=>{const b=document.getElementById('sys177drift');const r=b.getBoundingClientRect();return {t:b.textContent.trim(),pressed:b.getAttribute('aria-pressed'),w:r.width,h:r.height,r:r.right}});
 check(t+'Almost in tune button: label, off by default, >= 44 tall',dbtn.t===L.drift&&dbtn.pressed==='false'&&dbtn.h>=44&&dbtn.r<=g.vw+1,dbtn);
 check(t+'values start at 2 and 3',g.now[0]===2&&g.now[1]===3,g.now);
 await p.screenshot({path:path.join(OUT,'C-'+S.tag+'.png')});
 /* sound on */
 await p.click('#sys177snd');await p.waitForTimeout(700);
 check(t+'sound on: two tones',(await activeN(p))===2,await activeN(p));
 /* left fader up 2 -> 5 */
 const T0=g.trks[0],span0=T0.h-44-4;
 const sig0=await sigOf(p,'sys177cv');
 await fingers(S,[await thumbPath(S,'.sys177-fh[data-fh="a"]',0,-3/5*span0)],{steps:8,after:900});
 let st=await p.evaluate(()=>({a:IL177.state.a,b:IL177.state.b,na:document.getElementById('sys177a').textContent,now:[...document.querySelectorAll('.sys177-fh .udd-trk')].map(t=>+t.getAttribute('aria-valuenow'))}));
 check(t+'left fader drag up 2 to 5, whole number after release',st.a===5&&st.b===3&&st.na==='5'&&st.now[0]===5,st);
 check(t+'picture changed',diffFrac(sig0,await sigOf(p,'sys177cv'))>0.003);
 const fr=await p.evaluate(()=>{const A=IL177.audio(),p=IL177.pair();return A?{l:A.oL.frequency.value,r:A.oR.frequency.value,pl:p[3],pr:p[4]}:null});
 check(t+'tones glided to the new pair',fr&&Math.abs(fr.l-fr.pl)<2&&Math.abs(fr.r-fr.pr)<2,fr);
 await fingers(S,[await thumbPath(S,'.sys177-fh[data-fh="b"]',0,+2/5*span0)],{steps:8,after:900});
 st=await p.evaluate(()=>({a:IL177.state.a,b:IL177.state.b,nb:document.getElementById('sys177b').textContent}));
 check(t+'right fader drag down 3 to 1',st.a===5&&st.b===1&&st.nb==='1',st);
 /* two fingers at once: left 5 -> 1 (down), right 1 -> 6 (up) */
 const pa=await thumbPath(S,'.sys177-fh[data-fh="a"]',0,+4/5*span0),pb=await thumbPath(S,'.sys177-fh[data-fh="b"]',0,-5/5*span0);
 await fingers(S,[pa,pb],{steps:10,after:900});
 st=await p.evaluate(()=>({a:IL177.state.a,b:IL177.state.b,now:[...document.querySelectorAll('.sys177-fh .udd-trk')].map(t=>+t.getAttribute('aria-valuenow'))}));
 check(t+'two fingers move both faders at once',st.a===1&&st.b===6&&st.now[0]===1&&st.now[1]===6,st);
 check(t+'both tones still sounding (2 oscillators)',(await activeN(p))===2,await activeN(p));
 /* keyboard */
 await p.focus('.sys177-fh[data-fh="a"] .udd-trk');await p.keyboard.press('End');await p.waitForTimeout(500);
 await p.focus('.sys177-fh[data-fh="b"] .udd-trk');await p.keyboard.press('ArrowDown');await p.waitForTimeout(500);
 st=await p.evaluate(()=>({a:IL177.state.a,b:IL177.state.b}));
 check(t+'keyboard: End on left = 6, Down on right 6 to 5',st.a===6&&st.b===5,st);
 await p.evaluate(()=>{IL177.setDial('a',2);IL177.setDial('b',3)});await p.waitForTimeout(500);
 st=await p.evaluate(()=>({now:[...document.querySelectorAll('.sys177-fh .udd-trk')].map(t=>+t.getAttribute('aria-valuenow'))}));
 check(t+'setDial keeps the faders in step',st.now[0]===2&&st.now[1]===3,st);
 /* Almost in tune */
 await p.waitForTimeout(900);
 const f0=await p.evaluate(()=>({r:IL177.audio().oR.frequency.value,pr:IL177.pair()[4]}));
 check(t+'off: right tone exactly on the pair',Math.abs(f0.r-f0.pr)<.02,f0);
 const sOff1=await sigOf(p,'sys177cv');await p.waitForTimeout(1500);const sOff2=await sigOf(p,'sys177cv');
 const still=diffFrac(sOff1,sOff2);
 check(t+'off: figure holds still',still<.002,still);
 await p.click('#sys177drift');await p.waitForTimeout(1000);
 const f1=await p.evaluate(()=>({r:IL177.audio().oR.frequency.value,pr:IL177.pair()[4],hz:IL177.driftHz(),on:IL177.state.drift,pressed:document.getElementById('sys177drift').getAttribute('aria-pressed')}));
 check(t+'on: right tone nudged up by a slow beat, <= '+cap+' Hz',f1.on&&f1.pressed==='true'&&f1.r-f1.pr>0.05&&f1.r-f1.pr<=cap+.01&&f1.hz<=cap+1e-6,{f1,cap});
 const s1=await sigOf(p,'sys177cv');await p.waitForTimeout(1500);const s2=await sigOf(p,'sys177cv');
 check(t+'on: the figure slowly turns',diffFrac(s1,s2)>.003,diffFrac(s1,s2));
 const lft=await p.evaluate(()=>IL177.audio().oL.frequency.value),lp=await p.evaluate(()=>IL177.pair()[3]);
 check(t+'on: left tone untouched',Math.abs(lft-lp)<.02,{lft,lp});
 check(t+'still two oscillators (no doubling)',(await activeN(p))===2,await activeN(p));
 /* changing a fader while drifting keeps the nudge */
 await p.evaluate(()=>IL177.setDial('b',4));await p.waitForTimeout(900);
 const f2=await p.evaluate(()=>({r:IL177.audio().oR.frequency.value,pr:IL177.pair()[4]}));
 check(t+'on: a new number keeps the slow beat',f2.r-f2.pr>0.05&&f2.r-f2.pr<=cap+.01,f2);
 await p.click('#sys177drift');await p.waitForTimeout(1000);
 const f3=await p.evaluate(()=>({r:IL177.audio().oR.frequency.value,pr:IL177.pair()[4],on:IL177.state.drift,ph:IL177.state.ph}));
 check(t+'off again: tone back on the pair, picture back to the exact shape',Math.abs(f3.r-f3.pr)<.02&&!f3.on&&f3.ph===0,f3);
 /* r100: Count removed; drift stays on until its own toggle */
 await p.click('#sys177drift');await p.waitForTimeout(300);
 const gone=await p.evaluate(()=>({cnt:!!document.getElementById('sys177cnt'),fav:!!document.querySelector('[data-see181="fav"]'),load:!!document.querySelector('[data-see181="load"]'),
   txt:[...document.querySelectorAll('#patterns button')].filter(b=>b.offsetParent).map(b=>b.textContent.trim())}));
 check(t+'r100: Count, Favorite pair and Show my favorite are gone',!gone.cnt&&!gone.fav&&!gone.load&&!gone.txt.some(x=>/^(Count|Contar|Favorite pair|Par favorito|Show my favorite|Ver mi favorito)$/.test(x)),gone);
 check(t+'r100: Spin stays on after other taps (only its own toggle turns it off)',await p.evaluate(()=>IL177.state.drift&&document.getElementById('sys177drift').getAttribute('aria-pressed')==='true'));
 await p.click('#sys177drift');await p.waitForTimeout(300);
 /* reopen paths do not leak faders */
 await p.evaluate(()=>{IL177.state.a=5;patOpen106('seesound')});await p.waitForTimeout(600);
 st=await p.evaluate(()=>({n:document.querySelectorAll('.sys177-fh .udd').length,now:[...document.querySelectorAll('.sys177-fh .udd-trk')].map(t=>+t.getAttribute('aria-valuenow'))}));
 check(t+'reopen (load pair) shows exactly two faders on the loaded numbers',st.n===2&&st.now[0]===5,st);
 if(await p.$('[data-g181reset="see"]'))await p.click('[data-g181reset="see"]');else await p.evaluate(()=>{IL177.state.a=2;IL177.state.b=3;IL177.open()});await p.waitForTimeout(600);
 st=await p.evaluate(()=>({n:document.querySelectorAll('.sys177-fh .udd').length,now:[...document.querySelectorAll('.sys177-fh .udd-trk')].map(t=>+t.getAttribute('aria-valuenow'))}));
 check(t+'Reset puts both faders back to 2 and 3, still two faders',st.n===2&&st.now[0]===2&&st.now[1]===3,st);
 await p.click('#sys177snd');await p.waitForTimeout(500);await p.click('#sys177drift');await p.waitForTimeout(300);
 /* Back */
 await leave(S,'back');
 const lv=await p.evaluate(()=>({on:IL177.isOn(),f:IL177.faders.a===null&&IL177.faders.b===null,d:IL177.state.drift,u:document.querySelectorAll('.udd').length}));
 check(t+'Back: tones stopped, faders destroyed, drift reset',!lv.on&&lv.f&&!lv.d&&lv.u===0&&(await activeN(p))===0,{lv,a:await activeN(p)});
 check(t+'Back: no animation loop left',(await rafLive(p))<=base0+1,{live:await rafLive(p),base0});
 return 1}
async function leavesC(S,how){const p=S.p,t=S.tag+' C leave '+how+': ';
 await openSee(S);await p.click('#sys177snd');await p.waitForTimeout(500);await p.click('#sys177drift');await p.waitForTimeout(300);
 check(t+'sound on while drifting',(await activeN(p))===2);
 await leave(S,how);
 const lv=await p.evaluate(()=>({on:IL177.isOn(),f:IL177.faders.a===null&&IL177.faders.b===null,d:IL177.state.drift,raf:IL177.state.raf,u:document.querySelectorAll('.udd').length}));
 check(t+'tones stopped, faders destroyed, drift reset, loop stopped',!lv.on&&lv.f&&!lv.d&&!lv.raf&&lv.u===0&&(await activeN(p))===0,lv);
 await openSee(S);
 check(t+'returning gives two faders again',await p.evaluate(()=>document.querySelectorAll('.sys177-fh .udd').length===2&&!IL177.state.drift));
 await leave(S,'back')}

(async()=>{
 browser=await chromium.launch({executablePath:process.env.SD_CHROME||'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
 for(const w of W3)for(const th of TH)for(const lg of LG){
  const S=await open(w,th,lg);
  try{await cellA(S);await cellC(S);
   if(w===390&&th==='warm'||(w===1280&&th==='dark'&&lg==='en')){for(const h of ['home','library']){await leavesA(S,h);await leavesC(S,h)}}
   await leavesA(S,'back');await leavesC(S,'back');
  }catch(e){check(S.tag+': cell ran to the end',false,String(e&&e.stack||e).slice(0,300))}
  await S.ctx.close();
 }
 {const S=await open(390,'warm','en',{reduced:true,tag:'reduced'});
  try{await openSee(S);check(S.tag+': reduced motion disables Almost in tune',await S.p.evaluate(()=>document.getElementById('sys177drift').getAttribute('aria-disabled')==='true'));
   await S.p.evaluate(()=>document.getElementById('sys177drift').click());check(S.tag+': tapping it does nothing',await S.p.evaluate(()=>!IL177.state.drift));
   await openSound(S);const w0=await S.p.evaluate(()=>+document.querySelector('[data-ss223-sl]').value);await S.p.evaluate(()=>document.querySelectorAll('.ss223-side .udd-b')[0].click());await S.p.waitForTimeout(400);
   check(S.tag+': reduced motion: up arrow hops straight to the next shape',(await S.p.evaluate(()=>+document.querySelector('[data-ss223-sl]').value))===w0+1);
  }catch(e){check(S.tag+': ran',false,String(e).slice(0,200))}
  await S.ctx.close()}
 await browser.close();
 /* ---- static checks ---- */
 const sh=(c)=>cp.execSync(c,{cwd:ROOT,encoding:'utf8'});
 const base='a2371549266c6f7f367a3b86e2a2c760a66131b8';
 const prot={'lang/es.json':'11ff9789','counting-lamp.js':'e710a9b9','cursive-hints.js':'f55e347e','paint-menu-v204.js':'ed499eed','tile-icons-v11.js':'b0c87bc3'};
 for(const f of Object.keys(prot)){const md=crypto.createHash('md5').update(fs.readFileSync(path.join(ROOT,f))).digest('hex'),mb=crypto.createHash('md5').update(cp.execSync('git show '+base+':'+f,{cwd:ROOT,maxBuffer:1<<26})).digest('hex');
  check('protected '+f+' md5 '+prot[f],md===mb&&md.startsWith(prot[f]),{md,mb})}
 const strip=s=>s.replace(/\/\*[\s\S]*?\*\//g,'').split('\n').map(l=>l.replace(/^\s*\/\/.*$/,'')).join('\n').replace(/'(?:\\.|[^'\\\n])*'/g,"''").replace(/"(?:\\.|[^"\\\n])*"/g,'""');
 const bad=[[/=>/,'arrow'],[/(^|[^\w.$])(let|const)\s/,'let/const'],[/(^|[^\w.$])class\s/,'class'],[/`/,'template'],[/\.\.\./,'spread'],[/\?\.(?!\d)/,'?.'],[/\?\?/,'??'],[/\*\*/,'**'],[/(^|[^\w.$])(async|await)\s/,'async'],[/for\s*\([^)]*\sof\s/,'for-of'],[/(var|let|const)\s*[\[{][^=;]*[\]}]\s*=/,'destructuring']];
 for(const f of ['up-down-dials-v223.js','sound-shapes-v223.js']){const c=strip(fs.readFileSync(path.join(ROOT,f),'utf8'));const hit=bad.filter(b=>b[0].test(c)).map(b=>b[1]);check('ES5 only: '+f,hit.length===0,hit);try{cp.execSync('node --check '+f,{cwd:ROOT});check('node --check '+f,true)}catch(e){check('node --check '+f,false)}}
 { /* v175-183.js is old and big: ES5 scan the lines this release added */
  const added=sh('git diff -U0 '+base+' -- v175-183.js').split('\n').filter(l=>l[0]==='+'&&l.slice(0,3)!=='+++').map(l=>l.slice(1)).join('\n');const c=strip(added);const hit=bad.filter(b=>b[0].test(c)).map(b=>b[1]);check('ES5 only: lines added to v175-183.js',hit.length===0&&added.length>1000,{hit,len:added.length});
  try{cp.execSync('node --check v175-183.js',{cwd:ROOT});check('node --check v175-183.js',true)}catch(e){check('node --check v175-183.js',false)}
  const all=['up-down-dials-v223.js'].map(f=>fs.readFileSync(path.join(ROOT,f),'utf8')).join('\n')+added+sh('git diff -U0 '+base+' -- sound-shapes-v223.js');
  check('no outside address, fetch, XHR, WebSocket or storage write in the new or added code',!/https?:\/\/|XMLHttpRequest|WebSocket|\bfetch\(|localStorage\.setItem|sessionStorage|indexedDB|document\.cookie|eval\(/.test(strip(all)));
  check('no voice or audio-file work: no new audio file or Audio element in the added code',!/new Audio\(|\.mp3|\.ogg|\.opus|speechSynthesis/.test(strip(all)));
 }
 const files=sh('git diff --name-only '+base).split('\n').filter(Boolean).concat(sh('git ls-files --others --exclude-standard').split('\n').filter(Boolean)).sort();
 const want=['gates/sound-dials-r96.js','index.html','offline-opus.json','offline.json','sound-shapes-v223.js','sw.js','up-down-dials-v223.js','v175-183.js'];
 check('exactly the expected files changed',JSON.stringify(files)===JSON.stringify(want),files);
 const sw=fs.readFileSync(path.join(ROOT,'sw.js'),'utf8'),sl=sw.split('\n');
 check('sw.js cache is lamplight-v204r96',/const C='lamplight-v204r96'/.test(sw));
 check('sw.js r96 header above the r95 header',/^\/\/ sound-dials r96:/.test(sl[0])&&/^\/\/ fractal-zoom r95:/.test(sl[1])&&/^\/\/ sound-shapes r94:/.test(sl[2]),sl.slice(0,3).map(x=>x.slice(0,40)));
 const F=(/const F=\[([^\]]*)\]/.exec(sw)||[0,''])[1].split(',').map(s=>s.trim().replace(/^'|'$/g,''));
 check('sw.js precache has 510 entries incl. up-down-dials-v223.js and still sound-shapes + fractal-zoom',F.length===510&&F.includes('up-down-dials-v223.js')&&F.includes('sound-shapes-v223.js')&&F.includes('fractal-zoom-v223.js'),F.length);
 const idx=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
 const iu=idx.indexOf('<script src="up-down-dials-v223.js">'),iv=idx.indexOf('<script src="v175-183.js">'),is=idx.indexOf('<script src="sound-shapes-v223.js">');
 check('index.html loads up-down-dials-v223.js before v175-183.js and sound-shapes-v223.js',iu>0&&iu<iv&&iv<is,{iu,iv,is});
 for(const f of ['offline.json','offline-opus.json']){const j=JSON.parse(fs.readFileSync(path.join(ROOT,f),'utf8')),list=j.files||[];
  const names=list.map(x=>typeof x==='string'?x:(x.path||x.name||x.url||x[0]||''));
  check(f+': lists up-down-dials-v223.js, no gates/ or es-drafts*',names.some(n=>/up-down-dials-v223\.js$/.test(n))&&!names.some(n=>/(^|\/)gates\//.test(n)||/es-drafts/.test(n)),{n:names.length});
  if(f==='offline.json')check('offline.json under 20 MiB (20,971,520 B)',j.bytes<20971520&&j.bytes>1e6,j.bytes)}
 /* ---- result ---- */
 check('0 page or console errors',allErr.length===0,allErr.slice(0,4));
 check('0 outside requests',allOut.length===0,allOut.slice(0,4));
 check('0 HTTP >= 400',allBad.length===0,allBad.slice(0,4));
 check('ran at least '+MINC+' checks',pass+fail>=MINC||FAST,pass+fail);
 console.log('\nsound-dials-r96: '+pass+' passed, '+fail+' failed');
 if(fail){console.log(fails.join('\n'));process.exit(1)}
 process.exit(0);
})().catch(e=>{console.log('GATE CRASH',e);process.exit(1)});

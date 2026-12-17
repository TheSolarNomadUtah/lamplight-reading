#!/usr/bin/env node
/* Gate: games challenge removal + harder-level badge (v212, cache r45).
   usage: GC_BASE=http://127.0.0.1:PORT GC_TREE=<dir> [GC_MIN_CHECKS=n] [GC_OUT=dir] [GC_SHOTS=dir] node gates/games-challenge-v212.js
   A files: sw cache lamplight-v204r45, games-challenge-v212.js precached and in both offline lists, offline.json total <= 20,971,520 B,
     new file is ES5 (no arrow, let/const, template literals), unique wrap marks, es-drafts-v212.json has "Harder level", lang/es.json unchanged vs 58f52d0.
   B UI, 390/1280 x warm/dark x en/es: Games list has no Challenge control or Challenge wording; every one of the 17 games opens from its
     list tile with no [data-mode71], no Challenge switch/label, stays in Practice, and plays a round (a real tap changes the game state);
     calling pChallenge71(true) cannot turn Challenge on; no Challenge text on the game screen.
   C old state: localStorage seeded with challenge-looking keys and old records, reload on #games and on each game: no Challenge, Practice, playable.
   D badges: Rhythm Echo L17-27 (11), Melody Echo grown-up levels, Word Ladder grown-up tier show the mountain badge (harder212),
     aria-label "Harder level", no family art; easier levels show no badge; Word Ladder grown tier keeps its clock badge; other family/person art
     (Kids button on Home and Grown-ups, Duet title) is identical to base 58f52d0.
   E badge edge contrast >= 3:1 from real pixels (cream plate edge vs button fill just outside the badge; the thin brown outline is the shared art63 plate outline, same on the clock badge) on warm and dark, 390 and 1280.
   F 0 page errors, 0 outside requests.
   Fails if any check fails, on crash, or if fewer than GC_MIN_CHECKS (default MIN) checks ran. */
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path'),cp=require('child_process');
const BASE=process.env.GC_BASE||'http://127.0.0.1:9891',TREE=path.resolve(process.env.GC_TREE||path.join(__dirname,'..'));
const MIN=+(process.env.GC_MIN_CHECKS||300),OUT=process.env.GC_OUT||'',SHOTS=process.env.GC_SHOTS||'';
let pass=0,fail=0;const fails=[];
function ok(c,name,detail){if(c)pass++;else{fail++;fails.push(name+(detail!==undefined?' :: '+String(typeof detail==='string'?detail:JSON.stringify(detail)).slice(0,220):''))}}
const GAMES=['rx','mel','duet','lad','wk','syl','scr','sb','rm','lm','ms','pp','op','mm','odd','order','drum63'];
const CHAL=/challenge|desaf[i\u00ed]o/i;
function lum(r,g,b){const f=c=>{c/=255;return c<=0.03928?c/12.92:Math.pow((c+0.055)/1.055,2.4)};return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b)}
function contrast(a,b){const x=lum.apply(null,a),y=lum.apply(null,b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05)}
function pixels(pngPath){return JSON.parse(cp.execSync('python3 '+JSON.stringify(path.join(__dirname,'gc212-pixels.py'))+' '+JSON.stringify(pngPath),{maxBuffer:1e9}).toString())}
const seed=(lang,look)=>"try{localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_whatsnew101','1');localStorage.setItem('lamp_lang','"+lang+"');localStorage.setItem('lamp_look',JSON.stringify({theme:'"+look+"'}))}catch(e){}";
async function newPage(b,w,look,lang,extra){const ctx=await b.newContext({viewport:{width:w,height:w===390?844:800},serviceWorkers:'block',deviceScaleFactor:2});
 await ctx.addInitScript(seed(lang,look));if(extra)await ctx.addInitScript(extra);
 const p=await ctx.newPage();p._errs=[];p._out=[];p.on('pageerror',e=>p._errs.push(String(e.message||e)));
 p.on('request',r=>{const u=r.url();if(!u.startsWith(BASE)&&!/^(data|blob):/.test(u))p._out.push(u)});
 await p.goto(BASE+'/index.html');await p.waitForFunction(()=>typeof pOpen71==='function',{timeout:30000});await p.waitForTimeout(1800);return {ctx,p}}
async function toList(p){await p.evaluate(()=>{try{gStop()}catch(e){}GM.v=null;if(typeof AR!=='undefined')AR.v=null;show('games')});await p.waitForTimeout(500);
 await p.evaluate(()=>{if(GM.v||(typeof AR!=='undefined'&&AR.v)){GM.v=null;AR.v=null;RENDER.games()}});await p.waitForTimeout(500)}
async function openGame(p,k){await toList(p);const t=await p.$('#games .hubtile[data-g="'+k+'"]');if(!t)return false;await t.click();await p.waitForTimeout(1100);return true}
const STATE=()=>{const sec=[...document.querySelectorAll('main>section')].find(s=>!s.classList.contains('hidden'));
 const vis=e=>{const r=e.getBoundingClientRect();const cs=getComputedStyle(e);return r.width>0&&r.height>0&&cs.visibility!=='hidden'&&cs.display!=='none'};
 const modes=[...document.querySelectorAll('[data-mode71]')].filter(vis);
 const chalLabels=[...sec.querySelectorAll('label,button,input,[role=switch]')].filter(vis).filter(e=>/challenge|desaf/i.test((e.innerText||'')+' '+(e.getAttribute('aria-label')||'')));
 return {sec:sec.id,gm:GM.v,ar:typeof AR!=='undefined'?AR.v:null,modes:modes.length,chalLabels:chalLabels.length,practice:typeof pPractice71==='function'?pPractice71():null,flag:typeof P71==='object'?P71.challenge:null,
  text:sec.innerText,title:(sec.querySelector('h2')||{}).textContent||''}};
async function snap(p){return p.evaluate(()=>{const s=(typeof L61!=='undefined'&&L61.s)||null;const sec=[...document.querySelectorAll('main>section')].find(x=>!x.classList.contains('hidden'));
 return JSON.stringify({html:sec.innerHTML,gm:[GM.played,GM.listen,GM.turn,(GM.taps||[]).length,GM.practiceI71],ms:typeof MS!=='undefined'?[MS.solo&&MS.solo.i,MS.dk&&MS.dk.i]:null,
 l61:s?[s.k,s.n,s.msg,s.done]:null,l63:(typeof L63!=='undefined'&&L63.s)?JSON.stringify(L63.s).slice(0,600):null,
 wk:typeof WKS!=='undefined'?[WKS.got,WKS.msg]:null,sp:typeof SP!=='undefined'?JSON.stringify(SP.st||null).slice(0,300):null,ar:typeof AR!=='undefined'?[AR.si,AR.ss,(document.getElementById('scri')||{}).value]:null,
 wl:typeof WL!=='undefined'&&WL.solo?WL.solo.chain.join(','):null,dp:typeof DP63!=='undefined'&&DP63.s?JSON.stringify([DP63.s.mode,DP63.s.msg,(DP63.s.taps||[]).length]):null,
 msx:typeof MS206!=='undefined'&&MS206.s?JSON.stringify([MS206.s.phase,MS206.s.msg,MS206.s.n]):null,duet:JSON.stringify(GM.duet||null)})})}
async function tapSel(p,sel,idx){const els=await p.$$(sel);const e=els[idx||0];if(!e)return false;try{await e.scrollIntoViewIfNeeded();await e.click({timeout:4000})}catch(x){return false}return true}
async function playRound(p,k){const before=await snap(p);let acted=true;
 if(k==='rx'){acted=await tapSel(p,'#rxplay');await p.waitForTimeout(900);await p.evaluate(()=>{GM.turn=1});
  const L=await p.evaluate(()=>{const L=GM.custom||rxLvl();return L.hits.slice().sort((a,b)=>a[0]-b[0]).map(h=>h[1])});
  for(const pad of L){const el=await p.$('#games .gpad[onclick*="rxTap('+pad+')"]');if(el){try{await el.click({timeout:3000})}catch(e){}}await p.waitForTimeout(150)}}
 else if(k==='mel'){acted=await tapSel(p,'#games button[onclick*="melStart(\'solo\')"]');await p.waitForTimeout(2500);
  const seq=await p.evaluate(()=>MS.solo?MS.solo.seq.slice():[]);for(const m of seq){const el=await p.$('#mp_solo .mkey[data-m="'+m+'"]');if(el){try{await el.dispatchEvent('pointerdown')}catch(e){}}await p.waitForTimeout(200)}}
 else if(k==='duet'){acted=await tapSel(p,'#games button[onclick*="duetGo()"]');await p.waitForTimeout(1500)}
 else if(k==='lad'){await tapSel(p,'#lw_solo .ltile',0);await p.waitForTimeout(200);
  const letters=await p.$$('#lp_solo button[onclick*="ladKey"]');acted=letters.length>0;for(let i=0;i<Math.min(letters.length,8);i++){try{await letters[i].click({timeout:2000})}catch(e){}await p.waitForTimeout(300);const ch=await p.evaluate(()=>WL.solo?WL.solo.chain.length:0);if(ch>1)break}}
 else if(k==='wk'){const ws=await p.$$('#games .wkw');acted=ws.length>0;for(let i=0;i<ws.length;i++){try{await ws[i].click({timeout:2000})}catch(e){}await p.waitForTimeout(250);const g=await p.evaluate(()=>WKS.got);if(g>0)break}}
 else if(k==='syl'){acted=await tapSel(p,'#arcade button[onclick*="spStart()"]');await p.waitForTimeout(700);const ns=await p.$$('#arcade button[onclick*="spAns"]');if(ns.length){try{await ns[0].click()}catch(e){}}await p.waitForTimeout(300)}
 else if(k==='scr'){const inp=await p.$('#scri');acted=!!inp;if(inp){await inp.click();await inp.type('abc');await p.keyboard.press('Enter');await p.waitForTimeout(300);await tapSel(p,'#arcade button[onclick*="arScrShow()"]');await p.waitForTimeout(300)}}
 else if(k==='ms'){await p.waitForTimeout(2600);const dm=await p.$('#games [data-ms=next]');if(dm){await dm.click();await p.waitForTimeout(400)}acted=await tapSel(p,'#games [data-ms=pick]');await p.waitForTimeout(500)}
 else if(k==='drum63'){acted=await tapSel(p,'#games button[onclick*="dpTap63(0)"]');await p.waitForTimeout(300);await tapSel(p,'#games button[onclick*="dpTap63(2)"]');await p.waitForTimeout(300)}
 else if(k==='mm'){acted=await tapSel(p,'#games button[onclick*="l61Pick(0)"]');await p.waitForTimeout(300);await tapSel(p,'#games button[onclick*="l61Pick(1)"]');await p.waitForTimeout(600)}
 else if(k==='sb'||k==='order'){const fn=k==='sb'?'l61Pick':'l63Pick';const bs=await p.$$('#games button[onclick*="'+fn+'("]');acted=bs.length>0;for(let i=0;i<bs.length;i++){const b=(await p.$$('#games button[onclick*="'+fn+'("]:not([disabled])'))[0];if(!b)break;try{await b.click({timeout:2000})}catch(e){}await p.waitForTimeout(200)}
  await tapSel(p,'#games button[onclick*="'+(k==='sb'?'l61Check':'l63Check')+'"]');await p.waitForTimeout(400)}
 else {const fn=(k==='odd')?'l63Pick':'l61Pick';const bs=await p.$$('#games button[onclick*="'+fn+'("]');acted=bs.length>0;for(let i=0;i<bs.length;i++){const cur=await p.$$('#games button[onclick*="'+fn+'("]');if(!cur[i])break;try{await cur[i].click({timeout:2000})}catch(e){}await p.waitForTimeout(450);
   const s=await p.evaluate(()=>{const s=(typeof L63!=='undefined'&&L63.s&&L63.s.k==='odd')?L63.s:L61.s;return s?{n:s.n,done:!!s.done}:null});if(s&&(s.done||s.n>1))break}}
 await p.waitForTimeout(500);const after=await snap(p);return {acted,changed:before!==after}}
(async()=>{
// ---------- A files ----------
const sw=fs.readFileSync(path.join(TREE,'sw.js'),'utf8');
ok(/const C='lamplight-v204r49'/.test(sw),'A sw cache is lamplight-v204r49',(sw.match(/const C='[^']+'/)||[])[0]);
ok(/'games-challenge-v212\.js'/.test(sw),'A sw precaches games-challenge-v212.js');
const idx=fs.readFileSync(path.join(TREE,'index.html'),'utf8');
ok(/<script src="games-challenge-v212\.js"><\/script>/.test(idx),'A index.html loads games-challenge-v212.js');
ok(idx.indexOf('games-challenge-v212.js')>idx.indexOf('night-sky-v211.js'),'A games-challenge-v212.js loads after night-sky-v211.js');
for(const f of ['offline.json','offline-opus.json']){const j=JSON.parse(fs.readFileSync(path.join(TREE,f),'utf8'));const names=j.files.map(x=>x[0]);
 ok(names.indexOf('games-challenge-v212.js')>=0,'A '+f+' lists games-challenge-v212.js');
 const tot=j.files.reduce((a,x)=>a+x[1],0);if(f==='offline.json')ok(tot<=20971520,'A offline.json total <= 20,971,520 B',tot);}
const nf=path.join(TREE,'games-challenge-v212.js');const src=fs.existsSync(nf)?fs.readFileSync(nf,'utf8'):'';
ok(!!src,'A games-challenge-v212.js exists');
ok(!!src&&!/=>/.test(src)&&!/\b(let|const)\s+[A-Za-z_$]/.test(src)&&src.indexOf('`')<0,'A new file is ES5 (no arrows, let/const, template strings)');
const marks=src.match(/_lpGC212\w+(?==1)/g)||[];ok(marks.length>=7&&new Set(marks).size===marks.length,'A wrap marks present and unique',marks.join(','));
let dj=null;try{dj=JSON.parse(fs.readFileSync(path.join(TREE,'es-drafts-v212.json'),'utf8'))}catch(e){}
ok(dj&&dj.strings&&dj.strings['Harder level']==='Nivel m\u00e1s dif\u00edcil','A es-drafts-v212.json has Harder level -> Nivel mas dificil');
try{const base=cp.execSync('git -C /workspace/reading-app-games show 58f52d0:lang/es.json',{maxBuffer:1e8}).toString();ok(base===fs.readFileSync(path.join(TREE,'lang/es.json'),'utf8'),'A lang/es.json unchanged vs 58f52d0')}catch(e){ok(false,'A lang/es.json unchanged vs 58f52d0',e.message)}

const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
const combos=[];for(const w of [390,1280])for(const look of ['warm','dark'])for(const lang of ['en','es'])combos.push([w,look,lang]);
const kidsRef={};
for(const [w,look,lang] of combos){const C=w+' '+look+' '+lang;
 const {ctx,p}=await newPage(b,w,look,lang);
 await toList(p);
 const L=await p.evaluate(STATE);
 const listModes=await p.evaluate(()=>document.querySelectorAll('[data-mode71]').length);
 ok(listModes===0&&L.modes===0,C+' games list: no Challenge switch',listModes);
 ok(!CHAL.test(L.text),C+' games list: no Challenge wording',(L.text.match(/.{0,30}(challenge|desaf\u00edo).{0,30}/i)||[''])[0]);
 const tiles=await p.$$eval('#games .hubtile[data-g]',ts=>ts.map(t=>t.getAttribute('data-g')));
 ok(GAMES.every(k=>tiles.indexOf(k)>=0),C+' games list shows all 17 games',tiles.join(','));
 if(SHOTS&&lang==='en'&&((w===390&&look==='warm')||(w===1280&&look==='dark'))){fs.mkdirSync(SHOTS,{recursive:true});await p.screenshot({path:SHOTS+'/list-'+w+'-'+look+'.png',fullPage:true})}
 for(const k of GAMES){const opened=await openGame(p,k);ok(opened,C+' '+k+' opens from its list tile');
  const S=await p.evaluate(STATE);
  const isGame=(k==='syl'||k==='scr')?S.sec==='arcade'&&S.ar===k:S.gm===k;
  ok(isGame,C+' '+k+' game screen shown',{sec:S.sec,gm:S.gm,ar:S.ar,title:S.title});
  ok(S.modes===0,C+' '+k+' no Challenge switch',S.modes);
  ok(S.chalLabels===0,C+' '+k+' no Challenge control label',S.chalLabels);
  ok(S.practice===true&&!S.flag,C+' '+k+' is in Practice',{practice:S.practice,flag:S.flag});
  ok(!CHAL.test(S.text),C+' '+k+' no Challenge text on screen',(S.text.match(/.{0,30}(challenge|desaf\u00edo).{0,30}/i)||[''])[0]);
  await p.evaluate(()=>{try{pChallenge71(true)}catch(e){}});await p.waitForTimeout(500);
  const S2=await p.evaluate(STATE);ok(S2.practice===true&&!S2.flag&&S2.modes===0,C+' '+k+' pChallenge71(true) cannot turn Challenge on',{practice:S2.practice,flag:S2.flag,modes:S2.modes});
  const R=await playRound(p,k);ok(R.acted&&R.changed,C+' '+k+' plays a round (tap changes the game)',R);
  const S3=await p.evaluate(STATE);ok(S3.modes===0&&S3.practice===true,C+' '+k+' still no Challenge after playing',{modes:S3.modes,practice:S3.practice});
  if(SHOTS&&k==='lad'&&lang==='en'&&((w===390&&look==='warm')||(w===1280&&look==='dark'))){await openGame(p,k);await p.screenshot({path:SHOTS+'/game-lad-'+w+'-'+look+'.png',fullPage:true})}
 }
 for(const k of ['rx','mel','lad']){await openGame(p,k);
  const B=await p.evaluate(()=>{const out=[];document.querySelectorAll('#games .glv button').forEach((bt,i)=>{out.push({i,t:bt.innerText.replace(/\s+/g,' ').trim(),hard:bt.querySelectorAll('[data-lamp-art="harder212"]').length,fam:bt.querySelectorAll('[data-lamp-art="family"]').length,clock:bt.querySelectorAll('[data-lamp-art="clock"]').length,label:[...bt.querySelectorAll('[data-lamp-art="harder212"]')].map(x=>x.getAttribute('aria-label')).join('|'),svg:[...bt.querySelectorAll('[data-lamp-art="harder212"] svg')].map(x=>x.innerHTML).join('')})});
   return {out,famAnywhere:document.querySelectorAll('#games .glv [data-original-art="family"]').length}});
  let want=[];
  if(k==='rx')want=B.out.map(x=>{const m=x.t.match(/(\d+)/);return !!(m&&+m[1]>=17)});
  if(k==='mel'){const mg=await p.evaluate(()=>MEL.map(x=>!!x.g));want=B.out.map((x,i)=>!!mg[i])}
  if(k==='lad'){const grown=await p.evaluate(async()=>(await gdata()).ladders.map(l=>l.tier==='grown'));want=grown}
  const n=B.out.length;ok(n>0,C+' '+k+' level buttons found',n);
  const badHard=B.out.filter((x,i)=>want[i]&&x.hard!==1),badEasy=B.out.filter((x,i)=>!want[i]&&x.hard!==0);
  ok(want.filter(Boolean).length>0&&badHard.length===0,C+' '+k+' every harder level shows the mountain badge',{harder:want.filter(Boolean).length,bad:badHard.map(x=>x.t)});
  ok(badEasy.length===0,C+' '+k+' easier levels show no mountain badge',badEasy.map(x=>x.t));
  ok(B.out.every(x=>x.fam===0)&&B.famAnywhere===0,C+' '+k+' no family art on level buttons',B.out.filter(x=>x.fam).map(x=>x.t));
  ok(B.out.filter(x=>x.hard).every(x=>x.label==='Harder level'),C+' '+k+' mountain badge aria-label "Harder level"',[...new Set(B.out.map(x=>x.label))].join(','));
  ok(B.out.filter(x=>x.hard).every(x=>/<path/.test(x.svg)&&/art-plate63/.test(x.svg)),C+' '+k+' mountain badge is inline SVG on the art63 plate');
  if(k==='rx')ok(want.filter(Boolean).length===11,C+' rx has 11 harder levels (L17-27)',want.filter(Boolean).length);
  if(k==='lad'){const badClock=B.out.filter((x,i)=>want[i]!==(x.clock===1));ok(badClock.length===0,C+' lad grown-up ladders keep the clock badge, kid ladders have none',badClock.map(x=>x.t))}
  else ok(B.out.every(x=>x.clock===0),C+' '+k+' no clock badge');
  if(SHOTS&&k==='lad'&&lang==='en'&&((w===390&&look==='warm')||(w===1280&&look==='dark'))){const bt=await p.$('#games .glv button[onclick="GM.lad=18;RENDER.games()"]');if(bt){await bt.scrollIntoViewIfNeeded();await p.waitForTimeout(200);const bb=await bt.boundingBox();await p.screenshot({path:SHOTS+'/levellist-both-badges-'+w+'-'+look+'.png',clip:{x:0,y:Math.max(0,bb.y-120),width:w,height:Math.min(520,bb.height*6+140)}})}
   const rxb=null;}
 }
 if(SHOTS&&lang==='en'&&((w===390&&look==='warm')||(w===1280&&look==='dark'))){await openGame(p,'rx');const bt=await p.$('#games .glv button[onclick^="GM.lvl=16;"]');if(bt){await bt.scrollIntoViewIfNeeded();await p.waitForTimeout(200);const bb=await bt.boundingBox();await p.screenshot({path:SHOTS+'/levellist-rx-harder-'+w+'-'+look+'.png',clip:{x:0,y:Math.max(0,bb.y-130),width:w,height:Math.min(560,bb.height*4+150)}})}}
 await p.evaluate(()=>show('hub'));await p.waitForTimeout(700);
 const kids=await p.evaluate(()=>{const bt=[...document.querySelectorAll('#hub .hubtile')].find(x=>/show\('kids'\)/.test(x.getAttribute('onclick')||''));return bt?bt.innerHTML:null});
 const grown=await p.evaluate(()=>{const h=[...document.querySelectorAll('#hub h3')].find(x=>/Grown-ups|adultos/i.test(x.textContent));const grid=h&&h.nextElementSibling;return grid?grid.outerHTML:null});

 await openGame(p,'duet');const duetH=await p.evaluate(()=>{const h=document.querySelector('#games h2');return h?h.innerHTML:null});
 kidsRef[C]={kids,grown,duetH};
 ok(!!kids&&!/harder212/.test(kids),C+' Kids button on Home exists and has no mountain badge');
 ok(!!grown&&/show\('kids'\)/.test(grown)&&!/harder212/.test(grown),C+' Grown-ups row on Home (with the Kids button) exists and has no mountain badge');
 ok(!!duetH&&/family/.test(duetH)&&!/harder212/.test(duetH),C+' Duet title keeps the family art',duetH&&duetH.slice(0,120));
 if(lang==='en'){for(const k of ['rx','lad']){await openGame(p,k);
  const el=await p.$('#games .glv [data-lamp-art="harder212"]');
  if(!el){ok(false,C+' '+k+' badge contrast: badge found');continue}
  await el.scrollIntoViewIfNeeded();await p.waitForTimeout(200);
  const bx=await el.boundingBox();const pad=6;const clip={x:Math.max(0,bx.x-pad),y:Math.max(0,bx.y-pad),width:bx.width+2*pad,height:bx.height+2*pad};
  const tmp='/tmp/gc212-'+process.pid+'.png';await p.screenshot({path:tmp,clip});
  if(SHOTS&&((w===390&&look==='warm')||(w===1280&&look==='dark'))){fs.mkdirSync(SHOTS,{recursive:true});await p.screenshot({path:SHOTS+'/badge-closeup-'+k+'-'+w+'-'+look+'.png',clip:{x:Math.max(0,bx.x-40),y:Math.max(0,bx.y-14),width:bx.width+150,height:bx.height+28}})}
  const P=pixels(tmp);const dpr=2;const cx=(bx.x-clip.x+bx.width/2)*dpr,cy=(bx.y-clip.y+bx.height/2)*dpr,R=bx.width/2*dpr;
  const px=(x,y)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=P.w||y>=P.h)return null;const i=(y*P.w+x)*3;return [P.d[i],P.d[i+1],P.d[i+2]]};
  const ratios=[];
  for(let a=0;a<360;a+=10){const th=a*Math.PI/180;let best=null;
   for(let rr=R*0.86;rr<=R*1.0;rr+=0.5){const c=px(cx+rr*Math.cos(th),cy+rr*Math.sin(th));if(!c)continue;const l=lum.apply(null,c);if(!best||l>best.l)best={c,l}} // brightest rim pixel = the cream plate edge
   const outs=[];for(let rr=R*1.08;rr<=R*1.25;rr+=0.5){const c=px(cx+rr*Math.cos(th),cy+rr*Math.sin(th));if(c)outs.push(c)}
   if(!best||!outs.length)continue;outs.sort((u,v)=>lum.apply(null,u)-lum.apply(null,v));const o=outs[Math.floor(outs.length/2)];
   ratios.push(contrast(best.c,o))}
  ratios.sort((a,b)=>a-b);const med=ratios[Math.floor(ratios.length/2)]||0;
  ok(ratios.length>=30&&med>=3,C+' '+k+' mountain badge edge contrast >= 3:1 (median over the rim)',{median:+med.toFixed(2),min:+(ratios[0]||0).toFixed(2),n:ratios.length});
 }}
 ok(p._errs.length===0,C+' 0 page errors',p._errs.join(' | '));
 ok(p._out.length===0,C+' 0 outside requests',p._out.join(' | '));
 await ctx.close();
}
try{const ref=JSON.parse(fs.readFileSync(process.env.GC_KIDS_REF||'/workspace/games-challenge/kids-ref-58f52d0.json','utf8'));
 for(const C of Object.keys(kidsRef)){const r=ref[C],k=kidsRef[C];ok(!!r&&r.kids===k.kids,'D '+C+' Kids button on Home identical to base 58f52d0');
  ok(!!r&&r.grown===k.grown,'D '+C+' Grown-ups row on Home identical to base 58f52d0');ok(!!r&&r.duetH===k.duetH,'D '+C+' Duet title identical to base 58f52d0')}}
catch(e){ok(false,'D Kids reference from base 58f52d0 available',e.message)}
if(process.env.GC_WRITE_KIDS_REF)fs.writeFileSync(process.env.GC_WRITE_KIDS_REF,JSON.stringify(kidsRef,null,1));

{const extra="try{localStorage.setItem('lamp_challenge','1');localStorage.setItem('lamp_challenge71','true');localStorage.setItem('lamp_mode71','challenge');localStorage.setItem('lamp_games',JSON.stringify({rx_k1:3,mel_k1:2,lad_catdog:3}));localStorage.setItem('lamp_arcade',JSON.stringify({scr:5}));localStorage.setItem('lamp_sprint',JSON.stringify({best:7}))}catch(e){}";
 for(const [w,look,lang] of [[390,'warm','en'],[1280,'dark','es']]){const C='old '+w+' '+look+' '+lang;
  const {ctx,p}=await newPage(b,w,look,lang,extra);
  await p.goto(BASE+'/index.html#games');await p.reload();await p.waitForTimeout(2000);
  await p.evaluate(()=>show('games'));await p.waitForTimeout(600);
  let L=await p.evaluate(STATE);ok(L.modes===0&&!CHAL.test(L.text),C+' reload on #games with old challenge-looking saves: list has no Challenge',{modes:L.modes});
  for(const k of GAMES){const opened=await openGame(p,k);const S=await p.evaluate(STATE);
   ok(opened&&S.modes===0&&S.practice===true&&!S.flag&&!CHAL.test(S.text),C+' '+k+' opens in Practice, no Challenge',{opened,modes:S.modes,practice:S.practice});
   const R=await playRound(p,k);ok(R.acted&&R.changed,C+' '+k+' plays a round after old saves',R)}
  const kept=await p.evaluate(()=>localStorage.getItem('lamp_games'));
  ok(kept&&JSON.parse(kept).lad_catdog===3,C+' old game records kept',kept);
  ok(p._errs.length===0,C+' 0 page errors',p._errs.join(' | '));
  await ctx.close();
 }}
// ---------- G Measure observer: Challenge box stays gone after demo end, level change, leave/return; observer only on Measure ----------
{const obs=p=>p.evaluate(()=>typeof GamesChallenge212!=='undefined'&&typeof window._lpGC212ObserverState==='function'?window._lpGC212ObserverState():{observing:null,target:'no observer state'});
 const modes=p=>p.evaluate(()=>[...document.querySelectorAll('[data-mode71]')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0}).length);
 for(const [w,look,lang] of [[390,'warm','en'],[390,'dark','es'],[1280,'warm','es'],[1280,'dark','en']]){const C='obs '+w+' '+look+' '+lang;
  const {ctx,p}=await newPage(b,w,look,lang);
  const o0=await obs(p);ok(o0.observing===false,C+' on Home: observer not running',o0);
  await toList(p);const o1=await obs(p);ok(o1.observing===false,C+' on Games list: observer not running',o1);
  await openGame(p,'ms');
  const o2=await obs(p);ok(o2.observing===true&&o2.target==='games',C+' in Measure: observer watches the Measure root (#games)',o2);
  ok(await modes(p)===0,C+' Measure open: no Challenge box');
  await p.waitForTimeout(4500); // Watch demo ends and Measure redraws itself
  const ph=await p.evaluate(()=>MS206.s&&MS206.s.phase);
  ok(await modes(p)===0,C+' Measure after the demo ends: Challenge box stays gone',ph);
  for(const lv of [3,5,2,1]){const btn=await p.$('#games [data-ms="lv"][data-v="'+lv+'"]');if(btn){await btn.click();await p.waitForTimeout(900)}
   await p.waitForTimeout(2600);
   const s=await p.evaluate(()=>MS206.s&&MS206.s.lv);
   ok(!!btn&&s===lv&&await modes(p)===0,C+' Measure after level change to '+lv+': Challenge box stays gone',{btn:!!btn,lv:s});
   const oo=await obs(p);ok(oo.observing===true,C+' Measure after level change to '+lv+': observer still watching Measure',oo)}
  // leave to games list and return
  const back=await p.$('#games [data-ms="back"]');if(back){await back.click();await p.waitForTimeout(900)}
  const o3=await obs(p);ok(!!back&&o3.observing===false,C+' after Back to Games: observer disconnected',o3);
  await openGame(p,'ms');await p.waitForTimeout(4500);
  ok(await modes(p)===0,C+' Measure after leave/return: Challenge box stays gone');
  const o4=await obs(p);ok(o4.observing===true,C+' Measure after leave/return: observer watching again',o4);
  // leave to Home, then other games
  await p.evaluate(()=>show('hub'));await p.waitForTimeout(700);
  const o5=await obs(p);ok(o5.observing===false,C+' after leaving Measure for Home: observer disconnected',o5);
  for(const k of ['rx','lad','lm']){await openGame(p,k);const ok_=await obs(p);ok(ok_.observing===false,C+' on '+k+': observer not running',ok_);
   await p.evaluate(()=>RENDER.games());await p.waitForTimeout(500);ok(await modes(p)===0,C+' on '+k+' after re-render: no Challenge box')}
  await p.evaluate(()=>show('hub'));await p.waitForTimeout(500);await openGame(p,'ms');await p.evaluate(()=>show('adults'));await p.waitForTimeout(600);
  const o6=await obs(p);ok(o6.observing===false,C+' after leaving Measure for Grown-ups: observer disconnected',o6);
  await p.reload();await p.waitForTimeout(2000);const o7=await obs(p);ok(o7.observing===false,C+' after reload on Grown-ups: observer not running',o7);
  ok(p._errs.length===0,C+' 0 page errors',p._errs.join(' | '));
  await ctx.close();
 }}
await b.close();
const total=pass+fail,good=fail===0&&total>=MIN;
const line=(good?'GATE PASS ':'GATE FAIL ')+'games-challenge-v212 '+pass+'/'+total+' (min '+MIN+')'+(total<MIN?' BELOW MINIMUM':'')+' fails='+fail+' '+BASE;
if(OUT){fs.mkdirSync(OUT,{recursive:true});fs.writeFileSync(path.join(OUT,'result.json'),JSON.stringify({base:BASE,pass,fail,total,min:MIN,ok:good,fails},null,1))}
fails.forEach(f=>console.log('FAIL',f));console.log(line);process.exit(good?0:1);
})().catch(e=>{console.log('GATE FAIL games-challenge-v212 crashed: '+(e&&e.stack||e));process.exit(1)});

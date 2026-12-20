/* gates/lookup-moon-v220.js : lookup-moon r78 gate (Look Up v1 starlight + gentle anchored float + real-phase moon).
   usage: LM_BASE=http://127.0.0.1:PORT [LM_OUT=/workspace/lookup-moon-r78-out] [LM_MIN=200] node gates/lookup-moon-v220.js
   Fails when fewer than LM_MIN checks ran. Local server only; any request to another host is counted and fails the gate.
   Checks what a person would call wrong: missing/extra bubbles, hollow or oversized stars, a halo that touches a neighbour, a moving tap
   target, motion that ignores Reduce motion, a moon lit on the wrong side or the wrong amount, errors, 404s, outside requests, sideways scroll.
   Not an app file: not in sw.js and not in offline*.json. */
const {chromium}=require('playwright-core');const fs=require('fs');const path=require('path');
const BASE=process.env.LM_BASE||'http://127.0.0.1:9880';
const OUT=process.env.LM_OUT||'';
const MIN=+(process.env.LM_MIN||200);
let pass=0,fail=0;
function check(name,ok,info){if(ok)pass++;else fail++;console.log((ok?'PASS ':'FAIL ')+name+(info===undefined?'':' '+JSON.stringify(info).slice(0,260)))}
const ROOT=path.join(__dirname,'..');
const POS_IDS=(fs.readFileSync(path.join(ROOT,'night-sky-v211.js'),'utf8').match(/var POS=(\[\[.*?\]\]);/)||[])[1];
const REMOVED_BY_CLEANUP=['noc','cmi','cvn','vul']; /* star-cleanup-v212 takes these four off the Look Up sky */
const IDS_ALL=POS_IDS?eval(POS_IDS).map(function(p){return p[0]}):[];
const IDS=IDS_ALL.filter(function(i){return REMOVED_BY_CLEANUP.indexOf(i)<0});
const SEED=theme=>"(()=>{localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_whatsnew101','1');localStorage.setItem('lamp_move_seen','1');localStorage.setItem('lamp_v181_cleared','1');localStorage.setItem('lamp_lang','en');localStorage.setItem('lamp_lang_device','en');localStorage.setItem('lamp_profiles',JSON.stringify({cur:'p1',list:[{id:'p1',name:'Reader 1',band:'k',av:'fox'}]}));localStorage.setItem('lamp_look',JSON.stringify({theme:'"+theme+"'}));})()";
function objAfter(src,marker){const a=src.indexOf(marker)+marker.length;let d=0,k=a,q=null;for(;k<src.length;k++){const ch=src[k];if(q){if(ch==='\\')k++;else if(ch===q)q=null;continue}if(ch==='"'||ch==="'"){q=ch;continue}if(ch==='{')d++;else if(ch==='}'){d--;if(d===0){k++;break}}}return new Function('return '+src.slice(a,k))();}
const FIGS=objAfter(fs.readFileSync(path.join(ROOT,'v111.js'),'utf8'),'const FIGS111=');
const CJ=JSON.parse(fs.readFileSync(path.join(ROOT,'sky/constellations.min.json'),'utf8'));
const MAGS={};IDS.forEach(id=>{if(FIGS[id]&&FIGS[id].stars)MAGS[id]=FIGS[id].stars.map(s=>+s[2]);else{const c=CJ.c.find(c=>(c.i||'noc').toLowerCase()===id);MAGS[id]=c?c.q.map(s=>+s[2]):null}});
let browser;const outside=[];
async function open(W,theme,opts){
 opts=opts||{};
 const ctx=await browser.newContext({viewport:{width:W,height:W<700?844:900},serviceWorkers:'block',hasTouch:W<700,isMobile:W<700,reducedMotion:opts.reduce?'reduce':'no-preference'});
 await ctx.route(u=>{try{const x=new URL(u);const b=x.protocol.startsWith('http')&&x.hostname!=='127.0.0.1'&&x.hostname!=='localhost';if(b)outside.push(u);return b}catch(e){return false}},r=>r.abort());
 await ctx.addInitScript(SEED(theme));
 const p=await ctx.newPage();const st={errs:[],cons:[],missing:[]};
 p.on('pageerror',e=>st.errs.push(String(e).slice(0,200)));
 p.on('console',m=>{if(m.type()==='error')st.cons.push(m.text().slice(0,200))});
 p.on('response',r=>{if(r.status()>=400)st.missing.push(r.status()+' '+r.url())});
 await p.goto(BASE+'/index.html');await p.waitForFunction(()=>typeof show==='function'&&window.ns211Moon,{timeout:30000});await p.waitForTimeout(1200);
 await p.evaluate(()=>show('lookup'));await p.waitForSelector('#lookup [data-ns211-sky]',{timeout:15000});await p.waitForTimeout(900);
 return {ctx,p,st};
}
/* ---- in-page helpers (strings so they run in the page) ---- */
const SKY_STATS=(MAGS)=>{
 const sky=document.querySelector('#lookup [data-ns211-sky]');const btns=[...sky.querySelectorAll('.ns211-star')];
 const rOf=m=>{const t=Math.max(0,Math.min(1,(4.6-m)/6.1));return 0.8+2.6*Math.pow(t,1.25)};
 const bad=[],mags={},res={ids:btns.map(b=>b.dataset.ns211Star),n:btns.length,undecorated:[],coin:0,ring:0,lines:0,groups:0,cores:0,halos:0,haloReach:[],haloSmall:[],coreSize:[],magMismatch:[],tiers:{a:0,m:0,d:0},tints:{gold:0,cool:0,amber:0},tooBig:[],faint:[]};
 btns.forEach(b=>{
  const id=b.dataset.ns211Star,svg=b.querySelector('svg'),g=svg&&svg.querySelector('g.starTrace111');
  const stars=g?[...g.querySelectorAll('.ns-stars > g.starDot111')]:[];
  if(!g||!stars.length||!g.querySelector('.ns-stars')){res.undecorated.push(id);return}
  if(g.querySelector('rect.ns-coin'))res.coin++;if(svg.querySelector(':scope > circle.ns-ring'))res.ring++;
  if(g.querySelector('g.ns-lines path.starLine111'))res.lines++;
  if(g.querySelectorAll(':scope > circle.starDot111').length)bad.push('plain dots left in '+id);
  const rows=MAGS[id]||null; // magnitudes from the data files, read in node, not from the table in night-sky-v211.js
  if(!rows||rows.length!==stars.length){res.magMismatch.push(id+':'+(rows?rows.length:'nodata')+'/'+stars.length)}
  const pts=stars.map(s=>{const c=s.querySelector('.ns-core');return {x:+c.getAttribute('cx'),y:+c.getAttribute('cy'),r:+c.getAttribute('r'),op:+c.getAttribute('opacity'),halo:s.querySelector('.ns-halo'),cls:s.getAttribute('class')}});
  res.groups+=stars.length;
  stars.forEach((s,k)=>{
   const c=pts[k];res.cores++;
   if(rows&&rows.length===stars.length&&Math.abs(c.r-rOf(rows[k]))>0.011)res.magMismatch.push(id+'#'+k+' r '+c.r+' vs '+rOf(rows[k]).toFixed(2));
   if(c.r<0.79||c.r>3.41)res.tooBig.push(id+'#'+k+' r='+c.r);
   if(c.op<0.59)res.faint.push(id+'#'+k+' op='+c.op);
   res.coreSize.push(c.r);
   if(/ns-a\b/.test(c.cls))res.tiers.a++;else if(/ns-m\b/.test(c.cls))res.tiers.m++;else if(/ns-d\b/.test(c.cls))res.tiers.d++;
   if(/ns-t-gold/.test(c.cls))res.tints.gold++;if(/ns-t-cool/.test(c.cls))res.tints.cool++;if(/ns-t-amber/.test(c.cls))res.tints.amber++;
   if(c.halo){res.halos++;const hr=+c.halo.getAttribute('r');
    let slack=1e9;pts.forEach((o,j)=>{if(j===k)return;const d=Math.hypot(o.x-c.x,o.y-c.y);slack=Math.min(slack,d-o.r-hr)});
    if(slack<0.49)res.haloReach.push(id+'#'+k+' slack '+slack.toFixed(2));
    if(hr<1.2*c.r-0.01)res.haloSmall.push(id+'#'+k);
    if(c.halo.getAttribute('fill')!=='url(#nsHalo211)')bad.push('halo fill '+id)}
  });
 });
 res.bad=bad;res.defs=!!document.querySelector('#nsHalo211');
 return res;
};
const MOTION=()=>{
 const sky=document.querySelector('#lookup [data-ns211-sky]');const btns=[...sky.querySelectorAll('.ns211-star')];
 const cs=e=>getComputedStyle(e);
 const names={};btns.forEach(b=>{const n=cs(b.querySelector('svg')).animationName;names[n]=(names[n]||0)+1});
 const star=sky.querySelector('.ns-stars > g.ns-a')||sky.querySelector('.ns-stars > g');
 const dim=sky.querySelector('.ns-stars > g.ns-d');
 return {svgAnims:names,starAnim:cs(star).animationName,dimAnim:dim?cs(dim).animationName:'none',lineAnim:cs(sky.querySelector('.ns-lines')).animationName,
  willChange:cs(btns[0].querySelector('svg')).willChange,durs:[...new Set(btns.map(b=>cs(b.querySelector('svg')).animationDuration))],
  coinOp:cs(sky.querySelector('.ns-coin')).fillOpacity,ringStroke:cs(sky.querySelector('.ns-ring')).strokeOpacity,reduceAttr:sky.getAttribute('data-ns211-reduce')};
};
async function sampleFloat(p){
 return p.evaluate(async()=>{
  const sky=document.querySelector('#lookup [data-ns211-sky]');sky.scrollIntoView({block:'center'});await new Promise(r=>setTimeout(r,200));
  const btns=[...sky.querySelectorAll('.ns211-star')];const pick=[0,1,2,3,4,5].map(i=>btns[i]);
  const rec=pick.map(()=>({b:[],s:[]}));
  for(let t=0;t<14;t++){
   pick.forEach((b,i)=>{const br=b.getBoundingClientRect(),sr=b.querySelector('svg').getBoundingClientRect();rec[i].b.push([br.left,br.top,br.width,br.height]);rec[i].s.push([sr.left-br.left,sr.top-br.top])});
   await new Promise(r=>setTimeout(r,330));
  }
  return rec.map(r=>{
   const bmove=Math.max(...[0,1,2,3].map(k=>Math.max(...r.b.map(x=>x[k]))-Math.min(...r.b.map(x=>x[k]))));
   const sx=r.s.map(x=>x[0]),sy=r.s.map(x=>x[1]);
   return {bmove,sx:Math.max(...sx)-Math.min(...sx),sy:Math.max(...sy)-Math.min(...sy),maxAbs:Math.max(...sx.map(Math.abs),...sy.map(Math.abs))};
  });
 });
}
const MOON_PAGE=async(p,dates,sizes)=>{ /* rasterise moonSVG for each case and measure what is lit */
 return p.evaluate(async(cases)=>{
  const M=window.ns211Moon;const out=[];
  for(const c of cases){
   const date=new Date(c.ms);const g=M.moonSVG(date,c.south,3.4);
   const doc=new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg">'+g+'</svg>','image/svg+xml');
   const perr=!!doc.querySelector('parsererror');
   const path=doc.querySelector('path');const dattr=path?path.getAttribute('d'):'';
   const nums=(dattr.match(/-?\d+(\.\d+)?(e-?\d+)?/g)||[]).map(Number);
   const finite=nums.every(isFinite)&&!/NaN|undefined|Infinity/.test(g);
   const hasTr=/<g transform="translate\(88 6\)">/.test(g);
   const circles=doc.querySelectorAll('circle').length;
   const S=200;const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+S+'" height="'+S+'" viewBox="-4 -4 8 8"><rect x="-4" y="-4" width="8" height="8" fill="#0d1226"/>'+g.replace('<g transform="translate(88 6)">','<g>')+'</svg>';
   const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await img.decode();
   const cv=document.createElement('canvas');cv.width=cv.height=S;const x=cv.getContext('2d');x.drawImage(img,0,0);const d=x.getImageData(0,0,S,S).data;
   let disk=0,lit=0,litL=0,litR=0,diskL=0,diskR=0;const sc=S/8,cx=S/2,cy=S/2,R=3.4*sc*0.94;
   for(let yy=0;yy<S;yy++)for(let xx=0;xx<S;xx++){const dx=xx-cx,dy=yy-cy;if(dx*dx+dy*dy>R*R)continue;disk++;const i=(yy*S+xx)*4;const isLit=d[i]>200&&d[i+1]>190&&d[i+2]>120;if(dx<0)diskL++;else diskR++;if(isLit){lit++;if(dx<0)litL++;else litR++}}
   out.push({tag:c.tag,south:c.south,p:M.moonPhase(date),perr,finite,hasTr,circles,hasPath:!!path,d:dattr,frac:lit/disk,fL:litL/Math.max(1,diskL),fR:litR/Math.max(1,diskR),svg:g});
  }
  return out;
 },dates);
};
(async()=>{
 browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const SYN=29.530588853,EPOCH=Date.UTC(2000,0,6,18,14,0);
 /* ---------- static ---------- */
 const sw=fs.readFileSync(path.join(ROOT,'sw.js'),'utf8');
 check('static: sw.js cache is lamplight-v204r85',/const C='lamplight-v204r85'/.test(sw));
 check('static: sw.js precaches look-up-motion-v1.css and keeps night-sky-v21 files',/'look-up-motion-v1\.css'/.test(sw)&&/'night-sky-v21\.css'/.test(sw)&&/'night-sky-v21\.js'/.test(sw)&&/'night-sky-v211\.js'/.test(sw));
 const offJ=JSON.parse(fs.readFileSync(path.join(ROOT,'offline.json'),'utf8')),offO=JSON.parse(fs.readFileSync(path.join(ROOT,'offline-opus.json'),'utf8'));
 check('static: offline.json and offline-opus.json each list 2560 files (r74 had 2558, plus look-up-motion-v1.css 6,280 B), no gates/ entry, offline.json under 20,971,520 B',offJ.files.length===2560&&offO.files.length===2560&&offJ.files.some(f=>f[0]==='look-up-motion-v1.css')&&offO.files.some(f=>f[0]==='look-up-motion-v1.css')&&![].concat(offJ.files,offO.files).some(f=>/^gates\//.test(f[0]))&&offJ.bytes<20971520,{j:offJ.files.length,o:offO.files.length,b:offJ.bytes});
 check('static: no gate file in sw.js and gen_offline.py skips gates/',!/gates\//.test(sw)&&/top in \('tools','gates','_archive'\)/.test(fs.readFileSync(path.join(ROOT,'tools/gen_offline.py'),'utf8')));
  const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
 check('static: index.html links look-up-motion-v1.css once, after night-sky-v21.css',html.split('look-up-motion-v1.css').length===2&&html.indexOf('night-sky-v21.css')<html.indexOf('look-up-motion-v1.css'));
 const js=fs.readFileSync(path.join(ROOT,'night-sky-v211.js'),'utf8');
 check('static: layout POS has 42 entries minus the 4 the star cleanup removes = 38 bubbles, no cha, no aps',IDS_ALL.length===42&&IDS.length===38&&IDS_ALL.indexOf('cha')<0&&IDS_ALL.indexOf('aps')<0,IDS.length);
 check('static: night-sky-v211.js has no outside URL, fetch, XHR, storage, Math.imul or ES6 syntax',!/https?:\/\//.test(js.replace(/http:\/\/www\.w3\.org\/2000\/svg/g,''))&&!/\bfetch\s*\(|XMLHttpRequest|localStorage|sessionStorage|Math\.imul|=>|\blet\s|\bconst\s|`|\.\.\./.test(js.replace(/\/\*[\s\S]*?\*\//g,'')));
 const css=fs.readFileSync(path.join(ROOT,'look-up-motion-v1.css'),'utf8');
 check('static: look-up-motion-v1.css has Studio notes, translate3d float, reduced-motion guard, no url() or @import',/BUILDER NOTES/.test(css)&&/translate3d/.test(css)&&/prefers-reduced-motion: no-preference/.test(css)&&!/url\(|@import/.test(css.replace(/\/\*[\s\S]*?\*\//g,'')));
 /* ---------- moon, all 8 phases x 2 hemispheres + today ---------- */
 {
  const {ctx,p,st}=await open(390,'warm');
  const targets=[['New Moon',0],['Waxing Crescent',0.125],['First Quarter',0.25],['Waxing Gibbous',0.375],['Full Moon',0.5],['Waning Gibbous',0.625],['Last Quarter',0.75],['Waning Crescent',0.875]];
  const cases=[];
  targets.forEach(t=>[false,true].forEach(s=>cases.push({tag:t[0],south:s,ms:Math.round(EPOCH+(t[1]*SYN+SYN*3)*86400000)})));
  const todayMs=Date.now();
  cases.push({tag:'today live',south:false,ms:todayMs});cases.push({tag:'today live',south:true,ms:todayMs});
  cases.push({tag:'Dec 19 2026 20:00 UTC',south:false,ms:Date.UTC(2026,11,19,20,0)});cases.push({tag:'Dec 19 2026 20:00 UTC',south:true,ms:Date.UTC(2026,11,19,20,0)});
  cases.push({tag:'real full moon 2026-12-24',south:false,ms:Date.UTC(2026,11,24,0,28)});cases.push({tag:'real new moon 2026-12-09',south:false,ms:Date.UTC(2026,11,9,23,52)});
  const res=await MOON_PAGE(p,cases);
  const nPhases=await p.evaluate(()=>window.ns211Moon.names.length);
  check('moon: phase name list has 8 English names',nPhases===8);
  const wants=res.slice(0,16);
  wants.forEach((r,i)=>{
   const t=targets[Math.floor(i/2)],pp=t[1],k=(1-Math.cos(2*Math.PI*pp))/2,tag=r.tag+(r.south?' (S)':' (N)');
   check('moon '+tag+': valid SVG, finite numbers, translate(88 6)',!r.perr&&r.finite&&r.hasTr,{perr:r.perr,finite:r.finite});
   check('moon '+tag+': phase fraction matches the target',Math.abs(r.p-pp)<0.002||(pp===0&&(r.p<0.002||r.p>0.998)),r.p);
   check('moon '+tag+': lit area is about '+(k*100).toFixed(0)+'%',Math.abs(r.frac-k)<0.05,{frac:+r.frac.toFixed(3),k:+k.toFixed(3)});
   if(r.tag==='New Moon'){check('moon '+tag+': earthshine only (dark disk, no lit path)',!r.hasPath&&r.frac<0.01&&r.circles===1,{circles:r.circles,frac:r.frac})}
   else if(r.tag==='Full Moon'){check('moon '+tag+': fully lit disk (2 circles, no path)',!r.hasPath&&r.frac>0.97&&r.circles===2,{circles:r.circles,frac:r.frac})}
   else {
    const waxing=pp<0.5,litRight=south=>south?!waxing:waxing;
    const wantRight=litRight(r.south);
    check('moon '+tag+': lit on the '+(wantRight?'right':'left')+' side',wantRight?(r.fR>r.fL+0.15):(r.fL>r.fR+0.15),{fL:+r.fL.toFixed(2),fR:+r.fR.toFixed(2)});
    if(r.tag.indexOf('Quarter')>=0)check('moon '+tag+': exact-quarter guard (straight terminator, no arc to rx~0)',/L0 -3\.4/.test(r.d)&&!/NaN/.test(r.d)&&Math.abs(r.frac-0.5)<0.04,r.d);
    else check('moon '+tag+': terminator arc present and finite',/A[\d.]+ 3\.4 0 0 [01] 0 -3\.4Z/.test(r.d),r.d);
   }
  });
  const td=res.slice(16);
  td.forEach(r=>{
   const tag=r.tag+(r.south?' (S)':' (N)');
   check('moon '+tag+': valid SVG',!r.perr&&r.finite&&r.hasTr,{p:+r.p.toFixed(3)});
  });
  const dec19=res[18],dec19s=res[19],fm=res[20],nm=res[21];
  check('moon Dec 19 2026: waxing gibbous (about 70% lit), lit on the right in the North',dec19.p>0.28&&dec19.p<0.45&&dec19.frac>0.55&&dec19.frac<0.85&&dec19.fR>dec19.fL+0.15,{p:+dec19.p.toFixed(3),frac:+dec19.frac.toFixed(2)});
  check('moon Dec 19 2026: flipped to the left in the South',dec19s.fL>dec19s.fR+0.15,{fL:dec19s.fL,fR:dec19s.fR});
  check('moon real full moon (Dec 24 2026 00:28 UTC) within 1.2 days of mean-model full, lit > 90%',Math.abs(fm.p-0.5)*SYN<1.2&&fm.frac>0.9,{p:fm.p,frac:fm.frac});
  check('moon real new moon (Dec 9 2026 23:52 UTC) within 1.2 days of mean-model new, lit < 10%',Math.min(nm.p,1-nm.p)*SYN<1.2&&nm.frac<0.1,{p:nm.p,frac:nm.frac});
  /* sweep: every day of a year renders valid finite SVG (no NaN at any phase) */
  const sweep=await p.evaluate(()=>{const M=window.ns211Moon;let bad=0,n=0;for(let d=0;d<400;d++){[false,true].forEach(s=>{const g=M.moonSVG(new Date(Date.UTC(2026,0,1)+d*86400000+7*3600000),s,3.4);n++;if(/NaN|undefined|Infinity/.test(g)||!/<g transform="translate\(88 6\)">.*<\/g>$/.test(g))bad++})}return {bad,n}});
  check('moon: 800 day/hemisphere renders (400 days x N/S) all finite and well formed',sweep.bad===0&&sweep.n===800,sweep);
  /* the moon in the live sky = today's phase, at translate(88 6), and flips for a Southern city */
  const live=await p.evaluate(()=>{const bg=document.querySelector('#lookup svg.ns211-bg');const g=bg.querySelector('g[transform="translate(88 6)"]');const exp=window.ns211Moon.moonSVG(new Date(),false,3.4);return {has:!!g,html:g?g.outerHTML.replace(/ xmlns="[^"]*"/g,''):'',exp,count:bg.querySelectorAll('g[transform="translate(88 6)"]').length}});
  check('live sky: exactly one moon group at translate(88 6) with the old crescent gone',live.has&&live.count===1&&live.html.indexOf('#0d1226')<0,{count:live.count});
  const NORM=s=>s.replace(/<(circle|path)([^>]*?)\/>/g,'<$1$2></$1>').replace(/\s+/g,' ');
  check('live sky: moon markup equals moonSVG(new Date(), north, 3.4) for today',NORM(live.html)===NORM(live.exp),{got:live.html.slice(0,80)});
  const south=await p.evaluate(async()=>{const old=window.skyCity112;window.skyCity112=function(){return {name:'Test South',lat:-33.9,lon:151.2,i:0}};try{show('home');await new Promise(r=>setTimeout(r,150));show('lookup');await new Promise(r=>setTimeout(r,700));const g=document.querySelector('#lookup svg.ns211-bg g[transform="translate(88 6)"]');return {html:g?g.outerHTML.replace(/ xmlns="[^"]*"/g,''):'',exp:window.ns211Moon.moonSVG(new Date(),true,3.4),north:window.ns211Moon.moonSVG(new Date(),false,3.4)}}finally{window.skyCity112=old}});
  check('live sky: a Southern city (lat < 0) draws the flipped moon',NORM(south.html)===NORM(south.exp)&&south.exp!==south.north);
  await p.evaluate(()=>{show('home');show('lookup')});
  check('moon page: 0 page errors, 0 console errors, 0 404s',st.errs.length===0&&st.cons.length===0&&st.missing.length===0,{e:st.errs,c:st.cons,m:st.missing});
  if(OUT)fs.writeFileSync(path.join(OUT,'moon-results.json'),JSON.stringify(res.map(r=>({tag:r.tag,south:r.south,p:+r.p.toFixed(4),frac:+r.frac.toFixed(3),fL:+r.fL.toFixed(2),fR:+r.fR.toFixed(2),d:r.d,circles:r.circles})),null,1));
  await ctx.close();
 }
 /* ---------- sky: theme x width ---------- */
 const combos=[[390,'warm'],[390,'dark'],[390,'contrast'],[1280,'warm'],[1280,'dark'],[1280,'contrast']];
 for(const [W,th] of combos){
  const tag=th+' '+W+': ';
  const {ctx,p,st}=await open(W,th);
  const s=await p.evaluate(SKY_STATS,MAGS);
  check(tag+'Look Up draws 38 bubbles, same ids as the layout, no cha or aps',s.n===38&&JSON.stringify(s.ids.slice().sort())===JSON.stringify(IDS.slice().sort())&&s.ids.indexOf('cha')<0&&s.ids.indexOf('aps')<0,{n:s.n});
  check(tag+'every bubble is decorated (coin, ring, lines, stars groups)',s.undecorated.length===0&&s.coin===38&&s.ring===38&&s.lines===38,{undec:s.undecorated,coin:s.coin,ring:s.ring,lines:s.lines});
  check(tag+'369 star groups with a core each, no plain leftover dots',s.groups===369&&s.cores===369&&s.bad.length===0,{groups:s.groups,bad:s.bad});
  check(tag+'core sizes follow the real magnitude (0.8 to 3.4), none hollow or oversized',s.magMismatch.length===0&&s.tooBig.length===0&&s.faint.length===0,{mm:s.magMismatch.slice(0,4),big:s.tooBig.slice(0,3)});
  check(tag+'size spread is real: smallest <= 1.3 and largest >= 3.0',Math.min.apply(null,s.coreSize)<=1.3&&Math.max.apply(null,s.coreSize)>=3.0,{min:Math.min.apply(null,s.coreSize),max:Math.max.apply(null,s.coreSize)});
  check(tag+'soft halos present (>= 40) on bright stars, shared gradient defined',s.halos>=40&&s.defs,s.halos);
  check(tag+'no halo reaches a neighbouring star, none smaller than 1.2x its core',s.haloReach.length===0&&s.haloSmall.length===0,{reach:s.haloReach.slice(0,4),small:s.haloSmall.slice(0,4)});
  check(tag+'all 3 brightness tiers and all 3 tints appear',s.tiers.a>0&&s.tiers.m>0&&s.tiers.d>0&&s.tints.gold>0&&s.tints.cool>0&&s.tints.amber>0,{t:s.tiers,i:s.tints});
  const m=await p.evaluate(MOTION);
  check(tag+'svg float animations nsBobA, nsBobB and nsBobC are all in use on the bubbles',m.svgAnims.nsBobA>0&&m.svgAnims.nsBobB>0&&m.svgAnims.nsBobC>0&&Object.keys(m.svgAnims).length===3,m.svgAnims);
  check(tag+'float is 9.3 / 11.3 / 13.7 s and star twinkle + line shimmer run',m.durs.slice().sort().join()==='11.3s,13.7s,9.3s'&&m.starAnim!=='none'&&m.dimAnim!=='none'&&m.lineAnim==='nsLn',{durs:m.durs,star:m.starAnim,dim:m.dimAnim,line:m.lineAnim});
  check(tag+'softer ring and coin set by the new CSS',+m.ringStroke<=0.6&&+m.coinOp<=0.9,{ring:m.ringStroke,coin:m.coinOp});
  const fl=await sampleFloat(p);
  check(tag+'tap targets never move (button box identical for 4.6 s, 6 buttons)',fl.every(f=>f.bmove<0.01),fl.map(f=>f.bmove));
  check(tag+'inner svg floats gently: moves 0.3 to 4 px, never more than 2.3 px from rest',fl.every(f=>(f.sx>0.3||f.sy>0.3)&&f.sx<4&&f.sy<4&&f.maxAbs<=2.3),fl.map(f=>[+f.sx.toFixed(2),+f.sy.toFixed(2),+f.maxAbs.toFixed(2)]));
  /* tap still opens the Star Friend page and Back returns */
  await p.locator('[data-ns211-star="uma"]').click();await p.waitForSelector('#lookup [data-starpage="uma"]',{timeout:5000}).catch(()=>{});
  check(tag+'tapping a moving bubble still opens its Star Friend page',await p.evaluate(()=>!!document.querySelector('#lookup [data-starpage="uma"]')));
  await p.locator('#lookup .luStar111 button').first().click();await p.waitForTimeout(800);
  check(tag+'Back returns to the decorated sky',await p.evaluate(()=>!!document.querySelector('#lookup [data-ns211-sky] .ns-stars')));
  const sw2=await p.evaluate(()=>({sw:document.documentElement.scrollWidth,iw:window.innerWidth,sky:document.querySelector('[data-ns211-sky]').getBoundingClientRect().width}));
  check(tag+'0 sideways scroll',sw2.sw<=sw2.iw+1,sw2);
  const mp=await p.evaluate(()=>{const sky=document.querySelector('#lookup [data-ns211-sky]');const r=sky.getBoundingClientRect(),g=sky.querySelector('svg.ns211-bg g[transform="translate(88 6)"]').getBoundingClientRect();return {cx:(g.left+g.width/2-r.left)/r.width*100,cy:(g.top+g.height/2-r.top)/r.height*150,w:g.width/r.width*100}});
  check(tag+'moon sits at (88, 6) of the sky and is about 6.8 units wide',Math.abs(mp.cx-88)<0.6&&Math.abs(mp.cy-6)<0.6&&mp.w>6.3&&mp.w<7.3,mp);
  check(tag+'0 page errors, 0 console errors, 0 404s',st.errs.length===0&&st.cons.length===0&&st.missing.length===0,{e:st.errs,c:st.cons,m:st.missing});
  if(OUT&&th==='warm'){
   await p.evaluate(()=>{show('home');show('lookup')});await p.waitForTimeout(1200);
   const sky=p.locator('#lookup [data-ns211-sky]');await sky.scrollIntoViewIfNeeded();await p.waitForTimeout(400);
   await sky.screenshot({path:path.join(OUT,'look-up-map-'+(W<700?'phone':'desktop')+'.png')});
   await p.screenshot({path:path.join(OUT,'look-up-page-'+(W<700?'phone':'desktop')+'.png')});
   const mb=await p.evaluate(()=>{const g=document.querySelector('#lookup svg.ns211-bg g[transform="translate(88 6)"]').getBoundingClientRect();return [g.left-14,g.top-14,g.width+28,g.height+28]});
   await p.screenshot({path:path.join(OUT,'moon-zoom-'+(W<700?'phone':'desktop')+'.png'),clip:{x:Math.max(0,mb[0]),y:Math.max(0,mb[1]),width:mb[2],height:mb[3]}});
  }
  await ctx.close();
 }
 /* ---------- reduced motion ---------- */
 for(const W of [390,1280]){
  const tag='reduce-motion '+W+': ';
  const {ctx,p,st}=await open(W,'warm',{reduce:true});
  const m=await p.evaluate(MOTION);
  check(tag+'OS prefers-reduced-motion: no float, no twinkle, no shimmer',Object.keys(m.svgAnims).join()==='none'&&m.starAnim==='none'&&m.dimAnim==='none'&&m.lineAnim==='none',m);
  const fl=await sampleFloat(p);
  check(tag+'bubbles do not move at all',fl.every(f=>f.bmove<0.01&&f.sx<0.01&&f.sy<0.01),fl.map(f=>[f.sx,f.sy]));
  const s=await p.evaluate(SKY_STATS,MAGS);
  check(tag+'starlight still drawn (369 stars, halos, 38 bubbles), only the motion is off',s.n===38&&s.groups===369&&s.halos>=40);
  check(tag+'0 page errors, 0 console errors, 0 404s',st.errs.length===0&&st.cons.length===0&&st.missing.length===0,{e:st.errs,c:st.cons,m:st.missing});
  await ctx.close();
 }
 {
  const {ctx,p}=await open(390,'warm');
  const m=await p.evaluate(async()=>{const old=window.skyReduce112;window.skyReduce112=function(){return true};try{show('home');await new Promise(r=>setTimeout(r,150));show('lookup');await new Promise(r=>setTimeout(r,800));const sky=document.querySelector('[data-ns211-sky]');const b=sky.querySelector('.ns211-star svg'),s=sky.querySelector('.ns-stars > g');return {attr:sky.getAttribute('data-ns211-reduce'),svg:getComputedStyle(b).animationName,star:getComputedStyle(s).animationName,line:getComputedStyle(sky.querySelector('.ns-lines')).animationName}}finally{window.skyReduce112=old}});
  check("in-app Reduce motion stops the float, twinkle and line shimmer",m.attr==='1'&&m.svg==='none'&&m.star==='none'&&m.line==='none',m);
  await ctx.close();
 }
 check('0 outside requests across the whole gate',outside.length===0,outside);
 await browser.close();
 console.log('\nlookup-moon-v220: '+pass+' passed, '+fail+' failed');
 if(pass+fail<MIN){console.log('FAIL: only '+(pass+fail)+' checks ran, minimum '+MIN);process.exit(2)}
 process.exit(fail?1:0);
})().catch(e=>{console.error('GATE CRASH',e);process.exit(3)});

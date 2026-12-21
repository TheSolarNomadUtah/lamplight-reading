#!/usr/bin/env node
/* Gate: duck-profile-v223.js (r93). The Picture word Duck (300x300 card + 100x100 artInner63 icon) keeps the live body/head/wing and the exact small live beak
   (M60 125 Q30 130 40 145 Q60 150 75 140Z), swaps the stamped front-facing ART.face for ONE side-profile sparkle eye (#3b2416) + a rosy cheek (#ff8a9a),
   and the Fish card + Fish icon keep their face untouched (identical to the reference/live markup).
   Warm+dark x phone 390x844 + desktop 1280x800 x EN+ES: 0 console/page errors, 0 outside requests, 0 HTTP >= 400.
   Usage: DK_BASE=http://127.0.0.1:PORT [DK_REF=http://127.0.0.1:PORT_of_live_d288678] [DK_MIN_CHECKS=n] node gates/duck-profile-v223.js
   Unique env names DK_*. Fails below DK_MIN_CHECKS (default 100). Expected: PASS on r93, FAIL on live d288678. Gate file stays out of manifests/precache. */
const {chromium}=require(process.env.DK_PW||'/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core');
const BASE=process.env.DK_BASE||'http://127.0.0.1:8941',REF=process.env.DK_REF||'',MINC=+(process.env.DK_MIN_CHECKS||100);
const BEAK='<path d="M60 125 Q30 130 40 145 Q60 150 75 140Z" fill="#ff8a2a"/>';
const VW=[[390,844],[1280,800]],TH=['warm','dark'],LG=['en','es'];
let pass=0,fail=0;const fails=[];
function check(name,ok,detail){if(ok)pass++;else{fail++;fails.push(name);console.log('FAIL',name,detail!==undefined?JSON.stringify(detail).slice(0,300):'')}}
const allErr=[],allOut=[],allBad=[];let browser;
function seed(theme,lang){return "(()=>{try{localStorage.setItem('o191','1');localStorage.setItem('lamp_whatsnew101','1');localStorage.setItem('lamp_v181_cleared','1');localStorage.setItem('lamp_look',JSON.stringify({theme:'"+theme+"'}));localStorage.setItem('lamp_theme','"+theme+"');localStorage.setItem('lamp_lang_device','"+lang+"');}catch(e){}})()"}
async function open(base,vw,theme,lang){
 const ctx=await browser.newContext({viewport:{width:vw[0],height:vw[1]},hasTouch:vw[0]<700,serviceWorkers:'block',locale:lang==='es'?'es-ES':'en-US'});
 const tag=vw[0]+'-'+theme+'-'+lang+'@'+base.split(':').pop();
 await ctx.route(u=>{try{const x=new URL(u);const b=x.protocol.startsWith('http')&&x.hostname!=='127.0.0.1';if(b)allOut.push(tag+' '+u);return b}catch(e){return false}},r=>r.abort());
 await ctx.addInitScript(seed(theme,lang));
 const p=await ctx.newPage();
 p.on('pageerror',e=>allErr.push(tag+': '+String(e).slice(0,200)));
 p.on('console',m=>{if(m.type()==='error')allErr.push(tag+' console: '+m.text().slice(0,200))});
 p.on('response',r=>{if(r.status()>=400)allBad.push(tag+' '+r.status()+' '+r.url())});
 await p.goto(base+'/index.html');
 await p.waitForFunction(()=>typeof show==='function'&&typeof artInner63==='function',{timeout:60000});
 await p.waitForTimeout(2500);
 return {ctx,p,tag};
}
const READ=`(async()=>{
 const out={};
 document.querySelectorAll('dialog[open]').forEach(d=>d.close&&d.close());
 for(const [k,i] of [['duck',5],['fish',2]]){
  CD={deck:'animals',i:i};show('cards');await new Promise(r=>setTimeout(r,1500));
  const s=document.querySelector('#cards svg.cardart');
  const g=s?s.querySelector('g, ellipse'):null;
  out[k+'Card']=s?s.innerHTML.replace(/id="[^"]*"/g,'').replace(/url\\(#[^)]*\\)/g,'').replace(/><\\/(path|ellipse|circle|rect)>/g,'/>'):'';
  out[k+'Word']=(document.querySelector('#cards .wcard')||{}).textContent||'';
  const r=s?s.getBoundingClientRect():{width:0,height:0};out[k+'Box']=[Math.round(r.width),Math.round(r.height)];
  out[k+'Icon']=artInner63(k);
 }
 out.deckCards=CARDS.filter(c=>c[1]==='duck'||c[1]==='fish').map(c=>c[0]+':'+c[1]);
 out.faceWrap=typeof ART.face==='function';
 return out})()`;
const count=(s,t)=>s.split(t).length-1;
function duckChecks(tag,s,what){
 check(tag+': '+what+' has the exact small live beak (M60 125)',s.includes(BEAK),s.slice(0,0));
 check(tag+': '+what+' has exactly one profile eye ellipse (#3b2416)',count(s,'fill="#3b2416"')===1,count(s,'fill="#3b2416"'));
 check(tag+': '+what+' eye sparkle highlights (2 white circles)',count(s,'<circle cx="101" cy="101" r="3" fill="#fff"/>')===1&&count(s,'<circle cx="95" cy="110" r="1.5" fill="#fff" opacity=".8"/>')===1);
 check(tag+': '+what+' has the rosy cheek (#ff8a9a)',count(s,'fill="#ff8a9a"')===1,count(s,'fill="#ff8a9a"'));
 check(tag+': '+what+' has no stamped front-facing ART.face (data-face63)',!s.includes('data-face63'));
 check(tag+': '+what+' keeps live body ellipse, head circle and wing arc',s.includes('<ellipse cx="160" cy="200" rx="100" ry="60"')&&s.includes('<circle cx="120" cy="120" r="60"')&&s.includes('M180 190 Q220 160 250 190'));
 check(tag+': '+what+' has no big bill, nostril, ripples or tuft',!s.includes('#e0701a')&&!s.includes('#7fb8d6')&&!s.includes('#8a3f10'));
}
async function pageChecks(base,vw,theme,lang,ref){
 const S=await open(base,vw,theme,lang),tag=S.tag;
 const d=await S.p.evaluate(READ);
 check(tag+': Duck deck card exists (d-uuu-ck or its breakdown)',d.duckCard.length>200&&/duck|pato/.test(d.duckWord),d.duckWord);
 check(tag+': Duck card svg renders at a real size',d.duckBox[0]>100&&d.duckBox[1]>100,d.duckBox);
 duckChecks(tag,d.duckCard,'Duck card');
 duckChecks(tag,d.duckIcon,'artInner63(duck)');
 check(tag+': Fish card keeps its face (data-face63 present, no profile eye)',d.fishCard.includes('data-face63')&&!d.fishCard.includes('fill="#3b2416"/><circle cx="101"'));
 check(tag+': Fish icon keeps its face (data-face63 present, no profile eye)',d.fishIcon.includes('data-face63')&&!d.fishIcon.includes('cx="98" cy="106"'));
 if(ref){
  const R=await open(ref,vw,theme,lang);const rd=await R.p.evaluate(READ);
  check(tag+': Fish card markup identical to live reference',d.fishCard===rd.fishCard);
  check(tag+': Fish icon markup identical to live reference',d.fishIcon===rd.fishIcon);
  await R.ctx.close();
 }
 await S.ctx.close();
}
(async()=>{
 browser=await chromium.launch({executablePath:process.env.DK_CHROME||'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 for(const vw of VW)for(const th of TH)for(const lg of LG)await pageChecks(BASE,vw,th,lg,REF);
 await browser.close();
 check('0 console/page errors',allErr.length===0,allErr.slice(0,5));
 check('0 outside requests',allOut.length===0,allOut.slice(0,5));
 check('0 HTTP >= 400',allBad.length===0,allBad.slice(0,5));
 const total=pass+fail;
 console.log('duck-profile-v223: '+pass+'/'+total+' passed, '+fail+' failed (min checks '+MINC+')');
 if(total<MINC){console.log('FAIL: fewer than the minimum '+MINC+' checks ran');process.exit(1)}
 process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(1)});

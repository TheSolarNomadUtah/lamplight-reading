#!/usr/bin/env node
/* gates/star-cleanup-v212.js : star cleanup r46 gate (Owl removed too); updated r77 housekeeping: 38 star friends (cha and aps cut in r69), cache name checked by pattern; r84: credits and licenses are read from the Grown-ups 'Credits & licenses' panel (r80 merge).
   Ignacio, Dec 16 2026: remove the HYG credit block from every star friend page; accuracy; remove 2-star friends;
   Tonight's animals chips unreadable in dark; the sea-turtle story's star friend list.
   usage: SC212_BASE=http://127.0.0.1:8812 node gates/star-cleanup-v212.js
   env (unique names): SC212_BASE (local server only), SC212_MIN (minimum checks, default 140; full run is 152 (r46 adds the Owl checks)), SC212_OUT (json results dir)
   Fails when fewer checks than SC212_MIN ran. Must FAIL on base 58f52d0 (r43).
   1 credit block absent on every kept star friend page (EN + ES), Cache County visibility lines kept.
   2 credits block exists once on Grown-ups, in the Seed card, with HYG v4.4, Astronomy Nexus, CC BY-SA 4.0 + license URL,
     year 2000, Stellarium modern, Professor Pi's Sky Tonight table, no online fetching; "Read the licenses" still points to LICENSE-CONTENT.txt (200).
   3 removed friends (cmi, cvn, vul) not on the night sky, the Star friends tiles, the sea-turtle story list, Tonight's animals,
     and luStarOpen111('cmi'/'cvn'/'vul') does not open their page.
   4 no reachable star friend has fewer than 3 stars.
   5 Owl: reports the figure; the Owl has no real line data, so it is proposed for removal (reported, not asserted complete).
   6 no 404s / page errors / outside requests while visiting star pages and Grown-ups.
   7 contrast from real pixels >= 4.5:1 on the credits block, every Tonight's animals chip (incl. a pressed one), and the
     sea-turtle story star list labels, warm/dark x 390/1024/1280.
   8 reload with an old save that names a removed friend (lamp_sky_diary112 note, lamp_friends101) loses nothing. */
const {chromium}=require('playwright-core');
const fs=require('fs'),path=require('path');
const {spawnSync}=require('child_process');
const BASE=process.env.SC212_BASE||'http://127.0.0.1:8812';
const MIN=+(process.env.SC212_MIN||140);
const OUT=process.env.SC212_OUT||'/workspace/star-cleanup/out/gate';
const SAMPLE='/workspace/audit-v187/c9-sample.py';
fs.mkdirSync(OUT,{recursive:true});
let pass=0,fail=0;const results=[];
function check(name,ok,info){if(ok)pass++;else fail++;results.push({name,ok:!!ok,info:info===undefined?'':info});console.log((ok?'PASS ':'FAIL ')+name+(info===undefined?'':' '+JSON.stringify(info).slice(0,300)))}
const REMOVED=['cmi','cvn','vul','noc'];
const REMOVED_NAMES=/Canis Minor|Canes Venatici|Vulpecula|Can Menor|Perros de caza|Zorrita|Noctua|Owl|búho/;
const OWLRE=/Noctua|\bOwl\b|búho/i;

async function open(b,W,look,lang,extra){
 const ctx=await b.newContext({viewport:{width:W,height:W<700?844:900},serviceWorkers:'block'});
 const outside=[];
 await ctx.route(u=>{try{const x=new URL(u);const o=x.protocol.startsWith('http')&&x.hostname!=='127.0.0.1'&&x.hostname!=='localhost';if(o)outside.push(u);return o}catch(e){return false}},r=>r.abort());
 await ctx.addInitScript("try{if(!localStorage.getItem('sc212_seeded')){localStorage.setItem('sc212_seeded','1');localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_whatsnew101','1');localStorage.setItem('lamp_lang_device','"+lang+"');localStorage.setItem('lamp_lang','"+lang+"');localStorage.setItem('lamp_look',JSON.stringify({theme:'"+look+"',fs:1,lh:1.6,ff:'serif'}));"+(extra||'')+"}}catch(e){}");
 const p=await ctx.newPage();const bad=[];
 p.on('pageerror',e=>bad.push('ERR '+e));
 p.on('response',r=>{if(r.status()>=400)bad.push(r.status()+' '+r.url())});
 await p.goto(BASE+'/index.html');await p.waitForFunction(()=>typeof show==='function'&&typeof luStarOpen111==='function',{timeout:30000});await p.waitForTimeout(1800);
 return {ctx,p,bad,outside};
}
/* r84: since r80 (Grown-ups / Help merge) the credits and licenses live in the collapsible 'Credits & licenses' panel (#gh217CreditsPanel, button [data-gh217-credits-btn]) on Grown-ups. Open it like a grown-up would, and fail if it does not open. */
async function openCredits(p){
 await p.evaluate(()=>{const b=document.querySelector('#adults [data-gh217-credits-btn]');const panel=document.getElementById('gh217CreditsPanel');if(b&&panel&&panel.hidden)b.click()});
 await p.waitForTimeout(500);
 return p.evaluate(()=>{const b=document.querySelector('#adults [data-gh217-credits-btn]');const panel=document.getElementById('gh217CreditsPanel');return {btn:!!b,expanded:b?b.getAttribute('aria-expanded'):null,open:!!panel&&!panel.hidden}});
}
async function starIds(p){
 await p.evaluate(()=>show('lookup'));await p.waitForTimeout(1500);
 return p.evaluate(()=>[...document.querySelectorAll('#lookup [data-ns211-star]')].map(e=>e.getAttribute('data-ns211-star')));
}

/* pixel contrast helpers (same collector idea as gates/c9-privacy-v211.js) */
async function boxesOf(p,sel,meta){
 return p.evaluate(({sel,meta})=>{
  const out=[];let i=0;
  document.querySelectorAll(sel).forEach(root=>{
   const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null);let n;
   while((n=w.nextNode())){
    const t=String(n.nodeValue||'').replace(/\s+/g,' ').trim();if(!t)continue;
    const el=n.parentElement;if(!el)continue;const cs=getComputedStyle(el);
    if(cs.display==='none'||cs.visibility==='hidden')continue;
    const r=document.createRange();r.selectNodeContents(n);
    [...r.getClientRects()].forEach(rc=>{if(rc.width<2||rc.height<2)return;if(rc.right<0||rc.left>innerWidth)return;
     out.push({id:meta+':'+(i++),text:t.slice(0,60),x:rc.left+scrollX,y:rc.top+scrollY,w:rc.width,h:rc.height,color:cs.color,fs:parseFloat(cs.fontSize)||16})});
   }
  });
  return out;
 },{sel,meta});
}
async function contrast(p,sel,meta){
 const boxes=await boxesOf(p,sel,meta);
 if(!boxes.length)return {n:0,fails:[],worst:null};
 await p.evaluate(()=>{let s=document.getElementById('sc212hide');if(!s){s=document.createElement('style');s.id='sc212hide';s.textContent='html.sc212hide,html.sc212hide *{-webkit-text-fill-color:transparent !important;color:transparent !important;text-shadow:none !important}';document.head.appendChild(s)}document.documentElement.classList.add('sc212hide')});
 await p.waitForTimeout(50);
 const png=path.join(OUT,'_scan.png');await p.screenshot({path:png,fullPage:true,animations:'disabled'});
 await p.evaluate(()=>document.documentElement.classList.remove('sc212hide'));
 const r=spawnSync('python3',[SAMPLE],{input:JSON.stringify({png,dpr:1,boxes}),encoding:'utf8',maxBuffer:20*1024*1024});
 if(r.status!==0)throw new Error('c9-sample failed '+(r.stderr||r.stdout));
 const res=JSON.parse(r.stdout).results||[];
 const fails=res.filter(x=>!x.ok||(x.ratio!=null&&x.ratio<4.5));
 const worst=res.slice().sort((a,b)=>(a.ratio||99)-(b.ratio||99))[0];
 return {n:res.length,fails:fails.map(f=>({text:f.text,ratio:f.ratio})),worst:worst?{text:worst.text,ratio:worst.ratio}:null};
}

async function content(b){
 for(const lang of ['en','es']){
  const tag='390 dark '+lang+': ';
  const {ctx,p,bad,outside}=await open(b,390,'dark',lang);
  try{
   const ids=await starIds(p);
   check(tag+'night sky lists star friends',ids.length>=30,{n:ids.length});
   check(tag+'removed friends are not on the night sky',REMOVED.every(r=>ids.indexOf(r)<0),ids.filter(i=>REMOVED.indexOf(i)>=0));
   let creditLeft=[],visLost=[],few=[],pages=0;const counts={};
   for(const id of ids){
    await p.evaluate(id=>luStarOpen111(id),id);await p.waitForTimeout(350);
    const s=await p.evaluate(()=>{const lu=document.getElementById('lookup');const pg=lu.querySelector('[data-starpage]')||lu.querySelector('.luStar111');
     const fig=lu.querySelector('[data-starfig]');
     return {page:pg?pg.getAttribute('data-starpage'):null,text:pg?pg.innerText:'',dots:fig?fig.querySelectorAll('.starDot111, circle.starDot111, g.starDot111').length:0}});
    if(s.page!==id)continue;
    pages++;counts[id]=s.dots;
    if(/small copy of the HYG|copia pequeña de la base HYG|Fact source:|Fuente del hecho:/.test(s.text))creditLeft.push(id);
    if(!/Cache County|condado de Cache/.test(s.text))visLost.push(id);
    if(s.dots<3)few.push(id+':'+s.dots);
    check(tag+'star page '+id+': no HYG/Fact source credit block, visibility line kept, '+s.dots+' stars (>= 3)',!/small copy of the HYG|copia pequeña de la base HYG|Fact source:|Fuente del hecho:/.test(s.text)&&/Cache County|condado de Cache/.test(s.text)&&s.dots>=3);
   }
   check(tag+'every star friend page opened ('+pages+')',pages===ids.length&&pages>=30,{pages,ids:ids.length});
   check(tag+'credit block (HYG + Fact source) absent on every star friend page',pages>=30&&creditLeft.length===0,creditLeft);
   check(tag+'Cache County visibility lines kept on every star friend page',pages>=30&&visLost.length===0,visLost);
   check(tag+'no reachable star friend has fewer than 3 stars',pages>=30&&few.length===0,{few,counts});
   for(const r of REMOVED){
    await p.evaluate(()=>show('lookup'));await p.waitForTimeout(600);
    await p.evaluate(r=>luStarOpen111(r),r);await p.waitForTimeout(500);
    const pg=await p.evaluate(()=>{const e=document.querySelector('#lookup [data-starpage]');return e?e.getAttribute('data-starpage'):null});
    const txt=await p.evaluate(()=>document.getElementById('lookup').innerText);
    check(tag+'removed friend '+r+' cannot be opened',pg!==r&&!REMOVED_NAMES.test(txt.split('\n').slice(0,3).join(' ')),{pg});
   }
   /* star friends tiles on the list under the sea turtle story */
   await p.evaluate(()=>{try{luStarClose111()}catch(e){}try{luStoryClose101()}catch(e){}show('home')});await p.waitForTimeout(600);await p.evaluate(()=>{show('lookup')});await p.waitForTimeout(1000);await p.evaluate(()=>luStoryOpen101('seaturtle'));await p.waitForTimeout(1500);
   const storyOk=await p.evaluate(()=>/Sea turtles find their way|tortugas marinas/.test((document.querySelector('#lookup h2')||{}).innerText||''));
   const tiles=await p.evaluate(()=>[...document.querySelectorAll('#lookup .hubtile[onclick*="luStarOpen111"]')].map(e=>(e.getAttribute('onclick').match(/'([a-z]+)'/)||[])[1]));
   check(tag+'sea-turtle story still shows the star friends list',storyOk&&tiles.length>=30,{storyOk,n:tiles.length});
   check(tag+'no removed friend in the sea-turtle story star list',storyOk&&tiles.length>=30&&REMOVED.every(r=>tiles.indexOf(r)<0),tiles.filter(i=>REMOVED.indexOf(i)>=0));
   /* tonight's animals across several hours so every friend gets a chance to appear */
   await p.evaluate(()=>{show('lookup')});await p.waitForTimeout(800);await p.evaluate(()=>skyOpen112());await p.waitForTimeout(1800);
   const seen={};
   for(const h of [17,19,21,23,1,3,5]){
    await p.evaluate(h=>{const s=document.getElementById('skySlide112');if(!s)return;s.value=String(h<12?h+24:h);s.dispatchEvent(new Event('input',{bubbles:true}))},h);
    await p.waitForTimeout(500);
    const chips=await p.evaluate(()=>[...document.querySelectorAll('[data-skyanimals112] button')].map(e=>(e.getAttribute('onclick').match(/'([a-z]+)'/)||[])[1]));
    chips.forEach(c=>seen[c]=1);
   }
   const all=Object.keys(seen);
   check(tag+"Tonight's animals shows chips",all.length>=10,{n:all.length});
   check(tag+"no removed friend in Tonight's animals",all.length>=10&&REMOVED.every(r=>all.indexOf(r)<0),all.filter(i=>REMOVED.indexOf(i)>=0));
   /* grown-ups credits */
   await p.evaluate(()=>show('adults'));await p.waitForTimeout(1500);
   const opened=await openCredits(p);
   const cr=await p.evaluate(()=>{const c=[...document.querySelectorAll('[data-starcredits212]')];const panel=document.getElementById('gh217CreditsPanel');const seed=document.querySelector('#adults [data-seed145]');
    const lic=panel&&panel.querySelector('a[href*="LICENSE-CONTENT"]');
    return {n:c.length,inSeed:c.length?!!(panel&&panel.contains(c[0])&&!(seed&&seed.contains(c[0]))):false,text:c.length?c[0].innerText:'',href:c.length&&c[0].querySelector('a')?c[0].querySelector('a').getAttribute('href'):'',lic:lic?lic.getAttribute('href'):null,
     hygAnywhere:(document.getElementById('adults').innerText.match(/HYG Star Database/g)||[]).length}});
   check(tag+"Grown-ups has the star credits once, inside the 'Credits & licenses' panel (button opens it, not the Seed card)",opened.btn&&opened.expanded==='true'&&opened.open&&cr.n===1&&cr.inSeed&&cr.hygAnywhere===1,{opened,cr});
   const t=cr.text;
   check(tag+'credits name HYG v4.4 by Astronomy Nexus, CC BY-SA 4.0 with the license URL',/HYG Star Database \(v4\.4, Astronomy Nexus\)/.test(t)&&/CC BY-SA 4\.0/.test(t)&&(cr.href==='https://creativecommons.org/licenses/by-sa/4.0/'||/creativecommons\.org\/licenses\/by-sa\/4\.0/.test(t)),{href:cr.href});
   check(tag+'credits keep year 2000, Stellarium modern lines, Professor Pi Sky Tonight table, no online fetching',/(year 2000|año 2000)/.test(t)&&/Stellarium/.test(t)&&/(Professor Pi|profesora Pi)/.test(t)&&/(does not go online|no sale a buscar)/.test(t),t);
   check(tag+"Credits & licenses panel license link still LICENSE-CONTENT.txt",cr.lic==='LICENSE-CONTENT.txt',cr.lic);
   const owl=await p.evaluate(()=>{const c=document.querySelector('#adults [data-seed145]');
    return {seed:c?c.innerText:'',credits:(document.querySelector('#adults [data-starcredits212]')||{innerText:''}).innerText}});
   await p.evaluate(()=>{show('lookup')});await p.waitForTimeout(1200);
   const night=await p.evaluate(()=>({ids:[...document.querySelectorAll('#lookup [data-ns211-star]')].map(e=>e.getAttribute('data-ns211-star')),txt:document.getElementById('lookup').innerText+' '+[...document.querySelectorAll('#lookup [aria-label]')].map(e=>e.getAttribute('aria-label')).join(' ')}));
   check(tag+'Owl (Noctua) is not mentioned on the Seed card, the star credits or the Look Up night sky',owl.seed.length>20&&!OWLRE.test(owl.seed)&&!OWLRE.test(owl.credits)&&!OWLRE.test(night.txt),{seedOwl:OWLRE.test(owl.seed),nightOwl:OWLRE.test(night.txt)});
   check(tag+'38 star friends remain on the night sky (r69 also cut Chamaeleon and Apus)',night.ids.length===38&&night.ids.indexOf('cha')<0&&night.ids.indexOf('aps')<0,night.ids.length);
   const lr=await p.request.get(BASE+'/LICENSE-CONTENT.txt');
   check(tag+'LICENSE-CONTENT.txt loads (no 404) and credits HYG',lr.status()===200&&/HYG/.test(await lr.text()),lr.status());
   check(tag+'no 404s, page errors or outside requests',bad.length===0&&outside.length===0,{bad,outside});
  }catch(e){check(tag+'content section ran without error',false,String(e))}
  await ctx.close();
 }
}

async function looks(b){
 for(const look of ['warm','dark'])for(const W of [390,1024,1280]){
  const tag=W+' '+look+': ';
  const {ctx,p}=await open(b,W,look,'en');
  try{
   await p.evaluate(()=>show('adults'));await p.waitForTimeout(1500);
   await openCredits(p);
   await p.evaluate(()=>{const c=document.querySelector('[data-starcredits212]');if(c)c.scrollIntoView({block:'center'})});await p.waitForTimeout(200);
   const c1=await contrast(p,'#adults [data-starcredits212]',tag+'credits');
   check(tag+'credits block text >= 4.5:1 from pixels',c1.n>=2&&c1.fails.length===0,c1);
   await p.evaluate(()=>{show('lookup');skyOpen112()});await p.waitForTimeout(1800);
   await p.evaluate(()=>{const e=document.querySelector('[data-skyanimals112] button');if(e)e.click()});await p.waitForTimeout(600);
   await p.evaluate(()=>{const e=document.querySelector('[data-skyanimals112]');if(e)e.scrollIntoView({block:'center'})});await p.waitForTimeout(200);
   const pressed=await p.evaluate(()=>document.querySelectorAll('[data-skyanimals112] button[aria-pressed="true"]').length);
   const c2=await contrast(p,'#lookup [data-skyanimals112] button',tag+'tonight');
   check(tag+"every Tonight's animals chip >= 4.5:1 from pixels (incl. pressed)",c2.n>=5&&c2.fails.length===0&&pressed>=1,{pressed,...c2});
   const c3=await contrast(p,'#lookup .skyToolbar112 button, #lookup .skyCard112 > button',tag+'skybtns');
   check(tag+'Sky Tonight toolbar and Back buttons >= 4.5:1 from pixels',c3.n>=3&&c3.fails.length===0,c3);
   await p.evaluate(()=>{try{skyClose112()}catch(e){}show('lookup')});await p.waitForTimeout(800);await p.evaluate(()=>luStoryOpen101('seaturtle'));await p.waitForTimeout(1500);
   const c4=await contrast(p,'#lookup .hubtile[onclick*="luStarOpen111"] span, #lookup [data-lustars111] p, #lookup [data-lustars111] h3',tag+'turtlelist');
   check(tag+'sea-turtle story star list labels >= 4.5:1 from pixels',c4.n>=30&&c4.fails.length===0,c4);
  }catch(e){check(tag+'look section ran without error',false,String(e))}
  await ctx.close();
 }
}

async function reloadSave(b){
 const tag='reload old save: ';
 const fr=JSON.stringify({active:'owl',friends:{owl:{stage:4,look:'b'},turtle:{stage:3},dragon:{stage:5}},removedStar:'vul'});
 const extra="localStorage.setItem('lamp_friends101@p1',"+JSON.stringify(fr)+");localStorage.setItem('lamp_sky_diary112',JSON.stringify([{v:1,on:'2026-12-01T03:00:00.000Z',jd:2461000.5,city:'Logan',lat:41.7,lon:-111.8,note:'Vulpecula and Canis Minor tonight'}]));localStorage.setItem('lamp_sky_city112','0');";
 const {ctx,p,bad}=await open(b,390,'warm','en',extra);
 try{
  const before=await p.evaluate(()=>({f:localStorage.getItem('lamp_friends101@p1'),d:localStorage.getItem('lamp_sky_diary112')}));
  for(const s of ['lookup','adults','home','lookup']){await p.evaluate(s=>show(s),s);await p.waitForTimeout(700)}
  await p.evaluate(()=>{skyOpen112()});await p.waitForTimeout(1500);
  await p.reload();await p.waitForFunction(()=>typeof show==='function');await p.waitForTimeout(2000);
  await p.evaluate(()=>show('lookup'));await p.waitForTimeout(1500);
  await p.evaluate(()=>skyOpen112());await p.waitForTimeout(1500);
  const after=await p.evaluate(()=>({f:localStorage.getItem('lamp_friends101@p1'),d:localStorage.getItem('lamp_sky_diary112'),diary:document.querySelector('#lookup .skyDiary112')?document.querySelector('#lookup .skyDiary112').innerText:'',sky:!!document.querySelector('[data-sky112]')}));
  const strip=(o)=>{if(Array.isArray(o))return o.map(strip);if(o&&typeof o==='object'){const r={};Object.keys(o).sort().forEach(k=>{if(k!=='lastSeen')r[k]=strip(o[k])});return r}return o};
  const keep=(s)=>{try{return JSON.stringify(strip(JSON.parse(s)))}catch(e){return 'bad'}};
  check(tag+'whole friend progress record kept after reload (every key except lastSeen timestamps), owl active with look b, unknown removedStar key kept',keep(after.f)===keep(before.f)&&/"active":"owl"/.test(keep(after.f))&&/"look":"b"/.test(keep(after.f))&&/"removedStar":"vul"/.test(keep(after.f)),{before:keep(before.f),after:keep(after.f)});
  check(tag+'sky diary entry naming removed friends kept and shown',after.d===before.d&&/Vulpecula and Canis Minor tonight/.test(after.diary)&&after.sky,{after:after.d});
  check(tag+'no errors on reload path',bad.length===0,bad);
 }catch(e){check(tag+'reload section ran without error',false,String(e))}
 await ctx.close();
}

(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 try{await content(b)}catch(e){check('content crashed',false,String(e))}
 try{await looks(b)}catch(e){check('looks crashed',false,String(e))}
 try{await reloadSave(b)}catch(e){check('reload crashed',false,String(e))}
 try{const sw=await (await fetch(BASE+'/sw.js')).text();const m=/const C='([^']+)'/.exec(sw);check("sw cache is a lamplight-v204rNN name and precaches star-cleanup-v212.js",!!m&&/^lamplight-v204r\d+$/.test(m[1])&&(function(){const i=sw.indexOf('const F=[');const j=sw.indexOf('];',i);return i>=0&&sw.slice(i,j).indexOf("'star-cleanup-v212.js'")>=0})(),m&&m[1])} catch(e){check('sw check',false,String(e))}
 await b.close();
 const total=pass+fail;
 fs.writeFileSync(path.join(OUT,'results-'+(process.env.SC212_TAG||'run')+'.json'),JSON.stringify({pass,fail,total,results},null,1));
 if(total<MIN){console.log('GATE FAIL star-cleanup-v212 '+pass+'/'+total+' (fewer than minimum '+MIN+' checks)');process.exit(1)}
 console.log((fail?'GATE FAIL':'GATE PASS')+' star-cleanup-v212 '+pass+'/'+total);
 process.exit(fail?1:0);
})();

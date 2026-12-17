/* gates/phns-steer-v211.js : behaviour gate for the Dec 15 6:02 PM additions + QA low items (LB-61 rebase on privacy r40).
   usage: PSTEER_BASE=http://127.0.0.1:9871 node gates/phns-steer-v211.js
   env: PSTEER_BASE (local server only), PSTEER_MIN (minimum checks, default 60), PSTEER_OUT (json results)
   Fails when fewer checks than PSTEER_MIN ran. Must FAIL on base 44bce85 (r40) and on 2f76988.
   1 fold: Planet stories + sea-turtle fact behind one button below Sky Tonight, closed by default, >=44 px, keyboard Enter/Space, tap opens/closes.
   2 Planet Order: opened 20 times, tray never already in order; solve path completes.
   3 320 px: star buttons >= 44 px.
   4 320 px: floating Home never overlaps the Pattern Hunt cards or the fact card.
   5 real touch taps on Planet Order planets at 320/360/390/412 x warm/dark x EN/ES (elementFromPoint + touchscreen.tap, no click()). */
const {chromium}=require('playwright-core');const fs=require('fs');
const BASE=process.env.PSTEER_BASE||'http://127.0.0.1:9871';
const MIN=+(process.env.PSTEER_MIN||218);
const OUT=process.env.PSTEER_OUT||'';
let pass=0,fail=0;const results=[];
function check(name,ok,info){if(ok)pass++;else fail++;results.push({name,ok:!!ok,info:info===undefined?'':info});console.log((ok?'PASS ':'FAIL ')+name+(info===undefined?'':' '+JSON.stringify(info).slice(0,300)))}
const IDS=['mercury','venus','earth','mars','jupiter','saturn','uranus','neptune'];

async function open(b,W,look,lang){
 const ctx=await b.newContext({viewport:{width:W,height:W<700?844:900},serviceWorkers:'block',hasTouch:W<700,isMobile:W<700});
 await ctx.route(u=>{try{const x=new URL(u);return x.protocol.startsWith('http')&&x.hostname!=='127.0.0.1'&&x.hostname!=='localhost'}catch(e){return false}},r=>r.abort());
 await ctx.addInitScript("try{localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_whatsnew101','1');localStorage.setItem('lamp_lang_device','"+lang+"');localStorage.setItem('lamp_lang','"+lang+"');localStorage.setItem('lamp_look',JSON.stringify({theme:'"+look+"'}))}catch(e){}");
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await p.goto(BASE+'/index.html');await p.waitForFunction(()=>typeof show==='function'&&typeof patOpen106==='function',{timeout:30000});await p.waitForTimeout(1800);
 return {ctx,p,errs};
}
const tray=p=>p.evaluate(()=>[...document.querySelectorAll('#lookup [data-lu-token]')].map(e=>e.getAttribute('data-lu-token')));
const sorted=a=>a.length===8&&a.every((x,i)=>x===IDS[i]);

async function foldAndOrder(b,W,look,lang){
 const tag=W+' '+look+' '+lang+': ';
 const {ctx,p,errs}=await open(b,W,look,lang);
 try{
  await p.evaluate(()=>show('lookup'));await p.waitForTimeout(1500);
  /* fold */
  const f0=await p.evaluate(()=>{const b=document.querySelector('#lookup [data-ns211-morebtn]');const st=document.querySelector('#lookup [data-lustories101]');const tu=document.querySelector('#lookup [data-luturtle105]');
   const vis=e=>!!e&&e.getBoundingClientRect().height>2&&getComputedStyle(e).visibility!=='hidden';
   const skyNav=document.querySelector('#lookup [data-skynav112]');
   const r=b&&b.getBoundingClientRect();
   return {btn:!!b,tag:b&&b.tagName,h:r?r.height:0,w:r?r.width:0,exp:b&&b.getAttribute('aria-expanded'),controls:b&&b.getAttribute('aria-controls'),stories:vis(st),turtle:vis(tu),
    belowSky:!!(b&&skyNav&&b.getBoundingClientRect().top>=skyNav.getBoundingClientRect().bottom-1),text:b?b.innerText.trim():'',name:(b&&(b.getAttribute('aria-label')||b.innerText.trim()))||''}});
  check(tag+'fold button exists below Sky Tonight',f0.btn&&f0.tag==='BUTTON'&&f0.belowSky,f0);
  check(tag+'fold button is at least 44 px tall and has a name',f0.h>=44&&f0.name.length>2,f0);
  check(tag+'fold is closed by default (aria-expanded false, stories and turtle hidden)',f0.exp==='false'&&!f0.stories&&!f0.turtle,f0);
  check(tag+'fold button controls its panel',!!f0.controls&&await p.evaluate(id=>!!document.getElementById(id),f0.controls||'none'),f0.controls);
  if(f0.btn){
   await p.locator('[data-ns211-morebtn]').focus();await p.keyboard.press('Enter');await p.waitForTimeout(400);
   const f1=await p.evaluate(()=>{const b=document.querySelector('#lookup [data-ns211-morebtn]');const st=document.querySelector('#lookup [data-lustories101]');const tu=document.querySelector('#lookup [data-luturtle105] svg');
    return {exp:b&&b.getAttribute('aria-expanded'),stories:!!st&&st.getBoundingClientRect().height>10,turtle:!!tu&&tu.getBoundingClientRect().width>10,focus:document.activeElement===b}});
   check(tag+'keyboard Enter opens the fold: stories and turtle fact visible',f1.exp==='true'&&f1.stories&&f1.turtle,f1);
   await p.keyboard.press('Space');await p.waitForTimeout(400);
   const f2=await p.evaluate(()=>{const b=document.querySelector('#lookup [data-ns211-morebtn]');const st=document.querySelector('#lookup [data-lustories101]');return {exp:b&&b.getAttribute('aria-expanded'),stories:!!st&&st.getBoundingClientRect().height>2}});
   check(tag+'keyboard Space closes the fold again',f2.exp==='false'&&!f2.stories,f2);
   await p.locator('[data-ns211-morebtn]').click();await p.waitForTimeout(400);
   check(tag+'tap opens the fold',await p.evaluate(()=>{const b=document.querySelector('#lookup [data-ns211-morebtn]');const st=document.querySelector('#lookup [data-lustories101]');return !!b&&b.getAttribute('aria-expanded')==='true'&&!!st&&st.getBoundingClientRect().height>10}));
   await p.locator('[data-ns211-morebtn]').click();await p.waitForTimeout(400);
   check(tag+'tap closes the fold',await p.evaluate(()=>{const b=document.querySelector('#lookup [data-ns211-morebtn]');const st=document.querySelector('#lookup [data-lustories101]');return !!b&&b.getAttribute('aria-expanded')==='false'&&!(st&&st.getBoundingClientRect().height>2)}));
  } else { for(let i=0;i<4;i++)check(tag+'fold interaction '+(i+1)+' (no button)',false); }
  /* Planet order: 20 opens */
  let presolved=0,bad=0,seen={};const orders=[];
  for(let n=0;n<20;n++){
   if(n>0){ if(await p.locator('[data-ns211-back]').count()){await p.locator('[data-ns211-back]').first().click();await p.waitForTimeout(600);} }
   if(!(await p.locator('[data-ns211-order]').count())){bad++;break}
   await p.locator('[data-ns211-order]').click();await p.waitForTimeout(700);
   const t=await tray(p);orders.push(t.join(','));seen[t.join(',')]=1;
   if(t.length!==8)bad++; else if(sorted(t))presolved++;
  }
  check(tag+'Planet order opened 20 times with 8 planets each time',bad===0&&orders.length===20,{bad,opens:orders.length});
  check(tag+'Planet order tray is never already in order (20 opens)',presolved===0&&orders.length===20,{presolved});
  check(tag+'Planet order shuffles differently across opens (at least 5 distinct orders)',Object.keys(seen).length>=5,Object.keys(seen).length);
  /* tray stays shuffled after a placement (re-render must not sort it) */
  const before=await tray(p);
  await p.evaluate(async()=>{const tk=document.querySelector('[data-lu-token="mercury"]');tk.click();await new Promise(r=>setTimeout(r,300));document.querySelector('[data-lu-slot="0"]').click();await new Promise(r=>setTimeout(r,500))});
  const after=await tray(p);
  check(tag+'placing a planet keeps the shuffled order of the rest',after.length===7&&after.join(',')===before.filter(x=>x!=='mercury').join(','),{before,after});
  /* solve path: fresh open, place all 8 correctly */
  await p.locator('[data-ns211-back]').first().click();await p.waitForTimeout(600);
  await p.locator('[data-ns211-order]').click();await p.waitForTimeout(700);
  let placedN=0;
  for(let i=0;i<8;i++){
   const ok=await p.evaluate(async(a)=>{const tk=document.querySelector('[data-lu-token="'+a.id+'"]');if(!tk)return false;tk.click();await new Promise(r=>setTimeout(r,250));const s=document.querySelector('[data-lu-slot="'+a.i+'"]');if(!s)return false;s.click();await new Promise(r=>setTimeout(r,450));const s2=document.querySelector('[data-lu-slot="'+a.i+'"]');return !!s2&&s2.classList.contains('filled')},
    {id:IDS[i],i});
   if(ok)placedN++;
  }
  const left=await tray(p);
  check(tag+'solve path still completes: all 8 planets placed in order',placedN===8&&left.length===0,{placedN,left:left.length});
  check(tag+'solved Planet order shows its finished state',await p.evaluate(()=>document.querySelectorAll('#lookup [data-lu-slot].filled').length===8));
 }catch(e){check(tag+'ran without exception',false,String(e).slice(0,200))}
 check(tag+'0 page errors',errs.length===0,errs.slice(0,3));
 await ctx.close();
}

async function small(b){
 const tag='320 warm en: ';
 const {ctx,p,errs}=await open(b,320,'warm','en');
 try{
  await p.evaluate(()=>show('lookup'));await p.waitForTimeout(1500);
  const sw=await p.evaluate(()=>{const s=[...document.querySelectorAll('[data-ns211-star]')].map(e=>e.getBoundingClientRect());return {n:s.length,minW:Math.min(...s.map(r=>r.width)),minH:Math.min(...s.map(r=>r.height)),off:s.some(r=>r.left<0||r.right>innerWidth)}});
  check(tag+'all 40 star buttons are at least 44 px wide and tall',sw.n===40&&sw.minW>=44&&sw.minH>=44,sw);
  check(tag+'no star button is off screen',sw.n===40&&!sw.off,sw);
  await p.evaluate(()=>show('patterns'));await p.waitForTimeout(600);await p.evaluate(()=>patOpen106('same'));await p.waitForTimeout(800);
  const ids=await p.evaluate(()=>[...document.querySelectorAll('[data-ph211-id]')].map(c=>c.getAttribute('data-ph211-id')));
  for(const id of ids){ if(await p.locator('[data-ph211-fact]').count())break; await p.locator('[data-ph211-id="'+id+'"]').click();await p.waitForTimeout(250); }
  check(tag+'fact card is showing',await p.locator('[data-ph211-fact]').count()>0);
  let steps=0,overlaps=[],homeSeen=false;
  const H=await p.evaluate(()=>document.documentElement.scrollHeight);
  for(let y=0;y<=H;y+=60){
   await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(120);steps++;
   const r=await p.evaluate(()=>{const f=document.getElementById('fhome');if(!f)return {home:false};const cs=getComputedStyle(f);const fr=f.getBoundingClientRect();
    if(cs.display==='none'||cs.visibility==='hidden'||fr.width<2||+cs.opacity===0)return {home:false};
    const els=[...document.querySelectorAll('#patterns .ph211-card, #patterns .ph211-fact')];const hit=[];
    els.forEach(e=>{const r=e.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;if(fr.left<r.right&&fr.right>r.left&&fr.top<r.bottom&&fr.bottom>r.top)hit.push(e.getAttribute('data-ph211-id')||'fact')});
    return {home:true,hit,fr:[fr.left,fr.right]}});
   if(r.home){homeSeen=true;if(r.hit.length)overlaps.push({y,hit:r.hit})}
  }
  check(tag+'floating Home was visible during the scroll',homeSeen);
  check(tag+'floating Home never overlaps a Pattern Hunt card or the fact card ('+steps+' scroll steps)',homeSeen&&overlaps.length===0,overlaps.slice(0,4));
  const geo=await p.evaluate(()=>{const c=[...document.querySelectorAll('#patterns .ph211-card')].map(e=>e.getBoundingClientRect());return {left:Math.min(...c.map(r=>r.left)),pic:Math.min(...[...document.querySelectorAll('#patterns .ph211-card > svg')].map(e=>e.getBoundingClientRect().width)),scrollW:document.documentElement.scrollWidth}});
  check(tag+'left column of Pattern Hunt starts at or after 56 px',geo.left>=56,geo);
  check(tag+'Pattern Hunt pictures stay at least 96 px wide',geo.pic>=96,geo);
  check(tag+'no sideways overflow',geo.scrollW<=320,geo);
 }catch(e){check(tag+'ran without exception',false,String(e).slice(0,200))}
 check(tag+'0 page errors',errs.length===0,errs.slice(0,3));
 await ctx.close();
}


async function foldHome(b,W,look,lang){
 const tag=W+' '+look+' '+lang+' fold/Home: ';
 const {ctx,p,errs}=await open(b,W,look,lang);
 try{
  await p.evaluate(()=>show('lookup'));await p.waitForTimeout(1500);
  const has=await p.locator('[data-ns211-morebtn]').count();
  if(!has){check(tag+'fold button exists',false);await ctx.close();return}
  await p.locator('[data-ns211-morebtn]').click();await p.waitForTimeout(500);
  check(tag+'fold is open',await p.evaluate(()=>{const b=document.querySelector('[data-ns211-morebtn]');return !!b&&b.getAttribute('aria-expanded')==='true'}));
  /* scroll so the floating Home sits over the top of the Planet stories card */
  await p.evaluate(()=>{const c=document.querySelector('[data-lustories101]');const y=c.getBoundingClientRect().top+scrollY;const f=document.getElementById('fhome');const fh=f?f.getBoundingClientRect().height:44;scrollTo(0,Math.max(0,y-(innerHeight-fh-10)+16))});
  await p.waitForTimeout(700);
  const geo=await p.evaluate(()=>{
   const f=document.getElementById('fhome');const fr=f.getBoundingClientRect();const cs=getComputedStyle(f);
   const panel=document.querySelector('[data-ns211-morepanel]');
   const cards=[...panel.querySelectorAll('[data-lustories101],[data-luturtle105]')].map(e=>{const r=e.getBoundingClientRect();return {cls:e.hasAttribute('data-lustories101')?'stories':'turtle',left:r.left,right:r.right}});
   const taps=[...panel.querySelectorAll('button,a,[onclick],[role=button],summary,input,select')].concat([...document.querySelectorAll('#lookup [data-ns211-morebtn]')]).filter(e=>{const r=e.getBoundingClientRect();return r.width>1&&r.height>1});
   const inter=(r)=>fr.left<r.right&&fr.right>r.left&&fr.top<r.bottom&&fr.bottom>r.top;
   const tapHits=taps.filter(e=>inter(e.getBoundingClientRect())).length;
   const small=taps.filter(e=>{const r=e.getBoundingClientRect();return r.width<44||r.height<44}).length;
   const c=document.querySelector('[data-lustories101]').getBoundingClientRect();
   return {homeVisible:cs.display!=='none'&&fr.width>2,home:[fr.left,fr.top,fr.right,fr.bottom],cards,tapCount:taps.length,tapHits,small,corner:[c.left+6,c.top+6],cardTop:c.top,scrollW:document.documentElement.scrollWidth}});
  check(tag+'Planet stories and turtle cards start at x >= 61',geo.cards.length===2&&geo.cards.every(c=>c.left>=61),geo.cards.map(c=>[c.cls,+c.left.toFixed(1)]));
  check(tag+'no tappable element in the open fold intersects the floating Home',geo.tapCount>=5&&geo.tapHits===0,{taps:geo.tapCount,hits:geo.tapHits});
  check(tag+'tappable elements in the open fold stay at least 44 px',geo.tapCount>=5&&geo.small===0,{small:geo.small});
  check(tag+'no sideways overflow',geo.scrollW<=W,geo.scrollW);
  /* tap at the top-left corner of the Planet stories card */
  await p.waitForTimeout(500);
  const corner=await p.evaluate(()=>{const c=document.querySelector('[data-lustories101]').getBoundingClientRect();const f=document.getElementById('fhome').getBoundingClientRect();
   /* tap where the floating Home meets the card's top-left corner: inside Home if it overlaps the corner, else just inside the corner */
   const x=Math.max(c.left+6,f.left+f.width/2), y=c.top+6; const e=document.elementFromPoint(x,y);
   return {x,y,cardLeft:c.left,home:[f.left,f.top,f.right,f.bottom],under:e?(e.id||e.className||e.tagName):null}});
  console.log('corner tap',W,look,lang,JSON.stringify(corner));
  if(corner.y<0||corner.y>700){ /* keep corner in view */
  }
  await p.mouse.click(corner.x,corner.y);await p.waitForTimeout(900);
  const after=await p.evaluate(()=>{const l=document.getElementById('lookup');return {lookup:!!l&&!l.hidden&&getComputedStyle(l).display!=='none'&&!!l.querySelector('[data-ns211], [data-ns211-sky], [data-ns211-morebtn]'),sky:!!document.querySelector('[data-ns211-morebtn]')}});
  check(tag+'a tap at the top-left corner of the Planet stories card stays on Look Up',after.lookup,after);
 }catch(e){check(tag+'ran without exception',false,String(e).slice(0,200))}
 check(tag+'0 page errors',errs.length===0,errs.slice(0,3));
 await ctx.close();
}

/* 5 (QA a11d4e0 question, Dec 15): real touch taps on Planet Order planet buttons. A decorative ellipse from v101 luStars83
   (rx 260, drawn outside the order svg box) swallowed taps on the tray at 360/390/412. Uses elementFromPoint at the centre
   and 4 inset points of every planet button and slot, then solves Planet Order with real touchscreen taps only (never click()). */
async function touchOrder(b,W,look,lang){
 const tag=W+' '+look+' '+lang+' touch: ';
 const H=W===412?915:844;
 const ctx=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true,deviceScaleFactor:2,serviceWorkers:'block'});
 await ctx.route(u=>{try{const x=new URL(u);return x.protocol.startsWith('http')&&x.hostname!=='127.0.0.1'&&x.hostname!=='localhost'}catch(e){return false}},r=>r.abort());
 await ctx.addInitScript("try{localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_whatsnew101','1');localStorage.setItem('lamp_lang_device','"+lang+"');localStorage.setItem('lamp_lang','"+lang+"');localStorage.setItem('lamp_look',JSON.stringify({theme:'"+look+"'}))}catch(e){}");
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 const state=()=>p.evaluate(()=>({tray:[...document.querySelectorAll('#lookup [data-lu-token]')].map(e=>e.getAttribute('data-lu-token')),filled:[...document.querySelectorAll('#lookup [data-lu-slot]')].map(x=>x.classList.contains('filled')?1:0),picked:[...document.querySelectorAll('#lookup [data-lu-token][aria-pressed="true"]')].map(x=>x.getAttribute('data-lu-token'))}));
 const hits=(sel,attr)=>p.evaluate((a)=>{
  const D=e=>{if(!e)return null;const c=(e.getAttribute&&(e.getAttribute('class')||''))||'';return e.tagName+(typeof c==='string'&&c?'.'+c.trim().split(/\s+/).join('.'):'')};
  const out=[];
  for(const b of document.querySelectorAll(a.sel)){const r=b.getBoundingClientRect();const ix=r.width*0.2,iy=r.height*0.2;
   const pts={c:[r.left+r.width/2,r.top+r.height/2],tl:[r.left+ix,r.top+iy],tr:[r.right-ix,r.top+iy],bl:[r.left+ix,r.bottom-iy],br:[r.right-ix,r.bottom-iy]};
   const bad=[];for(const k in pts){const e=document.elementFromPoint(pts[k][0],pts[k][1]);if(!(e&&(e===b||b.contains(e))))bad.push(k+'='+D(e))}
   if(bad.length)out.push(b.getAttribute(a.attr)+':'+bad.join(','))}
  return {n:document.querySelectorAll(a.sel).length,bad:out}},{sel,attr});
 const tapEl=async sel=>{const l=p.locator(sel).first();await l.scrollIntoViewIfNeeded();await p.waitForTimeout(250);const q=await l.boundingBox();if(!q)return false;await p.touchscreen.tap(q.x+q.width/2,q.y+q.height/2);await p.waitForTimeout(500);return true};
 try{
  await p.goto(BASE+'/index.html');await p.waitForFunction(()=>typeof show==='function',{timeout:30000});await p.waitForTimeout(1800);
  await p.evaluate(()=>show('lookup'));await p.waitForTimeout(1500);
  check(tag+'touch is available (ontouchstart / maxTouchPoints)',await p.evaluate(()=>('ontouchstart' in window)||navigator.maxTouchPoints>0));
  await tapEl('[data-ns211-order]');await p.waitForTimeout(600);
  const st0=await state();
  check(tag+'Planet order opened by a real touch tap with 8 planets in the tray',st0.tray.length===8&&(await p.evaluate(()=>{const l=document.getElementById('lookup');return !!l&&l.getAttribute('data-ns211-mode')==='order'})),st0);
  await p.evaluate(()=>{const t=document.querySelector('#lookup [data-lu-token]');t&&t.scrollIntoView({block:'center'})});await p.waitForTimeout(300);
  const th=await hits('#lookup [data-lu-token]','data-lu-token');
  check(tag+'elementFromPoint at the centre and 4 inset points of every planet button is that button',th.n===8&&th.bad.length===0,th);
  const sh=await hits('#lookup [data-lu-slot]','data-lu-slot');
  check(tag+'elementFromPoint at the centre and 4 inset points of every path slot is that slot',sh.n===8&&sh.bad.length===0,sh);
  const steps=[];let allUp=true,slotTaps=0;
  for(let k=0;k<8;k++){
   const s0=await state();const idx=s0.filled.indexOf(0);if(idx<0)break;const want=IDS[idx];
   if(!(await p.locator('#lookup [data-lu-token="'+want+'"]').count())){allUp=false;steps.push(want+':missing');break}
   const n0=s0.filled.filter(Boolean).length;
   await tapEl('#lookup [data-lu-token="'+want+'"]');
   let s1=await state();
   if(!s1.filled[idx]&&s1.picked.indexOf(want)>=0){await tapEl('#lookup [data-lu-slot="'+idx+'"]');slotTaps++;s1=await state()}
   const n1=s1.filled.filter(Boolean).length;
   steps.push(want+':'+n0+'->'+n1);
   if(!(n1>n0&&s1.filled[idx])){allUp=false;break}
  }
  check(tag+'each real touch tap on the next planet raises the placed count',allUp&&steps.length>0,steps);
  const end=await state();
  check(tag+'real touch taps place all 8 planets and empty the tray (slot taps used: '+slotTaps+')',end.filled.length===8&&end.filled.every(Boolean)&&end.tray.length===0,{filled:end.filled,tray:end.tray.length,steps});
  const fin=await p.evaluate(()=>{const t=document.getElementById('lookup').innerText;const f=[...document.querySelectorAll('#lookup [data-lu-slot].filled')].map(x=>x.innerText.trim().toLowerCase());return {n:f.length,f,notice:/noticed|notas|notaste/i.test(t)}});
  check(tag+'order check works: 8 filled slots and the finished state shows',fin.n===8&&end.filled.every(Boolean)&&fin.notice,fin);
 }catch(e){check(tag+'ran without exception',false,String(e).slice(0,200))}
 check(tag+'0 page errors',errs.length===0,errs.slice(0,3));
 await ctx.close();
}

(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 for(const c of [[390,'warm','en'],[390,'dark','en'],[1280,'warm','en'],[320,'warm','en']])await foldAndOrder(b,c[0],c[1],c[2]);
 await small(b);
 for(const c of [[320,'warm','en'],[320,'dark','en'],[390,'warm','en'],[390,'dark','es']])await foldHome(b,c[0],c[1],c[2]);
 for(const W of [320,360,390,412])for(const look of ['warm','dark'])for(const lang of ['en','es'])await touchOrder(b,W,look,lang);
 await b.close();
 const below=pass+fail<MIN;
 if(OUT)fs.writeFileSync(OUT,JSON.stringify({pass,fail,total:pass+fail,min:MIN,results},null,1));
 console.log('PSTEER '+(fail===0&&!below?'PASS':'FAIL')+' '+pass+'/'+(pass+fail)+' (min '+MIN+')'+(below?' BELOW MINIMUM':'')+' fails='+fail+' '+BASE);
 process.exit(fail===0&&!below?0:1);
})().catch(e=>{console.error('PSTEER ERROR',e);process.exit(1)});

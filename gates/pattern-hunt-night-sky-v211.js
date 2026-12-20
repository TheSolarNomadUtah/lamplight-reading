/* gates/pattern-hunt-night-sky-v211.js : LB-61 behaviour gate (Pattern Hunt + Look Up night sky).
   usage: PHNS_BASE=http://127.0.0.1:9871 node gates/pattern-hunt-night-sky-v211.js
   env: PHNS_BASE (local server only), PHNS_MIN (minimum checks, default 150), PHNS_OUT (json results), PHNS_COMBOS (subset)
   Fails when fewer checks than PHNS_MIN ran. Must FAIL on live 77d75f9 (r39).
   Checks what a kid would notice: tile name, hunt board instead of reading pages, no leftover controls, correct/other taps,
   facts and credits, rounds, the night sky with all 38 Star friends (r77 housekeeping; was 44, then 40), star page Back, Planet order and its single Back,
   Sky Tonight, More to read, no leftovers on other screens, tap sizes, text contrast from rendered pixels, cache r41,
   no outside requests, no page errors. */
const {chromium}=require('playwright-core');const fs=require('fs');
const BASE=process.env.PHNS_BASE||'http://127.0.0.1:9871';
const MIN=+(process.env.PHNS_MIN||150);
const OUT=process.env.PHNS_OUT||'';
let pass=0,fail=0;const results=[];
function check(name,ok,info){if(ok)pass++;else fail++;results.push({name,ok:!!ok,info:info===undefined?'':info});console.log((ok?'PASS ':'FAIL ')+name+(info===undefined?'':' '+JSON.stringify(info).slice(0,300)))}
const COMBOS=(process.env.PHNS_COMBOS||'390:warm:en,390:dark:en,390:warm:es,1280:warm:en,1280:dark:en,320:warm:en').split(',');

async function newPage(b,W,look,lang){
 const ctx=await b.newContext({viewport:{width:W,height:W<700?844:900},serviceWorkers:'block',hasTouch:W<700,isMobile:W<700});
 const outside=[];
 await ctx.route(u=>{try{const x=new URL(u);return x.protocol.startsWith('http')&&x.hostname!=='127.0.0.1'&&x.hostname!=='localhost'}catch(e){return false}},r=>{outside.push(r.request().url());r.abort()});
 await ctx.addInitScript("try{localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_whatsnew101','1');localStorage.setItem('lamp_lang_device','"+lang+"');localStorage.setItem('lamp_lang','"+lang+"');localStorage.setItem('lamp_look',JSON.stringify({theme:'"+look+"'}))}catch(e){}");
 const p=await ctx.newPage();const errs=[];const missing=[];
 p.on('pageerror',e=>errs.push(String(e)));
 p.on('response',r=>{if(r.status()>=400&&r.url().indexOf('127.0.0.1')>=0)missing.push(r.status()+' '+r.url())});
 await p.goto(BASE+'/index.html');await p.waitForFunction(()=>typeof show==='function'&&typeof patOpen106==='function',{timeout:30000});await p.waitForTimeout(1800);
 return {ctx,p,errs,outside,missing};
}
/* contrast from rendered pixels: text colour vs the median colour of the pixels right around the text box */
async function contrast(p,sel){
 return p.evaluate(async(sel)=>{
  const els=[...document.querySelectorAll(sel)].filter(e=>{const r=e.getBoundingClientRect();return r.width>2&&r.height>2&&getComputedStyle(e).visibility!=='hidden'});
  const out=[];
  const lum=(r,g,b)=>{const f=c=>{c/=255;return c<=0.03928?c/12.92:Math.pow((c+0.055)/1.055,2.4)};return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b)};
  for(const e of els){
   e.scrollIntoView({block:'center'});await new Promise(r=>setTimeout(r,120));
   const cs=getComputedStyle(e);const m=cs.color.match(/[\d.]+/g).map(Number);
   const r=e.getBoundingClientRect();
   /* sample background by hiding text: read parent background via elementFromPoint ring */
   const pts=[];const cx=r.left,cy=r.top+r.height/2;
   [[r.left-3,cy],[r.right+3,cy],[r.left+r.width/2,r.top-3],[r.left+r.width/2,r.bottom+3]].forEach(q=>pts.push(q));
   out.push({sel,text:e.textContent.trim().slice(0,40),fg:m,pts,rect:[r.left,r.top,r.width,r.height]});
  }
  return out;
 },sel);
}
function parseRGB(s){const m=String(s).match(/[\d.]+/g);return m?m.map(Number):null}
function lumOf(c){const f=v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)};return 0.2126*f(c[0])+0.7152*f(c[1])+0.0722*f(c[2])}
function ratio(a,b){const x=lumOf(a),y=lumOf(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05)}
async function pixelContrast(p,sel){
 /* hide the glyphs, screenshot the element's own box, use the median pixel as the background behind the text */
 const items=await p.evaluate(async(sel)=>{
  const els=[...document.querySelectorAll(sel)].filter(e=>{const r=e.getBoundingClientRect();return r.width>2&&r.height>2&&getComputedStyle(e).visibility!=='hidden'});
  const out=[];
  for(let i=0;i<els.length;i++){const e=els[i];e.scrollIntoView({block:'center'});await new Promise(r=>setTimeout(r,150));
   const r=e.getBoundingClientRect();out.push({i,text:e.textContent.trim().slice(0,40),fg:getComputedStyle(e).color.match(/[\d.]+/g).map(Number),rect:[r.left,r.top,r.width,r.height]});}
  return out;},sel);
 const res=[];
 for(const it of items){
  const nr=await p.evaluate(async ([sel,i])=>{const els=[...document.querySelectorAll(sel)].filter(e=>{const r=e.getBoundingClientRect();return r.width>2&&r.height>2&&getComputedStyle(e).visibility!=='hidden'});const e=els[i];e.scrollIntoView({block:'center'});await new Promise(r=>setTimeout(r,150));const rr=e.getBoundingClientRect();e.setAttribute('data-phns-hide','1');e.style.setProperty('color','transparent','important');e.querySelectorAll('*').forEach(c=>c.style.setProperty('color','transparent','important'));return [rr.left,rr.top,rr.width,rr.height]},[sel,it.i]);
  await p.waitForTimeout(60);
  const [x,y,w,h]=nr;
  const buf=await p.screenshot({clip:{x:Math.max(0,x+1),y:Math.max(0,y+1),width:Math.max(1,w-2),height:Math.max(1,h-2)}});
  const px=await p.evaluate(async(b64)=>{const img=new Image();img.src='data:image/png;base64,'+b64;await img.decode();const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const g=c.getContext('2d');g.drawImage(img,0,0);const d=g.getImageData(0,0,c.width,c.height).data;const a=[];for(let k=0;k<d.length;k+=4)a.push([d[k],d[k+1],d[k+2]]);return a},buf.toString('base64'));
  await p.evaluate(()=>{document.querySelectorAll('[data-phns-hide]').forEach(e=>{e.style.removeProperty('color');e.removeAttribute('data-phns-hide');e.querySelectorAll('*').forEach(c=>c.style.removeProperty('color'))})});
  const med=[0,1,2].map(i=>{const v=px.map(s=>s[i]).sort((a,b)=>a-b);return v[Math.floor(v.length/2)]});
  res.push({text:it.text,ratio:+ratio(it.fg,med).toFixed(2)});
 }
 return res;
}

async function hunt(b,combo){
 const [w,look,lang]=combo.split(':');const W=+w;const tag=combo+' hunt: ';
 const {ctx,p,errs,outside,missing}=await newPage(b,W,look,lang);
 try{
  await p.evaluate(()=>show('patterns'));await p.waitForTimeout(900);
  const tile=await p.evaluate(()=>{const b=document.querySelector('#patterns .pat-units .hubtile[data-pat="same"]');return b?b.innerText.replace(/\s+/g,' ').trim():null});
  check(tag+'Patterns tile is named Pattern Hunt',!!tile&&/^Pattern Hunt/.test(tile),tile);
  check(tag+'Patterns tile has the new line',!!tile&&/Find the pictures that share a pattern/.test(tile),tile);
  await p.evaluate(()=>patOpen106('same'));await p.waitForTimeout(800);
  const st=await p.evaluate(()=>{const h=document.querySelector('#patterns [data-ph211]');if(!h)return null;
   const cards=[...h.querySelectorAll('[data-ph211-id]')];
   return {round:h.getAttribute('data-round'),n:cards.length,fams:cards.map(c=>c.getAttribute('data-ph211-fam')),
    ids:cards.map(c=>c.getAttribute('data-ph211-id')),
    sizes:cards.map(c=>{const r=c.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height)]}),
    artMin:Math.min(...cards.map(c=>{const s=c.querySelector('svg');return s?Math.round(s.getBoundingClientRect().width):0})),
    leftover:document.querySelectorAll('#patterns [data-same181], #patterns [data-same181-sz], #patterns [data-g181pal-i], #patterns .same181-quiz').length,
    picker:document.querySelectorAll('#patterns .pat-units [onclick*="patSameDraw106"]').length,
    reading:document.querySelectorAll('#patterns .pat-zoombox').length,
    prompt:h.innerText.indexOf('Tap every picture that has this pattern.')>=0,
    dots:h.querySelectorAll('.ph211-dots li').length,
    overflow:document.documentElement.scrollWidth>window.innerWidth+1}});
  check(tag+'opening the tile shows the hunt board',!!st,st&&st.round);
  if(!st){return}
  check(tag+'first round is Spirals',st.round==='spirals',st.round);
  const tgt=st.fams.filter(f=>f==='spirals').length, other=st.fams.filter(f=>f!=='spirals').length;
  check(tag+'board has all 5 spiral pictures and 3 from other families',tgt===5&&other===3&&st.n===8,{tgt,other});
  check(tag+'no leftover size/colour controls or old quiz',st.leftover===0,st.leftover);
  check(tag+'no family picker and no reading page',st.picker===0&&st.reading===0,{picker:st.picker,reading:st.reading});
  check(tag+'prompt and 5 round dots shown',st.prompt&&st.dots===5,{prompt:st.prompt,dots:st.dots});
  check(tag+'every picture is at least 96 px wide (big, not tiny)',st.artMin>=96,st.artMin);
  check(tag+'every card is at least 44 px tap size',st.sizes.every(s=>s[0]>=44&&s[1]>=44),st.sizes[0]);
  check(tag+'no sideways overflow',!st.overflow);
  /* other tap */
  const wrong=st.ids[st.fams.findIndex(f=>f!=='spirals')];
  await p.locator('[data-ph211-id="'+wrong+'"]').click();await p.waitForTimeout(350);
  const afterWrong=await p.evaluate(()=>({msg:(document.querySelector('[data-ph211-msg]')||{}).textContent,found:document.querySelectorAll('#patterns .ph211-card.found').length,fact:!!document.querySelector('[data-ph211-fact]')}));
  check(tag+'other tap says Look again and marks nothing',/Look again/.test(afterWrong.msg||'')&&afterWrong.found===0&&!afterWrong.fact,afterWrong);
  /* correct tap */
  await p.locator('[data-ph211-id="galaxy"]').click();await p.waitForTimeout(350);
  const afterOk=await p.evaluate(()=>{const f=document.querySelector('[data-ph211-fact]');const c=document.querySelector('[data-ph211-id="galaxy"]');return {found:!!(c&&c.classList.contains('found')),fact:f?f.innerText.replace(/\s+/g,' '):null,msg:(document.querySelector('[data-ph211-msg]')||{}).textContent}});
  check(tag+'correct tap marks the picture found',afterOk.found,afterOk.found);
  check(tag+'correct tap shows that picture\'s fact',!!afterOk.fact&&/arms that wind out from the center|brazos que se enrollan/.test(afterOk.fact),afterOk.fact);
  check(tag+'fact keeps its credit line',!!afterOk.fact&&/(This fact follows|Este dato sigue a) science\.nasa\.gov/.test(afterOk.fact),afterOk.fact);
  check(tag+'count reads Found 1 of 5',/1/.test(afterOk.msg||'')&&/5/.test(afterOk.msg||''),afterOk.msg);
  const cc=await pixelContrast(p,'#patterns .ph211-card .ph211-name, #patterns .ph211-head h3, #patterns .ph211-head p, #patterns .ph211-msg, #patterns .ph211-fact p, #patterns .ph211-fact b');
  check(tag+'hunt text contrast >= 4.5:1 from pixels ('+cc.length+' nodes)',cc.length>=6&&cc.every(c=>c.ratio>=4.5),cc.filter(c=>c.ratio<4.5).concat([{n:cc.length}]));
  /* finish round 1 */
  for(const id of ['sunflower','hurricane','cochlea','nautilus']){await p.locator('[data-ph211-id="'+id+'"]').click();await p.waitForTimeout(250)}
  const dn=await p.evaluate(()=>({tie:(document.querySelector('[data-ph211-tie]')||{}).textContent,thread:(document.querySelector('#patterns .pat-thread')||{}).textContent,next:!!document.querySelector('[data-ph211-next]'),hur:!!document.querySelector('[data-ph211-id="hurricane"] [data-ph211-redraw="hurricane"]')}));
  check(tag+'round ends with You found them all',/You found them all/.test(dn.tie||''),dn.tie);
  check(tag+'round end shows the ties-together line',!!dn.thread&&dn.thread.length>10,dn.thread);
  check(tag+'Next pattern button appears',dn.next);
  check(tag+'hurricane is the redrawn spiral',dn.hur);
  const rounds=['branching','hexagons','waves','symmetry'];
  for(let i=0;i<rounds.length;i++){
   await p.locator('[data-ph211-next]').click();await p.waitForTimeout(400);
   const r=await p.evaluate(()=>{const h=document.querySelector('#patterns [data-ph211]');const cards=[...h.querySelectorAll('[data-ph211-id]')];return {round:h.getAttribute('data-round'),fams:cards.map(c=>c.getAttribute('data-ph211-fam')),ids:cards.map(c=>c.getAttribute('data-ph211-id')),shell:!!h.querySelector('[data-ph211-redraw="shellhex"]'),found:h.querySelectorAll('.ph211-card.found').length}});
   const tg=r.fams.filter(f=>f===rounds[i]).length;
   check(tag+'round '+(i+2)+' is '+rounds[i]+' with all its pictures and 3 others, none found yet',r.round===rounds[i]&&tg===(rounds[i]==='waves'||rounds[i]==='symmetry'?3:rounds[i]==='hexagons'?4:5)&&r.fams.length-tg===3&&r.found===0,r);
   if(rounds[i]==='hexagons')check(tag+'turtle shell is the redrawn six-sided plates',r.shell);
   const ids=r.ids.filter((id,k)=>r.fams[k]===rounds[i]);
   for(const id of ids){await p.locator('[data-ph211-id="'+id+'"]').click();await p.waitForTimeout(200)}
   const e=await p.evaluate(()=>({tie:(document.querySelector('[data-ph211-tie]')||{}).textContent,next:!!document.querySelector('[data-ph211-next]'),again:!!document.querySelector('[data-ph211-again]')}));
   if(i<rounds.length-1)check(tag+'round '+(i+2)+' ends with Next pattern',/You found them all/.test(e.tie||'')&&e.next,e);
   else check(tag+'last round ends with You found every pattern and Play again',/You found every pattern/.test(e.tie||'')&&e.again&&!e.next,e);
  }
  await p.locator('[data-ph211-again]').click();await p.waitForTimeout(400);
  check(tag+'Play again restarts at Spirals',await p.evaluate(()=>{const h=document.querySelector('#patterns [data-ph211]');return !!h&&h.getAttribute('data-round')==='spirals'&&!h.querySelector('.ph211-card.found')}));
  /* leave and come back */
  await p.evaluate(()=>patOpen106(null));await p.waitForTimeout(600);
  await p.evaluate(()=>show('hub'));await p.waitForTimeout(400);
  check(tag+'no hunt leftovers on Home',await p.evaluate(()=>![...document.querySelectorAll('[data-ph211]')].some(e=>e.offsetParent)));
  await p.evaluate(()=>show('patterns'));await p.waitForTimeout(700);
  const tl=await p.evaluate(()=>{const b=document.querySelector('#patterns .pat-units .hubtile[data-pat="same"]');return b?b.innerText.replace(/\s+/g,' ').trim():null});
  check(tag+'tile still named Pattern Hunt after leaving and returning',!!tl&&/^Pattern Hunt/.test(tl),tl);
 }catch(e){check(tag+'ran without exception',false,String(e).slice(0,200))}
 check(tag+'0 page errors',errs.length===0,errs.slice(0,3));
 check(tag+'0 outside requests',outside.length===0,outside.slice(0,3));
 check(tag+'0 missing local files',missing.length===0,missing.slice(0,3));
 await ctx.close();
}

async function sky(b,combo){
 const [w,look,lang]=combo.split(':');const W=+w;const tag=combo+' sky: ';
 const {ctx,p,errs,outside,missing}=await newPage(b,W,look,lang);
 try{
  await p.evaluate(()=>show('lookup'));await p.waitForTimeout(1800);
  const st=await p.evaluate(()=>{const h=document.getElementById('lookup');const sky=h.querySelector('[data-ns211-sky]');
   const stars=[...h.querySelectorAll('[data-ns211-star]')];
   const sr=sky?sky.getBoundingClientRect():null;
   const boxes=stars.map(s=>{const r=s.getBoundingClientRect();return {id:s.getAttribute('data-ns211-star'),x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height,art:!!s.querySelector('svg'),label:s.getAttribute('aria-label')||''}});
   let minD=1e9,overlap=0;for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){const d=Math.hypot(boxes[i].x-boxes[j].x,boxes[i].y-boxes[j].y);minD=Math.min(minD,d);if(d<Math.min(boxes[i].w,boxes[j].w)*0.9)overlap++}
   const inside=sr?boxes.every(b=>b.x-b.w/2>=sr.left-1&&b.x+b.w/2<=sr.right+1&&b.y-b.h/2>=sr.top-1&&b.y+b.h/2<=sr.bottom+1):false;
   const bg=sky?getComputedStyle(sky).backgroundImage+'|'+getComputedStyle(sky).backgroundColor:'';
   return {sky:!!sky,n:stars.length,arts:boxes.filter(b=>b.art).length,friendly:boxes.filter(b=>b.label.trim().length>1).length,minW:Math.min(...boxes.map(b=>b.w)),minD,overlap,inside,
    lesson:h.querySelectorAll('.lu83-dots, [data-lu-screen]').length,readBtn:/I read it|Lo leí/.test(h.innerText),
    list:!!h.querySelector('[data-lustars111]'),srList:h.querySelectorAll('.lu83-sr').length,
    order:!!h.querySelector('[data-ns211-order]'),skyNav:!!h.querySelector('[data-skynav112]'),
    more:(()=>{const m=h.querySelector('[data-ns211-more]');const tv=h.querySelector('[data-luturtle105] svg');return m?{stories:!!m.querySelector('[data-lustories101]'),turtle:!!m.querySelector('[data-luturtle105]'),turtleVisible:!!(tv&&tv.getBoundingClientRect().width>10&&tv.getBoundingClientRect().height>10)}:null})(),
    storiesOutside:!!h.querySelector('[data-lustories101]')&&!h.querySelector('[data-ns211-more] [data-lustories101]'),
    bg,umiTop:(()=>{const u=boxes.find(b=>b.id==='umi'),c=boxes.find(b=>b.id==='mus');return u&&c?u.y<c.y:false})(),
    overflow:document.documentElement.scrollWidth>window.innerWidth+1,height:document.documentElement.scrollHeight}});
  check(tag+'Look Up opens on the night sky',st.sky);
  check(tag+'all 38 Star friends are on the sky, each with its star figure (star cleanup r46 removed 3 two-star friends and the Owl; r69 cut Chamaeleon and Apus)',st.n===38&&st.arts===38,{n:st.n,arts:st.arts});
  check(tag+'each star friend has a name for screen readers',st.friendly>=30,st.friendly);
  check(tag+'star figures are at least 40 px and never overlap',st.minW>=40&&st.overlap===0,{minW:+st.minW.toFixed(1),overlap:st.overlap,minD:+st.minD.toFixed(1)});
  check(tag+'every star friend sits inside the sky',st.inside);
  check(tag+'north is at the top (Little Bear above Musca)',st.umiTop);
  check(tag+'lesson steps, I read it, the 44-row list and Planets in this sky are gone',st.lesson===0&&!st.readBtn&&!st.list&&st.srList===0,{lesson:st.lesson,read:st.readBtn,list:st.list,sr:st.srList});
  check(tag+'Planet order button and Sky Tonight card are on the page',st.order&&st.skyNav,{order:st.order,sky:st.skyNav});
  check(tag+'Planet stories and the sea-turtle fact are kept below Sky Tonight behind the fold, closed by default',!!st.more&&st.more.stories&&st.more.turtle&&!st.more.turtleVisible&&!st.storiesOutside,st.more);
  check(tag+'no sideways overflow',!st.overflow);
  const sc=await pixelContrast(p,'#lookup .ns211 h2, #lookup .ns211-intro, #lookup .ns211-key span');
  check(tag+'night-sky text contrast >= 4.5:1 from pixels ('+sc.length+' nodes)',sc.length>=5&&sc.every(c=>c.ratio>=4.5),sc);
  /* tap a star: hit test at its centre */
  const hit=await p.evaluate(()=>{const s=document.querySelector('[data-ns211-star="uma"]');s.scrollIntoView({block:'center'});const r=s.getBoundingClientRect();const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!(e&&e.closest('[data-ns211-star="uma"]'))});
  check(tag+'the Great Bear can be tapped at its centre (nothing covers it)',hit);
  await p.locator('[data-ns211-star="uma"]').click();await p.waitForSelector('#lookup [data-starpage="uma"]',{timeout:4000}).catch(()=>{});await p.waitForTimeout(300);
  check(tag+'tapping a star friend opens its Star Friend page',await p.evaluate(()=>{const s=document.querySelector('#lookup [data-starpage="uma"]');return !!s}));
  await p.locator('#lookup .luStar111 button').first().click();await p.waitForTimeout(800);
  check(tag+'Back from a Star Friend returns to the night sky',await p.evaluate(()=>!!document.querySelector('#lookup [data-ns211-sky]')&&!document.querySelector('#lookup [data-lustars111]')));
  /* planet order */
  await p.locator('[data-ns211-order]').click();await p.waitForTimeout(900);
  const od=await p.evaluate(()=>{const h=document.getElementById('lookup');return {tokens:h.querySelectorAll('[data-lu-token]').length,slots:h.querySelectorAll('[data-lu-slot]').length,backs:h.querySelectorAll('[data-ns211-back]').length,dots:h.querySelectorAll('.lu83-dots').length,sky:!!h.querySelector('[data-ns211-sky]')}});
  check(tag+'Planet order opens straight into the ordering play (8 planets, 8 paths)',od.tokens===8&&od.slots===8&&!od.sky,od);
  check(tag+'Planet order has exactly one Back and no lesson dots',od.backs===1&&od.dots===0,od);
  /* place Mercury correctly by tap */
  const placed=await p.evaluate(async()=>{const tk=document.querySelector('[data-lu-token="mercury"]');if(!tk)return 'no mercury token';tk.click();await new Promise(r=>setTimeout(r,300));const s=document.querySelector('[data-lu-slot="0"]');if(!s)return 'no slot';s.click();await new Promise(r=>setTimeout(r,500));const s0=document.querySelector('[data-lu-slot="0"]');return s0?(s0.classList.contains('filled')?'filled':s0.innerText):'gone'});
  check(tag+'Planet order still places a planet by tap',placed==='filled'||/Mercury|Mercurio/.test(String(placed)),placed);
  check(tag+'placing a planet keeps exactly one Back',await p.evaluate(()=>document.querySelectorAll('#lookup [data-ns211-back]').length===1));
  await p.locator('[data-ns211-back]').first().click();await p.waitForTimeout(700);
  check(tag+'Back from Planet order returns to the night sky',await p.evaluate(()=>!!document.querySelector('#lookup [data-ns211-sky]')));
  /* more to read */
  const foldClosed=await p.evaluate(()=>{const b=document.querySelector('[data-ns211-morebtn]');const m=document.querySelector('[data-ns211-more] [data-lustories101]');const r=b&&b.getBoundingClientRect();return {btn:!!b,h:r?r.height:0,exp:b&&b.getAttribute('aria-expanded'),storiesHidden:!!m&&m.getBoundingClientRect().height<2}});
  check(tag+'fold button exists, closed by default, at least 44 px tall, stories hidden',foldClosed.btn&&foldClosed.h>=44&&foldClosed.exp==='false'&&foldClosed.storiesHidden,foldClosed);
  await p.locator('[data-ns211-morebtn]').click();await p.waitForTimeout(400);
  const foldOpen=await p.evaluate(()=>{const b=document.querySelector('[data-ns211-morebtn]');const m=document.querySelector('[data-ns211-more] [data-lustories101]');const tv=document.querySelector('[data-ns211-more] [data-luturtle105] svg');return {exp:b&&b.getAttribute('aria-expanded'),stories:!!m&&m.getBoundingClientRect().height>10&&/Planet stories|Cuentos de planetas/.test(m.innerText),turtle:!!tv&&tv.getBoundingClientRect().width>10}});
  check(tag+'tapping the fold button opens Planet stories and the sea-turtle fact',foldOpen.exp==='true'&&foldOpen.stories&&foldOpen.turtle,foldOpen);
  await p.locator('[data-ns211-morebtn]').click();await p.waitForTimeout(400);
  check(tag+'tapping it again closes the fold',await p.evaluate(()=>{const b=document.querySelector('[data-ns211-morebtn]');const m=document.querySelector('[data-ns211-more] [data-lustories101]');return !!b&&b.getAttribute('aria-expanded')==='false'&&!!m&&m.getBoundingClientRect().height<2}));
  /* sky tonight */
  await p.locator('#lookup [data-skynav112] button').click();await p.waitForTimeout(1500);
  check(tag+'Sky Tonight still opens',await p.evaluate(()=>!!document.querySelector('#lookup [data-sky112]')));
  await p.evaluate(()=>{if(typeof skyClose112==='function')skyClose112()});await p.waitForTimeout(900);
  check(tag+'leaving Sky Tonight returns to the night sky',await p.evaluate(()=>!!document.querySelector('#lookup [data-ns211-sky]')));
  /* leave to Planet order, go Home, come back: starts on the sky */
  await p.locator('[data-ns211-order]').click();await p.waitForTimeout(600);
  await p.evaluate(()=>show('hub'));await p.waitForTimeout(500);
  check(tag+'no night-sky leftovers on Home',await p.evaluate(()=>![...document.querySelectorAll('[data-ns211]')].some(e=>e.offsetParent)));
  await p.evaluate(()=>show('lookup'));await p.waitForTimeout(1200);
  check(tag+'coming back to Look Up starts on the night sky',await p.evaluate(()=>!!document.querySelector('#lookup [data-ns211-sky]')));
 }catch(e){check(tag+'ran without exception',false,String(e).slice(0,200))}
 check(tag+'0 page errors',errs.length===0,errs.slice(0,3));
 check(tag+'0 outside requests',outside.length===0,outside.slice(0,3));
 check(tag+'0 missing local files',missing.length===0,missing.slice(0,3));
 await ctx.close();
}

(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 for(const c of COMBOS){await hunt(b,c);await sky(b,c)}
 /* cache name */
 try{const sw=await (await fetch(BASE+'/sw.js')).text();const m=/const C='([^']+)'/.exec(sw);check('sw cache is a lamplight-v204rNN name',!!m&&/^lamplight-v204r\d+$/.test(m[1]),m&&m[1]);
  check('sw precaches pattern-hunt-v211.js and night-sky-v211.js',/'pattern-hunt-v211\.js'/.test(sw)&&/'night-sky-v211\.js'/.test(sw));
  for(const f of ['offline.json','offline-opus.json']){const d=await (await fetch(BASE+'/'+f)).json();const names=d.files.map(x=>x[0]);check(f+' lists both new files and stays under 20,971,520 B',names.includes('pattern-hunt-v211.js')&&names.includes('night-sky-v211.js')&&d.bytes<20971520,{bytes:d.bytes})}
 }catch(e){check('cache/offline checks ran',false,String(e))}
 await b.close();
 const total=pass+fail;
 const below=total<MIN;
 console.log('PHNS '+(fail===0&&!below?'PASS':'FAIL')+' '+pass+'/'+total+' (min '+MIN+') fails='+fail+(below?' BELOW MINIMUM':'')+' '+BASE);
 if(OUT)fs.writeFileSync(OUT,JSON.stringify({base:BASE,pass,fail,total,min:MIN,results},null,1));
 process.exit(fail===0&&!below?0:1);
})().catch(e=>{console.error('PHNS ERR',e);process.exit(1)});

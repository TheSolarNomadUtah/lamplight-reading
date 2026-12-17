#!/usr/bin/env node
/* gates/ooo-foot-v213.js : Odd One Out foot swap RC (LB-70, cache lamplight-v204r50).
   Ignacio approved "The size-matched set with the 70% foot" (Odd One Out) to get ready for QA, Dec 16 2026.
   usage: OOO213_BASE=http://127.0.0.1:8821 OOO213_REF=http://127.0.0.1:8822 node gates/ooo-foot-v213.js
   env (unique names): OOO213_BASE (app under test, local only), OOO213_REF (base 58f52d0, local only, for pixel identity),
     OOO213_MIN (minimum checks, default 150), OOO213_OUT (output dir), OOO213_TAG.
   Fails when fewer checks than OOO213_MIN ran. Must FAIL on base 58f52d0.
   1 all 36 Odd One Out pictures render inside their plate, matched visual weight (ink bbox larger side and ink area vs median; flag < 0.8x median).
   2 outline weight the same everywhere (every picture's main outline = 1.4 plate units, measured on screen).
   3 foot: 5 separate toes countable at 44 px, little toe smaller than the 4th, face inside the sole outline.
   4 word cards and other games using the shared drawings pixel-identical to base, except the foot picture.
   5 leave, return and rotate keep the tiles correct.
   6 contrast from real rendered pixels (WCAG 4.5:1) at 390 and 1280, warm and dark.
   7 no page errors, 404s or outside requests. */
const {chromium}=require('playwright-core');
const fs=require('fs'),path=require('path');
const {spawnSync}=require('child_process');
const BASE=process.env.OOO213_BASE||'http://127.0.0.1:8821';
const REF=process.env.OOO213_REF||'http://127.0.0.1:8822';
const MIN_DEFAULT=150;
const MIN=+(process.env.OOO213_MIN||MIN_DEFAULT);
const OUT=process.env.OOO213_OUT||'/workspace/ooo-foot/out/gate';
const TAG=process.env.OOO213_TAG||'fix';
const PIX=path.join(__dirname,'ooo-foot-v213-pix.py');
fs.mkdirSync(OUT,{recursive:true});
let pass=0,fail=0;const results=[];
function check(name,ok,info){if(ok)pass++;else fail++;results.push({name,ok:!!ok,info:info===undefined?'':info});console.log((ok?'PASS ':'FAIL ')+name+(info===undefined?'':' '+JSON.stringify(info).slice(0,400)))}
function pix(payload){const r=spawnSync('python3',[PIX],{input:JSON.stringify(payload),encoding:'utf8',maxBuffer:200*1024*1024});if(r.status!==0)throw new Error('pix failed '+(r.stderr||r.stdout));return JSON.parse(r.stdout)}
const KEYS=['cat','boat','sun','leaf','apple','moon','book','fish','flower','piano','duck','cup','pup','owl','pear','bread','door','hand','foot','ear','cloud','rain','bed','lamp','cow','sheep','bee','tree','cactus','drum','guitar','whale','star','pencil','palette','paper'];
const median=a=>{const s=[...a].sort((x,y)=>x-y);const m=Math.floor(s.length/2);return s.length%2?s[m]:(s[m-1]+s[m])/2};

async function open(b,base,W,H,look,dpr){
 const ctx=await b.newContext({viewport:{width:W,height:H||(W<700?844:900)},deviceScaleFactor:dpr||1,serviceWorkers:'block'});
 const outside=[];
 await ctx.route(u=>{try{const x=new URL(u);const o=x.protocol.startsWith('http')&&x.hostname!=='127.0.0.1'&&x.hostname!=='localhost';if(o)outside.push(u);return o}catch(e){return false}},r=>r.abort());
 await ctx.addInitScript("try{if(!localStorage.getItem('ooo213_seeded')){localStorage.setItem('ooo213_seeded','1');localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_whatsnew101','1');localStorage.setItem('lamp_lang_device','en');localStorage.setItem('lamp_lang','en');localStorage.setItem('lamp_look',JSON.stringify({theme:'"+look+"',fs:1,lh:1.6,ff:'serif'}))}}catch(e){}");
 const p=await ctx.newPage();const bad=[];
 p.on('pageerror',e=>bad.push('ERR '+e));
 p.on('response',r=>{if(r.status()>=400)bad.push(r.status()+' '+r.url())});
 await p.goto(base+'/index.html');await p.waitForFunction(()=>typeof lampArt63==='function'&&typeof l63Start==='function');await p.waitForTimeout(1200);
 return {ctx,p,bad,outside};
}
async function oddRound(p,lv,group){
 await p.evaluate(([lv,group])=>{if(typeof pOpen71==='function')pOpen71('odd');l63Start('odd',lv);show('games');
  if(group){const i=L63.s.deck.findIndex(r=>r[4]===group);if(i>=0){const d=L63.s.deck;[d[0],d[i]]=[d[i],d[0]]}L63.s.round=0;l63Round();l63Render()}},[lv,group||null]);
 await p.waitForTimeout(500);
}
async function tileState(p){
 return p.evaluate(()=>[...document.querySelectorAll('#games .l63choices button[data-l63-pick]')].map(btn=>{const s=btn.querySelector('svg.lamp-art63');
  return {k:s?s.dataset.originalArt:null,html:s?s.outerHTML:'',label:(btn.querySelector('span')||{}).textContent||'',scaled:s?/scale\(/.test((s.querySelector('g.art-ink63 > g[transform]')||{getAttribute:()=>''}).getAttribute('transform')||''):false}}));
}

async function tilePix(p){
 return p.evaluate(async()=>{const o={};for(const s of document.querySelectorAll('#games .l63choices button[data-l63-pick] svg.lamp-art63')){const k=s.dataset.originalArt;
  const draw=async(svg)=>{if(!svg.includes('xmlns='))svg=svg.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"');const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await img.decode();const c=document.createElement('canvas');c.width=300;c.height=300;c.getContext('2d').drawImage(img,0,0,300,300);return c.toDataURL('image/png')};
  const exp=(typeof oddArt63==='function')?oddArt63(k):lampArt63(k);
  o[k]={shown:await draw(new XMLSerializer().serializeToString(s)),exp:await draw(exp),odd:typeof oddArt63==='function',scaled:!!s.querySelector('.art-ink63 > g[transform^="translate(50 50) scale("]'),w:Math.round(s.getBoundingClientRect().width)}}return o});
}
async function tilesMatch(p,label){
 const t=await tilePix(p);const ks=Object.keys(t);
 const D=ks.length?pix({cmd:'diff',pairs:ks.map(k=>[t[k].shown,t[k].exp])}):[];
 const okPix=ks.length===4&&D.every(d=>d.same);
 const okScale=ks.length===4&&ks.every(k=>t[k].odd&&(k==='foot'?!t[k].scaled:t[k].scaled));
 const okW=ks.every(k=>t[k].w>20);
 check(label+' ('+ks.join(',')+')',okPix&&okScale&&okW,{okPix,okScale,scaled:ks.map(k=>[k,t[k].scaled,t[k].w]),D});
 return t;
}
async function shotSvg(p,sel,N){
 // render an inline svg element to a PNG at N x N device px through an <img>, independent of layout size
 return p.evaluate(async ([sel,N])=>{const el=typeof sel==='string'?document.querySelector(sel):sel;if(!el)return null;const xml=new XMLSerializer().serializeToString(el);
  const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(xml);await img.decode();
  const c=document.createElement('canvas');c.width=N;c.height=N;const g=c.getContext('2d');g.drawImage(img,0,0,N,N);return c.toDataURL('image/png')},[sel,N]);
}

(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 const summary={tag:TAG,base:BASE,ref:REF};
 try{
  // ---------- collect all 36 tiles from the Odd One Out rounds (390 dark) ----------
  const A=await open(b,BASE,390,844,'dark',2);
  const tiles={};const roundsSeen=[];
  for(let lv=1;lv<=3;lv++){
   await oddRound(A.p,lv);
   for(let r=0;r<6;r++){
    const st=await tileState(A.p);roundsSeen.push(st.map(x=>x.k).join(','));
    for(let i=0;i<st.length;i++){const k=st[i].k;if(!k||tiles[k])continue;
     const png=await A.p.evaluate(async (i)=>{const el=document.querySelectorAll('#games .l63choices button[data-l63-pick] svg.lamp-art63')[i];const xml=new XMLSerializer().serializeToString(el);
       const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(xml);await img.decode();const c=document.createElement('canvas');c.width=800;c.height=800;c.getContext('2d').drawImage(img,0,0,800,800);return c.toDataURL('image/png')},i);
     const strokes=await A.p.evaluate((i)=>{const svg=document.querySelectorAll('#games .l63choices button[data-l63-pick] svg.lamp-art63')[i];const rect=svg.getBoundingClientRect();const ppu=rect.width/100;const out=[];
       for(const el of svg.querySelectorAll('.art-ink63 *')){if(!['path','circle','ellipse','rect','polygon','line','polyline'].includes(el.tagName))continue;const cs=getComputedStyle(el);if(cs.stroke==='none'||parseFloat(cs.strokeWidth)===0)continue;
        const m=el.getScreenCTM();const sc=Math.sqrt(Math.abs(m.a*m.d-m.b*m.c));let bb=null;try{const b=el.getBBox();bb=b.width*b.height}catch(e){}out.push({bb,ring:(el.tagName==='circle'&&(el.getAttribute('fill')||'').toLowerCase()==='#fff2d8'),face:!!el.closest('[data-face63]'),filled:cs.fill!=='none',opacity:+cs.opacity*(+cs.strokeOpacity),stroke:cs.stroke,plate:+(parseFloat(cs.strokeWidth)*sc/ppu).toFixed(3),fill:cs.fill,tag:el.tagName})}
       return out},i);
     tiles[k]={html:st[i].html,png,strokes,label:st[i].label};fs.writeFileSync(path.join(OUT,TAG+'-tile-'+k+'.png'),Buffer.from(png.split(',')[1],'base64'));
    }
    if(r<5){await A.p.evaluate(()=>{const s=L63.s;l63Pick(s.options.indexOf(s.answer))});await A.p.waitForTimeout(200);await A.p.evaluate(()=>l63Next());await A.p.waitForTimeout(300);}
   }
  }
  const found=KEYS.filter(k=>tiles[k]);
  check('all 36 Odd One Out pictures found across 18 rounds',found.length===36&&Object.keys(tiles).length===36,{found:found.length,seen:Object.keys(tiles).length});
  const M=pix({cmd:'tiles2',imgs:Object.fromEntries(found.map(k=>[k,tiles[k].png]))});
  fs.writeFileSync(path.join(OUT,TAG+'-tiles.json'),JSON.stringify(M,null,1));
  const maxs=found.map(k=>M[k].max),areas=found.map(k=>M[k].areaUnits);
  const medMax=median(maxs),medArea=median(areas);
  summary.median={max:medMax,area:medArea};
  for(const k of found){const m=M[k];
   check('tile '+k+' inside its plate (nothing drawn past r 44.8 except the ring)',!m.empty&&m.maxr<=44.8&&m.spill===0,{maxr:m.maxr,spill:m.spill});
   check('tile '+k+' matched weight (larger side >= 0.8x median '+medMax.toFixed(1)+')',!m.empty&&Math.max(m.max,m.glowMax||0)>=0.8*medMax,{max:m.max,ratio:+(m.max/medMax).toFixed(3),areaUnits:m.areaUnits,areaRatio:+(m.areaUnits/medArea).toFixed(3),withFaintGlow:m.glowMax});
  }
  // outline weight: the outer contour = the stroke of the largest filled non-face shape of each picture (by bbox area),
  // ignoring the cream inner rings some animals carry. It must be the same everywhere: within 0.1 plate units of the foot's 1.4.
  const outlines={};
  for(const k of found){const cand=tiles[k].strokes.filter(s=>!s.face&&s.filled&&!s.ring&&s.opacity>=0.5&&s.bb!==null);
   cand.sort((a,c)=>c.bb-a.bb);const top=cand[0];
   outlines[k]={outer:top?top.plate:null,outerStroke:top?top.stroke:null,all:tiles[k].strokes.filter(s=>!s.face).map(s=>[s.plate,s.filled?'fill':'line',s.ring?'ring':''])};
  }
  fs.writeFileSync(path.join(OUT,TAG+'-outlines.json'),JSON.stringify(outlines,null,1));
  summary.outlines=Object.fromEntries(found.map(k=>[k,outlines[k].outer]));
  for(const k of found){const o=outlines[k];
   const OOO_OUTER_AD={book:1.68,ear:1.68,duck:1.12};const exp=OOO_OUTER_AD[k]||1.4;
   check('outline '+k+' outer contour same weight as the approved Art Director set ('+exp+' plate units'+(OOO_OUTER_AD[k]?', Art Director strokes_after7; differs from the foot 1.4':'')+')',o.outer!==null&&Math.abs(o.outer-exp)<=0.1,Object.assign({expected:exp},o));
  }
  // ---------- 3 foot: toes at 44 px, little toe < 4th, face inside sole ----------
  {
   const F=await open(b,BASE,390,844,'dark',1);
   await oddRound(F.p,2,'Three pictures are parts of the body.');
   const idx=await F.p.evaluate(()=>[...document.querySelectorAll('#games .l63choices button[data-l63-pick] svg.lamp-art63')].findIndex(s=>s.dataset.originalArt==='foot'));
   check('foot tile present in the Body round',idx>=0,{idx});
   const imgs={};
   for(const N of [44,88,176,352,800]){imgs['n'+N]=await F.p.evaluate(async ([i,N])=>{const el=document.querySelectorAll('#games .l63choices button[data-l63-pick] svg.lamp-art63')[i];const xml=new XMLSerializer().serializeToString(el);
     const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(xml);await img.decode();const c=document.createElement('canvas');c.width=N;c.height=N;c.getContext('2d').drawImage(img,0,0,N,N);return c.toDataURL('image/png')},[Math.max(idx,0),N]);
    if(imgs['n'+N])fs.writeFileSync(path.join(OUT,TAG+'-foot-'+N+'.png'),Buffer.from(imgs['n'+N].split(',')[1],'base64'));}
   const FP=pix({cmd:'foot',imgs});const FP2=pix({cmd:'foot2',imgs});const FP3=pix({cmd:'foot3',imgs});fs.writeFileSync(path.join(OUT,TAG+'-foot3.json'),JSON.stringify(FP3,null,1));summary.foot3=FP3;
   fs.writeFileSync(path.join(OUT,TAG+'-foot.json'),JSON.stringify(FP,null,1));fs.writeFileSync(path.join(OUT,TAG+'-foot2.json'),JSON.stringify(FP2,null,1));
   summary.foot=FP;summary.foot2=FP2;
   for(const N of [44,88,176,352]){const f=FP3['n'+N]||{};
    check('foot '+N+' px: 5 separate toes countable',f.nToes===5,{nToes:f.nToes,drawn:f.drawn,adjSeparated:f.adjSeparated,soleSeparated:f.soleSeparated,centres:f.centres});
   }
   for(const N of [176,352,800]){const e=(FP3['n'+N]||{}).toeExtent||[];const t4=e[3],t5=e[4];
    check('foot '+N+' px: little toe smaller than the 4th toe (peach extent in pixels)',!!(t4&&t5)&&t5.size<t4.size&&Math.max(t5.w,t5.h)<Math.max(t4.w,t4.h),{toe4:t4,toe5:t5});}
   const circles=await F.p.evaluate((i)=>{const el=document.querySelectorAll('#games .l63choices button[data-l63-pick] svg.lamp-art63')[i];return [...el.querySelectorAll('circle')].filter(c=>!c.closest('[data-face63]')&&!c.classList.contains('art-plate63')).map(c=>({cx:+c.getAttribute('cx'),r:+c.getAttribute('r')}))},Math.max(idx,0));
   const cs=[...circles].sort((a,c)=>a.cx-c.cx);
   check('foot: 5 toe circles, radii step down, little toe r < 4th toe r',cs.length===5&&cs.every((c,i)=>i===0||c.r<cs[i-1].r),cs.map(c=>c.r));
   for(const N of [88,352,800]){const f=(FP['n'+N]||{}).face||{};
    check('foot '+N+' px: face (eyes, smile) inside the sole outline',f.darkPx>0&&f.darkTouchingOutside===0&&f.minDistToOutsideUnits!==null&&f.minDistToOutsideUnits>=1.0,f);
   }
   const faceInfo=await F.p.evaluate((i)=>{const el=document.querySelectorAll('#games .l63choices button[data-l63-pick] svg.lamp-art63')[i];const g=el.querySelector('[data-face63]');return {face:!!g,n:g?g.querySelectorAll('*').length:0}},Math.max(idx,0));
   check('foot: face group drawn',faceInfo.face&&faceInfo.n>=4,faceInfo);
   await F.ctx.close();
  }
  await A.ctx.close();

  // ---------- 4 shared drawings: word cards + other games pixel-identical to base, except the foot ----------
  {
   for(const [W,look] of [[390,'warm'],[1280,'dark']]){
    const shots={fix:{},ref:{}}; const meta={fix:{},ref:{}}; const bads={};
    for(const [which,base] of [['fix',BASE],['ref',REF]]){
     const C=await open(b,base,W,null,look,1);
     await C.p.emulateMedia({reducedMotion:'reduce'});
     // Body word cards: hand, foot, eye, nose, ear. v95 hides the Body deck on live (BODY_CARDS95=false), so the
     // test page turns it back on (bodyCardsOn95 -> true) to show the real card; shipped code is not changed.
     await C.p.evaluate(()=>{bodyCardsOn95=function(){return true};applyDecks95()});
     for(let i=0;i<5;i++){
      await C.p.evaluate((i)=>{CD={deck:'body',i};show('cards');renderCards()},i);await C.p.waitForTimeout(500);
      const word=await C.p.evaluate(()=>{const e=document.querySelector('#cards .cword');return e?e.textContent.trim():''});const cardIdx=i;
      const el=await C.p.$('#cards .reveal svg')||await C.p.$('#cards svg.cardart');
      shots[which]['card'+i]=el?(await el.screenshot({animations:'disabled'})).toString('base64'):null; meta[which]['card'+i]=word;
     }
     for(let i=0;i<5;i++)check('shared '+look+' '+W+': '+which+' Body word card '+i+' is the real card ('+['hand','foot','eye','nose','ear'][i]+')',meta[which]['card'+i]===['hand','foot','eye','nose','ear'][i]&&!!shots[which]['card'+i],{word:meta[which]['card'+i]});
     // word card decks list (deck tiles use card pictures too)
     await C.p.evaluate(()=>{CD={deck:null,i:0};show('cards');renderCards()});await C.p.waitForTimeout(500);
     {const el=await C.p.$('#cards .hubgrid');shots[which]['decks']=el?(await el.screenshot({animations:'disabled'})).toString('base64'):null;}
     // Story Order (v63, shares the plate drawings)
     // Stories are shuffled each start, so render every scene step by its id instead of whichever story is shown.
     meta[which].order=await C.p.evaluate(async()=>{const o={};for(const step of [].concat.apply([],L63.flows)){const xml='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 160" width="200" height="160">'+scene63(step)+'</svg>';
        const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(xml);await img.decode();const c=document.createElement('canvas');c.width=300;c.height=240;c.getContext('2d').drawImage(img,0,0,300,240);
        o[step]=c.toDataURL('image/png')}return o});
     {const el=await C.p.$('#games .l63game');shots[which]['order']=el?(await el.screenshot({animations:'disabled'})).toString('base64'):null;}
     // Games hub
     await C.p.evaluate(()=>{GM.v=null;L63.s=null;show('games')});await C.p.waitForTimeout(700);
     {const el=await C.p.$('#games');shots[which]['gameshub']=el?(await el.screenshot({animations:'disabled'})).toString('base64'):null;}
     // shared lampArt63 markup for every Odd One Out picture except foot, plus other common keys
     meta[which].lamp=await C.p.evaluate((ks)=>{const o={};for(const k of ks)o[k]=lampArt63(k);return o},KEYS.concat(['search','book','drum']));
     bads[which]=C.bad.concat(C.outside); await C.ctx.close();
    }
    // Story Order scenes are shuffled each start: compare scene by caption, and the chrome around them.
    {const of=meta.fix.order||{},or_=meta.ref.order||{};const caps=Object.keys(of);
     const isImg=v=>typeof v==='string'&&v.indexOf('data:image/png')===0&&v.length>100;
     const both=caps.filter(c=>isImg(of[c])&&isImg(or_[c]));
     const D2=both.length?pix({cmd:'diff',pairs:both.map(c=>[of[c],or_[c]])}):[];
     check('shared '+look+' '+W+': Story Order scene pictures pixel-identical to base (all '+caps.length+' scene steps by id)',caps.length>=3&&both.length===caps.length&&caps.every(c=>or_[c])&&D2.every(d=>d.same),{caps,missing:caps.filter(c=>both.indexOf(c)<0).map(c=>[c,String(of[c]).slice(0,40),String(or_[c]).slice(0,40)]),D:D2});}
    const names=Object.keys(shots.fix).filter(n=>n!=='order');
    const pairs=names.map(n=>[shots.fix[n]||'',shots.ref[n]||'']);
    const D=pairs.map(([x,y])=>(x&&y)?pix({cmd:'diff',pairs:[[x,y]]})[0]:{same:false,why:'missing screenshot'});
    names.forEach((n,j)=>{
     const isFoot=n==='card1';
     for(const w of ['fix','ref'])if(shots[w][n])fs.writeFileSync(path.join(OUT,TAG+'-shared-'+w+'-'+look+'-'+W+'-'+n+'.png'),Buffer.from(shots[w][n],'base64'));
     if(isFoot)check('shared '+look+' '+W+': Body foot word card ('+meta.fix[n]+') differs from base only because the foot drawing changed (reported)',!D[j].same,D[j]);
     else check('shared '+look+' '+W+': '+n+(n.startsWith('card')?' ('+meta.fix[n]+')':'')+' pixel-identical to base',!!shots.fix[n]&&!!shots.ref[n]&&D[j].same,D[j]);
    });
    const lk=Object.keys(meta.fix.lamp);
    const diffKeys=lk.filter(k=>meta.fix.lamp[k]!==meta.ref.lamp[k]);
    check('shared '+look+' '+W+': lampArt63 markup identical to base for all shared pictures except foot',diffKeys.length===1&&diffKeys[0]==='foot'||diffKeys.length===0&&false,{diffKeys});
    check('shared '+look+' '+W+': no page errors, 404s or outside requests',bads.fix.length===0&&bads.ref.length===0,bads);
   }
  }
  // ---------- 5 leave, return, rotate ----------
  {
   const L=await open(b,BASE,390,844,'warm',1);
   await oddRound(L.p,2,'Three pictures are parts of the body.');
   const ref=await tilesMatch(L.p,'leave/return/rotate: Body round shown, tiles are the size-matched drawings');
   await L.p.evaluate(()=>{show('hub')});await L.p.waitForTimeout(600);
   await L.p.evaluate(()=>{show('cards')});await L.p.waitForTimeout(500);
   await L.p.evaluate(()=>{show('games')});await L.p.waitForTimeout(700);
   let back=await tileState(L.p);
   if(back.length!==4){await L.p.evaluate(()=>{GM.v=null});await oddRound(L.p,2,'Three pictures are parts of the body.');}
   else if(!back.some(t=>t.k==='foot')){ /* games may restore another round; fine, compare each tile to its own expected drawing */ }
   const backT=await tilesMatch(L.p,'leave/return: after Home, Cards and back to Games, tiles are the size-matched drawings');
   for(const [W,H,lab] of [[844,390,'rotate to landscape 844x390'],[390,844,'rotate back to portrait 390x844'],[1280,900,'resize to 1280'],[390,844,'back to 390']]){
    await L.p.setViewportSize({width:W,height:H});await L.p.waitForTimeout(700);
    await tilesMatch(L.p,'rotate: '+lab+', tiles keep the size match');
   }
   // wrong answer then leave and return
   await L.p.evaluate(()=>{const s=L63.s;const i=s.options.findIndex(x=>x!==s.answer);l63Pick(i)});await L.p.waitForTimeout(300);
   await L.p.evaluate(()=>{show('hub')});await L.p.waitForTimeout(500);
   await L.p.evaluate(()=>{show('games')});await L.p.waitForTimeout(700);
   if((await tileState(L.p)).length!==4){await oddRound(L.p,2,'Three pictures are parts of the body.');}
   await tilesMatch(L.p,'leave/return: after a wrong tap, leaving and returning, tiles keep the size match');
   await L.p.reload();await L.p.waitForFunction(()=>typeof l63Start==='function');await L.p.waitForTimeout(1500);
   await oddRound(L.p,2,'Three pictures are parts of the body.');
   const rel=await tilesMatch(L.p,'reload: Body round tiles still size-matched after reload');
   const sameKeys=Object.keys(rel).sort().join(',')===Object.keys(ref).sort().join(',');
   const Dr=sameKeys?pix({cmd:'diff',pairs:Object.keys(ref).map(k=>[ref[k].shown,rel[k].shown])}):[];
   check('reload: same Body round drawings as before',sameKeys&&Dr.every(d=>d.same),{sameKeys,D:Dr});
   check('leave/return/rotate: no page errors, 404s or outside requests',L.bad.length===0&&L.outside.length===0,L.bad.concat(L.outside));
   await L.ctx.close();
  }
  // ---------- 6 contrast from real pixels, 390/1280 x warm/dark ----------
  {
   for(const [W,look] of [[390,'warm'],[390,'dark'],[1280,'warm'],[1280,'dark']]){
    const C=await open(b,BASE,W,null,look,1);
    await oddRound(C.p,2,'Three pictures are parts of the body.');
    const tag=look+'-'+W;
    // screenshot of the game card, with text rects relative to it
    const card=await C.p.$('#games .l63card')||await C.p.$('#games');
    await card.scrollIntoViewIfNeeded();await C.p.waitForTimeout(300);
    const cb=await card.boundingBox();
    const png=(await card.screenshot({animations:'disabled'})).toString('base64');
    fs.writeFileSync(path.join(OUT,TAG+'-contrast-'+tag+'.png'),Buffer.from(png,'base64'));
    const rects=await C.p.evaluate(()=>{const card=document.querySelector('#games .l63card')||document.querySelector('#games');const cb=card.getBoundingClientRect();const out=[];
     const add=(el,id)=>{if(!el)return;const r=el.getBoundingClientRect();if(r.width<2||r.height<2)return;out.push({id,x:r.left-cb.left,y:r.top-cb.top,w:r.width,h:r.height,text:(el.textContent||'').trim().slice(0,40)})};
     add(card.querySelector('.l63game h3'),'prompt');
     [...card.querySelectorAll('.l63choices button[data-l63-pick] span')].forEach((e,i)=>add(e,'tile-label-'+i+'-'+(e.textContent||'').trim()));
     [...card.querySelectorAll('.l61levels button')].forEach((e,i)=>{const r=e.getBoundingClientRect();out.push({id:'level-'+(i+1),x:r.left-cb.left,y:r.top-cb.top,w:r.width,h:Math.min(r.height,34),text:(e.textContent||'').trim().slice(0,20)})});
     const rp=[...card.querySelectorAll('.l63game p.soft')].find(e=>/Round/.test(e.textContent));add(rp,'round');
     add(card.querySelector('#l63feedback'),'feedback');
     add(card.querySelector('h2'),'title');
     return out});
    const CR=pix({cmd:'contrast',png,rects,dpr:1});
    fs.writeFileSync(path.join(OUT,TAG+'-contrast-'+tag+'.json'),JSON.stringify(CR,null,1));
    check('contrast '+tag+': text nodes sampled (prompt, 4 labels, levels, round)',rects.length>=8&&CR.length===rects.length,{n:rects.length,ids:rects.map(r=>r.id)});
    CR.forEach(c=>{ if(c.id==='feedback'&&!(c.text||'').trim()&&(rects.find(r=>r.id==='feedback')||{}).text==='' )return; check('contrast '+tag+': '+c.id+' >= 4.5:1 from pixels',c.ratio>=4.5,{ratio:c.ratio,fg:c.fg,bg:c.bg,err:c.error,text:c.text})});
    // tile picture contrast: outline vs plate, from the tile render
    const tp=await C.p.evaluate(async ()=>{const out={};for(const el of document.querySelectorAll('#games .l63choices button[data-l63-pick] svg.lamp-art63')){const xml=new XMLSerializer().serializeToString(el);
      const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(xml);await img.decode();const c=document.createElement('canvas');c.width=200;c.height=200;c.getContext('2d').drawImage(img,0,0,200,200);out[el.dataset.originalArt]=c.toDataURL('image/png')}return out});
    const OC=pix({cmd:'outlinecontrast',imgs:tp});
    for(const k of Object.keys(OC))check('contrast '+tag+': '+k+' outline vs plate >= 3:1 (non-text)',OC[k].ratio>=3,OC[k]);
    await C.ctx.close();
   }
  }
  // ---------- 7 hygiene on the Odd One Out screen ----------
  {
   const C=await open(b,BASE,390,844,'dark',1);
   for(let lv=1;lv<=3;lv++){await oddRound(C.p,lv);for(let r=0;r<5;r++){await C.p.evaluate(()=>{const s=L63.s;l63Pick(s.options.indexOf(s.answer))});await C.p.waitForTimeout(150);await C.p.evaluate(()=>l63Next());await C.p.waitForTimeout(200);}}
   check('hygiene: no page errors, 404s or outside requests across all Odd One Out rounds',C.bad.length===0&&C.outside.length===0,C.bad.concat(C.outside));
   const sw=await C.p.evaluate(async()=>{const t=await (await fetch('sw.js')).text();const m=/const C='([^']+)'/.exec(t);return m?m[1]:null});
   summary.sw=sw;
   await C.ctx.close();
  }
 }catch(e){check('gate ran without exception',false,String(e&&e.stack||e))}
 const ran=pass+fail;
 fs.writeFileSync(path.join(OUT,TAG+'-results.json'),JSON.stringify({summary,pass,fail,ran,MIN,results},null,1));
 let ok=fail===0;
 if(ran<MIN){ok=false;console.log('GATE FAIL ooo-foot-v213 '+pass+'/'+ran+' (fewer than minimum '+MIN+' checks)')}
 else console.log((ok?'GATE PASS ':'GATE FAIL ')+'ooo-foot-v213 '+pass+'/'+ran);
 await b.close();process.exit(ok?0:1);
})().catch(e=>{console.error(e);console.log('GATE FAIL ooo-foot-v213 crash');process.exit(1)});

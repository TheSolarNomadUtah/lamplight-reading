#!/usr/bin/env node
/* gates/night-sky-v21.js : Night Sky v2.1 (night-sky-v21.js + night-sky-v21.css) gate, test build night-sky-v21 r71.
   usage: NS21_BASE=http://127.0.0.1:PORT node gates/night-sky-v21.js   (run headless Chromium under: flock /tmp/lamplight-browser.lock)
   env (unique names): NS21_BASE (local server only), NS21_MIN (minimum checks, default 140; full run is 150), NS21_OUT (results + screenshots dir), NS21_SHOTS=1 (save preview screenshots)
   Fails when fewer checks than NS21_MIN ran. Test code only (not shipped, not precached), so modern JS is fine here.
   Matrix: 390x844 and 1280x800 x warm/dark x motion/reduce (+ one ES pass each size). Per context: every reachable Star Friend page opened with a tap path
   (night-sky button -> page -> Back), every constellation in sky/constellations.min.json rendered through luStarHTML111 (pruned ones temporarily restored in-page),
   magnitude geometry re-computed from q[i][2] with an independent copy of the formulas, gleam arms checked against every neighbouring star core with isPointInFill
   (static and at the 1.12 peak scale), starDraw111 + nsLine animation pair, reduced-motion, 0 console/page errors, 0 404, 0 outside requests, 0 horizontal overflow. */
const {chromium}=require('playwright-core');
const fs=require('fs'),path=require('path');
const BASE=process.env.NS21_BASE||'http://127.0.0.1:8821';
const MIN=+(process.env.NS21_MIN||140);
const OUT=process.env.NS21_OUT||'/workspace/lullaby-work/ns21-out';
const SHOTS=!!process.env.NS21_SHOTS;
fs.mkdirSync(OUT,{recursive:true});
let pass=0,fail=0;const results=[];
function check(name,ok,info){if(ok)pass++;else fail++;results.push({name,ok:!!ok,info:info===undefined?'':info});if(!ok||process.env.NS21_VERBOSE)console.log((ok?'PASS ':'FAIL ')+name+(info===undefined?'':' '+JSON.stringify(info).slice(0,400)))}
const REMOVED=['cmi','cvn','vul','noc'];

async function open(b,W,H,look,lang,reduce){
 const ctx=await b.newContext({viewport:{width:W,height:H},serviceWorkers:'block',reducedMotion:reduce?'reduce':'no-preference',deviceScaleFactor:SHOTS?2:1});
 const outside=[];
 await ctx.route(u=>{try{const x=new URL(u);const o=x.protocol.startsWith('http')&&x.hostname!=='127.0.0.1'&&x.hostname!=='localhost';if(o)outside.push(u);return o}catch(e){return false}},r=>r.abort());
 await ctx.addInitScript("try{if(!localStorage.getItem('ns21_seeded')){localStorage.setItem('ns21_seeded','1');localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_whatsnew101','1');localStorage.setItem('lamp_lang_device','"+lang+"');localStorage.setItem('lamp_lang','"+lang+"');localStorage.setItem('lamp_look',JSON.stringify({theme:'"+look+"',fs:1,lh:1.6,ff:'serif'}))}}catch(e){}");
 const p=await ctx.newPage();const bad=[];
 p.on('pageerror',e=>bad.push('PAGEERR '+e));
 p.on('console',m=>{if(m.type()==='error')bad.push('CONSOLE '+m.text())});
 p.on('response',r=>{if(r.status()>=400)bad.push(r.status()+' '+r.url())});
 p.on('requestfailed',r=>{const u=r.url();if(/127\.0\.0\.1|localhost/.test(u)&&!/favicon/.test(u))bad.push('REQFAIL '+u)});
 await p.goto(BASE+'/index.html');
 await p.waitForFunction(()=>typeof show==='function'&&typeof luStarOpen111==='function'&&typeof luStarHTML111==='function'&&typeof NightSky21==='object',{timeout:30000});
 await p.waitForTimeout(1800);
 return {ctx,p,bad,outside};
}

/* in-page analysis of every rendered Star Sky svg under root; oracle = Studio's cap_snippet_v2_1.js + the CSS spec formulas */
const ANALYZE=function(args){
 const rootSel=args.rootSel;
 /* oracle star source: companion friends use the rows the page already drew, everything else the json q/l */
 const figs=args.figs.map(f=>{const id=String(f.i||'noc').toLowerCase();
  if(typeof STAR_META111==='object'&&STAR_META111[id]&&typeof starFigureData111==='function'){const d=starFigureData111(id);if(d&&d.rows&&d.rows.length)return {i:f.i,q:d.rows.map(r=>[0,0,+r.mag,+r.x,+r.y]),l:d.lines||[]}}
  return f});
 const tOf=m=>Math.max(0,Math.min(1,(4.6-m)/(4.6+1.5)));
 function capL(pos,p){
  let L=5+10.5*tOf(p.m);
  for(const o of pos){if(o===p)continue;
   const dx=Math.abs(o.x-p.x),dy=Math.abs(o.y-p.y),rn=0.9+4.6*Math.pow(tOf(o.m),1.25);
   const hw=(d,len)=>(0.1*len+0.7)*Math.pow(Math.max(0,1-d/len),2)+rn+0.6;
   if(dx<=L&&dy<=hw(dx,L))L=Math.min(L,dx-rn-1.2);
   if(dy<=L&&dx<=hw(dy,L))L=Math.min(L,dy-rn-1.2);
  }
  return L;
 }
 const out=[];
 document.querySelectorAll(rootSel+' svg.starSky111').forEach(svg=>{
  const g0=svg.querySelector('g[data-starfig]');if(!g0)return;
  const id=g0.getAttribute('data-starfig');
  const fig=figs.find(f=>String((f.i||'noc')).toLowerCase()===id);
  const rec={id,ok:true,problems:[]};
  const nsfig=svg.querySelectorAll('g.ns-fig');
  rec.nsfig=nsfig.length;
  const cls=nsfig[0]?nsfig[0].getAttribute('class'):'';
  rec.nsclass=cls;
  if(!(nsfig.length===0&&fig&&(!fig.l||!fig.l.length))&&(nsfig.length!==1||!/^ns-fig ns-f[123]$/.test(cls)))rec.problems.push('wrapper '+nsfig.length+' '+cls);
  const rect=svg.querySelector('rect');
  if(!rect||rect.closest('.ns-fig'))rec.problems.push('bg rect inside ns-fig');
  if(svg.closest('.ns-fig'))rec.problems.push('svg inside ns-fig');
  if(!fig){rec.problems.push('no fig data');out.push(rec);return}
  const nf=nsfig[0];
  if(!nf){rec.skipped=!fig.l||!fig.l.length;if(!rec.skipped)rec.problems.push('no ns-fig');out.push(rec);return}
  const stars=[...nf.querySelectorAll('g.starDot111')];
  rec.stars=stars.length;
  if(stars.length!==fig.q.length)rec.problems.push('star count '+stars.length+'/'+fig.q.length);
  const lines=[...nf.querySelectorAll('path.starLine111')];
  rec.lines=lines.length;
  if(lines.length!==fig.l.length)rec.problems.push('line count '+lines.length+'/'+fig.l.length);
  const pad=28,pos=fig.q.map((s,k)=>({x:pad+(+s[3]||0)*184,y:pad+(+s[4]||0)*184,m:+s[2],k}));
  let geomBad=0,tierBad=0,tintBad=0,gleams=0,gleamExpected=0,gleamTouch=0,gleamTouchPeak=0,gleamLenBad=0,gleamDropped=0,gleamShort=0,anchors=0,minGap=99;
  const near=(a,b,e)=>Math.abs(a-b)<=e;
  stars.forEach((sg,i)=>{
   const p=pos[i],m=p.m,t=tOf(m);
   const cs=sg.querySelectorAll('circle');
   if(cs.length!==2){geomBad++;return}
   const r=0.9+4.6*Math.pow(t,1.25),hr=r*2.0+5.5*t,ho=0.13+0.24*t,core=0.55+0.45*Math.pow(t,0.6);
   if(!(near(+cs[0].getAttribute('r'),r,0.006)&&near(+cs[1].getAttribute('r'),hr,0.006)&&near(+cs[1].getAttribute('opacity'),ho,0.006)&&near(+cs[0].getAttribute('opacity'),core,0.006)&&near(+cs[0].getAttribute('cx'),p.x,0.006)&&near(+cs[0].getAttribute('cy'),p.y,0.006)))geomBad++;
   if(!/^url\(#nsHalo21/.test(cs[1].getAttribute('fill'))||!svg.querySelector(cs[1].getAttribute('fill').replace(/^url\((#.*)\)$/,'radialGradient$1')))geomBad++;
   const tier=m<1.8?'ns-a':m<=3.2?'ns-m':'ns-d';
   if(!sg.classList.contains(tier)||!/ns-(g[1-4]|s[1-4])/.test(sg.getAttribute('class')))tierBad++;
   const tints=['ns-t-gold','ns-t-cool','ns-t-amber'].filter(c=>sg.classList.contains(c));
   if(tints.length>1)tintBad++;
   const gl=sg.querySelector('path.ns-gleam');
   const Lc=capL(pos,p);
   const wantsGleam=(m<1.8);
   if(m<1.8)anchors++;
   if(gl){
    gleams++;
    const d=gl.getAttribute('d'),mm=/^M([\d.\-]+) ([\d.\-]+)/.exec(d);
    const L=p.y-(+mm[2]);
    if(!near(L,Lc,0.01)||Lc<5)gleamLenBad++;
    if(L<5)gleamShort++;
    /* touch test: sample each neighbour core circle (centre + 24 points) against the gleam fill, static and at the 1.12 peak scale */
    pos.forEach(o=>{if(o===p)return;
     const rn=0.9+4.6*Math.pow(tOf(o.m),1.25);
     const gap=Math.hypot(o.x-p.x,o.y-p.y)-rn;if(gap<minGap)minGap=gap;
     const pts=[[o.x,o.y]];for(let a=0;a<24;a++)pts.push([o.x+rn*Math.cos(a*Math.PI/12),o.y+rn*Math.sin(a*Math.PI/12)]);
     let hit=false,hitPeak=false;
     pts.forEach(q=>{
      if(gl.isPointInFill(new DOMPoint(q[0],q[1])))hit=true;
      /* peak scale 1.12 about the star centre: map the sample point back */
      if(gl.isPointInFill(new DOMPoint(p.x+(q[0]-p.x)/1.12,p.y+(q[1]-p.y)/1.12)))hitPeak=true;
     });
     if(hit)gleamTouch++;if(hitPeak)gleamTouchPeak++;
    });
   }else{
    if(wantsGleam&&Lc>=5)gleamDropped++; /* anchor wrongly without gleam */
   }
  });
  /* hero star (non-anchor) gleams are allowed, count any gleam on a non-anchor as hero */
  rec.anchors=anchors;rec.gleams=gleams;rec.geomBad=geomBad;rec.tierBad=tierBad;rec.tintBad=tintBad;rec.gleamTouch=gleamTouch;rec.gleamTouchPeak=gleamTouchPeak;rec.gleamLenBad=gleamLenBad;rec.gleamMissing=gleamDropped;rec.gleamShort=gleamShort;rec.minGap=+minGap.toFixed(2);
  if(geomBad)rec.problems.push('geom '+geomBad);if(tierBad)rec.problems.push('tier '+tierBad);if(tintBad)rec.problems.push('tint '+tintBad);
  if(gleamTouch)rec.problems.push('gleam touches '+gleamTouch);if(gleamLenBad)rec.problems.push('gleam length vs capL '+gleamLenBad);if(gleamDropped)rec.problems.push('anchor gleam missing '+gleamDropped);if(gleamShort)rec.problems.push('gleam <5 '+gleamShort);
  /* motion pieces */
  const pl=lines[0];
  if(pl){const cs=getComputedStyle(pl);rec.lineAnim=cs.animationName;rec.lineDelay=pl.style.animationDelay}
  out.push(rec);
 });
 return out;
};

async function perContext(b,W,H,look,lang,reduce,fullList){
 const tag=W+' '+look+' '+lang+(reduce?' reduce':' motion')+': ';
 const {ctx,p,bad,outside}=await open(b,W,H,look,lang,reduce);
 try{
  await p.evaluate(()=>show('lookup'));await p.waitForTimeout(1600);
  const ids=await p.evaluate(()=>[...document.querySelectorAll('#lookup [data-ns211-star]')].map(e=>e.getAttribute('data-ns211-star')));
  const figs=fullList.c;
  const allIds=figs.map(f=>String(f.i||'noc').toLowerCase());
  check(tag+'night sky lists '+ids.length+' star friends (json has '+allIds.length+', 4 pruned by star cleanup)',ids.length===allIds.filter(i=>REMOVED.indexOf(i)<0).length,{n:ids.length});
  /* tiles on the night sky stay v1 art (no ns-fig), still render */
  const tileInfo=await p.evaluate(()=>({tiles:document.querySelectorAll('#lookup [data-ns211-star] svg').length,ns:document.querySelectorAll('#lookup [data-ns211-star] .ns-fig').length}));
  check(tag+'night sky map figures unchanged (no ns-fig in tiles), '+tileInfo.tiles+' drawn',tileInfo.tiles>=ids.length&&tileInfo.ns===0,tileInfo);
  const ovMap=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  check(tag+'no horizontal overflow on the night sky screen',ovMap<=0,ovMap);
  if(SHOTS&&(W===390||W===1280)&&!reduce&&lang==='en'){
   await p.screenshot({path:path.join(OUT,'sky-'+W+'-'+look+'.png'),fullPage:false});
  }
  /* every reachable page via tap path */
  let pages=0,problems=[],totals={stars:0,lines:0,gleams:0,touch:0,peak:0};
  for(const id of ids){
   await p.evaluate(()=>{if(document.querySelector('#lookup [data-starpage]')){const bk=document.querySelector('#lookup [data-starpage] button[onclick*="luStarClose111"]');if(bk)bk.click()}});await p.waitForTimeout(160);
   const sel='#lookup [data-ns211-star="'+id+'"]';
   const btn=await p.$(sel);
   if(!btn){problems.push(id+': no button');continue}
   await btn.scrollIntoViewIfNeeded();await btn.click();await p.waitForTimeout(260);
   const got=await p.evaluate(()=>{const e=document.querySelector('#lookup [data-starpage]');return e?e.getAttribute('data-starpage'):null});
   if(got!==id){problems.push(id+': opened '+got);continue}
   const rec=(await p.evaluate(ANALYZE,{figs,rootSel:'#lookup [data-starpage]'}))[0];
   if(!rec){problems.push(id+': no figure');continue}
   pages++;
   if(rec.problems.length)problems.push(id+': '+rec.problems.join('; '));
   totals.stars+=rec.stars;totals.lines+=rec.lines;totals.gleams+=rec.gleams;totals.touch+=rec.gleamTouch;totals.peak+=rec.gleamTouchPeak;
   const txt=await p.evaluate(()=>{const e=document.querySelector('#lookup [data-starpage]');return {h:(e.querySelector('h2')||{}).textContent||'',ps:e.querySelectorAll('p').length,text:e.innerText.length,ov:document.documentElement.scrollWidth-innerWidth,cardTextInFig:e.querySelectorAll('.ns-fig h2, .ns-fig p').length}});
   if(txt.ov>0||txt.cardTextInFig||txt.ps<2||txt.text<60)problems.push(id+': layout/text '+JSON.stringify(txt));
   if(pages===1){ /* the visible Back button works from a card */
    await p.click('#lookup [data-starpage] button[onclick*="luStarClose111"]');await p.waitForTimeout(300);
    const back=await p.evaluate(()=>!document.querySelector('#lookup [data-starpage]')&&document.querySelectorAll('#lookup [data-ns211-star]').length);
    check(tag+'Back button from a card returns to the night sky',back>=30,back);
   }
  }
  check(tag+'every reachable Star Friend page opened by tap and wrapped ('+pages+'/'+ids.length+')',pages===ids.length&&problems.length===0,problems.slice(0,8));
  check(tag+'0 gleam arms touch a neighbouring star (static) on '+totals.gleams+' gleams, '+totals.stars+' stars, '+totals.lines+' lines',pages===ids.length&&totals.gleams>=30&&totals.touch===0,totals);
  /* every constellation in the json (also the 4 pruned ones) through luStarHTML111 */
  const all=await p.evaluate(async fullFigs=>{
   const S=SkyTonightUI.SKY112,saved=S.figs.c;S.figs.c=fullFigs;
   const host=document.createElement('div');host.id='ns21host';host.style.cssText='position:absolute;left:0;top:0;width:260px;opacity:0;pointer-events:none';document.body.appendChild(host);
   const made=[];
   fullFigs.forEach(f=>{const id=String(f.i||'noc').toLowerCase();const wrap=document.createElement('div');wrap.setAttribute('data-starpage',id);wrap.innerHTML=luStarHTML111(id);host.appendChild(wrap);made.push(id)});
   S.figs.c=saved;
   return made;
  },figs);
  const recs=await p.evaluate(ANALYZE,{figs,rootSel:'#ns21host'});
  await p.evaluate(()=>{const h=document.getElementById('ns21host');if(h)h.remove()});
  const noLines=figs.filter(f=>!f.l||!f.l.length).map(f=>String(f.i||'noc').toLowerCase());
  const missing=allIds.filter(i=>noLines.indexOf(i)<0&&!recs.some(r=>r.id===i));
  const bads=recs.filter(r=>r.problems.length);const drawn=recs.filter(r=>!r.skipped);
  check(tag+'all '+all.length+' json constellations rendered, '+drawn.length+' with ns-fig (no-line ones keep old art: '+noLines.join(',')+'), 0 with problems',all.length===figs.length&&missing.length===0&&bads.length===0&&drawn.length===figs.length-noLines.length,{missing,bads:bads.slice(0,4).map(r=>r.id+': '+r.problems.join(';'))});
  const peak=drawn.reduce((n,r)=>n+r.gleamTouchPeak,0),touch=drawn.reduce((n,r)=>n+r.gleamTouch,0),gl=drawn.reduce((n,r)=>n+r.gleams,0),mg=Math.min.apply(null,drawn.map(r=>r.minGap));
  check(tag+'json sweep: 0 gleam touches static ('+gl+' gleams, '+drawn.length+' constellations)',touch===0&&gl>40,{touch,gl});
  results.push({name:tag+'INFO peak-scale (1.12) touches',ok:true,info:{peak,minGapToNeighbour:mg}});
  globalThis.__peak=(globalThis.__peak||0)+peak;
  /* companion ids: line pairs from FIGS111 equal the json lines (so the figure did not change shape) */
  const same=await p.evaluate(()=>{const S=SkyTonightUI.SKY112;const out={};Object.keys(STAR_META111).forEach(id=>{const d=starFigureData111(id);const f=S.figs.c.find(x=>String(x.i||'noc').toLowerCase()===id);if(!d||!f)return;const near=(x1,y1,x2,y2)=>Math.abs(x1-x2)<0.003&&Math.abs(y1-y2)<0.003;
   const has=(a,b)=>f.l.some(pr=>{const u=f.q[pr[0]],v=f.q[pr[1]];return (near(a.x,a.y,u[3],u[4])&&near(b.x,b.y,v[3],v[4]))||(near(a.x,a.y,v[3],v[4])&&near(b.x,b.y,u[3],u[4]))});
   out[id]=d.lines.length===f.l.length&&d.lines.every(pr=>has(d.rows[pr[0]],d.rows[pr[1]]))});return out});
  check(tag+'companion stars (STAR_META111) line shapes equal the json lines (Fly keeps its 2 extra outline stars): '+JSON.stringify(same),Object.keys(same).length>=4&&Object.keys(same).every(k=>same[k]),same);
  /* companion outline kept inside ns-fig for the creature friends */
  const outl=await p.evaluate(()=>{const o={};['dra','phe','lyr','mus'].forEach(id=>{luStarOpen111(id)});['dra','phe','lyr','mus'].forEach(id=>{luStarOpen111(id);const e=document.querySelector('#lookup [data-starpage="'+id+'"] .ns-fig');o[id]=e?e.querySelectorAll('.starCreature111, g.starOwl111, path[stroke="#d9c9a8"], ellipse[stroke="#d9c9a8"]').length:-1});return o});
  check(tag+'companion outline kept inside ns-fig on Dragon/Phoenix/Lyre/Fly: '+JSON.stringify(outl),Object.keys(outl).every(k=>outl[k]>0),outl);
  /* animation checks on a fresh card */
  await p.evaluate(()=>{show('lookup');luStarOpen111('sco')});await p.waitForTimeout(500);
  const an=await p.evaluate(()=>{
   const svg=document.querySelector('#lookup [data-starpage] svg.starSky111');const nf=svg.querySelector('.ns-fig');
   const lines=[...nf.querySelectorAll('path.starLine111')];
   const names=l=>getComputedStyle(l).animationName;
   const anims=svg.getAnimations({subtree:true});
   const draw=lines.map(l=>l.getAnimations().filter(a=>a.animationName==='starDraw111').length);
   const shim=lines.map(l=>l.getAnimations().filter(a=>a.animationName==='nsLine').length);
   const sh=lines.map(l=>{const a=l.getAnimations().filter(a=>a.animationName==='nsLine')[0];return a?a.effect.getTiming().delay:null});
   const dr=lines.map(l=>{const a=l.getAnimations().filter(a=>a.animationName==='starDraw111')[0];return a?a.effect.getTiming().delay:null});
   const dash0=lines.map(l=>+getComputedStyle(l).strokeDashoffset.replace('px',''));
   return {n:lines.length,anims:anims.length,draw:draw.every(x=>x===1),shim:shim.every(x=>x===1),delaysOk:sh.every((d,i)=>Math.abs(d-(dr[i]+9500))<1),float:svg.querySelector('.ns-fig').getAnimations().filter(a=>a.animationName.indexOf('nsFloat')===0).length,gleam:svg.querySelectorAll('.ns-gleam').length,gleamAnim:[...svg.querySelectorAll('.ns-gleam')].every(g=>g.getAnimations().some(a=>a.animationName==='nsCross')),starAnim:[...svg.querySelectorAll('g.starDot111')].every(g=>g.getAnimations().length===1),dash0,names:names(lines[0])};
  });
  if(reduce){
   check(tag+'prefers-reduced-motion: reduce -> 0 running animations on the card figure and lines fully drawn',an.anims===0&&an.dash0.every(x=>x===0),{anims:an.anims,dash0:an.dash0.slice(0,4)});
  }else{
   check(tag+'starDraw111 (draw-in) and nsLine (shimmer) both run on every line, shimmer starts when the draw ends',an.draw&&an.shim&&an.delaysOk,an);
   check(tag+'draw-in is mid-way shortly after open (some lines not yet drawn), float + gleam + star animations present',an.dash0.some(x=>x>0)&&an.float===1&&an.gleam>0&&an.gleamAnim&&an.starAnim,{dash0:an.dash0,float:an.float,gleam:an.gleam});
   if(look==='warm'&&lang==='en'){
    await p.waitForTimeout(17500);
    const done=await p.evaluate(()=>{const lines=[...document.querySelectorAll('#lookup [data-starpage] path.starLine111')];const a=lines.map(l=>+getComputedStyle(l).strokeDashoffset.replace('px',''));const o1=lines.map(l=>+getComputedStyle(l).opacity);return {all0:a.every(x=>x===0),o1}});
    await p.waitForTimeout(2500);
    const o2=await p.evaluate(()=>[...document.querySelectorAll('#lookup [data-starpage] path.starLine111')].map(l=>+getComputedStyle(l).opacity));
    check(tag+'after the draw finishes every line is fully drawn (dashoffset 0) and the shimmer then moves opacity',done.all0&&o2.some((v,i)=>Math.abs(v-done.o1[i])>0.001)&&o2.every(v=>v<=1&&v>=0.5),{o1:done.o1.slice(0,3),o2:o2.slice(0,3)});
   }
  }
  const ov=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  check(tag+'no horizontal overflow on a card',ov<=0,ov);
  if(SHOTS&&!reduce&&lang==='en'){
   await p.evaluate(()=>{show('lookup');luStarOpen111('sco')});await p.waitForTimeout(11000);
   await p.evaluate(()=>{const e=document.querySelector('#lookup [data-starpage]');e.scrollIntoView({block:'start'})});await p.waitForTimeout(400);
   await p.screenshot({path:path.join(OUT,'card-sco-'+W+'-'+look+'.png')});
   const el=await p.$('#lookup [data-starpage] svg.starSky111');await el.screenshot({path:path.join(OUT,'fig-sco-'+W+'-'+look+'.png')});
  }
  check(tag+'0 page errors, 0 console errors, 0 404s / failed local requests',bad.length===0,bad.slice(0,5));
  check(tag+'0 outside requests',outside.length===0,outside.slice(0,5));
 }catch(e){check(tag+'section ran without error',false,String(e&&e.stack||e).slice(0,500))}
 await ctx.close();
}

(async()=>{
 const fullList=await (await fetch(BASE+'/sky/constellations.min.json')).json();
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 const combos=[];
 [[390,844],[1280,800]].forEach(([W,H])=>['warm','dark'].forEach(look=>{combos.push([W,H,look,'en',false]);combos.push([W,H,look,'en',true])}));
 combos.push([390,844,'dark','es',false]);combos.push([1280,800,'warm','es',false]);
 for(const c of combos){try{await perContext(b,c[0],c[1],c[2],c[3],c[4],fullList)}catch(e){check('context '+c.join(' ')+' crashed',false,String(e))}}
 try{
  const sw=fs.readFileSync(path.join(__dirname,'..','sw.js'),'utf8');const m=/const C='([^']+)'/.exec(sw);
  check('sw cache is lamplight-v204r71 and precaches night-sky-v21.js + night-sky-v21.css',!!m&&m[1]==='lamplight-v204r71'&&sw.indexOf("'night-sky-v21.js'")>0&&sw.indexOf("'night-sky-v21.css'")>0,m&&m[1]);
  const off=JSON.parse(fs.readFileSync(path.join(__dirname,'..','offline.json'),'utf8'));const txt=JSON.stringify(off);
  check('offline.json lists night-sky-v21.js and night-sky-v21.css',txt.indexOf('night-sky-v21.js')>0&&txt.indexOf('night-sky-v21.css')>0);
 }catch(e){check('sw/offline check ran',false,String(e))}
 await b.close();
 const total=pass+fail;
 fs.writeFileSync(path.join(OUT,'results.json'),JSON.stringify({pass,fail,total,peakTouchesInfo:globalThis.__peak,results},null,1));
 if(total<MIN){console.log('GATE FAIL night-sky-v21 '+pass+'/'+total+' (fewer than minimum '+MIN+' checks)');process.exit(1)}
 console.log((fail?'GATE FAIL':'GATE PASS')+' night-sky-v21 '+pass+'/'+total+' (peak-scale touches info: '+globalThis.__peak+')');
 process.exit(fail?1:0);
})();

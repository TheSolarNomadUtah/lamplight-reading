#!/usr/bin/env node
/* Gate: fractal-zoom-v223.js (r95). Zoom a Fractal (Mandelbrot): rebased deep worker (no dark glitch patches to 1e-120), smooth non-flat colour on the
   6 "Take me somewhere" places, hunt dots survive every progressive blit, the worker stops on Home / Back / unit switch, the gentle step-back guide,
   the honest end (zoom wall only), Julia / Koch / Sierpinski unharmed; Warm / Night / High contrast x 390 / 1280 x EN / ES.
   Usage: FZ_BASE=http://127.0.0.1:PORT [FZ_ROOT=repo dir] [FZ_MIN_CHECKS=n] [FZ_SHOTS=dir] node gates/fractal-zoom-v223.js
   Unique env names FZ_*. Fails below FZ_MIN_CHECKS (default 200). Run under flock /tmp/lamplight-browser.lock. The gate file stays out of manifests/precache.
   Run against an unpatched tree (live be33b77) it must FAIL the dark-glitch, oracle and bookmark checks. */
const {chromium}=require(process.env.FZ_PW||'/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core');
const fs=require('fs'),path=require('path'),crypto=require('crypto'),vm=require('vm');
const BASE=process.env.FZ_BASE||'http://127.0.0.1:9951',ROOT=process.env.FZ_ROOT||path.resolve(__dirname,'..'),MINC=+(process.env.FZ_MIN_CHECKS||200),SHOTS=process.env.FZ_SHOTS||'';
let pass=0,fail=0;const fails=[];
function check(n,ok,d){if(ok)pass++;else{fail++;fails.push(n+(d!==undefined?' :: '+JSON.stringify(d).slice(0,300):''));console.log('FAIL',n,d!==undefined?JSON.stringify(d).slice(0,300):'')}}
const errs=[],outs=[],bad=[];
const PROTECTED={'lang/es.json':'11ff9789','counting-lamp.js':'e710a9b9','cursive-hints.js':'f55e347e','paint-menu-v204.js':'ed499eed','tile-icons-v11.js':'b0c87bc3'};
const SPOTS=[['seahorse','Seahorse Valley','Valle de los caballitos de mar'],['spiral','Spiral','Espiral'],['elephant','Elephant Valley','Valle de los elefantes'],['starburst','Starburst','Estallido de estrella'],['tree','Branching Tree','Árbol con ramas'],['speri','Spiral at i','Espiral en i']];
const SEA=['-0.743643887037151','0.131825904205330'],IV=['0','1'];
const DEEP=[['Seahorse 2e-14',SEA[0],SEA[1],'2e-14'],['i 1e-20','0','1','1e-20'],['i 1e-30',IV[0],IV[1],'1e-30'],['i 1e-120',IV[0],IV[1],'1e-120']];
const NUDGE_EN='That spot is all quiet dark inside. We stepped back one so you can find a glowing edge.',NUDGE_ES='Ese lugar es pura oscuridad en calma por dentro. Volvimos un paso para que encuentres un borde brillante.';
const END_EN='This is as far as this lamp can see.',END_ES='Hasta aquí puede ver esta lámpara.';
function seed(theme,lang){return "(()=>{try{localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_whatsnew101','1');localStorage.setItem('lamp_v181_cleared','1');localStorage.setItem('lamp_look',JSON.stringify({theme:'"+theme+"'}));localStorage.setItem('lamp_theme','"+theme+"');localStorage.setItem('lamp_lang_device','"+lang+"');}catch(e){}})()"}
const HOOKS=String.raw`(()=>{window.__fzW=[];const W=window.Worker;window.Worker=function(u){const w=new W(u);const rec={url:String(u),term:false};const t=w.terminate;w.terminate=function(){rec.term=true;return t.apply(this,arguments)};window.__fzW.push(rec);return w};window.Worker.prototype=W.prototype;
})()`;
const BLIT=String.raw`(()=>{window.__fzBlits=[];const P=CanvasRenderingContext2D.prototype,pi=P.putImageData;
 P.putImageData=function(img){const r=pi.apply(this,arguments);try{if(this.canvas&&this.canvas.id==='patExCv'&&img&&img.width===this.canvas.width){const x=Math.floor(img.width/2),y=Math.floor(img.height/2);const a=this.getImageData(x,y,1,1).data,o=(y*img.width+x)*4;window.__fzBlits.push({d:Math.abs(a[0]-img.data[o])+Math.abs(a[1]-img.data[o+1])+Math.abs(a[2]-img.data[o+2])})}}catch(e){}return r};})()`;
const STATS=String.raw`(()=>{const cv=document.getElementById('patExCv');if(!cv)return null;const W=cv.width,H=cv.height,d=cv.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data;
 const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};const n=W*H,L=new Float32Array(n),seen={};let u=0,dark=0,sum=0,tr=0;
 for(let i=0;i<n;i++){const r=d[i*4],g=d[i*4+1],b=d[i*4+2];if(Math.abs(r-20)<=2&&Math.abs(g-16)<=2&&Math.abs(b-28)<=2)dark++;tr+=d[i*4+3]<255?1:0;const l=.2126*f(r)+.7152*f(g)+.0722*f(b);L[i]=l;sum+=l;const k=(r>>3)<<10|(g>>3)<<5|(b>>3);if(!seen[k]){seen[k]=1;u++}}
 const mean=sum/n;let v=0;for(let i=0;i<n;i++)v+=(L[i]-mean)*(L[i]-mean);const s=Float32Array.from(L).sort();
 return {uniq:u,dark:dark/n,mean:mean,sd:Math.sqrt(v/n),p1:s[Math.floor(n*.01)],p50:s[Math.floor(n*.5)],p99:s[Math.min(n-1,Math.floor(n*.99))],transp:tr}})()`;
async function waitFinal(p,ms){await p.waitForFunction(()=>{const s=IL181DEEP.exState();return s.ready===1&&s.lastStep===1},null,{timeout:ms||120000,polling:100});await p.waitForTimeout(80)}
async function setView(p,cx,cy,span){await p.evaluate(a=>{mandelSetView181(a[0],a[1],a[2]);patExRender106(document.getElementById('patExCv'),PAT106.ex)},[cx,cy,span]);await waitFinal(p)}
async function open(browser,w,h,theme,lang){
 const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:w<700,serviceWorkers:'block',locale:lang==='es'?'es-ES':'en-US'});
 const tag=w+'-'+theme+'-'+lang;
 await ctx.route(u=>{try{const x=new URL(u);const b=x.protocol.startsWith('http')&&x.hostname!=='127.0.0.1';if(b)outs.push(tag+' '+u);return b}catch(e){return false}},r=>r.abort());
 await ctx.addInitScript(seed(theme,lang));await ctx.addInitScript(HOOKS);
 const p=await ctx.newPage();
 p.on('pageerror',e=>errs.push(tag+': '+String(e).slice(0,200)));
 p.on('console',m=>{if(m.type()==='error')errs.push(tag+' console: '+m.text().slice(0,200))});
 p.on('response',r=>{if(r.status()>=400)bad.push(tag+' '+r.status()+' '+r.url())});
 await p.goto(BASE+'/index.html');
 await p.waitForFunction(()=>typeof show==='function'&&typeof patOpen106==='function'&&window.IL181DEEP,{timeout:60000});
 await p.waitForTimeout(1200);
 await p.evaluate(BLIT); /* installed after the app so it sees what the app's own putImageData wrapper (hunt dots) paints */
 return {ctx,p,tag};
}
async function openZoom(p){await p.evaluate(()=>{show('patterns');patOpen106('zoom')});await p.waitForSelector('#patExCv',{timeout:30000});await waitFinal(p)}
/* ---------- node-side oracle: sampled pixels vs an independent exact BigInt escape-time ---------- */
function loadWorker(file){const src=fs.readFileSync(file,'utf8');let out=null;
 const ctx={postMessage:m=>{out=m},performance,setImmediate,setTimeout,BigInt,Uint8ClampedArray,Float64Array,Int16Array,Date,Math,Object,Array,String,parseInt,isFinite,Number};
 const fn=new Function(...Object.keys(ctx),'var onmessage;'+src+';return function(m){onmessage({data:m})}');const send=fn(...Object.values(ctx));
 return async function(cx,cy,span,iters,night){out=null;send({cmd:'render',id:1,W:360,H:360,iters,step:1,pass:0,kind:'mandel',cx:+cx,cy:+cy,span:+span,cxQ:cx,cyQ:cy,spanQ:String(span),pal:night?NIGHT:DAY,night:!!night,usePert:true});
  for(let t=0;t<6000&&!out;t++)await new Promise(r=>setTimeout(r,5));return out}}
const DAY=['#fff8ec','#e8c894','#c45a3a','#5b7ea8','#6f9a7a','#3a2a1a'],NIGHT=['#0d0f1a','#1c2a3a','#3a4e3f','#6f9a7a','#eac77d','#fff6d8'];
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function decFp(s,F){s=String(s).toLowerCase();let neg=s[0]==='-';if(neg||s[0]==='+')s=s.slice(1);let e=s.indexOf('e'),ex=0;if(e>=0){ex=parseInt(s.slice(e+1),10);s=s.slice(0,e)}
 let [ip,fp='']=s.split('.');if(ex>0){if(fp.length<=ex){ip=ip+fp+'0'.repeat(ex-fp.length);fp=''}else{ip=ip+fp.slice(0,ex);fp=fp.slice(ex)}}else if(ex<0){const k=-ex,all=ip+fp,loc=ip.length-k;if(loc<=0){fp='0'.repeat(1-loc)+all;ip='0'}else{fp=all.slice(loc);ip=all.slice(0,loc)}}
 let v=BigInt(ip.replace(/^0+(?=\d)/,'')||'0')<<F;if(fp)v+=(BigInt(fp)<<F)/(10n**BigInt(fp.length));return neg?-v:v}
function dblFp(x,F){if(x===0)return 0n;const e=Math.floor(Math.log2(Math.abs(x)));const m=BigInt(Math.round(x*Math.pow(2,52-e)));const sh=F+BigInt(e-52);return sh>=0n?m<<sh:m>>(-sh)}
function oracleNu(cx,cy,span,i,j,iters){const px=span/360,F=BigInt(Math.min(1100,Math.ceil(-Math.log2(px))+120));
 const cr=decFp(cx,F)+dblFp(((i+.5)-180)*px,F),ci=decFp(cy,F)+dblFp(((j+.5)-180)*px,F),lim=65536n<<(2n*F);let zr=0n,zi=0n;
 for(let n=1;n<=iters;n++){const t=((zr*zr-zi*zi)>>F)+cr;zi=((zr*zi<<1n)>>F)+ci;zr=t;const m2=zr*zr+zi*zi;if(m2>lim){const m2n=Number(m2>>(2n*F-60n))/Math.pow(2,60);return n+1-Math.log(Math.log(m2n)/2)/Math.LN2}}return -1}
function rampRgb(nu,pal,night){const NP=pal.length,t0=Math.sqrt(Math.max(0,nu))*0.09;let q=t0%2;if(q<0)q+=2;q=q>1?2-q:q;const T=q*(night?.84:.8)*(NP-1);let k=Math.floor(T);if(k>NP-2)k=NP-2;const f=T-k,A=hx(pal[k]),B=hx(pal[k+1]);return [0,1,2].map(c=>A[c]+(B[c]-A[c])*f)}
function segDist(p,a,b){const ab=[0,1,2].map(i=>b[i]-a[i]),ap=[0,1,2].map(i=>p[i]-a[i]);const L=ab[0]*ab[0]+ab[1]*ab[1]+ab[2]*ab[2];let t=L?(ap[0]*ab[0]+ap[1]*ab[1]+ap[2]*ab[2])/L:0;t=Math.max(0,Math.min(1,t));return Math.hypot(...[0,1,2].map(i=>ap[i]-ab[i]*t))}
async function oracle(label,file,view,night){
 const W=loadWorker(file),span=+view[3],iters=Math.min(12000,Math.max(200,Math.floor(200+280*Math.log10(3.5/span))));
 const out=await W(view[1],view[2],view[3],iters,night);let ok=0,tot=0;const bads=[];
 const EDGE=night?[255,246,216]:[58,42,26],K=night?.62:.7,pal=night?NIGHT:DAY;
 for(let s=0;s<36;s++){const i=(s*53+17)%360,j=(s*97+41)%360,o=(j*360+i)*4,rgb=[out.data[o],out.data[o+1],out.data[o+2]];
  const nu=oracleNu(view[1],view[2],span,i,j,iters);let good;
  if(nu<0)good=Math.abs(rgb[0]-20)<=2&&Math.abs(rgb[1]-16)<=2&&Math.abs(rgb[2]-28)<=2;
  else{const r0=rampRgb(nu,pal,night),r1=r0.map((v,c)=>v+(EDGE[c]-v)*K);good=segDist(rgb,r0,r1)<=6}
  tot++;if(good)ok++;else bads.push([i,j,rgb.map(Math.round),Math.round(nu*100)/100])}
 return {ok,tot,bads}}
(async()=>{
 // ---- static ----
 for(const f of Object.keys(PROTECTED)){const h=crypto.createHash('md5').update(fs.readFileSync(path.join(ROOT,f))).digest('hex');check('protected '+f+' md5 '+PROTECTED[f],h.startsWith(PROTECTED[f]),h.slice(0,8))}
 const sw=fs.readFileSync(path.join(ROOT,'sw.js'),'utf8');check("sw.js cache is lamplight-v204r95",sw.includes("const C='lamplight-v204r95';"));
 check('sw.js precaches fractal-zoom-v223.js',sw.includes("'fractal-zoom-v223.js'"));check('sw.js precaches v181-mandel-worker.js',sw.includes("'v181-mandel-worker.js'"));
 check('index.html loads fractal-zoom-v223.js',fs.readFileSync(path.join(ROOT,'index.html'),'utf8').includes('fractal-zoom-v223.js'));
 for(const m of ['offline.json','offline-opus.json']){const j=JSON.parse(fs.readFileSync(path.join(ROOT,m),'utf8')),names=j.files.map(x=>x[0]);
  check(m+' bytes < 20971520 (got '+j.bytes+')',j.bytes<20971520,j.bytes);check(m+' has no gates/ or es-drafts entries',!names.some(n=>/^gates\//.test(n)||/^es-drafts/.test(n)));
  check(m+' lists fractal-zoom-v223.js and the worker',names.includes('fractal-zoom-v223.js')&&names.includes('v181-mandel-worker.js'));
  check(m+' bytes equal the sum of its files',j.bytes===j.files.reduce((a,x)=>a+x[1],0))}
 for(const f of ['fractal-zoom-v223.js','v181-mandel-worker.js','v175-183.js']){try{new vm.Script(fs.readFileSync(path.join(ROOT,f),'utf8'),{filename:f});check(f+' parses',true)}catch(e){check(f+' parses',false,String(e))}}
 for(const f of ['fractal-zoom-v223.js','v181-mandel-worker.js']){const s=fs.existsSync(path.join(ROOT,f))?fs.readFileSync(path.join(ROOT,f),'utf8').replace(/\/\*[\s\S]*?\*\//g,'').replace(/'(?:[^'\\\n]|\\.)*'/g,"''"):'';
  check(f+' is ES5 (no arrows, let/const, template strings, spread, class)',s.length>0&&!/=>|\blet\s|\bconst\s|\x60|\.\.\.|\bclass\s/.test(s))}
 const wk=fs.readFileSync(path.join(ROOT,'v181-mandel-worker.js'),'utf8');
 check('worker has no unknown/redo glitch scheme and no network',!/redoUnknowns|\bunk\b|fetch\(|importScripts|XMLHttpRequest/.test(wk));
 check('worker rebases (Zhuoran) and smooths (nu)',/rebase/i.test(wk)&&/Math\.LN2/.test(wk));
 // ---- node-side oracle ----
 const wfile=path.join(ROOT,'v181-mandel-worker.js');
 for(const night of [false,true])for(const v of DEEP){const o=await oracle(v[0],wfile,v,night);check('oracle '+v[0]+' '+(night?'night':'day')+': >=90% of 36 sampled pixels match an exact BigInt escape-time ('+o.ok+'/'+o.tot+')',o.ok>=o.tot*.9,o.bads.slice(0,3))}
 const browser=await chromium.launch({executablePath:process.env.FZ_CHROME||'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 const CELLS=[];for(const w of [390,1280])for(const theme of ['warm','dark','contrast'])for(const lang of ['en','es'])CELLS.push([w,w===390?844:800,theme,lang]);
 let first=true;
 try{
  for(const [w,h,theme,lang] of CELLS){
   const S=await open(browser,w,h,theme,lang),p=S.p,tag=S.tag,night=theme!=='warm',L=(a,b)=>lang==='es'?b:a;
   try{
   await openZoom(p);
   const st0=await p.evaluate(()=>({kind:PAT106.ex.kind,box:!!document.querySelector('[data-bm223-box]'),hs:document.documentElement.scrollWidth>innerWidth+1}));
   check(tag+': Zoom a Fractal opens on Mandelbrot',st0.kind==='mandel',st0);
   // "Take me somewhere" bookmarks
   const labels=await p.evaluate(()=>[...document.querySelectorAll('[data-bm223]')].map(b=>({id:b.getAttribute('data-bm223'),t:b.textContent.trim(),vis:b.getBoundingClientRect().width>0&&b.getBoundingClientRect().height>=40})));
   check(tag+': 6 Take me somewhere buttons',labels.length===6,labels.length);
   const head=await p.evaluate(()=>{const b=document.querySelector('[data-bm223-box] .kline');return b?b.textContent.trim():''});
   check(tag+': Take me somewhere heading in '+lang,head===L('Take me somewhere','Llévame a un lugar'),head);
   for(const [id,en,es] of SPOTS){
    const lab=labels.find(x=>x.id===id);check(tag+': '+id+' label '+L(en,es),!!lab&&lab.t===L(en,es)&&lab.vis,lab);
    if(!lab)continue;
    await p.click('[data-bm223="'+id+'"]');await waitFinal(p);
    const s=await p.evaluate(STATS),m=await p.evaluate(()=>({lim:(document.getElementById('patExLimit')||{}).textContent||'',sc:(document.getElementById('patExScale')||{}).textContent||'',hs:document.documentElement.scrollWidth>innerWidth+1,err:IL181DEEP.exState().glitches,limit:PAT106.ex.limit}));
    check(tag+' '+id+': not flat (>=40 colours, hairs/ground contrast >= 1.6:1) '+JSON.stringify([s.uniq,+((s.p99+.05)/(s.p1+.05)).toFixed(2)]),!!s&&s.uniq>=40&&(s.p99+.05)/(s.p1+.05)>=1.6,s);
    check(tag+' '+id+': not washed out or garish (mean .03-.8, median <= .8) '+JSON.stringify([+s.mean.toFixed(2),+s.p50.toFixed(2)]),!!s&&s.mean>=.03&&s.mean<=.8&&s.p50<=.8,s);
    check(tag+' '+id+': mostly not interior dark (<=40%)',!!s&&s.dark<=.4,s&&s.dark);
    check(tag+' '+id+': no end message, no glitch count',m.lim===''&&!m.limit&&m.err===0,m);
    check(tag+' '+id+': no horizontal scroll',!m.hs);
    if(SHOTS&&(id==='seahorse'||id==='tree')&&theme!=='contrast'){const el=await p.$('#patExCv');if(el)await el.screenshot({path:path.join(SHOTS,'bm-'+id+'-'+tag+'.png')})}
   }
   // deep views: no dark glitch patches
   const seenH={};
   for(const v of DEEP){
    await setView(p,v[1],v[2],v[3]);const hh=await p.evaluate(()=>{const cv=document.getElementById('patExCv'),d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;let h=0;for(let i=0;i<d.length;i+=61)h=(h*31+d[i])|0;return h+':'+PAT106.ex.span});check(tag+' '+v[0]+': the canvas really re-rendered (new picture, span '+hh.split(':')[1]+' > 0)',!seenH[hh.split(':')[0]]&&+hh.split(':')[1]>0,hh);seenH[hh.split(':')[0]]=1;const s=await p.evaluate(STATS),m=await p.evaluate(()=>({lim:(document.getElementById('patExLimit')||{}).textContent||'',gl:IL181DEEP.exState().glitches}));
    check(tag+' '+v[0]+': no dark glitch patches (dark '+(s?(s.dark*100).toFixed(1):'?')+'% <= 1%)',!!s&&s.dark<=.01,s&&s.dark);
    check(tag+' '+v[0]+': not flat, no transparent pixels, no end message',!!s&&s.uniq>=20&&s.transp===0&&m.lim==='',[s,m]);
    if(SHOTS&&first)null;
   }
   // honest end only at the zoom wall
   await setView(p,SEA[0],SEA[1],'1e-120');
   const e1=await p.evaluate(()=>(document.getElementById('patExScale')||{}).textContent+'|'+((document.getElementById('patExLimit')||{}).textContent||''));
   check(tag+': no end message at 1e-120',!e1.includes(L(END_EN,END_ES)),e1);
   await p.evaluate(()=>{mandelSetView181('-0.743643887037151','0.131825904205330','1e-275');patExRender106(document.getElementById('patExCv'),PAT106.ex)});await p.waitForTimeout(400);
   const e2=await p.evaluate(()=>({sc:(document.getElementById('patExScale')||{}).textContent||'',limit:PAT106.ex.limit,can:patExCanZoom106(1e-275)}));
   check(tag+': honest end at the zoom wall ('+L(END_EN,END_ES)+')',e2.limit===true&&e2.can===false,e2);
   await p.evaluate(()=>{IL181DEEP.resetMandelHome();PAT106.ex.limit=false;patExDraw106()});await p.waitForSelector('#patExCv');await waitFinal(p);
   // ---- hunt dots survive every blit (programmatic hunt mode: the buttons are removed in v185) ----
   const bb=await p.evaluate(()=>IL163.babies[0]);
   await p.evaluate(()=>{PAT106.ex.mode163='baby';window.__fzMode0=IL163.mode;IL163.mode=function(){return 'baby'};window.__fzBlits=[]}); /* v185 stripHunt185 clears mode163 on its own timer (hunt buttons were removed), so pin the mode for this check */
   await p.evaluate(b=>{mandelSetView181(String(b.cx),String(b.cy),'0.5');patExRender106(document.getElementById('patExCv'),PAT106.ex)},bb);await waitFinal(p);
   const bl=await p.evaluate(()=>window.__fzBlits.slice());
   check(tag+': hunt dots drawn after every progressive blit ('+bl.length+' blits, passes 4/2/1)',bl.length>=3&&bl.every(x=>x.d>=10),bl);
   await p.evaluate(()=>{PAT106.ex.mode163='';if(window.__fzMode0)IL163.mode=window.__fzMode0;});
   // ---- Julia / Koch / Sierpinski ----
   for(const k of ['julia1','julia2','koch','sierp']){
    await p.evaluate(k=>patExSetKind106(k),k);await p.waitForTimeout(1500);
    const s=await p.evaluate(STATS),bx=await p.evaluate(()=>!!document.querySelector('[data-bm223-box]'));
    check(tag+' '+k+': renders (>=8 colours)',!!s&&s.uniq>=8,s&&s.uniq);check(tag+' '+k+': no Take me somewhere row',!bx);
   }
   await p.evaluate(()=>patExSetKind106('mandel'));await waitFinal(p);await p.waitForTimeout(300);
   check(tag+': bookmarks return on Mandelbrot',await p.evaluate(()=>document.querySelectorAll('[data-bm223]').length)===6);
   // ---- worker stops when leaving ----
   if(theme!=='dark'){
    const routes=[['Patterns Everywhere (back to the hub)',()=>patOpen106(null)],['Home',()=>show('home')],['another unit',()=>patOpen106('grow')],['another kind',()=>patExSetKind106('koch')]];
    for(const [rn,fn] of routes){
     await openZoom(p);
     await p.evaluate(a=>{mandelSetView181(a[0],a[1],a[2]);patExRender106(document.getElementById('patExCv'),PAT106.ex)},[SEA[0],SEA[1],'1e-20']);await p.waitForTimeout(250);
     const live=await p.evaluate(()=>IL181DEEP.workerOn());
     await p.evaluate(fn.toString().replace(/^\(\)\s*=>\s*/,'')+';0');
     await p.waitForTimeout(300);
     const r=await p.evaluate(()=>({on:IL181DEEP.workerOn(),term:window.__fzW.filter(x=>x.term).length,all:window.__fzW.length}));
     check(tag+': worker was running mid-render before leaving via '+rn,live===true,live);
     check(tag+': worker stopped after leaving via '+rn,r.on===false&&r.term>=1,r);
     await p.waitForTimeout(150);
    }
    await openZoom(p);const again=await p.evaluate(()=>IL181DEEP.workerOn());
    check(tag+': coming back renders again with a fresh worker',again===true&&(await p.evaluate(STATS)).uniq>=8);
    await p.goBack().catch(()=>{});await p.waitForTimeout(500);
   }
   // ---- gentle step-back guide (real taps into the main body) ----
   if(theme==='warm'){
    await p.evaluate(()=>{show('patterns');patOpen106('zoom')});await p.waitForSelector('#patExCv');await waitFinal(p);
    let nud=0,taps=0,before=null,after=null;
    for(;taps<12&&!nud;taps++){
     const pos=await p.evaluate(()=>{const cv=document.getElementById('patExCv'),r=cv.getBoundingClientRect(),e=PAT106.ex;return {x:r.left+((-0.2-e.cx)/e.span+.5)*r.width,y:r.top+(0-e.cy)/e.span*r.width+r.height/2,span:e.span}});
     before=pos.span;await p.mouse.click(pos.x,pos.y);await p.waitForTimeout(900);await waitFinal(p,120000);await p.waitForTimeout(1500);
     nud=await p.evaluate(()=>IL181DEEP.nudges());
    }
    const nd=await p.evaluate(()=>({n:IL181DEEP.nudges(),msg:(document.getElementById('patExMsg')||{}).textContent,span:PAT106.ex.span,lim:PAT106.ex.limit}));
    check(tag+': zooming into the all-dark body steps back once (after '+taps+' taps)',nd.n===1,nd);
    check(tag+': calm note shown in '+lang,nd.msg===L(NUDGE_EN,NUDGE_ES),nd.msg);
    await p.waitForTimeout(2500);await waitFinal(p);
    const n2=await p.evaluate(()=>({n:IL181DEEP.nudges(),span:PAT106.ex.span}));
    check(tag+': no step-back loop (still 1) and not stranded in black',n2.n===1&&(await p.evaluate(STATS)).dark<=.9,n2);
   }
   check(tag+': no horizontal scroll at the end',!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)));
   }catch(e){check(tag+': cell ran to the end without a crash',false,String(e).slice(0,250))}
   await S.ctx.close();first=false;
  }
 }finally{await browser.close()}
 check('0 console/page errors',errs.length===0,errs.slice(0,5));
 check('0 outside requests',outs.length===0,outs.slice(0,5));
 check('0 responses >= 400',bad.length===0,bad.slice(0,5));
 for(const f of Object.keys(PROTECTED)){const h=crypto.createHash('md5').update(fs.readFileSync(path.join(ROOT,f))).digest('hex');check('after run: protected '+f+' unchanged',h.startsWith(PROTECTED[f]))}
 console.log('fractal-zoom-v223: '+pass+' passed, '+fail+' failed');
 if(pass+fail<MINC){console.log('FAIL: only '+(pass+fail)+' checks, minimum '+MINC);process.exit(1)}
 if(fail){console.log(fails.join('\n'));process.exit(1)}
 console.log('PASS');process.exit(0);
})().catch(e=>{console.log('GATE CRASH',e);process.exit(1)});

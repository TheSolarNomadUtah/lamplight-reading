// gates/yw-overlay-v221.js - Year Wheel overlay (r87): leaving the Year Wheel never reloads index.html.
// Run (serialized): flock /tmp/lamplight-browser.lock env YWO_ROOT=<rc dir> YWO_BASE_ROOT=<r86 tree> YWO_OUT=<dir> YWO_SHOTS=<dir> node gates/yw-overlay-v221.js
// It starts and stops its own temporary static HTTP servers (127.0.0.1, ephemeral ports). Unique env names: YWO_ROOT, YWO_BASE_ROOT, YWO_OUT, YWO_SHOTS, YWO_MIN_CHECKS, YWO_PW.
// FAILS when it runs fewer than YWO_MIN_CHECKS checks. Timing checks compare against the r86 base tree (every exit there reloads index.html).
const {chromium}=require(process.env.YWO_PW||'/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core');
const fs=require('fs'),path=require('path'),http=require('http'),cp=require('child_process');
const ROOT=process.env.YWO_ROOT||process.cwd(),BASE_ROOT=process.env.YWO_BASE_ROOT||'',OUT=process.env.YWO_OUT||'/tmp/ywo-out',SHOTS=process.env.YWO_SHOTS||OUT;
const MINC=+(process.env.YWO_MIN_CHECKS||(process.env.YWO_ONLY_PRINT?20:900));
fs.mkdirSync(OUT,{recursive:true});fs.mkdirSync(SHOTS,{recursive:true});
let pass=0,fail=0;const fails=[];
function check(name,ok,detail){if(ok)pass++;else{fail++;const d=detail!==undefined?' :: '+JSON.stringify(detail).slice(0,300):'';fails.push(name+d);console.log('FAIL',name+d)}}
const MIME={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.png':'image/png','.ico':'image/x-icon','.mp3':'audio/mpeg','.opus':'audio/ogg','.txt':'text/plain'};
function serve(rootFn){const s=http.createServer((rq,rs)=>{let u=decodeURIComponent(rq.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const root=rootFn();const f=path.join(root,u);if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){rs.writeHead(404,{'Content-Type':'text/plain'});rs.end('nf');return}
 rs.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream','Cache-Control':'no-cache'});fs.createReadStream(f).pipe(rs)});
 return new Promise(r=>s.listen(0,'127.0.0.1',()=>r({s,port:s.address().port})))}
const THEMES=['warm','dark','contrast'],DARK={warm:false,dark:true,contrast:true},LANGS=['en','es'],WIDTHS=[320,390,1280];
const SEED=(theme,lang)=>"(()=>{if(localStorage.getItem('ywo_seeded'))return;localStorage.setItem('ywo_seeded','1');localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_whatsnew101','1');localStorage.setItem('lamp_move_seen','1');localStorage.setItem('lamp_v181_cleared','1');localStorage.setItem('lamp_lang_device','"+lang+"');localStorage.setItem('lamp_profiles',JSON.stringify({cur:'p1',list:[{id:'p1',name:'Reader 1',band:'k',av:'fox'}]}));localStorage.setItem('lamp_look',JSON.stringify({theme:'"+theme+"'}));})()";
let browser;const errs=[],outside=[],bad=[];
async function mk(base,vw,theme,lang,o){o=o||{};
 const phone=vw<800;
 const ctx=await browser.newContext({viewport:{width:vw,height:phone?800:900},hasTouch:phone,isMobile:phone,serviceWorkers:o.sw?'allow':'block'});
 await ctx.route(u=>{try{const x=new URL(u);const b=x.protocol.startsWith('http')&&x.hostname!=='127.0.0.1';if(b)outside.push(u);return b}catch(e){return false}},r=>r.abort());
 await ctx.addInitScript(SEED(theme,lang));
 const p=await ctx.newPage();const tag=(o.tag||'')+vw+theme+lang;
 p.on('pageerror',e=>errs.push(tag+' pe: '+String(e).slice(0,200)));
 p.on('console',m=>{if(m.type()==='error'&&!(o.offline&&/Failed to load resource|ERR_INTERNET_DISCONNECTED/.test(m.text())))errs.push(tag+' c: '+m.text().slice(0,200))});
 p.on('response',r=>{if(r.status()>=400)bad.push(tag+' '+r.status()+' '+r.url())});
 await p.goto(base+'/index.html');
 await p.waitForFunction(()=>typeof show==='function'&&window.__lampArtReady181,null,{timeout:60000});await p.waitForTimeout(400);
 return {ctx,p,phone,tag}}
const tap=async(c,loc)=>{if(c.phone)await loc.tap({timeout:8000});else await loc.click({timeout:8000})};
const openPatterns=async c=>{await c.p.evaluate(()=>{show('patterns')});await c.p.waitForSelector('#patterns [data-pat="year"]',{state:'visible',timeout:15000});await c.p.waitForTimeout(500)};
const frameReady=async c=>{await c.p.waitForSelector('#yw221 iframe',{state:'attached',timeout:10000});await c.p.waitForFunction(()=>{const f=document.querySelector('#yw221 iframe');try{const d=f.contentDocument;return !!d&&d.readyState!=='loading'&&d.querySelectorAll('#wheel *').length>5&&f.style.visibility==='visible'}catch(e){return false}},null,{timeout:15000})};
const STATE=c=>c.p.evaluate(()=>{const secs=[].slice.call(document.querySelectorAll('main>section')).filter(e=>e.id&&!e.classList.contains('hidden')).map(e=>e.id);const a=document.activeElement;
 return {ov:document.querySelectorAll('#yw221').length,ifr:document.querySelectorAll('#yw221 iframe').length,stay:window.__ywStayAlive,to:performance.timeOrigin,path:location.pathname,secs:secs,hcls:document.documentElement.classList.contains('yw221-open'),bodyOv:getComputedStyle(document.body).overflow,htmlOv:getComputedStyle(document.documentElement).overflow,
  y:Math.round(scrollY),sw:document.documentElement.scrollWidth,iw:innerWidth,act:a?{tag:a.tagName,pat:a.getAttribute&&a.getAttribute('data-pat')}:null,st:history.state,inert:document.querySelectorAll('body>[inert]').length,opens:window.__lpYwOpen221||0,hl:history.length}});
const FRAME=c=>c.p.evaluate(()=>{const f=document.querySelector('#yw221 iframe');if(!f)return null;const d=f.contentDocument,h=d.documentElement;const w=document.getElementById('yw221');
 return {lang:h.lang,dark:h.classList.contains('dark'),look:h.getAttribute('data-lp-look'),sw:h.scrollWidth,iw:f.contentWindow.innerWidth,wheel:d.querySelectorAll('#wheel *').length,title:(d.getElementById('t_title')||{}).textContent,fsrc:f.getAttribute('src'),floc:f.contentWindow.location.pathname+f.contentWindow.location.search,pos:getComputedStyle(w).position,z:getComputedStyle(w).zIndex,wr:w.getBoundingClientRect().toJSON(),fr:f.getBoundingClientRect().toJSON(),role:w.getAttribute('role'),modal:w.getAttribute('aria-modal'),act:document.activeElement===f,ah:document.querySelectorAll('body>[aria-hidden="true"]').length,vw:innerWidth,vh:innerHeight,bg:getComputedStyle(d.body).backgroundColor}});
async function waitExit(c,sec){await c.p.waitForFunction(s=>!document.getElementById('yw221')&&[].slice.call(document.querySelectorAll('main>section')).some(e=>e.id===s&&!e.classList.contains('hidden')),sec,{timeout:15000})}
const nSettle=c=>c.p.waitForTimeout(450);
const R={cells:[],lat:{}};
async function cell(base,vw,theme,lang,shot){
 const c=await mk(base,vw,theme,lang);const T=vw+'/'+theme+'/'+lang+' ';
 await c.p.evaluate(()=>{window.__ywStayAlive=1});
 const s0=await STATE(c);
 await openPatterns(c);
 const tile=c.p.locator('#patterns [data-pat="year"]');await tile.scrollIntoViewIfNeeded();
 if(vw<800){await c.p.evaluate(()=>{const d=document.documentElement;if(d.scrollHeight>innerHeight+60)scrollBy(0,40)})}
 await c.p.waitForTimeout(150);
 await c.p.evaluate(()=>{window.__yClick=-1;document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-pat="year"]'))window.__yClick=Math.round(scrollY)},true)});
 const hl0=(await STATE(c)).hl;
 let opens=0,y0=0;const times={};
 const open=async()=>{await tap(c,c.p.locator('#patterns [data-pat="year"]'));await frameReady(c);opens++;y0=await c.p.evaluate(()=>window.__yClick)};
 const fl=()=>c.p.frameLocator('#yw221 iframe');
 await open();await c.p.waitForTimeout(300);
 let st=await STATE(c),fr=await FRAME(c);
 check(T+'open: exactly one overlay + one iframe',st.ov===1&&st.ifr===1,st);
 check(T+'open: top window stays on index.html (no navigation)',/\/index\.html$/.test(st.path)&&st.stay===1&&st.to===s0.to,st);
 check(T+'open: iframe src is year-wheel/index.html?from=patterns'+(lang==='es'?'&lang=es':''),fr.fsrc==='year-wheel/index.html?from=patterns'+(lang==='es'?'&lang=es':'')&&/year-wheel\/index\.html$/.test(fr.floc.split('?')[0]),fr);
 check(T+'open: overlay is fixed full-screen, above the app',fr.pos==='fixed'&&+fr.z>=100000&&Math.abs(fr.wr.width-fr.vw)<=1&&Math.abs(fr.wr.height-fr.vh)<=1&&fr.wr.left===0&&fr.wr.top===0&&Math.abs(fr.fr.width-fr.vw)<=1&&Math.abs(fr.fr.height-fr.vh)<=1,fr);
 check(T+'open: dialog semantics + app hidden from AT',fr.role==='dialog'&&fr.modal==='true'&&fr.ah>0&&st.inert>0,{role:fr.role,ah:fr.ah,inert:st.inert});
 check(T+'open: background scroll locked',st.hcls&&st.bodyOv==='hidden'&&st.htmlOv==='hidden',st);
 check(T+'open: focus is in the iframe',fr.act===true,fr.act);
 check(T+'open: pushed exactly one history entry',st.hl===hl0+1&&st.st&&st.st.yw221===1,{hl:st.hl,hl0,st:st.st});
 check(T+'open: Year Wheel language follows the app ('+lang+')',fr.lang===lang,fr.lang);
 check(T+'open: Year Wheel look follows the app ('+theme+')',fr.look===theme&&fr.dark===DARK[theme],{look:fr.look,dark:fr.dark});
 check(T+'open: Year Wheel wheel is drawn',fr.wheel>20,fr.wheel);
 check(T+'open: no horizontal scroll (top + frame)',st.sw<=st.iw+1&&fr.sw<=fr.iw+1,{top:[st.sw,st.iw],frame:[fr.sw,fr.iw]});
 if(shot){await c.p.screenshot({path:path.join(SHOTS,shot+'-inside.png')})}
 let t0=Date.now();await tap(c,fl().locator('#back'));await waitExit(c,'patterns');times.patterns=Date.now()-t0;await nSettle(c);
 st=await STATE(c);
 const afterExit=(k,expSec)=>{check(T+k+': overlay gone, same document alive (no index.html reload)',st.ov===0&&st.ifr===0&&st.stay===1&&st.to===s0.to&&/\/index\.html$/.test(st.path),st);
  check(T+k+': app on '+expSec+', scroll unlocked, nothing left inert',st.secs.indexOf(expSec)>=0&&!st.hcls&&st.bodyOv!=='hidden'&&st.htmlOv!=='hidden'&&st.inert===0,st);
  check(T+k+': history entry is not the overlay state',!(st.st&&st.st.yw221),st.st);
  check(T+k+': no horizontal scroll',st.sw<=st.iw+1,[st.sw,st.iw])};
 afterExit('exit Patterns link','patterns');
 check(T+'exit Patterns link: focus back on the Year Wheel tile',!!(st.act&&st.act.pat==='year'),st.act);
 check(T+'exit Patterns link: scroll position restored',Math.abs(st.y-y0)<=2,{y:st.y,y0});
 if(shot){await c.p.screenshot({path:path.join(SHOTS,shot+'-after-exit.png')})}
 await open();await c.p.waitForTimeout(200);
 t0=Date.now();await c.p.keyboard.press('Escape');await waitExit(c,'patterns');times.escFrame=Date.now()-t0;await nSettle(c);st=await STATE(c);
 afterExit('exit Escape (in iframe)','patterns');
 check(T+'exit Escape (in iframe): focus + scroll restored',!!(st.act&&st.act.pat==='year')&&Math.abs(st.y-y0)<=2,{act:st.act,y:st.y,y0});
 await open();await c.p.waitForTimeout(200);
 t0=Date.now();await c.p.evaluate(()=>history.back());await waitExit(c,'patterns');times.back=Date.now()-t0;await nSettle(c);st=await STATE(c);
 afterExit('exit browser Back','patterns');
 check(T+'exit browser Back: focus + scroll restored, app not sent Home',!!(st.act&&st.act.pat==='year')&&Math.abs(st.y-y0)<=2&&st.secs.indexOf('hub')<0,{act:st.act,y:st.y,y0,secs:st.secs});
 await open();await c.p.waitForTimeout(200);
 t0=Date.now();await c.p.evaluate(()=>{document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}))});await waitExit(c,'patterns');times.escApp=Date.now()-t0;await nSettle(c);st=await STATE(c);
 afterExit('exit Escape (in app)','patterns');
 await open();await c.p.waitForTimeout(200);
 t0=Date.now();await tap(c,fl().locator('#home'));await waitExit(c,'hub');times.home=Date.now()-t0;await nSettle(c);st=await STATE(c);
 afterExit('exit Home','hub');
 check(T+'exit Home: Home screen at the top',st.y===0&&st.secs.indexOf('patterns')<0,{y:st.y,secs:st.secs});
 await openPatterns(c);await tile.scrollIntoViewIfNeeded();
 await open();await c.p.waitForTimeout(250);st=await STATE(c);fr=await FRAME(c);
 check(T+'reopen: exactly one overlay + iframe, Year Wheel drawn, open counter == opens',st.ov===1&&st.ifr===1&&fr.wheel>20&&st.opens===opens,{st,opens,w:fr.wheel});
 await c.p.evaluate(()=>history.back());await waitExit(c,'patterns');await nSettle(c);
 await c.p.evaluate(()=>history.back()).catch(()=>{});await c.p.waitForTimeout(700);st=await STATE(c);
 check(T+'extra Back after closing: no overlay, no reload',st.ov===0&&st.stay===1&&st.to===s0.to,st);
 for(const k in times)check(T+'exit latency '+k+' < 1200 ms (normal CPU, includes Playwright tap)',times[k]<1200,times[k]);
 R.cells.push({vw,theme,lang,times});
 check(T+'cell: 0 page/console errors so far',errs.length===0,errs.slice(0,3));
 await c.ctx.close();
}
function med(a){a=a.slice().sort((x,y)=>x-y);return a[Math.floor(a.length/2)]}
async function standalone(base,vw,theme,lang,clicks){
 const c=await mk(base,vw,theme,lang,{tag:'sa'});const T='standalone '+vw+'/'+theme+'/'+lang+' ';
 await c.p.goto(base+'/year-wheel/index.html?from=patterns'+(lang==='es'?'&lang=es':''));
 await c.p.waitForFunction(()=>document.querySelectorAll('#wheel *').length>20,null,{timeout:15000});await c.p.waitForTimeout(300);
 const s=await c.p.evaluate(()=>({isTop:window.parent===window,api:typeof window.ywOpen221,mark:window._lpYwOverlay221||null,ov:document.querySelectorAll('#yw221').length,lang:document.documentElement.lang,dark:document.documentElement.classList.contains('dark'),look:document.documentElement.getAttribute('data-lp-look'),sw:document.documentElement.scrollWidth,iw:innerWidth,path:location.pathname}));
 check(T+'standalone: top-level page, no overlay machinery, loads clean',s.isTop&&s.api==='undefined'&&s.ov===0&&/year-wheel\/index\.html$/.test(s.path),s);
 check(T+'standalone: language + look follow the app, no sideways scroll',s.lang===lang&&s.look===theme&&s.dark===DARK[theme]&&s.sw<=s.iw+1,s);
 if(clicks){
  await tap(c,c.p.locator('#back'));await c.p.waitForFunction(()=>/\/index\.html$/.test(location.pathname)&&document.getElementById('patterns')&&!document.getElementById('patterns').classList.contains('hidden'),null,{timeout:30000});
  check(T+'standalone: Patterns Everywhere link still navigates to index.html?from=patterns',true);
  await c.p.goto(base+'/year-wheel/index.html');await c.p.waitForFunction(()=>document.querySelectorAll('#wheel *').length>20,null,{timeout:15000});
  await tap(c,c.p.locator('#home'));await c.p.waitForFunction(()=>/\/index\.html$/.test(location.pathname)&&!!window.__lampArtReady181,null,{timeout:30000});
  check(T+'standalone: Home still navigates to index.html',true);
  await c.p.goto(base+'/year-wheel/');await c.p.waitForFunction(()=>document.querySelectorAll('#wheel *').length>20,null,{timeout:15000});
  check(T+'standalone: /year-wheel/ directory URL loads',true);
 }
 await c.ctx.close();
}
async function timing(rcBase,baseBase,vw,cpu,tries){
 const out={};
 for(const [name,b] of [['base',baseBase],['rc',rcBase]]){
  if(!b)continue;out[name]={into:[],exit:[],exitHome:[]};
  for(let i=0;i<tries;i++){
   const c=await mk(b,vw,'warm','en',{sw:true,tag:'tm'+name});
   await c.p.evaluate(()=>navigator.serviceWorker.ready.then(()=>1));
   await c.p.waitForFunction(()=>caches.match('year-wheel/index.html').then(r=>!!r),null,{timeout:120000});
   await c.p.reload();await c.p.waitForFunction(()=>typeof show==='function'&&window.__lampArtReady181,null,{timeout:60000});await c.p.waitForTimeout(800);
   const cdp=await c.ctx.newCDPSession(c.p);if(cpu>1)await cdp.send('Emulation.setCPUThrottlingRate',{rate:cpu});
   for(const kind of ['patterns','home']){
    await c.p.evaluate(()=>{show('patterns')});await c.p.waitForSelector('#patterns [data-pat="year"]',{state:'visible'});await c.p.waitForTimeout(700);
    const isRc=name==='rc';
    let t0=Date.now();await tap(c,c.p.locator('#patterns [data-pat="year"]'));
    if(isRc){await c.p.waitForFunction(()=>{const f=document.querySelector('#yw221 iframe');try{return f&&f.contentDocument.querySelectorAll('#wheel *').length>20}catch(e){return false}},null,{timeout:30000})}
    else{await c.p.waitForFunction(()=>/year-wheel/.test(location.pathname)&&document.querySelectorAll('#wheel *').length>20,null,{timeout:30000})}
    if(kind==='patterns')out[name].into.push(Date.now()-t0);
    await c.p.waitForTimeout(900);
    const target=kind==='patterns'?'patterns':'hub';
    t0=Date.now();
    if(isRc)await tap(c,c.p.frameLocator('#yw221 iframe').locator(kind==='patterns'?'#back':'#home'));else await tap(c,c.p.locator(kind==='patterns'?'#back':'#home'));
    await c.p.waitForFunction(t=>!document.getElementById('yw221')&&!!window.__lampArtReady181&&/\/index\.html$/.test(location.pathname)&&[].slice.call(document.querySelectorAll('main>section')).some(e=>e.id===t&&!e.classList.contains('hidden')),target,{timeout:30000});
    (kind==='patterns'?out[name].exit:out[name].exitHome).push(Date.now()-t0);
    await c.p.waitForTimeout(1200);
   }
   await c.ctx.close();
  }
 }
 return out}
async function ev(c,f){for(let i=0;i<6;i++){try{return await c.p.evaluate(f)}catch(e){if(!/context was destroyed|navigation/i.test(String(e.message)))throw e;await c.p.waitForTimeout(1500);await c.p.waitForFunction(()=>typeof show==='function'&&window.__lampArtReady181,null,{timeout:60000}).catch(()=>{})}}throw new Error('ev retries exhausted')}
async function upgradeOffline(sw,vw){
 const c=await mk(sw.base,vw,'warm','en',{sw:true,tag:'up',offline:true});const T='offline '+vw+' ';
 await c.p.evaluate(()=>navigator.serviceWorker.ready.then(()=>1));
 await c.p.waitForFunction(()=>caches.has('lamplight-v204r86'),null,{timeout:60000});
 await c.p.waitForFunction(()=>caches.open('lamplight-v204r86').then(x=>x.match('year-wheel/index.html')).then(r=>!!r),null,{timeout:120000});
 sw.setRoot(ROOT);
 await c.p.reload();
 await c.p.waitForFunction(()=>caches.keys().then(k=>k.indexOf('lamplight-v204r89')>=0&&k.indexOf('lamplight-v204r86')<0),null,{timeout:120000}).catch(()=>{});
 await c.p.reload();await c.p.waitForFunction(()=>typeof show==='function'&&window.__lampArtReady181,null,{timeout:60000});await c.p.waitForTimeout(800);
 const info=await ev(c,async()=>{const k=await caches.keys();const out={keys:k};try{const x=await caches.open('lamplight-v204r89');out.ov=!!(await x.match('yw-overlay-v221.js'));out.ywi=!!(await x.match('year-wheel/index.html'));out.n=(await x.keys()).length}catch(e){}out.ctl=!!navigator.serviceWorker.controller;return out});
 check(T+'SW upgrade r86 -> r87: r87 cache holds yw-overlay-v221.js + year-wheel/index.html, r86 pruned',info.keys.indexOf('lamplight-v204r89')>=0&&info.keys.indexOf('lamplight-v204r86')<0&&info.ov&&info.ywi&&info.ctl,info);
 R.swInfo=info;
 await c.ctx.setOffline(true);
 await c.p.reload();await c.p.waitForFunction(()=>typeof show==='function'&&window.__lampArtReady181,null,{timeout:60000});await c.p.waitForTimeout(800);
 await c.p.evaluate(()=>{window.__ywStayAlive=1});const to=await c.p.evaluate(()=>performance.timeOrigin);
 await openPatterns(c);
 for(const how of ['patterns','esc','back','home']){
  await tap(c,c.p.locator('#patterns [data-pat="year"]'));await frameReady(c);
  const fr=await FRAME(c);check(T+'offline open ('+how+'): Year Wheel drawn from cache',fr&&fr.wheel>20,fr&&fr.wheel);
  if(how==='patterns')await tap(c,c.p.frameLocator('#yw221 iframe').locator('#back'));
  else if(how==='esc')await c.p.keyboard.press('Escape');
  else if(how==='back')await c.p.evaluate(()=>history.back());
  else await tap(c,c.p.frameLocator('#yw221 iframe').locator('#home'));
  await waitExit(c,how==='home'?'hub':'patterns');await c.p.waitForTimeout(400);
  const st=await STATE(c);check(T+'offline exit ('+how+'): same document, overlay gone',st.ov===0&&st.stay===1&&st.to===to,st);
 }
 await c.ctx.setOffline(false);await c.ctx.close();
}
async function printChecks(rcBase,baseBase){
 const T='print ';
 const c=await mk(rcBase,816,'warm','en',{tag:'pr'});
 await openPatterns(c);
 await c.p.emulateMedia({media:'print'});
 const closed=await c.p.evaluate(()=>({ov:document.querySelectorAll('#yw221').length,cls:document.documentElement.classList.contains('yw221-open'),main:getComputedStyle(document.querySelector('main')).display}));
 check(T+'overlay closed: print media leaves the app visible (main displayed, no overlay)',closed.ov===0&&!closed.cls&&closed.main!=='none',closed);
 const pdfClosed=path.join(OUT,'print-closed-rc.pdf');await c.p.pdf({path:pdfClosed,format:'Letter'});
 await c.p.emulateMedia({media:'screen'});
 let baseTxt='',baseN=0;
 if(baseBase){const b=await mk(baseBase,816,'warm','en',{tag:'prb'});await openPatterns(b);await b.p.emulateMedia({media:'print'});await b.p.pdf({path:path.join(OUT,'print-closed-base.pdf'),format:'Letter'});await b.ctx.close();
  baseTxt=cp.execSync('pdftotext -layout '+path.join(OUT,'print-closed-base.pdf')+' -').toString();baseN=+(cp.execSync('pdfinfo '+path.join(OUT,'print-closed-base.pdf')).toString().match(/Pages:\s+(\d+)/)||[0,0])[1]}
 const rcTxt=cp.execSync('pdftotext -layout '+pdfClosed+' -').toString();const rcN=+(cp.execSync('pdfinfo '+pdfClosed).toString().match(/Pages:\s+(\d+)/)||[0,0])[1];
 check(T+'overlay closed: Patterns prints exactly like the r86 base (same text, same page count)',baseBase?(rcTxt===baseTxt&&rcN===baseN&&rcTxt.length>50):false,{rc:[rcTxt.length,rcN],base:[baseTxt.length,baseN]});
 await tap(c,c.p.locator('#patterns [data-pat="year"]'));await frameReady(c);await c.p.waitForTimeout(300);
 await c.p.evaluate(()=>{window.__bp=0;window.__ap=0;addEventListener('beforeprint',()=>{window.__bp++});addEventListener('afterprint',()=>{window.__ap++})});
 await c.p.emulateMedia({media:'print'});
 const open=await c.p.evaluate(()=>{const o=document.getElementById('yw221');const hid=[].slice.call(document.body.children).filter(e=>e!==o&&!/^(SCRIPT|STYLE|LINK)$/.test(e.tagName)&&getComputedStyle(e).display!=='none').map(e=>e.id||e.tagName);return {ovDisp:getComputedStyle(o).display,pos:getComputedStyle(o).position,visibleOthers:hid}});
 check(T+'overlay open: print shows the Year Wheel overlay and none of the app underneath',open.ovDisp==='block'&&open.pos==='static'&&open.visibleOthers.length===0,open);
 const pdfOpen=path.join(OUT,'print-open-rc.pdf');await c.p.pdf({path:pdfOpen,format:'Letter'});
 const txt=cp.execSync('pdftotext -layout '+pdfOpen+' -').toString();const pages=+(cp.execSync('pdfinfo '+pdfOpen).toString().match(/Pages:\s+(\d+)/)||[0,0])[1];
 check(T+'overlay open: printed PDF is not blank and carries the Year Wheel content (months, holidays)',txt.length>400&&/January/.test(txt)&&/Holidays|holidays/.test(txt),{len:txt.length,pages});
 check(T+'overlay open: full Year Wheel page printed, not just one screen of it (>= 2 pages)',pages>=2,pages);
 await c.p.emulateMedia({media:'screen'});await c.p.waitForTimeout(200);
 const after=await c.p.evaluate(()=>({h:document.querySelector('#yw221 iframe').style.height,bp:window.__bp,ap:window.__ap,print221:document.querySelector('#yw221 iframe').getAttribute('data-print221')}));
 check(T+'overlay open: iframe height restored after printing (beforeprint/afterprint paired)',after.h===''&&!after.print221&&after.bp===after.ap,after);
 R.print={rcTxtLen:rcTxt.length,closedPages:rcN,basePages:baseN,openPages:pages,openLen:txt.length,bp:after.bp};
 await c.ctx.close();
}
async function floatHome(base){
 const c=await mk(base,1280,'warm','en',{tag:'fh'});const T='floating Home 1280 ';
 await c.p.evaluate(()=>{window.__ywStayAlive=1});
 await openPatterns(c);await tap(c,c.p.locator('#patterns [data-pat="year"]'));await frameReady(c);
 await c.p.evaluate(()=>{document.querySelector('#yw221 iframe').contentWindow.scrollTo(0,1200)});await c.p.waitForTimeout(600);
 const fh=await c.p.evaluate(()=>{const f=document.querySelector('#yw221 iframe').contentDocument.getElementById('ywfh207');return f?{on:f.classList.contains('on')}:null});
 check(T+'floating Home appears after scrolling the Year Wheel inside the overlay',!!(fh&&fh.on),fh);
 if(fh&&fh.on){await tap(c,c.p.frameLocator('#yw221 iframe').locator('#ywfh207'));await waitExit(c,'hub');const st=await STATE(c);check(T+'floating Home closes the overlay and opens Home, same document',st.ov===0&&st.stay===1&&st.secs.indexOf('hub')>=0&&st.inert===0,st)}
 await c.ctx.close();
}
const PIXPY=["import sys,json","from PIL import Image","im=Image.open(sys.argv[1]).convert('RGB');w,h=im.size;px=im.load()","sat=low=ink=0","for y in range(h):","    for x in range(w):","        r,g,b=px[x,y]","        if max(r,g,b)-min(r,g,b)>40:","            sat+=1","            if y>h*0.3: low+=1","        if r<120 and g<120 and b<120: ink+=1","print(json.dumps({'w':w,'h':h,'sat':sat/(w*h),'satLow':low/(w*h),'ink':ink/(w*h)}))"].join('\n');
async function printOpenPhone(base,vw,theme){
 const T='print overlay-open '+vw+'/'+theme+' ';
 const c=await mk(base,vw,theme,'en',{tag:'po'});
 await openPatterns(c);await tap(c,c.p.locator('#patterns [data-pat="year"]'));await frameReady(c);await c.p.waitForTimeout(400);
 await c.p.evaluate(()=>{window.__bp=0;window.__ap=0;addEventListener('beforeprint',()=>{window.__bp++});addEventListener('afterprint',()=>{window.__ap++})});
 const tagp=vw+'-'+theme;
 const pdfO=path.join(OUT,'print-open-'+tagp+'.pdf');
 await c.p.emulateMedia({media:'print'});await c.p.pdf({path:pdfO,format:'Letter',printBackground:true});await c.p.emulateMedia({media:'screen'});await c.p.waitForTimeout(200);
 const txt=cp.execSync('pdftotext -layout '+pdfO+' -').toString();const pages=+(cp.execSync('pdfinfo '+pdfO).toString().match(/Pages:\s+(\d+)/)||[0,0])[1];
 check(T+'PDF has >= 4 pages',pages>=4,pages);
 check(T+'text has the months and the holidays',/January/.test(txt)&&/December/.test(txt)&&/Holidays|holidays/.test(txt)&&txt.length>3000,{len:txt.length});
 const png=path.join(SHOTS,'print-open-'+tagp);cp.execSync('pdftoppm -r 60 -png -f 1 -l 1 '+pdfO+' '+png);
 const pngf=fs.readdirSync(SHOTS).filter(f=>f.indexOf('print-open-'+tagp+'-')===0&&/\.png$/.test(f))[0];
 const pix=JSON.parse(cp.execFileSync('python3',['-c',PIXPY,path.join(SHOTS,pngf)]).toString());
 check(T+'page 1 shows the drawn wheel (coloured slices below the header, not blank/clipped)',pix.satLow>0.04&&pix.ink>0.002,pix);
 const after=await c.p.evaluate(()=>{const f=document.querySelector('#yw221 iframe');return {h:f.style.height,att:f.getAttribute('data-print221'),bp:window.__bp,ap:window.__ap}});
 check(T+'beforeprint/afterprint cleanup: iframe height restored, counters paired',after.h===''&&!after.att&&after.bp>=1&&after.bp===after.ap,after);
 const perPage=[];for(let i=1;i<=pages;i++)perPage.push(cp.execSync('pdftotext -f '+i+' -l '+i+' '+pdfO+' -').toString().trim().length);
 check(T+'no blank or near-blank page in the PDF (every page carries text)',perPage.every(n=>n>100),perPage);
 const sp=await c.ctx.newPage();await sp.goto(base+'/year-wheel/index.html?from=patterns');await sp.waitForFunction(()=>document.querySelectorAll('#wheel *').length>20,null,{timeout:15000});await sp.waitForTimeout(400);
 await sp.emulateMedia({media:'print'});const pdfS=path.join(OUT,'print-standalone-'+tagp+'.pdf');await sp.pdf({path:pdfS,format:'Letter',printBackground:true});
 const pagesS=+(cp.execSync('pdfinfo '+pdfS).toString().match(/Pages:\s+(\d+)/)||[0,0])[1];const txtS=cp.execSync('pdftotext -layout '+pdfS+' -').toString();
 check(T+'matches standalone /year-wheel/ print (same page count, same text length +-3%)',pagesS===pages&&Math.abs(txtS.length-txt.length)<=txt.length*0.03,{overlay:[pages,txt.length],standalone:[pagesS,txtS.length]});
 await sp.close();
 R['printOpen'+tagp]={pages,len:txt.length,pix,png:pngf};
 await c.ctx.close();
}
async function historyChecks(base){
 const c=await mk(base,390,'warm','en',{tag:'hist'});const T='history ';
 await c.p.evaluate(()=>{window.__ywStayAlive=1});const to=await c.p.evaluate(()=>performance.timeOrigin);
 await openPatterns(c);await c.p.waitForTimeout(400);
 const hl0=(await STATE(c)).hl;
 await tap(c,c.p.locator('#patterns [data-pat="year"]'));await frameReady(c);
 await c.p.evaluate(()=>history.back());await waitExit(c,'patterns');await c.p.waitForTimeout(300);
 await c.p.evaluate(()=>history.forward());await frameReady(c);await c.p.waitForTimeout(300);
 let st=await STATE(c);check(T+'browser Forward onto the Year Wheel entry reopens one overlay, no extra history entry',st.ov===1&&st.hl===hl0+1&&st.stay===1&&st.to===to,{ov:st.ov,hl:st.hl,hl0});
 await c.p.evaluate(()=>history.back());await waitExit(c,'patterns');await c.p.waitForTimeout(300);
 st=await STATE(c);check(T+'Back after that Forward closes it again, app still on Patterns',st.ov===0&&st.secs.indexOf('patterns')>=0&&st.stay===1,st);
 await tap(c,c.p.locator('#patterns [data-pat="year"]'));await frameReady(c);
 await tap(c,c.p.frameLocator('#yw221 iframe').locator('#back'));await waitExit(c,'patterns');await c.p.waitForTimeout(500);
 const before=await STATE(c);await c.p.evaluate(()=>history.back());await c.p.waitForTimeout(700);st=await STATE(c);
 check(T+'after the Patterns link, Back goes below Patterns (no leftover overlay entry), no reload',st.ov===0&&st.stay===1&&st.to===to&&before.st&&!before.st.yw221,{before:before.st,st:st.st,secs:st.secs});
 for(const th of ['dark','contrast','warm']){
  await c.p.evaluate(t=>setLook('theme',t),th);await c.p.waitForTimeout(300);await openPatterns(c);
  await tap(c,c.p.locator('#patterns [data-pat="year"]'));await frameReady(c);const fr=await FRAME(c);
  check(T+'live theme switch to '+th+' is picked up on the next open',fr.look===th&&fr.dark===DARK[th],fr);
  await c.p.keyboard.press('Escape');await waitExit(c,'patterns');await c.p.waitForTimeout(300);
 }
 await c.p.evaluate(()=>setLang('es'));await c.p.waitForFunction(()=>typeof show==='function'&&window.__lampArtReady181,null,{timeout:60000});await c.p.waitForTimeout(800);
 await openPatterns(c);await tap(c,c.p.locator('#patterns [data-pat="year"]'));await frameReady(c);let fr2=await FRAME(c);
 check(T+'language switched to Spanish is picked up by the Year Wheel iframe',fr2.lang==='es'&&/lang=es/.test(fr2.floc),fr2);
 await c.ctx.close();
}
(async()=>{
 const rc=await serve(()=>ROOT);const base=BASE_ROOT?await serve(()=>BASE_ROOT):null;
 const RB='http://127.0.0.1:'+rc.port,BB=base?'http://127.0.0.1:'+base.port:'';
 let swS=null;if(BASE_ROOT){let cur=BASE_ROOT;swS=await serve(()=>cur);swS.base='http://127.0.0.1:'+swS.port;swS.setRoot=r=>{cur=r}}
 try{
  browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
  const jsrc=fs.readFileSync(path.join(ROOT,'yw-overlay-v221.js'),'utf8').replace(/\/\*[\s\S]*?\*\//g,'');
  check('ES5: no const/let/arrow/template literal/optional chaining in yw-overlay-v221.js',!/(^|[^\w$.])(const|let)\s/.test(jsrc)&&!/=>/.test(jsrc)&&jsrc.indexOf(String.fromCharCode(96))<0&&!/\?\./.test(jsrc));
  const swjs=fs.readFileSync(path.join(ROOT,'sw.js'),'utf8');
  check('sw.js: cache lamplight-v204r89 and yw-overlay-v221.js precached, gates/ not',/const C='lamplight-v204r89'/.test(swjs)&&swjs.indexOf("'yw-overlay-v221.js'")>0&&swjs.indexOf('gates/')<0);
  for(const m of ['offline.json','offline-opus.json']){const j=JSON.parse(fs.readFileSync(path.join(ROOT,m),'utf8'));const names=JSON.stringify(j.files||j);check(m+': lists yw-overlay-v221.js and no gates/ or es-drafts',/yw-overlay-v221\.js/.test(names)&&!/"gates\//.test(names)&&!/es-drafts/.test(names))}
  const idx=fs.readFileSync(path.join(ROOT,'index.html'),'utf8'),ywh=fs.readFileSync(path.join(ROOT,'year-wheel/index.html'),'utf8');
  check('index.html and year-wheel/index.html load yw-overlay-v221.js once each',(idx.match(/yw-overlay-v221\.js/g)||[]).length===1&&(ywh.match(/yw-overlay-v221\.js/g)||[]).length===1);
  if(!process.env.YWO_ONLY_PRINT)for(const vw of WIDTHS)for(const theme of THEMES)for(const lang of LANGS){
   const shot=(vw===390&&theme==='dark'&&lang==='en')?'yw-390-dark':(vw===1280&&theme==='warm'&&lang==='en')?'yw-1280-warm':'';
   await cell(RB,vw,theme,lang,shot)}
  if(!process.env.YWO_ONLY_PRINT)for(const vw of WIDTHS)for(const theme of THEMES)for(const lang of LANGS)await standalone(RB,vw,theme,lang,(vw===390&&theme==='warm'&&lang==='en')||(vw===320&&theme==='contrast'&&lang==='es')||(vw===1280&&theme==='dark'&&lang==='es'));
  if(!process.env.YWO_ONLY_PRINT){await historyChecks(RB);await floatHome(RB);
  if(swS)await upgradeOffline(swS,390);}
  await printChecks(RB,BB);
  for(const vw of [320,390,816,1280])for(const th of ['warm','dark'])await printOpenPhone(RB,vw,th);
  if(!process.env.YWO_ONLY_PRINT){R.lat.normal=await timing(RB,BB,390,1,4);R.lat.cpu4=await timing(RB,BB,390,4,4)}
  for(const k of ['normal','cpu4']){const L=R.lat[k];if(L&&L.rc){const rm=med(L.rc.exit),rh=med(L.rc.exitHome);const bm=L.base?med(L.base.exit):0;
   check('timing '+k+': overlay exit to Patterns median '+rm+' ms'+(bm?' vs r86 base '+bm+' ms':''),k==='cpu4'?(rm<700&&(!bm||rm<bm/2)):(rm<500&&(!bm||rm<bm/2)),{rc:L.rc.exit,base:L&&L.base&&L.base.exit});
   check('timing '+k+': overlay exit to Home median '+rh+' ms',k==='cpu4'?rh<900:rh<600,L.rc.exitHome);
   check('timing '+k+': opening the Year Wheel median '+med(L.rc.into)+' ms is not slower than the base open +400 ms',!L.base||med(L.rc.into)<=med(L.base.into)+400,{rc:L.rc.into,base:L.base&&L.base.into})}}
  check('0 page errors / console errors across the whole run',errs.length===0,errs.slice(0,5));
  check('0 responses >= 400 across the whole run',bad.length===0,bad.slice(0,5));
  check('0 outside requests across the whole run',outside.length===0,outside.slice(0,5));
 }finally{
  try{await browser.close()}catch(e){}
  for(const x of [rc,base,swS])if(x&&x.s)x.s.close();
 }
 R.pass=pass;R.fail=fail;R.fails=fails;R.min=MINC;
 check('ran at least '+MINC+' checks',pass+fail>=MINC,pass+fail);
 fs.writeFileSync(path.join(OUT,'yw-overlay-v221.json'),JSON.stringify(R,null,1));
 console.log('YW-OVERLAY-V221 '+(fail?'FAIL':'PASS')+' '+pass+'/'+(pass+fail)+' (min '+MINC+')');
 if(R.lat.normal)console.log('timing normal',JSON.stringify(R.lat.normal));if(R.lat.cpu4)console.log('timing cpu4',JSON.stringify(R.lat.cpu4));
 process.exit(fail?1:0);
})().catch(e=>{console.error('FATAL',e&&e.stack||e);process.exit(2)});

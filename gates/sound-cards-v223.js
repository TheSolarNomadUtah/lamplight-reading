#!/usr/bin/env node
/* Gate: sound-cards-v223.js (r90). All 31 Sound Cards play a real recording (the last 15 - bird, bee, frog, owl, turtle, rain, thunder,
   wind, waves, drip, bell, drum, bike, train, horn - are new in r90), every card taps twice, the synth fallback still plays when a clip
   is missing / blocked, the intro no longer says "made on this device", all 15 new credits (t058-t072) show, offline works,
   and the SW upgrade r89 -> r90 installs lamplight-v204r90 and prunes lamplight-v204r89.
   Usage: SC_BASE=http://127.0.0.1:PORT [SC_ROOT=dir served by SC_BASE] [SC_OLD=http://127.0.0.1:PORT_serving_r89 SC_SERVE_DIR=dir SC_OLD_DIR=pristine r89 copy]
          [SC_OUT=dir] [SC_SHOTS=dir] [SC_MIN_CHECKS=n] [SC_APPROVED=/workspace/qa/sound-cards] node gates/sound-cards-v223.js
   Unique env names SC_*. Fails below SC_MIN_CHECKS (default 200). Must FAIL on live d288678 (r89). Gate file stays out of manifests/precache. */
const {chromium}=require(process.env.SC_PW||'/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core');
const fs=require('fs'),path=require('path'),crypto=require('crypto'),cp=require('child_process');
const BASE=process.env.SC_BASE||'http://127.0.0.1:9890',OLD=process.env.SC_OLD||'',OUT=process.env.SC_OUT||'/tmp/sc-out',SHOTS=process.env.SC_SHOTS||'';
const ROOT=process.env.SC_ROOT||path.resolve(__dirname,'..');
const OLDDIR=process.env.SC_OLD_DIR||'',SERVE=process.env.SC_SERVE_DIR||'';let swapped=false;
const APPROVED=process.env.SC_APPROVED||'/workspace/qa/sound-cards';
const MINC=+(process.env.SC_MIN_CHECKS||200),NEWC='lamplight-v204r90',OLDC='lamplight-v204r89';
const NEW15=['bird','bee','frog','owl','turtle','rain','thunder','wind','waves','drip','bell','drum','bike','train','horn'];
const OLD16=['cat','dog','cow','duck','whale','wolf','elk','bison','loon','crane','raven','geyser','rooster','horse','sheep','purr'];
const ALL31=NEW15.concat(OLD16);
const CRED={bird:'Blackbird singing. Le tiroir du fond, BigSoundBank (CC0).',bee:'Honeybee buzzing. TheKingOfGeeks360, Freesound (CC0).',frog:'Frog croaking. egomassive, Freesound (CC0).',owl:'Tawny owl hooting. Le tiroir du fond, BigSoundBank (CC0).',turtle:'Water plop (pond splash). Joseph SARDIN, BigSoundBank (CC0).',rain:'Rain on an umbrella. Pierre SIBANARCO, BigSoundBank (CC0).',thunder:'Distant thunder. Joseph SARDIN & Axeline T., BigSoundBank (CC0).',wind:'Wind in a tree. Joseph SARDIN, BigSoundBank (CC0).',waves:'Small waves on a beach. Joseph SARDIN, BigSoundBank (CC0).',drip:'Water drip. Joseph SARDIN, BigSoundBank (CC0).',bell:'Bell ding. Joseph SARDIN, BigSoundBank (CC0).',drum:'Drum hit. Joseph SARDIN, BigSoundBank (CC0).',bike:'Bicycle bell. Joseph SARDIN, BigSoundBank (CC0).',train:'Steam train whistle. Joseph SARDIN, BigSoundBank (CC0).',horn:'Car horn. Joseph SARDIN, BigSoundBank (CC0).'};
const TPL={};NEW15.forEach((k,i)=>TPL[k]='t0'+(58+i));
const PROTECTED={'lang/es.json':'11ff9789','counting-lamp.js':'e710a9b9','cursive-hints.js':'715d72df','paint-menu-v204.js':'ed499eed','tile-icons-v11.js':'b0c87bc3'};
const W=[320,390,1280],TH=['warm','dark','contrast'],LG=['en','es'];
fs.mkdirSync(OUT,{recursive:true});if(SHOTS)fs.mkdirSync(SHOTS,{recursive:true});
let pass=0,fail=0;const fails=[];
function check(name,ok,detail){if(ok)pass++;else{fail++;fails.push(name+(detail!==undefined?' :: '+JSON.stringify(detail).slice(0,300):''));console.log('FAIL',name,detail!==undefined?JSON.stringify(detail).slice(0,300):'')}}
const allErr=[],allOut=[],allBad=[],fbNoise=[];
let browser;
function md5(b){return crypto.createHash('md5').update(b).digest('hex')}
function seed(theme,lang){return "(()=>{try{localStorage.setItem('o191','1');localStorage.setItem('lamp_whatsnew101','1');localStorage.setItem('lamp_v181_cleared','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_sfx','1');localStorage.setItem('lamp_look',JSON.stringify({theme:'"+theme+"'}));localStorage.setItem('lamp_theme','"+theme+"');localStorage.setItem('lamp_lang_device','"+lang+"');}catch(e){}})()"}
function watchClips(S,p){p.on('response',function(r){var m=/\/audio\/sc13\/([a-z]+)\.(opus|mp3)$/.exec(r.url());
  if(m)S.reqs.push((async function(){var b=null;try{b=await r.body()}catch(e){}return {id:m[1],ext:m[2],status:r.status(),ctype:r.headers()['content-type']||'',bytes:b?b.length:0,md5:b?md5(b):''}})())})}
async function open(w,theme,lang,opt){opt=opt||{};
 const touch=w<700;
 const ctx=await browser.newContext({viewport:{width:w,height:touch?844:900},hasTouch:touch,serviceWorkers:opt.sw?'allow':'block',locale:lang==='es'?'es-ES':'en-US'});
 const tag=w+'-'+theme+'-'+lang+(opt.tag?'-'+opt.tag:'');
 await ctx.route(u=>{try{const x=new URL(u);const b=x.protocol.startsWith('http')&&x.hostname!=='127.0.0.1';if(b)allOut.push(tag+' '+u);return b}catch(e){return false}},r=>r.abort());
 if(opt.route)await opt.route(ctx);
 await ctx.addInitScript(seed(theme,lang));
 await ctx.addInitScript(function(){try{var P=window.AudioContext||window.webkitAudioContext;if(!P||window.__dec)return;var o=P.prototype.decodeAudioData;window.__dec=new WeakSet();
  P.prototype.decodeAudioData=function(b,ok,no){var wrap=function(buf){try{window.__dec.add(buf)}catch(e){}return buf};
   if(typeof ok==='function')return o.call(this,b,function(buf){wrap(buf);ok(buf)},no);return o.call(this,b).then(wrap)}}catch(e){}});
 const p=await ctx.newPage();
 const S={ctx,p,tag,touch,reqs:[],quiet:!!opt.quiet};
 p.on('pageerror',e=>allErr.push(tag+': '+String(e).slice(0,200)));
 p.on('console',m=>{if(m.type()==='error'){(opt.quiet?fbNoise:allErr).push(tag+' console: '+m.text().slice(0,200))}});
 p.on('response',r=>{if(r.status()>=400&&!opt.quiet)allBad.push(tag+' '+r.status()+' '+r.url())});
 watchClips(S,p);
 await p.goto((opt.base||BASE)+'/index.html');
 await p.waitForFunction(()=>typeof show==='function',{timeout:60000});
 await p.waitForTimeout(opt.wait||2500);
 return S;
}
async function goCards(S){
 await S.p.evaluate(()=>show('soundcards'));
 await S.p.waitForSelector('#soundcards .sc101-card',{timeout:15000});await S.p.waitForTimeout(900);
 await S.p.evaluate(()=>{const c=ac();if(c.resume)try{c.resume()}catch(e){}if(window.__an)return;const an=c.createAnalyser();an.fftSize=1024;c.destination.connect(an);window.__an=an;const buf=new Float32Array(1024);
  window.__lvl=()=>{an.getFloatTimeDomainData(buf);let m=0;for(let i=0;i<buf.length;i++)m=Math.max(m,Math.abs(buf[i]));return m};
  window.__wait=(ms,want)=>new Promise(res=>{const t0=performance.now();const iv=setInterval(()=>{const l=__lvl(),t=performance.now()-t0;
   if(want==='on'&&l>0.004){clearInterval(iv);const real=(SC101.nodes||[]).some(n=>n&&n.buffer&&window.__dec&&window.__dec.has(n.buffer)&&n.buffer.duration>0.4);res({on:true,t:Math.round(t),l:+l.toFixed(3),real:real,playing:SC101.playing})}
   if(want==='off'&&!SC101.playing){clearInterval(iv);res({off:true,t:Math.round(t)})}
   if(t>ms){clearInterval(iv);res({timeout:true,t:Math.round(t),l:+l.toFixed(3),playing:SC101.playing})}},20)})});
}
async function tap(S,id){const el=S.p.locator('#soundcards .sc101-card[data-sc="'+id+'"]');await el.scrollIntoViewIfNeeded();await S.p.waitForTimeout(150);if(S.touch)await el.tap();else await el.click();}
/* one tap: sound starts (level), is a decoded recording (or synth when expectReal is false), card lit, ends by itself, card unlit */
async function playCard(S,id,n,expectReal){
 await tap(S,id);
 const on=await S.p.evaluate(()=>__wait(4000,'on'));
 check(S.tag+' '+id+' tap'+n+': plays a sound',!!on.on,on);
 check(S.tag+' '+id+' tap'+n+': '+(expectReal?'it is the real recording (decoded clip, not synth)':'it is the synth fallback (no decoded clip)'),!!on.on&&(!!on.real===!!expectReal),on);
 const lit=await S.p.evaluate(i=>!!document.querySelector('#soundcards .sc101-card.on[data-sc="'+i+'"]'),id);
 check(S.tag+' '+id+' tap'+n+': card is lit while it plays',lit);
 const off=await S.p.evaluate(()=>__wait(10000,'off'));
 check(S.tag+' '+id+' tap'+n+': it ends by itself',!!off.off,off);
 await S.p.waitForTimeout(350);
 const lit2=await S.p.evaluate(i=>!!document.querySelector('#soundcards .sc101-card.on[data-sc="'+i+'"]'),id);
 check(S.tag+' '+id+' tap'+n+': card is not lit after it ends',!lit2);
}
async function reqCheck(S,ids,label){
 const rs=await Promise.all(S.reqs);
 for(const id of ids){
  const mine=rs.filter(x=>x.id===id);
  const good=mine.filter(x=>x.status===200&&x.bytes>0&&/^audio\/(ogg|opus|mpeg|mp3)/.test(x.ctype));
  check(label+' '+id+': requested its real clip, HTTP 200, non-zero bytes, audio content type',good.length>0,mine);
  if(good.length&&good[0].md5&&fs.existsSync(path.join(APPROVED,id+'.'+good[0].ext))){
   const x=good[0];const want=md5(fs.readFileSync(path.join(APPROVED,id+'.'+x.ext)));
   check(label+' '+id+': served '+x.ext+' is byte-identical to the Ignacio-approved file',x.md5===want,{got:x.md5,want});
  }
 }
}
function cardState(){const ids=[...document.querySelectorAll('#soundcards .sc101-card')].map(e=>e.dataset.sc);
 const lis=[...document.querySelectorAll('#soundcards ul.sc13-credits li')].map(l=>l.textContent.trim());
 const det=document.querySelector('#soundcards details.sc175-credits');
 const intro=(document.querySelector('#soundcards .card p.soft')||{}).textContent||'';
 const rec={};SCARDS101.forEach(c=>{rec[c.id]=c.play});
 const cards=[...document.querySelectorAll('#soundcards .sc101-card')].map(e=>{const r=e.getBoundingClientRect();return {id:e.dataset.sc,w:Math.round(r.width),h:Math.round(r.height),svg:!!e.querySelector('svg'),label:(e.textContent||'').trim()}});
 return {ids,lis,intro,rec,cards,det:det?{sum:(det.querySelector('summary')||{}).textContent||'',text:det.textContent,note:(det.querySelector('.sc223-note')||{}).textContent||''}:null,
  hscroll:document.documentElement.scrollWidth>window.innerWidth+1,body:document.body.scrollWidth>window.innerWidth+1}}
function staticChecks(){
 const R=p=>path.join(ROOT,p);
 for(const f in PROTECTED){check('static: protected '+f+' md5 '+PROTECTED[f],fs.existsSync(R(f))&&md5(fs.readFileSync(R(f))).slice(0,8)===PROTECTED[f])}
 const sw=fs.readFileSync(R('sw.js'),'utf8');
 check('static: sw.js cache is '+NEWC,sw.includes("const C='"+NEWC+"'"));
 check('static: sw.js has the r90 header comment and keeps the r89 one',/sound-cards r90/.test(sw)&&/yw-overlay r89/.test(sw));
 check('static: sw.js precaches soundcards-real-v223.js',sw.includes("'soundcards-real-v223.js'"));
 check('static: sw.js has no gates/ or es-drafts',!/gates\/|es-drafts/.test(sw));
 const m6=JSON.parse(fs.readFileSync(R('offline.json'),'utf8')),mo=JSON.parse(fs.readFileSync(R('offline-opus.json'),'utf8'));
 check('static: offline.json under 20 MiB (20,971,520 B)',m6.bytes<20971520,m6.bytes);
 check('static: offline.json bytes field equals the sum of its files',m6.bytes===m6.files.reduce((a,x)=>a+x[1],0));
 check('static: offline-opus.json bytes field equals the sum of its files',mo.bytes===mo.files.reduce((a,x)=>a+x[1],0));
 check('static: manifests exclude gates/ and es-drafts*',![m6,mo].some(m=>m.files.some(x=>/^gates\/|^es-drafts/.test(x[0]))));
 check('static: manifests include soundcards-real-v223.js',[m6,mo].every(m=>m.files.some(x=>x[0]==='soundcards-real-v223.js')));
 for(const id of NEW15){
  for(const e of ['opus','mp3']){
   const rel='audio/sc13/'+id+'.'+e;const ex=fs.existsSync(R(rel));
   check('static: '+rel+' exists, non-zero',ex&&fs.statSync(R(rel)).size>0);
   if(fs.existsSync(path.join(APPROVED,id+'.'+e)))check('static: '+rel+' is byte-identical to the approved QA file',ex&&md5(fs.readFileSync(R(rel)))===md5(fs.readFileSync(path.join(APPROVED,id+'.'+e))));
   check('static: sw.js precaches '+rel,sw.includes("'"+rel+"'"));
  }
  check('static: offline.json lists '+id+'.mp3 (and not .opus)',m6.files.some(x=>x[0]==='audio/sc13/'+id+'.mp3')&&!m6.files.some(x=>x[0]==='audio/sc13/'+id+'.opus'));
  check('static: offline-opus.json lists '+id+'.opus (and not .mp3)',mo.files.some(x=>x[0]==='audio/sc13/'+id+'.opus')&&!mo.files.some(x=>x[0]==='audio/sc13/'+id+'.mp3'));
 }
 const cj=JSON.parse(fs.readFileSync(R('credits.json'),'utf8'));
 for(const id of NEW15){
  const t=cj.templates.find(x=>x.id===TPL[id]);
  check('static: credits.json has template '+TPL[id]+' for '+id+' with author, license, url',!!t&&!!t.author&&/CC0/.test(t.license)&&/^https:\/\//.test(t.url)&&CRED[id].indexOf(t.author.split(' & ')[0])>=0,t&&t.author);
  check('static: credits.json assets list both '+id+' files under '+TPL[id],['opus','mp3'].every(e=>cj.assets.some(a=>a.path==='audio/sc13/'+id+'.'+e&&a.use===TPL[id])));
 }
 check('static: credits.json counts match (72 templates, listed paths = assets length)',cj.counts.templates===72&&cj.templates.length===72&&cj.counts.listed_paths===cj.assets.length);
 const js=fs.readFileSync(R('soundcards-real-v223.js'),'utf8'),code=js.replace(/\/\*[\s\S]*?\*\//g,'');
 check('static: soundcards-real-v223.js is ES5 (no const/let/arrow/template literal)',!/(^|[^\w$.])(const|let)\s/.test(code)&&!/=>/.test(code)&&js.indexOf(String.fromCharCode(96))<0);
 let ck=0;try{cp.execFileSync('node',['--check',R('soundcards-real-v223.js')]);cp.execFileSync('node',['--check',R('v175-183.js')]);ck=1}catch(e){}
 check('static: node --check passes on soundcards-real-v223.js and v175-183.js',ck===1);
 const ix=fs.readFileSync(R('index.html'),'utf8');
 const a=ix.indexOf('soundcards-real-v205.js'),b=ix.indexOf('soundcards-real-v223.js'),c=ix.indexOf('v175-183.js');
 check('static: index.html loads v223 after v205 and before v175-183',a>0&&b>a&&c>b);
 check('static: lang/es.json has no new key for this change',fs.readFileSync(R('lang/es.json'),'utf8').indexOf('Every sound is a real recording')<0);
}
(async()=>{
 try{staticChecks()}catch(e){check('static checks ran to the end',false,String(e&&e.message||e).slice(0,200))}
 browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
 const summary={cells:{}};
 try{
 /* A. every viewport x theme x language: 31 cards, real-recording routing, wording, credits, layout */
 for(const w of W)for(const th of TH)for(const lg of LG){
  const S=await open(w,th,lg);const tag=S.tag;await goCards(S);
  const st=await S.p.evaluate(cardState);
  check(tag+': all 31 Sound Cards are present',st.ids.length===31&&ALL31.every(k=>st.ids.indexOf(k)>=0),{n:st.ids.length,missing:ALL31.filter(k=>st.ids.indexOf(k)<0)});
  check(tag+': all 31 cards are routed to a real recording (play rec13:<id>)',ALL31.every(k=>st.rec[k]==='rec13:'+k),ALL31.filter(k=>st.rec[k]!=='rec13:'+k));
  check(tag+': every card is >= 44px, has art and a label',st.cards.every(c=>c.w>=44&&c.h>=44&&c.svg&&c.label),st.cards.filter(c=>!(c.w>=44&&c.h>=44&&c.svg&&c.label)).map(c=>c.id));
  check(tag+': no horizontal scroll',!st.hscroll&&!st.body,{});
  check(tag+': intro no longer says the sound is "made on this device"',st.intro.length>20&&!/made on this device|se hace en este|se hacen en este|synthes|sintetiz/i.test(st.intro),st.intro);
  if(lg==='en')check(tag+': EN intro says every sound is a real recording, with credits, nothing recorded from you',/Every sound is a real recording, with credits\. Nothing is recorded from you\./.test(st.intro),st.intro);
  else check(tag+': ES intro says every sound is a real recording (no broken string)',/Todos los sonidos son grabaciones reales, con créditos\. No se graba nada tuyo\./.test(st.intro)&&!/undefined|\[object|\{\{|Every sound/.test(st.intro),st.intro);
  check(tag+': credits list has 31 lines',st.lis.length===31,st.lis.length);
  check(tag+': all 15 new credit lines show with real attribution text',NEW15.every(k=>st.lis.indexOf(CRED[k])>=0),NEW15.filter(k=>st.lis.indexOf(CRED[k])<0));
  check(tag+': every credit line names an author and a licence/source',st.lis.every(l=>l.length>25&&/(CC0|public domain)/i.test(l)),st.lis.filter(l=>!(l.length>25&&/(CC0|public domain)/i.test(l))));
  check(tag+': credits summary names BigSoundBank (Joseph SARDIN) and Freesound',!!st.det&&/BigSoundBank/.test(st.det.text)&&/Joseph SARDIN/.test(st.det.text)&&/Freesound/.test(st.det.text),st.det&&st.det.text.slice(0,300));
  check(tag+': credits section is in '+(lg==='en'?'English':'Spanish')+' and has the extra-sounds note',!!st.det&&(lg==='en'?/Credits for the real recordings/.test(st.det.sum)&&/Additional sounds are CC0/.test(st.det.note):/Créditos de las grabaciones reales/.test(st.det.sum)&&/Otros sonidos son grabaciones/.test(st.det.note)),st.det&&{sum:st.det.sum,note:st.det.note});
  summary.cells[tag]={cards:st.ids.length,credits:st.lis.length};
  if(SHOTS&&((w===390&&lg==='en'&&th!=='contrast')||(w===1280&&th==='warm'&&lg==='en')||(w===320&&th==='contrast'&&lg==='es'))){
   await S.p.evaluate(()=>window.scrollTo(0,0));await S.p.screenshot({path:path.join(SHOTS,'soundcards-'+tag+'.png')});
   await S.p.evaluate(()=>{const d=document.querySelector('#soundcards details.sc175-credits');if(d){d.open=true;d.scrollIntoView({block:'start'})}});await S.p.waitForTimeout(500);
   await S.p.screenshot({path:path.join(SHOTS,'credits-'+tag+'.png')});
   const d=await S.p.$('#soundcards details.sc175-credits');if(d)await d.screenshot({path:path.join(SHOTS,'credits-full-'+tag+'.png')});
  }
  await S.ctx.close();
 }
 /* B. real taps, two each, on the 15 new cards (390 warm EN, Opus), once on the 16 older cards; then 1280 dark ES */
 {const S=await open(390,'warm','en',{tag:'taps'});await goCards(S);
  for(const id of NEW15){await playCard(S,id,1,true);await playCard(S,id,2,true)}
  for(const id of OLD16)await playCard(S,id,1,true);
  await reqCheck(S,ALL31,S.tag);
  const rs=await Promise.all(S.reqs);check(S.tag+': Chrome asked for Opus first (no .mp3 needed)',rs.filter(x=>x.ext==='mp3').length===0,rs.filter(x=>x.ext==='mp3').map(x=>x.id));
  await S.ctx.close();}
 {const S=await open(1280,'dark','es',{tag:'taps'});await goCards(S);
  for(const id of NEW15){await playCard(S,id,1,true);await playCard(S,id,2,true)}
  await reqCheck(S,NEW15,S.tag);await S.ctx.close();}
 /* C. MP3 fallback: the Opus request is refused, the .mp3 is fetched and plays */
 {const S=await open(390,'contrast','en',{tag:'mp3only',quiet:true,route:async ctx=>{await ctx.route(/\/audio\/sc13\/[a-z]+\.opus$/,r=>r.fulfill({status:404,body:'no'}))}});await goCards(S);
  for(const id of NEW15)await playCard(S,id,1,true);
  const rs=await Promise.all(S.reqs);
  for(const id of NEW15){const g=rs.filter(x=>x.id===id&&x.ext==='mp3'&&x.status===200&&x.bytes>0&&/^audio\/(mpeg|mp3)/.test(x.ctype));check(S.tag+' '+id+': when Opus fails, the .mp3 is fetched (HTTP 200, audio/mpeg) and plays',g.length>0,rs.filter(x=>x.id===id));
   if(g.length&&fs.existsSync(path.join(APPROVED,id+'.mp3')))check(S.tag+' '+id+': served .mp3 is byte-identical to the approved file',g[0].md5===md5(fs.readFileSync(path.join(APPROVED,id+'.mp3'))))}
  await S.ctx.close();}
 /* D. synth fallback: every clip of the 15 is 404 (first 8) or aborted (last 7); each card still makes its old synth sound, 0 page errors */
 {const S=await open(390,'warm','en',{tag:'synthfb',quiet:true,route:async ctx=>{
   await ctx.route(/\/audio\/sc13\/(bird|bee|frog|owl|turtle|rain|thunder|wind)\.(opus|mp3)$/,r=>r.fulfill({status:404,body:'no'}));
   await ctx.route(/\/audio\/sc13\/(waves|drip|bell|drum|bike|train|horn)\.(opus|mp3)$/,r=>r.abort())}});await goCards(S);
  for(const id of NEW15)await playCard(S,id,1,false);
  const errsNow=allErr.filter(e=>e.indexOf(S.tag)===0);
  check(S.tag+': missing / blocked clips cause 0 page errors',errsNow.length===0,errsNow);
  const st=await S.p.evaluate(cardState);check(S.tag+': the cards stay tappable after the fallback (31 present)',st.ids.length===31);
  await S.ctx.close();}
 /* E. offline: fresh install of r90, go offline, play the 15 new cards from the cache */
 {const S=await open(390,'warm','en',{sw:true,tag:'offline'});
  let keys=[];for(let i=0;i<70;i++){keys=await S.p.evaluate(()=>caches.keys());const ctl=await S.p.evaluate(()=>!!navigator.serviceWorker.controller);if(keys.includes(NEWC)&&ctl)break;await S.p.waitForTimeout(1000)}
  check('offline: r90 service worker installed '+NEWC+' and controls the page',keys.includes(NEWC)&&await S.p.evaluate(()=>!!navigator.serviceWorker.controller),keys);
  await S.p.waitForTimeout(6000);
  const have=await S.p.evaluate(async ids=>{const o={};for(const i of ids){o[i]=!!(await caches.match('audio/sc13/'+i+'.opus'))}return o},NEW15);
  check('offline: all 15 new clips are in the r90 cache (Opus device)',NEW15.every(k=>have[k]),have);
  await S.ctx.setOffline(true);
  const p2=await S.ctx.newPage();p2.on('pageerror',e=>allErr.push('offline-fresh: '+String(e).slice(0,200)));p2.on('console',m=>{if(m.type()==='error')allErr.push('offline-fresh console: '+m.text().slice(0,200))});
  S.p=p2;S.reqs=[];watchClips(S,p2);
  await p2.goto(BASE+'/index.html',{waitUntil:'domcontentloaded'}).catch(()=>{});await p2.waitForFunction(()=>typeof show==='function',{timeout:30000}).catch(()=>{});await p2.waitForTimeout(3500);
  await goCards(S);S.tag='offline';
  for(const id of NEW15)await playCard(S,id,1,true);
  await reqCheck(S,NEW15,'offline');
  await S.ctx.close();}
 /* F. offline SW upgrade r89 -> r90 */
 if(OLD){
  const S=await open(390,'dark','en',{sw:true,base:OLD,tag:'upgrade'});
  let keys=[];for(let i=0;i<70;i++){keys=await S.p.evaluate(()=>caches.keys());if(keys.includes(OLDC)&&await S.p.evaluate(()=>!!navigator.serviceWorker.controller))break;await S.p.waitForTimeout(1000)}
  check('upgrade: base r89 installed '+OLDC,keys.includes(OLDC),keys);
  if(!SERVE)check('upgrade: SC_SERVE_DIR given',false,'not set');
  else{const rc=ROOT;
   for(const f of fs.readdirSync(rc)){if(f==='.git'||f==='gates')continue;fs.rmSync(path.join(SERVE,f),{recursive:true,force:true});fs.cpSync(path.join(rc,f),path.join(SERVE,f),{recursive:true})}
   swapped=true;
   check('upgrade: served folder now holds the r90 service worker',fs.readFileSync(path.join(SERVE,'sw.js'),'utf8').includes("const C='"+NEWC+"'"),{});}
  await S.p.reload();await S.p.waitForTimeout(3000);
  await S.p.evaluate(()=>navigator.serviceWorker.getRegistration().then(r=>r&&r.update())).catch(()=>{});
  for(let i=0;i<70;i++){keys=await S.p.evaluate(()=>caches.keys());if(keys.includes(NEWC))break;await S.p.waitForTimeout(1000)}
  await S.p.reload();await S.p.waitForTimeout(4000);
  for(let i=0;i<30;i++){keys=await S.p.evaluate(()=>caches.keys());if(!keys.includes(OLDC))break;await S.p.waitForTimeout(1000)}
  check('upgrade: r90 cache '+NEWC+' installed after update',keys.includes(NEWC),keys);
  check('upgrade: old r89 cache '+OLDC+' pruned',!keys.includes(OLDC),keys);
  await S.p.waitForTimeout(5000);
  const have=await S.p.evaluate(async ids=>{const o={};for(const i of ids){o[i]=!!(await caches.match('audio/sc13/'+i+'.opus'))}return o},NEW15);
  check('upgrade: all 15 new clips are in the r90 cache after the upgrade',NEW15.every(k=>have[k]),have);
  await S.ctx.setOffline(true);
  const p3=await S.ctx.newPage();p3.on('pageerror',e=>allErr.push('upgrade-offline: '+String(e).slice(0,200)));p3.on('console',m=>{if(m.type()==='error')allErr.push('upgrade-offline console: '+m.text().slice(0,200))});
  S.p=p3;S.reqs=[];S.tag='upgrade-offline';
  await p3.goto(OLD+'/index.html',{waitUntil:'domcontentloaded'}).catch(()=>{});await p3.waitForFunction(()=>typeof show==='function',{timeout:30000}).catch(()=>{});await p3.waitForTimeout(3500);
  await goCards(S);
  const st=await p3.evaluate(cardState);
  check('upgrade-offline: 31 cards and the new wording after r89 -> r90, offline',st.ids.length===31&&/Every sound is a real recording/.test(st.intro),{n:st.ids.length,intro:st.intro});
  for(const id of NEW15)await playCard(S,id,1,true);
  await S.ctx.close();
 } else check('upgrade: SC_OLD base server given',false,'SC_OLD not set');
 }catch(e){check('gate ran to the end without crashing',false,String(e&&e.stack||e).slice(0,500))}
 finally{await browser.close();
  if(swapped&&OLDDIR){try{for(const f of fs.readdirSync(SERVE))fs.rmSync(path.join(SERVE,f),{recursive:true,force:true});for(const f of fs.readdirSync(OLDDIR))fs.cpSync(path.join(OLDDIR,f),path.join(SERVE,f),{recursive:true})}catch(e){console.log('WARN restore of the served r89 folder failed',String(e).slice(0,100))}}}
 check('0 page/console errors (cells where a missing clip is expected only count uncaught page errors)',allErr.length===0,allErr.slice(0,6));
 check('0 HTTP >= 400 (outside the deliberate missing-clip cells)',allBad.length===0,allBad.slice(0,6));
 check('0 outside requests',allOut.length===0,allOut.slice(0,6));
 const ran=pass+fail;
 if(ran<MINC){fail++;console.log('FAIL only '+ran+' checks ran, minimum is '+MINC)}
 fs.writeFileSync(path.join(OUT,'sound-cards-v223.json'),JSON.stringify({pass,fail,ran,MINC,fails,summary,missingClipNoise:fbNoise.length},null,1));
 console.log('sound-cards-v223 '+(fail?'FAIL':'PASS')+' '+pass+'/'+ran+' (minimum '+MINC+')');
 process.exit(fail?1:0);
})().catch(e=>{console.log('FAIL gate crashed '+String(e&&e.stack||e));process.exit(1)});

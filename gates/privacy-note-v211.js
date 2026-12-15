// Gate: privacy note v211 + feedback address. usage: PN_BASE=http://127.0.0.1:PORT PN_TREE=<dir> [PN_MIN_CHECKS=n] [PN_OUT=dir] node gates/privacy-note-v211.js
// Checks: note text (exact) and placement right after the Tell us card on Grown-ups, visible, at 320/390/1280 in all 6 looks;
// survives leave/return, re-render and reload; old scout.nomad address absent from shipped files and the rendered DOM (Grown-ups, Help & feedback, whole page);
// every mailto is mailto:Lamplightlearn@protonmail.com; 0 outside requests (fresh load with service worker on, offline reload);
// new file precached in cache r40 and listed in both offline lists; ES5 syntax of the new wrap; ES draft present, es.json unchanged.
// Fails when fewer than PN_MIN_CHECKS (default MIN) checks ran.
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path'),cp=require('child_process');
const BASE=process.env.PN_BASE||'http://127.0.0.1:9861',TREE=path.resolve(process.env.PN_TREE||path.join(__dirname,'..'));
const MIN=+(process.env.PN_MIN_CHECKS||120),OUT=process.env.PN_OUT||'';
const TEXT='Nothing about your child is collected or sent anywhere.';
const OLDRE=/scout\.nomad(\+|%2B)seedfeedback/i, MAIL='mailto:Lamplightlearn@protonmail.com';
const LOOKS=['warm','sepia','dark','contrast','pastel','mint'],WIDTHS=[[320,568],[390,844],[1280,800]];
let pass=0,fail=0;const fails=[];
function ok(c,name,detail){if(c)pass++;else{fail++;fails.push(name+(detail!==undefined?' :: '+String(detail).slice(0,200):''))}}
function shippedFiles(){const out=[];const skipTop=new Set(['_archive','gates','tools','.git']);
 (function walk(d,rel){for(const f of fs.readdirSync(d)){const p=path.join(d,f),r=rel?rel+'/'+f:f;let st;try{st=fs.statSync(p)}catch(e){continue}
  if(st.isDirectory()){if(!rel&&skipTop.has(f))continue;if(f==='.git')continue;walk(p,r)}else out.push(r)}})(TREE,'');
 // _archive is not served by GitHub Pages (Jekyll skips _ dirs) but is checked too, reported separately
 return out}
(async()=>{
// A. shipped files
const files=shippedFiles();let scanned=0;const hits=[];
for(const f of files){if(/\.(png|jpg|jpeg|webp|mp3|opus|ogg|ico|woff2|gif)$/i.test(f))continue;let s;try{s=fs.readFileSync(path.join(TREE,f),'latin1')}catch(e){continue}scanned++;if(OLDRE.test(s))hits.push(f)}
const arch=[];(function walk(d){if(!fs.existsSync(d))return;for(const f of fs.readdirSync(d)){const p=path.join(d,f);if(fs.statSync(p).isDirectory())walk(p);else{try{if(OLDRE.test(fs.readFileSync(p,'latin1')))arch.push(p)}catch(e){}}}})(path.join(TREE,'_archive'));
ok(scanned>100,'A scanned shipped files',scanned);
ok(hits.length===0,'A old address absent from shipped files (incl. PROGRESS.md, offline lists)',hits.join(','));
ok(arch.length===0,'A old address absent from _archive too',arch.join(','));
const sw=fs.readFileSync(path.join(TREE,'sw.js'),'utf8');
ok(/const C='lamplight-v204r40'/.test(sw),'A sw cache is lamplight-v204r40',(sw.match(/const C='[^']+'/)||[])[0]);
ok(/'privacy-note-v211\.js'/.test(sw),'A sw precaches privacy-note-v211.js');
for(const lf of ['offline.json','offline-opus.json']){const s=fs.readFileSync(path.join(TREE,lf),'utf8');ok(s.indexOf('privacy-note-v211.js')>=0,'A '+lf+' lists privacy-note-v211.js')}
const idx=fs.readFileSync(path.join(TREE,'index.html'),'utf8');
ok(idx.indexOf('<script src="privacy-note-v211.js"></script>')>idx.indexOf('<script src="draw-song-v209.js"></script>'),'A index.html loads privacy-note-v211.js after draw-song-v209.js');
const nf=path.join(TREE,'privacy-note-v211.js');
if(fs.existsSync(nf)){const s=fs.readFileSync(nf,'utf8');
 let es5=true,why='';try{cp.execSync('node --check '+JSON.stringify(nf))}catch(e){es5=false;why='parse'}
 // acorn not assumed: reject ES6 tokens outside strings/comments roughly
 const bare=s.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/[^\n]*/g,'').replace(/'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"/g,'""');
 if(/\b(const|let)\b|=>|`|\bclass\b/.test(bare)){es5=false;why='ES6 token'}
 ok(es5,'A privacy-note-v211.js is ES5',why);
 ok(/_lpPrivacyRA211/.test(s)&&/_lpPrivacyAS211/.test(s),'A unique wrap marks present');
}else{ok(false,'A privacy-note-v211.js exists');ok(false,'A unique wrap marks present')}
const dr=path.join(TREE,'es-drafts-v211.json');let dj=null;try{dj=JSON.parse(fs.readFileSync(dr,'utf8'))}catch(e){}
ok(dj&&dj.strings&&typeof dj.strings[TEXT]==='string'&&dj.strings[TEXT].length>0,'A es-drafts-v211.json has the ES draft');
try{const base=cp.execSync('git -C '+JSON.stringify(process.env.PN_REPO||'/workspace/reading-app')+' show 77d75f9:lang/es.json',{maxBuffer:1e8}).toString();ok(base===fs.readFileSync(path.join(TREE,'lang/es.json'),'utf8'),'A lang/es.json unchanged from 77d75f9 (Spanish frozen)')}catch(e){ok(false,'A lang/es.json unchanged from 77d75f9 (Spanish frozen)','git: '+e.message.slice(0,80))}

// B. browser
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
const outside=[];let reqTotal=0;
function watch(ctx,tag){ctx.on('request',q=>{reqTotal++;const u=q.url();let h='';try{h=new URL(u).hostname}catch(e){}
 if(!/^(data|blob|about):/.test(u)&&h!=='127.0.0.1'&&h!=='localhost')outside.push(tag+' '+q.method()+' '+u.slice(0,160));
 if(q.method()!=='GET'&&q.method()!=='HEAD')outside.push(tag+' non-GET '+q.method()+' '+u.slice(0,160));});}
async function state(p){return p.evaluate(()=>{const r=document.getElementById('adults');const vis=r&&!r.classList.contains('hidden');
 const ns=[...document.querySelectorAll('[data-privacy211]')];const t=r&&r.querySelector('[data-tell126]');const n=ns[0];
 let shown=false,rect=null;if(n){const q=n.getBoundingClientRect();const s=getComputedStyle(n);rect={w:q.width,h:q.height};shown=q.width>0&&q.height>0&&s.visibility!=='hidden'&&s.display!=='none'&&+s.opacity>0.5}
 const mails=[...document.querySelectorAll('a[href^="mailto:"]')].map(a=>decodeURIComponent(a.getAttribute('href')).split('?')[0]);
 const mailText=[...document.querySelectorAll('a[href^="mailto:"]')].map(a=>a.textContent.trim()).filter(x=>/@/.test(x));
 return {vis,count:ns.length,text:n?n.textContent:null,inAdults:!!(n&&r.contains(n)),afterTell:!!(t&&n&&t.nextElementSibling===n),tell:!!t,shown,rect,mails,mailText,
  domOld:/scout\.nomad(\+|%2B)seedfeedback/i.test(document.documentElement.outerHTML),exactAnywhere:(document.body.innerText||'').indexOf('Nothing about your child is collected or sent anywhere.')>=0}})}
for(const [W,H] of WIDTHS)for(const look of LOOKS){const tag=W+'-'+look;
 const ctx=await b.newContext({viewport:{width:W,height:H},serviceWorkers:'block',hasTouch:W<1000,isMobile:W<1000});watch(ctx,tag);
 await ctx.addInitScript("try{localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_whatsnew101','1');localStorage.setItem('lamp_lang_device','en');localStorage.setItem('lamp_look',JSON.stringify({theme:'"+look+"'}))}catch(e){}");
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,120)));
 await p.goto(BASE+'/index.html');await p.waitForFunction(()=>typeof show==='function',{timeout:30000});await p.waitForTimeout(900);
 await p.evaluate(()=>show('adults'));await p.waitForTimeout(900);
 let s=await state(p);
 ok(s.vis&&s.tell,tag+' Grown-ups shows the Tell us card');
 ok(s.count===1,tag+' exactly one privacy note',s.count);
 ok(s.text===TEXT,tag+' note text exact',s.text);
 ok(s.inAdults&&s.afterTell,tag+' note is right after the Tell us card');
 ok(s.shown,tag+' note visible',JSON.stringify(s.rect));
 if(s.count){await p.locator('[data-privacy211]').scrollIntoViewIfNeeded();const fit=await p.evaluate(()=>{const q=document.querySelector('[data-privacy211]').getBoundingClientRect();return q.left>=-0.5&&q.right<=innerWidth+0.5});ok(fit,tag+' note fits the width');}
 else ok(false,tag+' note fits the width','missing');
 ok(s.mails.length>=1&&s.mails.every(m=>m===MAIL),tag+' Grown-ups mailto is '+MAIL,s.mails.join(' '));
 ok(!s.domOld,tag+' old address absent from rendered DOM (Grown-ups)');
 if(OUT){fs.mkdirSync(OUT,{recursive:true});await p.screenshot({path:path.join(OUT,'gate-'+tag+'.png')})}
 await p.evaluate(()=>show('about'));await p.waitForTimeout(700);s=await state(p);
 ok(s.mails.length>=1&&s.mails.every(m=>m===MAIL),tag+' Help & feedback mailto is '+MAIL,s.mails.join(' '));
 ok(!s.domOld,tag+' old address absent from rendered DOM (Help & feedback)');
 await p.evaluate(()=>{show('hub');show('adults')});await p.waitForTimeout(800);s=await state(p);
 ok(s.count===1&&s.afterTell&&s.text===TEXT,tag+' note still right after Tell us after leave/return',s.count);
 await p.evaluate(()=>renderAdults());await p.waitForTimeout(800);s=await state(p);
 ok(s.count===1&&s.afterTell&&s.text===TEXT,tag+' note still right after Tell us after re-render',s.count);
 await p.reload();await p.waitForFunction(()=>typeof show==='function',{timeout:30000});await p.waitForTimeout(900);await p.evaluate(()=>show('adults'));await p.waitForTimeout(900);s=await state(p);
 ok(s.count===1&&s.afterTell&&s.text===TEXT,tag+' note still right after Tell us after reload',s.count);
 ok(errs.length===0,tag+' no page errors',errs.join('|'));
 await ctx.close();}
// C. Spanish and Arabic at 390: note present (English until ES draft approved), placement
for(const lang of ['es','ar']){const tag='390-'+lang;
 const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});watch(ctx,tag);
 await ctx.addInitScript("try{localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_whatsnew101','1');localStorage.setItem('lamp_lang_device','"+lang+"')}catch(e){}");
 const p=await ctx.newPage();await p.goto(BASE+'/index.html');await p.waitForFunction(()=>typeof show==='function',{timeout:30000});await p.waitForTimeout(900);
 await p.evaluate(()=>show('adults'));await p.waitForTimeout(900);const s=await state(p);
 ok(s.count===1&&s.afterTell&&s.shown,tag+' note present, visible, right after Tell us',JSON.stringify([s.count,s.afterTell]));
 ok(s.text===TEXT,tag+' note text exact (English fallback)',s.text);
 ok(s.mails.every(m=>m===MAIL)&&!s.domOld,tag+' mailto correct and old address absent');
 await ctx.close();}
// D. fresh load with the service worker, then offline reload
{const ctx=await b.newContext({viewport:{width:390,height:844}});watch(ctx,'sw');
 await ctx.addInitScript("try{localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_whatsnew101','1')}catch(e){}");
 const p=await ctx.newPage();await p.goto(BASE+'/index.html');await p.waitForFunction(()=>typeof show==='function',{timeout:30000});
 await p.waitForFunction(async()=>{const r=await navigator.serviceWorker.getRegistration();return !!(r&&r.active&&navigator.serviceWorker.controller)},{timeout:30000}).catch(()=>{});
 await p.waitForTimeout(6000);
 const keys=await p.evaluate(async()=>await caches.keys());
 ok(keys.indexOf('lamplight-v204r40')>=0,'D fresh install cache is lamplight-v204r40',keys.join(','));
 const cached=await p.evaluate(async()=>{const c=await caches.open('lamplight-v204r40');return !!(await c.match('privacy-note-v211.js'))});
 ok(cached,'D privacy-note-v211.js precached');
 await ctx.setOffline(true);await p.reload().catch(()=>{});await p.waitForFunction(()=>typeof show==='function',{timeout:30000}).catch(()=>{});await p.waitForTimeout(1200);
 await p.evaluate(()=>{try{show('adults')}catch(e){}}).catch(()=>{});await p.waitForTimeout(900);const s=await state(p).catch(()=>({count:0}));
 ok(s.count===1&&s.afterTell&&s.text===TEXT,'D note present offline after reload',JSON.stringify([s.count,s.afterTell,s.text]));
 await ctx.close();}
ok(outside.length===0,'E 0 outside requests ('+reqTotal+' requests seen)',outside.slice(0,5).join(' | '));
await b.close();
const total=pass+fail;const below=total<MIN;
const res={pass,fail,total,min:MIN,belowMin:below,base:BASE,tree:TREE,fails};
if(OUT){fs.mkdirSync(OUT,{recursive:true});fs.writeFileSync(path.join(OUT,'privacy-gate-result.json'),JSON.stringify(res,null,1))}
fails.forEach(f=>console.log('FAIL '+f));
console.log('PRIVACY-NOTE '+(fail===0&&!below?'PASS':'FAIL')+' '+pass+'/'+total+' (min '+MIN+')'+(below?' BELOW MINIMUM':'')+' '+BASE);
process.exit(fail===0&&!below?0:1);
})().catch(e=>{console.error('PRIVACY-NOTE ERR',e);process.exit(2)});

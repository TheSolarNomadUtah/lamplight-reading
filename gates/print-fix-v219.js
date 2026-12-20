// gates/print-fix-v219.js - print-fix r66: dark ink on story print pages in every theme, hidden #printables stays hidden, Grades 3-5 sheets drop Trace/Color.
// Run: PF_BASE=http://127.0.0.1:PORT PF_OUT=dir node gates/print-fix-v219.js   (PF_SHOTS=dir optionally saves print-emulated + PDF page-1 previews)
// Unique env names: PF_BASE, PF_OUT, PF_SHOTS, PF_MIN_CHECKS, PF_TAG.
// FAILS on live 7e03901 (r62) and FAILS when it runs fewer than PF_MIN_CHECKS checks.
const {chromium}=require(process.env.PF_PW||'/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core');
const fs=require('fs');const path=require('path');const {execFileSync}=require('child_process');
const BASE=process.env.PF_BASE||'http://127.0.0.1:9671',OUT=process.env.PF_OUT||'/tmp/pf-out',SHOTS=process.env.PF_SHOTS||'',TAG=process.env.PF_TAG||'run';
const MINC=+(process.env.PF_MIN_CHECKS||150);
fs.mkdirSync(OUT,{recursive:true});if(SHOTS)fs.mkdirSync(SHOTS,{recursive:true});
let pass=0,fail=0;const fails=[];
function check(name,ok,detail){if(ok)pass++;else{fail++;fails.push(name+(detail!==undefined?' :: '+JSON.stringify(detail).slice(0,300):''));console.log('FAIL',name,detail!==undefined?JSON.stringify(detail).slice(0,300):'')}}
const errs=[],outside=[],bad=[];
const SEED=theme=>"(()=>{localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_whatsnew101','1');localStorage.setItem('lamp_move_seen','1');localStorage.setItem('lamp_v181_cleared','1');localStorage.setItem('lamp_profiles',JSON.stringify({cur:'p1',list:[{id:'p1',name:'Reader 1',band:'k',av:'fox'}]}));localStorage.setItem('lamp_look',JSON.stringify({theme:'"+theme+"'}));})()";
function lum(c){const f=v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)};return 0.2126*f(c[0])+0.7152*f(c[1])+0.0722*f(c[2])}
function parse(s){const m=String(s).match(/rgba?\(([^)]+)\)/);if(!m)return null;const p=m[1].split(/[ ,\/]+/).filter(Boolean).map(Number);return {rgb:p.slice(0,3),a:p.length>3?p[3]:1}}
function ratioWhite(s){const c=parse(s);if(!c)return 0;if(c.a<0.5)return 1;const L=lum(c.rgb);return (1.05)/(L+0.05)}
const PIX=["import sys,json","from PIL import Image","im=Image.open(sys.argv[1]).convert('RGB');w,h=im.size","px=list(im.getdata());n=len(px)","white=sum(1 for r,g,b in px if r>235 and g>235 and b>235)","dark=sum(1 for r,g,b in px if r<90 and g<90 and b<90)","print(json.dumps({'w':w,'h':h,'white':white/n,'dark':dark/n}))"].join('\n');
function pix(png){return JSON.parse(execFileSync('python3',['-c',PIX,png]).toString())}
let browser;
async function open(theme){
 const ctx=await browser.newContext({viewport:{width:816,height:1056},serviceWorkers:'block'});
 await ctx.route(u=>{try{const x=new URL(u);const b=x.protocol.startsWith('http')&&x.hostname!=='127.0.0.1';if(b)outside.push(u);return b}catch(e){return false}},r=>r.abort());
 await ctx.addInitScript(SEED(theme));
 const p=await ctx.newPage();
 p.on('pageerror',e=>errs.push(theme+': '+String(e).slice(0,200)));
 p.on('response',r=>{if(r.status()>=400)bad.push(r.status()+' '+r.url())});
 await p.goto(BASE+'/index.html');
 await p.waitForFunction(()=>typeof show==='function'&&window.__lampArtReady181,{timeout:60000});
 await p.waitForTimeout(500);
 return {ctx,p};
}
async function inkReport(p){
 return p.evaluate(()=>{
  const root=document.querySelector('#print .ppage');if(!root)return null;const out=[];
  const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
  while((n=walk.nextNode())){const t=n.textContent.trim();if(!t)continue;const el=n.parentElement;if(!el||el.closest('.noprint,svg'))continue;
   if(!el.getClientRects().length)continue;const cs=getComputedStyle(el);
   if(cs.visibility==='hidden'||cs.display==='none')continue;
   out.push({t:t.slice(0,30),cls:el.className||el.tagName,color:cs.color,fill:cs.webkitTextFillColor,stroke:cs.webkitTextStrokeColor,trace:el.classList.contains('tw')});}
  const lines=[...root.querySelectorAll('.tline,.writeLine67')].map(e=>({cls:e.className,bc:getComputedStyle(e).borderBottomColor}));
  const dash=[...root.querySelectorAll('[style*="dashed"]')].map(e=>getComputedStyle(e).borderTopColor);
  return {texts:out,lines,dash};
 });
}
async function paState(p){return p.evaluate(()=>{const a=document.getElementById('printables');const pr=document.getElementById('print');return {exists:!!a,hidden:a?a.classList.contains('hidden'):null,disp:a?getComputedStyle(a).display:null,printHidden:pr.classList.contains('hidden'),sheets:a?a.querySelectorAll('.print133-sheet').length:0}})}
function pdfPages(pdf,nb){execFileSync('pdftoppm',['-png','-r','60',pdf,nb]);return fs.readdirSync(OUT).filter(f=>f.startsWith(path.basename(nb)+'-')&&f.endsWith('.png')).sort().map(f=>path.join(OUT,f))}
(async()=>{
 browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const themes=['warm','dark','contrast','sepia','pastel','mint'];
 const ids={};
 {const {ctx,p}=await open('warm');
  Object.assign(ids,await p.evaluate(()=>{const pick=f=>{const s=S.find(f);return s?s.id:null};const lv=s=>String(s.lvl||'');
   return {prek:pick(s=>/^Pre-K/.test(lv(s))),k:pick(s=>/^K\b/.test(lv(s))),g1:pick(s=>/^Grade 1\b/.test(lv(s))),g2:pick(s=>/^Grade 2\b/.test(lv(s))),g23:pick(s=>/^Grade 2\u20133/.test(lv(s))),g3:pick(s=>/^Grade 3\b/.test(lv(s))),g4:pick(s=>/^Grade 4\b/.test(lv(s))),g5:pick(s=>/^Grade 5\b/.test(lv(s))),
    all:S.map(s=>({id:s.id,g:s.g,lvl:lv(s)}))}}));
  await ctx.close();}
 for(const k of ['prek','k','g1','g2','g3','g4','g5'])check('story found for '+k,!!ids[k],ids[k]);
 for(const th of themes){
  for(const kind of ['printPage','printSheet']){
   const {ctx,p}=await open(th);
   const id=kind==='printPage'?ids.g5:ids.g2;
   await p.evaluate(([kind,id])=>{window[kind](id)},[kind,id]);await p.waitForTimeout(500);
   const scr=await p.evaluate(()=>document.documentElement.getAttribute('data-look-theme'));
   check(th+' '+kind+' theme applied',scr===th||(th==='warm'&&(!scr||scr==='warm')),scr);
   await p.evaluate(()=>{scrollTo(0,600)});await p.waitForTimeout(900);
   const fscr=await p.evaluate(()=>{const f=document.getElementById('fhome');return {floating:document.body.classList.contains('v20float'),disp:f?getComputedStyle(f).display:null}});
   if(kind==='printPage')check(th+' '+kind+' floating Home button is showing on screen before printing (real path)',fscr.floating&&fscr.disp!=='none',fscr);/* printSheet is a short page that does not scroll, so the float is not on screen there; its print-media Home check below still runs */
   await p.emulateMedia({media:'print'});await p.waitForTimeout(1000);
   const r=await inkReport(p);
   check(th+' '+kind+' #print page rendered',!!r&&r.texts.length>=5,r&&r.texts.length);
   if(r){
    const weak=r.texts.filter(t=>!t.trace).map(t=>({t:t.t,c:t.fill||t.color,r:+ratioWhite(t.fill||t.color).toFixed(2)})).filter(t=>t.r<7);
    check(th+' '+kind+' all text ink >= 7:1 on white',weak.length===0,{weak:weak.slice(0,4),n:r.texts.length});
    const wl=r.lines.filter(l=>ratioWhite(l.bc)<3);
    check(th+' '+kind+' writing/trace lines visible (>=3:1)',wl.length===0,wl);
    if(r.texts.some(t=>t.trace)){const tw=r.texts.filter(t=>t.trace&&ratioWhite(t.stroke)<3);check(th+' '+kind+' trace letters stroked dark',tw.length===0,tw.slice(0,2))}
    if(kind==='printSheet')check(th+' printSheet dashed draw box visible',r.dash.length>0&&r.dash.every(c=>ratioWhite(c)>=3),r.dash);
   }
   const fh=await p.evaluate(()=>{const f=document.getElementById('fhome');if(!f)return {exists:false};const cs=getComputedStyle(f);return {exists:true,floating:document.body.classList.contains('v20float'),disp:cs.display,vis:cs.visibility,rects:f.getClientRects().length}});
   check(th+' '+kind+' floating Home button (#fhome) hidden in print',fh.exists&&fh.disp==='none'&&fh.rects===0,fh);
   const pa=await paState(p);
   check(th+' '+kind+' hidden #printables stays display:none while printing #print',pa.exists&&pa.hidden&&pa.disp==='none'&&!pa.printHidden,pa);
   if(SHOTS&&kind==='printPage'&&th==='contrast')await p.screenshot({path:path.join(SHOTS,'hc-grade5-printpage-'+TAG+'.png'),fullPage:true});
   const pdf=path.join(OUT,TAG+'-'+th+'-'+kind+'.pdf');
   await p.pdf({path:pdf,format:'Letter',printBackground:false});
   const pages=pdfPages(pdf,path.join(OUT,TAG+'-'+th+'-'+kind));
   const st=pix(pages[0]);
   check(th+' '+kind+' PDF page 1 is white paper with dark ink',st.white>0.85&&st.dark>0.004,st);
   check(th+' '+kind+' PDF has no extra pages from hidden #printables',pages.length<=3,{pages:pages.length});
   const txt=execFileSync('pdftotext',['-f','1','-l','1',pdf,'-']).toString();
   check(th+' '+kind+' PDF page 1 carries the story/sheet text',txt.replace(/\s+/g,' ').trim().length>40,txt.slice(0,60));
   if(SHOTS&&kind==='printPage')fs.copyFileSync(pages[0],path.join(SHOTS,th+'-grade5-printpage-pdf-'+TAG+'.png'));
   await ctx.close();
  }
 }
 for(const th of ['warm','dark','contrast']){
  for(const which of ['honeycomb','hub']){
  const {ctx,p}=await open(th);
  await p.evaluate(w=>{Printables133.open(w==='hub'?'index':w);if(w==='hub')Printables133.hub()},which);await p.waitForTimeout(900);
  await p.evaluate(()=>{scrollTo(0,600)});await p.waitForTimeout(900);
  await p.emulateMedia({media:'print'});await p.waitForTimeout(1000);
  const pa=await paState(p);
  check(th+' #printables '+which+' active: prints (display block) and #print hidden',!pa.hidden&&pa.disp==='block'&&pa.printHidden,pa);
  const vis=await p.evaluate(()=>{const a=document.getElementById('printables');const m=a.closest('main');const f=document.getElementById('fhome');
   const sheets=[...a.querySelectorAll('.print133-sheet svg')];const tiles=[...a.querySelectorAll('.print133-hub .hubtile')].filter(t=>t.getClientRects().length);
   const ink=[...a.querySelectorAll('svg path, svg polygon, svg line, svg circle, svg text, h2, h3')].filter(e=>e.getClientRects().length).length;
   return {mainDisp:m?getComputedStyle(m).display:null,aDisp:getComputedStyle(a).display,sheets:sheets.length,sheetRects:sheets.filter(s=>s.getClientRects().length&&s.getBoundingClientRect().height>50).length,tiles:tiles.length,ink,text:a.innerText.trim().length,fhome:f?getComputedStyle(f).display:null,cls:document.body.className}});
  check(th+' #printables '+which+' content is laid out in print media (main not hidden)',vis.mainDisp!=='none'&&vis.aDisp!=='none'&&(which==='hub'?vis.tiles>=3:vis.sheetRects>=1)&&vis.ink>=3,vis);
  check(th+' #printables '+which+' floating Home button hidden in print',vis.fhome==='none',vis.fhome);
  const pdf=path.join(OUT,TAG+'-'+th+'-printables-'+which+'.pdf');
  await p.pdf({path:pdf,format:'Letter',printBackground:false});
  const pages=pdfPages(pdf,path.join(OUT,TAG+'-'+th+'-printables-'+which));
  const st=pix(pages[0]);
  check(th+' #printables '+which+' PDF page 1 has the sheet/list ink on white (not blank)',pages.length>=1&&st.white>0.5&&st.dark>0.003,Object.assign({pages:pages.length},st));
  if(SHOTS)fs.copyFileSync(pages[0],path.join(SHOTS,th+'-printables-'+which+'-pdf-'+TAG+'.png'));
  await ctx.close();
  }
 }
 // Grow a Fractal recipe card CSS (v149): its print rule used to be body>*{display:none} on EVERY print (blank pages); now only while body.gaf149printing
 {const {ctx,p}=await open('warm');
  await p.evaluate(()=>{show('print');const b=document.createElement('div');b.id='gaf149print';b.textContent='recipe card';document.body.appendChild(b)});
  await p.emulateMedia({media:'print'});await p.waitForTimeout(300);
  const g=await p.evaluate(()=>({css:!!document.getElementById('v149css'),box:getComputedStyle(document.getElementById('gaf149print')).display,main:getComputedStyle(document.querySelector('main')).display,print:getComputedStyle(document.getElementById('print')).display}));
  check('grow recipe CSS present',g.css,g);
  check('grow recipe card hidden and normal print not blanked when not printing the card',g.css&&g.box==='none'&&g.main!=='none',g);
  await p.evaluate(()=>document.body.classList.add('gaf149printing'));await p.waitForTimeout(200);
  const h=await p.evaluate(()=>({box:getComputedStyle(document.getElementById('gaf149print')).display,main:getComputedStyle(document.querySelector('main')).display}));
  check('grow recipe card prints alone while body.gaf149printing',h.box==='block'&&h.main==='none',h);
  await p.emulateMedia({media:'screen'});
  await ctx.close();
 }
 {const {ctx,p}=await open('warm');
  const grades=[['prek',true],['k',true],['g1',true],['g2',true],['g23',true],['g3',false],['g4',false],['g5',false]];
  for(const [k,want] of grades){ if(!ids[k])continue;
   await p.evaluate(id=>printPage(id),ids[k]);await p.waitForTimeout(300);
   const r=await p.evaluate(()=>{const q=document.querySelector('#print .ppage');const hs=[...q.querySelectorAll('h3')].map(h=>h.textContent.trim());return {hs,tw:q.querySelectorAll('.tw').length,text:(q.querySelector('.ptext')||{}).textContent||'',foot:/Lamplight Learning/.test(q.textContent)}});
   const hasT=r.hs.some(h=>/Trace the words|Repasa las palabras/.test(h)),hasC=r.hs.some(h=>/Color it in|Colorea/.test(h));
   check('grade '+k+' printPage '+(want?'includes':'omits')+' Trace the words',hasT===want&&(want?r.tw>0:r.tw===0),r.hs);
   check('grade '+k+' printPage '+(want?'includes':'omits')+' Color it in',hasC===want,r.hs);
   check('grade '+k+' printPage keeps story text and footer',r.text.trim().length>10&&r.foot,{len:r.text.length,foot:r.foot});
   if(SHOTS&&k==='prek'){await p.emulateMedia({media:'print'});await p.screenshot({path:path.join(SHOTS,'prek-printpage-'+TAG+'.png'),fullPage:true});await p.emulateMedia({media:'screen'})}
  }
  for(const [k,want] of [['g2',true],['g5',false]]){
   await p.evaluate(id=>{if(typeof dailyOpen64==='function')dailyOpen64(id,'print');else printPage(id)},ids[k]);await p.waitForTimeout(400);
   const hs=await p.evaluate(()=>[...document.querySelectorAll('#print .ppage h3')].map(h=>h.textContent.trim()));
   check('daily print '+k+' '+(want?'includes':'omits')+' Trace/Color',hs.some(h=>/Trace the words/.test(h))===want,hs);
  }
  const mism=await p.evaluate(all=>{const bad=[];for(const s of all){printPage(s.id);const q=document.querySelector('#print .ppage');const has=/Trace the words|Repasa las palabras/.test(q.textContent);const upper=(+s.g)>=3;if(has===upper)bad.push(s.id+' g'+s.g+' '+s.lvl)}return {bad,n:all.length}},ids.all);
  check('every story ('+mism.n+'): Trace/Color present exactly when grade < 3',mism.bad.length===0&&mism.n>=80,mism.bad.slice(0,6));
  await ctx.close();
 }
 // print-fix r67: Library story sheets carry the 'Think about the story' questions; Today's story print shows them exactly once
 for(const lang of ['en','es']){
  const ctx=await browser.newContext({viewport:{width:816,height:1056},serviceWorkers:'block'});
  await ctx.route(u=>{try{const x=new URL(u);const b=x.protocol.startsWith('http')&&x.hostname!=='127.0.0.1';if(b)outside.push(u);return b}catch(e){return false}},r=>r.abort());
  await ctx.addInitScript(SEED('dark'));
  if(lang==='es')await ctx.addInitScript(()=>{localStorage.setItem('lamp_lang','es');localStorage.setItem('lamp_lang_device','es')});
  const p=await ctx.newPage();
  p.on('pageerror',e=>errs.push(lang+': '+String(e).slice(0,200)));
  p.on('response',r=>{if(r.status()>=400)bad.push(r.status()+' '+r.url())});
  await p.goto(BASE+'/index.html');
  await p.waitForFunction(()=>typeof show==='function'&&window.__lampArtReady181,{timeout:60000});
  await p.waitForTimeout(600);
  const L=await p.evaluate(()=>LANG);
  check(lang+' quiz: language applied',L===lang,L);
  const pick=await p.evaluate(()=>{const g5=S.find(s=>s.id==='s7')||S.find(s=>+s.g>=5&&/cielo|sky/.test(s.t))||S.find(s=>+s.g>=5);
   const pk=S.find(s=>/^(Pre-K|Preescolar)/.test(String(s.lvl)))||S.find(s=>+s.g<0.25);
   return {g5:g5&&g5.id,g5t:g5&&g5.t,pk:pk&&pk.id,pkt:pk&&pk.t}});
  const quizState=()=>p.evaluate(()=>{const paper=document.querySelector('#print .ppage');const blocks=[...paper.querySelectorAll('.paperQuiz64')];
   const lis=blocks.flatMap(b=>[...b.querySelectorAll('li')]);
   return {blocks:blocks.length,li:lis.length,heads:blocks.map(b=>(b.querySelector('h3')||{}).textContent||''),
    lines:lis.map(l=>{const a=l.querySelector('p');return a?a.textContent.trim():''}),
    colors:blocks.flatMap(b=>[b,...b.querySelectorAll('h3,li,li p')]).map(e=>getComputedStyle(e).color),
    finish:!!paper.querySelector('[data-daily-finish]'),trace:/Trace the words|Repasa las palabras/.test(paper.textContent)}});
  for(const [k,id] of [['grade5 '+pick.g5t,pick.g5],['prek '+pick.pkt,pick.pk]]){
   const want=await p.evaluate(id=>{const s=S.find(x=>x.id===id);return (s.q||soloQs(s)).slice(0,3).map(q=>q[0])},id);
   await p.evaluate(id=>printPage(id),id);await p.waitForTimeout(400);
   await p.emulateMedia({media:'print'});await p.waitForTimeout(400);
   const q=await quizState();
   const weak=q.colors.map(c=>({c,r:+ratioWhite(c).toFixed(2)})).filter(x=>x.r<3);
   check(lang+' Library printPage '+k+' shows .paperQuiz64 once',q.blocks===1,q);
   check(lang+' Library printPage '+k+' has its questions (source count, up to 3) with answer lines',want.length>=1&&want.length<=3&&q.li===want.length&&q.lines.every(t=>/^_{6,}$/.test(t)),{want:want.length,li:q.li,lines:q.lines});
   check(lang+' Library printPage '+k+' question heading in '+lang,q.heads.length===1&&(lang==='es'?/Piensa en el cuento/:/Think about the story/).test(q.heads[0]),q.heads);
   check(lang+' Library printPage '+k+' questions in dark ink >= 3:1 on white',q.colors.length>=3&&weak.length===0,{weak,n:q.colors.length});
   if(k.startsWith('prek'))check(lang+' Library printPage prek keeps Trace the words',q.trace,q);
   await p.emulateMedia({media:'screen'});
  }
  const all=await p.evaluate(()=>{const bad=[];for(const s of S){printPage(s.id);const want=(s.q||soloQs(s)).slice(0,3);const b=document.querySelectorAll('#print .ppage .paperQuiz64');const li=document.querySelectorAll('#print .ppage .paperQuiz64 li');
    if(b.length!==(want.length?1:0)||li.length!==want.length)bad.push(s.id+' blocks'+b.length+' li'+li.length+' want'+want.length)}return {bad,n:S.length}});
  check(lang+' every Library story ('+all.n+') prints exactly one .paperQuiz64 with its questions',all.bad.length===0&&all.n>=80,all.bad.slice(0,6));
  const daily=await p.evaluate(()=>{const bad=[];let n=0;for(const s of S){if(!dailyFind64(s.id))continue;n++;dailyOpen64(s.id,'print');const want=(s.q||soloQs(s)).slice(0,3);const b=document.querySelectorAll('#print .ppage .paperQuiz64');const li=document.querySelectorAll('#print .ppage .paperQuiz64 li');
    if(b.length!==1||li.length!==want.length||!document.querySelector('#print [data-daily-finish]'))bad.push(s.id+' blocks'+b.length+' li'+li.length+' want'+want.length+' finish'+!!document.querySelector('#print [data-daily-finish]'))}return {bad,n}});
  check(lang+" every Today's story print ("+daily.n+") shows .paperQuiz64 exactly once and keeps its finish button",daily.bad.length===0&&daily.n>=20,daily.bad.slice(0,6));
  for(const id of [pick.g5,pick.pk]){ if(!id)continue;
   const isD=await p.evaluate(id=>!!dailyFind64(id),id); if(!isD)continue;
   await p.evaluate(id=>dailyOpen64(id,'print'),id);await p.waitForTimeout(300);
   const c=await p.evaluate(()=>document.querySelectorAll('#print .paperQuiz64').length);
   check(lang+" Today's story dailyOpen64("+id+", print) .paperQuiz64 count === 1",c===1,c);
  }
  await ctx.close();
 }
 check('no outside requests',outside.length===0,outside.slice(0,3));
 check('no page errors',errs.length===0,errs.slice(0,3));
 check('no 404s',bad.length===0,bad.slice(0,5));
 await browser.close();
 const total=pass+fail;
 if(total<MINC){fail++;console.log('FAIL ran only',total,'checks, minimum',MINC)}
 console.log('RESULT',TAG,'pass',pass,'fail',fail,'total',total);
 fs.writeFileSync(path.join(OUT,TAG+'-summary.json'),JSON.stringify({pass,fail,total,fails},null,1));
 process.exit(fail?1:0);
})().catch(e=>{console.error('GATE ERROR',e);process.exit(2)});

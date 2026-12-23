/* gates/pattern-hunt-v225.js : r104 focused gate for Art Director's Pattern Hunt v2 redraws (11 tiles) + curled fern copy.
   usage: PH225_BASE=http://127.0.0.1:9834 node gates/pattern-hunt-v225.js
   env: PH225_BASE, PH225_MIN (default 150), PH225_OUT, PH225_SHOTS (dir for previews) */
const {chromium}=require('playwright-core');const fs=require('fs');const path=require('path');const vm=require('vm');
const BASE=process.env.PH225_BASE||'http://127.0.0.1:9834';
const MIN=+(process.env.PH225_MIN||150);
const OUT=process.env.PH225_OUT||'';
const SHOTS=process.env.PH225_SHOTS||'';
let pass=0,fail=0;const results=[];
function check(name,ok,info){if(ok)pass++;else fail++;results.push({name,ok:!!ok,info:info===undefined?'':info});console.log((ok?'PASS ':'FAIL ')+name+(info===undefined?'':' '+JSON.stringify(info).slice(0,300)))}
const COMBOS=['390:warm:en','390:dark:en','390:warm:es','390:dark:es','1280:warm:en','1280:dark:es'];
const IDS=['causeway','cochlea','nautilus','sunflower','galaxy','leafvein','honey','river','treeb','soundw','ocean'];
const ROUNDS=['spirals','branching','hexagons','waves','symmetry'];
const ctxSrc={};vm.createContext(ctxSrc);vm.runInContext(fs.readFileSync(path.join(__dirname,'..','pattern-hunt-redraws-v225.js'),'utf8')+';this.__A=PatternHuntRedrawsV2;',ctxSrc);
const V2=ctxSrc.__A;const WANT={};IDS.forEach(id=>WANT[id]=V2.art(id));
const EAR=/inner ear|o[ií]do interno|c[oó]clea|cochlea of|your own ear|tu propio o[ií]do/i;
const FERN={en:{t:'A curled fern',c:'A young fern frond uncurls in a tight spiral as it grows.'},es:{t:'Un helecho enrollado',c:'Una hoja joven de helecho se desenrolla en espiral al crecer.'}};

async function newPage(b,W,look,lang){
 const ctx=await b.newContext({viewport:{width:W,height:W<700?844:900},serviceWorkers:'block',hasTouch:W<700,isMobile:W<700});
 const outside=[];
 await ctx.route(u=>{try{const x=new URL(u);return x.protocol.startsWith('http')&&x.hostname!=='127.0.0.1'&&x.hostname!=='localhost'}catch(e){return false}},r=>{outside.push(r.request().url());r.abort()});
 await ctx.addInitScript("try{localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_whatsnew101','1');localStorage.setItem('lamp_lang_device','"+lang+"');localStorage.setItem('lamp_lang','"+lang+"');localStorage.setItem('lamp_look',JSON.stringify({theme:'"+look+"'}))}catch(e){}");
 const p=await ctx.newPage();const errs=[];const missing=[];
 p.on('pageerror',e=>errs.push(String(e)));
 p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text())});
 p.on('response',r=>{if(r.status()>=400&&r.url().indexOf('127.0.0.1')>=0)missing.push(r.status()+' '+r.url())});
 await p.goto(BASE+'/index.html');await p.waitForFunction(()=>typeof show==='function'&&typeof patOpen106==='function',{timeout:30000});await p.waitForTimeout(1800);
 return {ctx,p,errs,outside,missing};
}
/* read every tile svg on the board + the fact card, compare parsed markup with the locked v2 art */
async function readArt(p){
 return p.evaluate((WANT)=>{
  const norm=s=>String(s||'').replace(/\s+/g,' ').replace(/ \/>/g,'/>').trim();
  const d=document.createElement('div');
  const parsed=h=>{d.innerHTML=h;const s=d.firstChild;return s?norm(s.innerHTML).replace(/_p\d+/g,''):null};
  const out={cards:{},fact:null,dupIds:[],overflow:document.documentElement.scrollWidth>window.innerWidth+1,round:(document.querySelector('#patterns [data-ph211]')||{getAttribute:()=>null}).getAttribute('data-round')};
  const seen={};document.querySelectorAll('[id]').forEach(e=>{seen[e.id]=(seen[e.id]||0)+1});Object.keys(seen).forEach(k=>{if(seen[k]>1)out.dupIds.push(k)});
  document.querySelectorAll('#patterns [data-ph211-id]').forEach(c=>{
   const id=c.getAttribute('data-ph211-id');const s=c.querySelector('svg');const r=s?s.getBoundingClientRect():{width:0,height:0};
   const name=(c.querySelector('.ph211-name')||{}).textContent||'';
   let same=null;if(WANT[id]){same=!!s&&parsed(s.outerHTML)===parsed(WANT[id])}
   out.cards[id]={w:Math.round(r.width),h:Math.round(r.height),same,name:name.trim(),mark:s?s.getAttribute('data-ph-redraw-v2')||s.getAttribute('data-ph-redraw-v1'):null,shapes:s?s.querySelectorAll('path,circle,ellipse,polygon,polyline,rect,line').length:0};
  });
  const f=document.querySelector('#patterns .ph211-fact[data-ph211-fact]');
  if(f){const id=f.getAttribute('data-ph211-fact');const s=f.querySelector('svg');const r=s?s.getBoundingClientRect():{width:0,height:0};
   out.fact={id,w:Math.round(r.width),h:Math.round(r.height),same:WANT[id]?(!!s&&parsed(s.outerHTML)===parsed(WANT[id])):null,text:f.innerText.replace(/\s+/g,' ').trim()}}
  out.text=document.getElementById('patterns').innerText;
  return out;
 },WANT);
}
async function shot(p,name){if(!SHOTS)return;fs.mkdirSync(SHOTS,{recursive:true});await p.screenshot({path:path.join(SHOTS,name),fullPage:true})}

async function run(b,combo){
 const [w,look,lang]=combo.split(':');const W=+w;const tag=combo+' ';
 const {ctx,p,errs,outside,missing}=await newPage(b,W,look,lang);
 const seen={};
 try{
  const th=await p.evaluate(()=>({theme:document.documentElement.getAttribute('data-theme')||document.body.getAttribute('data-theme')||document.body.className,lang:typeof LANG==='string'?LANG:null,bg:getComputedStyle(document.body).backgroundColor}));
  check(tag+'language is '+lang,th.lang===lang,th);
  await p.evaluate(()=>show('patterns'));await p.waitForTimeout(700);
  await p.evaluate(()=>patOpen106('same'));await p.waitForTimeout(900);
  check(tag+'v2 redraw script loaded',await p.evaluate(()=>!!(window.PatternHuntRedrawsV2&&window.PatternHuntRedraws225)));
  for(let ri=0;ri<ROUNDS.length;ri++){
   let st=await readArt(p);
   check(tag+'round '+(ri+1)+' is '+ROUNDS[ri],st.round===ROUNDS[ri],st.round);
   const ids=Object.keys(st.cards);
   for(const id of ids){
    const c=st.cards[id];
    if(IDS.includes(id)){
     seen[id]=1;
     check(tag+id+' grid art is the locked v2 SVG',c.same===true,{same:c.same,mark:c.mark});
     check(tag+id+' grid art has a non-zero box',c.w>0&&c.h>0,[c.w,c.h]);
    } else check(tag+id+' (not redrawn) still shows art',c.shapes>1&&c.w>0,{shapes:c.shapes,w:c.w});
   }
   check(tag+'round '+(ri+1)+' no duplicate element ids',st.dupIds.length===0,st.dupIds);
   check(tag+'round '+(ri+1)+' no horizontal overflow',!st.overflow);
   check(tag+'round '+(ri+1)+' no inner-ear text on the board',!EAR.test(st.text),(st.text.match(EAR)||[])[0]);
   if(ri===0&&(combo==='390:warm:en'||combo==='1280:dark:es'))await shot(p,'r104-grid-'+combo.replace(/:/g,'-')+'.png');
   /* tap each card: fact card art + copy */
   for(const id of ids){
    const fam=await p.locator('[data-ph211-id="'+id+'"]').getAttribute('data-ph211-fam');
    await p.locator('[data-ph211-id="'+id+'"]').click();await p.waitForTimeout(300);
    st=await readArt(p);
    if(fam!==ROUNDS[ri]){ /* a picture from another family: a wrong tap shows no fact for it */
     check(tag+'wrong tap '+id+' (from '+fam+') keeps its v2 grid art',!IDS.includes(id)||(st.cards[id]&&st.cards[id].same===true));
     check(tag+'wrong tap '+id+' shows no inner-ear text',!EAR.test(st.text));continue}
    const f=st.fact;
    check(tag+'tap '+id+' shows its fact card',!!f&&f.id===id,f&&f.id);
    if(f&&IDS.includes(id)){
     check(tag+'tap '+id+' fact-card art is the locked v2 SVG',f.same===true,f.same);
     check(tag+'tap '+id+' fact-card art has a non-zero box',f.w>0&&f.h>0,[f.w,f.h]);
     const g=st.cards[id];check(tag+'tap '+id+' grid art still the v2 SVG after the tap',!!g&&g.same===true,g&&g.same);
    }
    if(f&&id==='cochlea'){
     const F=FERN[lang];
     check(tag+'curled fern tile name is "'+F.t+'"',st.cards.cochlea&&st.cards.cochlea.name===F.t,st.cards.cochlea&&st.cards.cochlea.name);
     check(tag+'curled fern fact card shows title "'+F.t+'"',f.text.indexOf(F.t)>=0,f.text);
     check(tag+'curled fern fact card shows the fern caption',f.text.indexOf(F.c)>=0,f.text);
     check(tag+'curled fern fact card has no inner-ear text',!EAR.test(f.text),f.text);
     if(f.id==='cochlea'&&(combo==='390:warm:en'||combo==='1280:dark:es'))await shot(p,'r104-fern-detail-'+combo.replace(/:/g,'-')+'.png');
    }
    check(tag+'tap '+id+' no duplicate element ids (card + fact)',st.dupIds.length===0,st.dupIds);
   }
   st=await readArt(p);
   check(tag+'round '+(ri+1)+' end: no inner-ear text incl. ties-together line',!EAR.test(st.text),(st.text.match(EAR)||[])[0]);
   if(ri===0){const tie=await p.evaluate(()=>[...document.querySelectorAll('#patterns .pat-thread')].map(e=>e.textContent).join(' | '));check(tag+'Spirals ties-together line names the curled fern, not an ear',/curled fern|helecho enrollado/.test(tie)&&!EAR.test(tie),tie)}
   if(ri<ROUNDS.length-1){await p.locator('[data-ph211-next]').click();await p.waitForTimeout(500)}
  }
  check(tag+'all 11 redrawn tiles were seen',IDS.every(id=>seen[id]),IDS.filter(id=>!seen[id]));
  /* data-level copy check (both languages stored on the item) */
  const data=await p.evaluate(()=>{const it=PAT_PAIRS106.spirals.items.find(x=>x.id==='cochlea');return {id:it.id,en:it.en,es:it.es}});
  check(tag+'cochlea id kept; EN + ES title/caption updated in data',data.id==='cochlea'&&data.en.t===FERN.en.t&&data.es.t===FERN.es.t&&data.es.c===FERN.es.c&&/fern frond/.test(data.en.c),data);
 }catch(e){check(tag+'ran without exception',false,String(e).slice(0,300))}
 check(tag+'0 console/page errors',errs.length===0,errs.slice(0,3));
 check(tag+'0 outside requests',outside.length===0,outside.slice(0,3));
 check(tag+'0 missing local files',missing.length===0,missing.slice(0,3));
 await ctx.close();
}
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 for(const c of COMBOS)await run(b,c);
 try{const sw=await (await fetch(BASE+'/sw.js')).text();const m=/const C='([^']+)'/.exec(sw);
  check('sw cache is lamplight-v204r105',!!m&&m[1]==='lamplight-v204r105',m&&m[1]);
  check('sw precaches pattern-hunt-redraws-v225.js',/'pattern-hunt-redraws-v225\.js'/.test(sw));
  for(const f of ['offline.json','offline-opus.json']){const d=await (await fetch(BASE+'/'+f)).json();const names=d.files.map(x=>x[0]);check(f+' lists the new file, no gates/, under 20,971,520 B',names.includes('pattern-hunt-redraws-v225.js')&&!names.some(n=>n.startsWith('gates/'))&&d.bytes<20971520,{files:d.files.length,bytes:d.bytes})}
 }catch(e){check('cache/offline checks ran',false,String(e))}
 await b.close();
 const total=pass+fail;const below=total<MIN;
 console.log('PH225 '+(fail===0&&!below?'PASS':'FAIL')+' '+pass+'/'+total+' (min '+MIN+') fails='+fail+(below?' BELOW MINIMUM':'')+' '+BASE);
 if(OUT)fs.writeFileSync(OUT,JSON.stringify({base:BASE,pass,fail,total,min:MIN,results},null,1));
 process.exit(fail===0&&!below?0:1);
})().catch(e=>{console.error('PH225 ERR',e);process.exit(1)});

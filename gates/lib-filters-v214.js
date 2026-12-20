#!/usr/bin/env node
/* gates/lib-filters-v214.js : Story library filters r48 gate.
   Ignacio (via QA, Dec 16 2026): About tags by Grade (no dead-end tags), drop the Type row, fix "Search Search stories".
   usage: LIB214_BASE=http://127.0.0.1:8814 node gates/lib-filters-v214.js
   env (unique names): LIB214_BASE (local server only), LIB214_MIN (minimum checks, default 150), LIB214_OUT, LIB214_TAG.
   Fails when fewer checks than LIB214_MIN ran. Must FAIL on base 58f52d0 (r43).
   1 for every Grade, every About tag shown has >= 1 match, and tapping it gives a count > 0.
   2 switching Grade while a tag that is empty in the new Grade is selected resets the tag (and lists the new Grade).
   3 the Type row is gone (no LF.type buttons, no "Type:" label); the 4 Lessons are listed under K and All and open in the reader.
   4 the search placeholder has no doubled word and says "Search"/"Buscar" once, in EN, ES and AR; no emoji.
   5 an old filter state with type 'lesson' (LF in memory, and a stored LF-like key) does not hide stories or lessons.
   6 pixel contrast >= 4.5:1 for every visible text node in the library, 390 and 1280, warm and dark.
   7 sw cache lamplight-v204r76.
   Buttons are found by onclick attributes, never by title. */
const {chromium}=require('playwright-core');
const fs=require('fs'),path=require('path');
const {spawnSync}=require('child_process');
const BASE=process.env.LIB214_BASE||'http://127.0.0.1:8814';
const MIN=+(process.env.LIB214_MIN||150);
const OUT=process.env.LIB214_OUT||'/workspace/lib-filters/out/gate';
const SAMPLE='/workspace/audit-v187/c9-sample.py';
fs.mkdirSync(OUT,{recursive:true});
let pass=0,fail=0;const results=[];
function check(name,ok,info){if(ok)pass++;else fail++;results.push({name,ok:!!ok,info:info===undefined?'':info});console.log((ok?'PASS ':'FAIL ')+name+(info===undefined?'':' '+JSON.stringify(info).slice(0,400)))}
const GRADES=['all','prek','k','g12','g35'];

async function open(b,W,look,lang,extra){
 const ctx=await b.newContext({viewport:{width:W,height:W<700?844:900},serviceWorkers:'block'});
 const outside=[];
 await ctx.route(u=>{try{const x=new URL(u);const o=x.protocol.startsWith('http')&&x.hostname!=='127.0.0.1'&&x.hostname!=='localhost';if(o)outside.push(u);return o}catch(e){return false}},r=>r.abort());
 await ctx.addInitScript("try{localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_whatsnew101','1');localStorage.setItem('lamp_lang_device','"+lang+"');localStorage.setItem('lamp_lang','"+lang+"');"+(lang!=='en'&&lang!=='es'?"localStorage.setItem('lamp_packs','[\""+lang+"\"]');":"")+"localStorage.setItem('lamp_look',JSON.stringify({theme:'"+look+"',fs:1,lh:1.6,ff:'serif'}));"+(extra||'')+"}catch(e){}");
 const p=await ctx.newPage();const bad=[];
 p.on('pageerror',e=>bad.push('ERR '+e));
 p.on('response',r=>{if(r.status()>=400)bad.push(r.status()+' '+r.url())});
 await p.goto(BASE+'/index.html');await p.waitForFunction(()=>typeof show==='function'&&typeof renderLib==='function',{timeout:30000});await p.waitForTimeout(1800);
 return {ctx,p,bad,outside};
}
async function lib(p){await p.evaluate(()=>{LF={g:'all',type:'all',tag:'',q:''};show('lib')});await p.waitForTimeout(700)}
async function clickGrade(p,g){await p.click('#lib .filt button[onclick*="LF.g=\''+g+'\'"]');await p.waitForTimeout(450)}
async function state(p){
 return p.evaluate(()=>{
  const tags=[...document.querySelectorAll('#lib .filt button[onclick*="LF.tag="]')].map(b=>(b.getAttribute('onclick').match(/LF\.tag='([^']*)'/)||[])[1]);
  const cp=(document.querySelector('#liblist p.soft')||{}).textContent||'';
  const m=/(\d+)\s+\S+\s+(\d+)/.exec(cp);
  const ids=[...document.querySelectorAll('#liblist button[onclick^="start("]')].map(b=>(b.getAttribute('onclick').match(/start\('([^']+)'\)/)||[])[1]);
  const pressed=[...document.querySelectorAll('#lib .filt button.p[onclick*="LF.tag="]')].map(b=>(b.getAttribute('onclick').match(/LF\.tag='([^']*)'/)||[])[1]);
  return {tags,count:m?+m[1]:null,total:m?+m[2]:null,cp,ids,LF:JSON.parse(JSON.stringify(LF)),pressed,
   typeBtns:document.querySelectorAll('#lib button[onclick*="LF.type="]').length,
   typeLabel:[...document.querySelectorAll('#lib .filt b')].map(b=>b.textContent.trim())};
 });
}

async function tagsSection(b){
 const S=await open(b,390,'warm','en');const p=S.p;
 try{
  await lib(p);
  const lessons=await p.evaluate(()=>S.filter(s=>sType(s)==='lesson').map(s=>s.id));
  check('app has exactly 4 lessons',lessons.length===4,lessons);
  const perGrade={};
  for(const g of GRADES){
   await clickGrade(p,g);
   const st=await state(p);perGrade[g]=st.tags.filter(t=>t);
   check(g+': About row shows tags',perGrade[g].length>0,{n:perGrade[g].length});
   const expG=await p.evaluate((g)=>{const G=GRADES.find(x=>x[0]===g);return S.filter(s=>s.g>=G[2]&&s.g<=G[3]).length},g);
   check(g+': with Anything selected the list shows every story of this Grade ('+expG+')',st.count===expG&&st.ids.length===expG,{count:st.cp,listed:st.ids.length});
   check(g+': Anything is the pressed About button when no tag is selected',st.pressed.length===1&&st.pressed[0]===''&&st.LF.tag==='',{pressed:st.pressed,tag:st.LF.tag});
   const zero=[];
   for(const t of perGrade[g]){
    await p.click('#lib .filt button[onclick*="LF.tag=\''+t+'\'"]');await p.waitForTimeout(250);
    const s2=await state(p);
    if(!(s2.count>0))zero.push(t+':'+s2.cp);
    check(g+': tapping About tag "'+t+'" lists more than 0 stories',s2.count>0&&s2.LF.tag===t,{count:s2.cp,tag:s2.LF.tag});
    // back to Anything
    await p.evaluate(()=>{const b=[...document.querySelectorAll('#lib .filt button[onclick*="LF.tag="]')].find(x=>/LF\.tag=''/.test(x.getAttribute('onclick')));b.click()});await p.waitForTimeout(200);
   }
   check(g+': every About tag shown has at least 1 match when tapped',zero.length===0,{tags:perGrade[g].length,zero});
   await clickGrade(p,g);
   const exp=await p.evaluate((g)=>{const G=GRADES.find(x=>x[0]===g);const inG=S.filter(s=>s.g>=G[2]&&s.g<=G[3]);const set={};inG.forEach(s=>sTags(s).forEach(t=>set[t]=1));return Object.keys(set).sort()},g);
   const shown=perGrade[g].slice().sort();
   check(g+': About tags shown are exactly the tags of stories in this Grade',JSON.stringify(exp)===JSON.stringify(shown),{expected:exp.length,shown:shown.length,extra:shown.filter(t=>exp.indexOf(t)<0)});
  }
  // 2 reset: pick a tag in All grades that K does not have, switch to K
  for(const [from,to] of [['all','k'],['all','prek'],['g35','k'],['g12','prek'],['k','prek']]){
   await clickGrade(p,from);await p.evaluate(()=>{const b=[...document.querySelectorAll('#lib .filt button[onclick*="LF.tag="]')].find(x=>/LF\.tag=''/.test(x.getAttribute('onclick')));b.click()});await p.waitForTimeout(200);
   const cand=perGrade[from].find(t=>perGrade[to].indexOf(t)<0);
   if(!cand){check(from+'->'+to+': found a tag only in '+from,false,{from:perGrade[from],to:perGrade[to]});continue}
   await p.click('#lib .filt button[onclick*="LF.tag=\''+cand+'\'"]');await p.waitForTimeout(250);
   const before=await state(p);
   await clickGrade(p,to);
   const after=await state(p);
   const expN=await p.evaluate((to)=>{const G=GRADES.find(x=>x[0]===to);return S.filter(s=>s.g>=G[2]&&s.g<=G[3]).length},to);
   check(from+'->'+to+': tag "'+cand+'" selected before switch',before.LF.tag===cand&&before.count>0,{tag:before.LF.tag,count:before.count});
   check(from+'->'+to+': switching Grade resets the now-empty tag "'+cand+'"',after.LF.tag===''&&after.count===expN&&after.pressed.length===1&&after.pressed[0]===''&&after.tags.indexOf(cand)<0,{LF:after.LF,count:after.count,expN,pressed:after.pressed});
  }
  // a tag that still has matches in the new Grade stays selected
  await clickGrade(p,'all');await p.evaluate(()=>{const b=[...document.querySelectorAll('#lib .filt button[onclick*="LF.tag="]')].find(x=>/LF\.tag=''/.test(x.getAttribute('onclick')));b.click()});await p.waitForTimeout(200);
  const common=perGrade['k'][0];
  await p.click('#lib .filt button[onclick*="LF.tag=\''+common+'\'"]');await p.waitForTimeout(250);
  await clickGrade(p,'k');const keep=await state(p);
  check('a tag that still matches in the new Grade stays selected ('+common+')',keep.LF.tag===common&&keep.count>0,{LF:keep.LF,count:keep.count});
  check('tags section: no page errors or 404s',S.bad.length===0,S.bad);
  check('tags section: no outside requests',S.outside.length===0,S.outside);
 }catch(e){check('tags section ran without error',false,String(e))}
 await S.ctx.close();
}

async function typeSection(b){
 const S=await open(b,390,'warm','en');const p=S.p;
 try{
  await lib(p);
  const lessons=await p.evaluate(()=>S.filter(s=>sType(s)==='lesson').map(s=>[s.id,s.t]));
  for(const g of GRADES){
   await clickGrade(p,g);const st=await state(p);
   check(g+': Type row is gone (no LF.type buttons, no Type:/Tipo: label)',st.typeBtns===0&&!st.typeLabel.some(l=>/^(Type|Tipo|النوع)\s*:?$/.test(l)),{typeBtns:st.typeBtns,labels:st.typeLabel});
  }
  for(const g of ['all','k']){
   await clickGrade(p,g);const st=await state(p);
   const missing=lessons.filter(l=>st.ids.indexOf(l[0])<0).map(l=>l[0]);
   check(g+': all 4 Lessons are listed',missing.length===0,{listed:st.ids.length,missing});
  }
  for(const [id,t] of lessons){
   await clickGrade(p,'k');
   await p.click('#liblist button[onclick="start(\''+id+'\')"]');await p.waitForTimeout(1200);
   const r=await p.evaluate((id)=>{const vis=[...document.querySelectorAll('section')].filter(s=>!s.classList.contains('hidden')).map(s=>s.id);return {vis,cur:(typeof cur!=='undefined'&&cur)?(cur.id||null):null,text:document.body.innerText.indexOf(id)}},id);
   const titleShown=await p.evaluate((t)=>document.body.innerText.indexOf(t.replace(/^Lesson:\s*/,''))>=0||document.body.innerText.indexOf(t)>=0,t);
   check('lesson '+id+' opens in the reader (#session shown, library hidden, lesson title shown)',r.vis.includes('session')&&!r.vis.includes('lib')&&titleShown,{vis:r.vis,titleShown});
   await p.evaluate(()=>show('lib'));await p.waitForTimeout(600);
  }
  // 5 old saved filter state with a Lessons type
  await p.evaluate(()=>{LF={g:'k',type:'lesson',tag:'',q:''};show('lib')});await p.waitForTimeout(700);
  let st=await state(p);
  const expK=await p.evaluate(()=>{const G=GRADES.find(x=>x[0]==='k');return S.filter(s=>s.g>=G[2]&&s.g<=G[3]).length});
  check('old state LF.type=lesson on K lists every K story and lesson ('+expK+')',st.count===expK&&lessons.every(l=>st.ids.indexOf(l[0])>=0)&&st.ids.length===expK,{count:st.count,listed:st.ids.length});
  await p.evaluate(()=>{LF={g:'all',type:'story',tag:'',q:''};show('lib')});await p.waitForTimeout(700);
  st=await state(p);
  const all=await p.evaluate(()=>S.length);
  check('old state LF.type=story on All grades lists every item including the 4 Lessons',st.count===all&&lessons.every(l=>st.ids.indexOf(l[0])>=0),{count:st.count,all});
  await p.fill('#libq','');
  check('type section: no page errors or 404s',S.bad.length===0,S.bad);
 }catch(e){check('type section ran without error',false,String(e))}
 await S.ctx.close();
 // stored old filter (localStorage) + reload on #lib
 const T=await open(b,1280,'dark','en',"localStorage.setItem('lamp_libfilter',JSON.stringify({g:'k',type:'lesson',tag:'',q:''}));localStorage.setItem('LF',JSON.stringify({g:'all',type:'lesson'}));");
 try{
  await T.p.evaluate(()=>{location.hash='#lib'});await T.p.reload();await T.p.waitForFunction(()=>typeof show==='function');await T.p.waitForTimeout(2200);
  await T.p.evaluate(()=>{if(document.getElementById('lib').classList.contains('hidden'))show('lib')});await T.p.waitForTimeout(700);
  const s=await state(T.p);
  const lessons=await T.p.evaluate(()=>S.filter(x=>sType(x)==='lesson').map(x=>x.id));
  const exp=await T.p.evaluate(()=>{const G=GRADES.find(x=>x[0]===LF.g)||GRADES[0];return S.filter(x=>x.g>=G[2]&&x.g<=G[3]).length});
  check('reload on #lib with a stored old Lessons filter hides nothing',s.count===exp&&(s.LF.g!=='k'&&s.LF.g!=='all'||lessons.every(id=>s.ids.indexOf(id)>=0)),{LF:s.LF,count:s.count,exp});
  check('reload section: no page errors or 404s',T.bad.length===0,T.bad);
 }catch(e){check('reload section ran without error',false,String(e))}
 await T.ctx.close();
}

async function placeholderSection(b){
 for(const lang of ['en','es','ar']){
  const S=await open(b,390,'warm',lang);const p=S.p;
  try{
   await lib(p);await p.waitForTimeout(600);
   const ph=await p.evaluate(()=>document.getElementById('libq').getAttribute('placeholder')||'');
   const words=ph.toLowerCase().split(/[^\p{L}]+/u).filter(Boolean);
   const dbl=words.some((w,i)=>i>0&&w===words[i-1]);
   const nSearch=lang==='es'?(ph.match(/buscar/gi)||[]).length:lang==='ar'?(ph.match(/بحث|ابحث/g)||[]).length:(ph.match(/search/gi)||[]).length;
   const emoji=/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(ph)||/picture63/.test(await p.evaluate(()=>document.getElementById('libq').outerHTML));
   check(lang+': placeholder has no doubled word',!dbl&&ph.length>0,{ph});
   check(lang+': placeholder says its search word exactly once',nSearch===1,{ph,nSearch});
   check(lang+': placeholder has no emoji',!emoji,{ph});
   if(lang==='en')check('en: placeholder reads "Search stories (e.g. fox, space, short a)"',ph.trim()==='Search stories (e.g. fox, space, short a)',{ph});
   if(lang!=='en')check(lang+': placeholder is translated (not the English text)',!/stories/i.test(ph),{ph});
  }catch(e){check(lang+' placeholder section ran without error',false,String(e))}
  await S.ctx.close();
 }
}

/* 8 placeholder fit (QA, Dec 17 2026): at 320 and 390 the search placeholder must fit inside the box,
   or end in an ellipsis instead of being cut mid-word. Measured from the rendered ::placeholder font. */
async function placeholderFitSection(b){
 for(const lang of ['en','es'])for(const W of [320,390])for(const look of ['warm','dark']){
  const S=await open(b,W,look,lang);const p=S.p;const tag=lang+' '+W+' '+look+': ';
  try{
   await lib(p);await p.waitForTimeout(600);
   const m=await p.evaluate(()=>{const i=document.getElementById('libq');const cs=getComputedStyle(i);const ps=getComputedStyle(i,'::placeholder');
    const c=document.createElement('canvas').getContext('2d');c.font=(ps.fontStyle||'normal')+' '+(ps.fontWeight||'normal')+' '+ps.fontSize+' '+ps.fontFamily;
    let tw=c.measureText(i.placeholder).width;const ls=parseFloat(ps.letterSpacing);if(ls)tw+=ls*i.placeholder.length;
    const inner=i.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);
    return {ph:i.placeholder,fs:ps.fontSize,tw:Math.round(tw*10)/10,inner:Math.round(inner*10)/10,toe:cs.textOverflow,ptoe:ps.textOverflow,vw:innerWidth}});
   const fits=m.tw<=m.inner-1;
   const ell=m.toe==='ellipsis'||m.ptoe==='ellipsis';
   check(tag+'search placeholder fits in the box or ends in an ellipsis',fits||ell,Object.assign({fits,ellipsis:ell},m));
  }catch(e){check(tag+'placeholder fit check ran without error',false,String(e))}
  await S.ctx.close();
 }
}

async function boxesOf(p,sel,meta){
 return p.evaluate(({sel,meta})=>{
  const out=[];let i=0;
  document.querySelectorAll(sel).forEach(root=>{
   const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null);let n;
   while((n=w.nextNode())){
    const t=String(n.nodeValue||'').replace(/\s+/g,' ').trim();if(!t)continue;
    const el=n.parentElement;if(!el)continue;const cs=getComputedStyle(el);
    if(cs.display==='none'||cs.visibility==='hidden')continue;
    if(el.closest('svg'))continue;
    const r=document.createRange();r.selectNodeContents(n);
    [...r.getClientRects()].forEach(rc=>{if(rc.width<2||rc.height<2)return;if(rc.right<0||rc.left>innerWidth)return;
     out.push({id:meta+':'+(i++),text:t.slice(0,60),x:rc.left+scrollX,y:rc.top+scrollY,w:rc.width,h:rc.height,color:cs.color,fs:parseFloat(cs.fontSize)||16})});
   }
  });
  return out;
 },{sel,meta});
}
async function contrast(p,sel,meta){
 const boxes=await boxesOf(p,sel,meta);
 if(!boxes.length)return {n:0,fails:[],worst:null};
 await p.evaluate(()=>{let s=document.getElementById('lib214hide');if(!s){s=document.createElement('style');s.id='lib214hide';s.textContent='html.lib214hide #lib,html.lib214hide #lib *:not(svg):not(svg *){-webkit-text-fill-color:transparent !important;color:transparent !important;text-shadow:none !important}';document.head.appendChild(s)}document.documentElement.classList.add('lib214hide')});
 await p.waitForTimeout(50);
 const png=path.join(OUT,'_scan-'+meta.replace(/[^a-z0-9]/gi,'_')+'.png');await p.screenshot({path:png,fullPage:true,animations:'disabled'});
 await p.evaluate(()=>document.documentElement.classList.remove('lib214hide'));
 const r=spawnSync('python3',[SAMPLE],{input:JSON.stringify({png,dpr:1,boxes}),encoding:'utf8',maxBuffer:40*1024*1024});
 if(r.status!==0)throw new Error('c9-sample failed '+(r.stderr||r.stdout));
 const res=JSON.parse(r.stdout).results||[];
 const fails=res.filter(x=>x.ratio==null||x.ratio<4.5);
 const worst=res.slice().sort((a,b)=>(a.ratio||0)-(b.ratio||0))[0];
 return {n:res.length,fails:fails.map(f=>({text:f.text,ratio:f.ratio})),worst:worst?{text:worst.text,ratio:worst.ratio}:null};
}
async function looksSection(b){
 for(const W of [390,1280])for(const look of ['warm','dark']){
  const S=await open(b,W,look,'en');const p=S.p;const tag=W+' '+look+': ';
  try{
   await lib(p);await clickGrade(p,'k');
   // press one tag so the pressed style is measured too
   const st=await state(p);const t=st.tags.filter(x=>x)[0];
   await p.click('#lib .filt button[onclick*="LF.tag=\''+t+'\'"]');await p.waitForTimeout(400);
   const theme=await p.evaluate(()=>document.body.className+'|'+document.documentElement.className);
   const c=await contrast(p,'#lib',W+look);
   await p.screenshot({path:path.join(OUT,'lib-k-'+look+'-'+W+'.png'),fullPage:true});
   check(tag+'library text sampled from real pixels',c.n>=20,{n:c.n,theme});
   check(tag+'every library text >= 4.5:1 (worst '+(c.worst?c.worst.ratio+' "'+c.worst.text+'"':'none')+')',c.n>=20&&c.fails.length===0,{fails:c.fails.slice(0,8)});
   check(tag+'no page errors or 404s',S.bad.length===0,S.bad);
  }catch(e){check(tag+'looks section ran without error',false,String(e))}
  await S.ctx.close();
 }
}

(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 try{await tagsSection(b)}catch(e){check('tags crashed',false,String(e))}
 try{await typeSection(b)}catch(e){check('type crashed',false,String(e))}
 try{await placeholderSection(b)}catch(e){check('placeholder crashed',false,String(e))}
 try{await placeholderFitSection(b)}catch(e){check('placeholder fit crashed',false,String(e))}
 try{await looksSection(b)}catch(e){check('looks crashed',false,String(e))}
 try{const sw=await (await fetch(BASE+'/sw.js')).text();const m=/const C='([^']+)'/.exec(sw);check('sw cache is lamplight-v204r76',!!m&&m[1]==='lamplight-v204r76',m&&m[1])}catch(e){check('sw check',false,String(e))}
 await b.close();
 const total=pass+fail;
 fs.writeFileSync(path.join(OUT,'results-'+(process.env.LIB214_TAG||'run')+'.json'),JSON.stringify({pass,fail,total,results},null,1));
 if(total<MIN){console.log('GATE FAIL lib-filters-v214 '+pass+'/'+total+' (fewer than minimum '+MIN+' checks)');process.exit(1)}
 console.log((fail?'GATE FAIL':'GATE PASS')+' lib-filters-v214 '+pass+'/'+total);
 process.exit(fail?1:0);
})();

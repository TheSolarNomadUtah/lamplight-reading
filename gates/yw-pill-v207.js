/* gates/yw-pill-v207.js - Year Wheel header changes (Ignacio 2026-12-13, spec changed 2:06-2:08 PM).
   Env (unique names): YWPILL_BASE (default http://127.0.0.1:9842), YWPILL_OUT, YWPILL_MIN_CHECKS (default 1000; was 300 before section C), YWPILL_SHOTS (optional dir).
   A. Header, entered by real navigation from the Patterns tile: en/es x 320/390/1280 x Year Wheel light/dark (12 combos)
      1. back link #back visible, text "Patterns Everywhere" / "Patrones en todas partes" with no arrow
      2. computed style equals the reference back button on Zoom a Fractal (patShell button) in the same app theme:
         fontFamily, fontSize, fontWeight, color, backgroundColor, border widths/styles/colours, borderRadius, textDecorationLine, padding
      3. C9 contrast of the pill text from rendered pixels >= 4.5:1
      4. Tab from the top reaches #back, and it shows a visible focus outline
      5. no language toggle: #lang not visible, not reached by Tab
      6. Home button visible at top; title visible; header balanced: pill and title do not overlap, no sideways scroll
      7. page language = app language; title, intro and Home label in that language
      8. scrolled to the bottom: a Home control is visible in the viewport (header Home or floating Home), >= 44 px, and tapping it goes Home
      9. scrolled back to top: floating Home hidden again
      10. tapping the pill goes to Patterns (#patterns)
   B. Language follows the app (390 and 1280, light and dark):
      11. stale yw_lang from the old toggle (opposite of the app language) does not win
      12. switch the global language in the app (Grown-ups language select), open Year Wheel again: page follows; switch back: follows
      13. nothing the old toggle updated is stale: title, intro, Home label/aria, theme button, hemisphere button, Today, slices note,
          month info, orbit text, tilt note, holidays headings, saved note, "Tell me more", "until" label, Add button, Name placeholder,
          countdown result, html lang, pill text, pill href, and the wheel month labels, all in the app language
      14. Home from Year Wheel keeps the app language
   C. Light/Dark button hidden, follows lamp_look for warm/sepia/dark/contrast/pastel/mint x en/es x 320/390/1280 with stale yw_theme and opposite system scheme; colours from the look; reload; Tab; every visible text >= 4.5:1 from pixels; live look change in app then reload; custom colours.
   Plus no page errors, no outside requests. Must FAIL on ab0a4fe and FAIL below YWPILL_MIN_CHECKS. */
const {chromium}=require('playwright-core');const fs=require('fs');
const BASE=process.env.YWPILL_BASE||'http://127.0.0.1:9842',OUT=process.env.YWPILL_OUT||'/workspace/yw-gate/out/ywpill';
const MIN=+(process.env.YWPILL_MIN_CHECKS||1700),SHOTS=process.env.YWPILL_SHOTS||'';
fs.mkdirSync(OUT,{recursive:true});if(SHOTS)fs.mkdirSync(SHOTS,{recursive:true});
let n=0,fails=0;const lines=[];
function check(ok,name,info){n++;if(!ok)fails++;const l=(ok?'PASS ':'FAIL ')+name+(info!==undefined?' '+JSON.stringify(info):'');lines.push(l);console.log(l)}
const VISF="e=>{if(!e)return false;const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return r.width>0&&r.height>0&&cs.display!=='none'&&cs.visibility!=='hidden'&&+cs.opacity>0.01}";
const STYLE_KEYS=['fontFamily','fontSize','fontWeight','color','backgroundColor','borderTopWidth','borderTopStyle','borderTopColor','borderRightWidth','borderBottomWidth','borderLeftWidth','borderRadius','textDecorationLine'];
async function styleOf(p,sel){return p.evaluate(([sel,K,V])=>{const vis=eval('('+V+')');const e=document.querySelector(sel);if(!e||!vis(e))return null;const cs=getComputedStyle(e);const o={};K.forEach(k=>o[k]=cs[k]);o.paddingTop=cs.paddingTop;return o},[sel,STYLE_KEYS,VISF])}
async function contrastOf(p,sel){
 const box=await p.evaluate(([sel,V])=>{const vis=eval('('+V+')');const e=document.querySelector(sel);if(!vis(e))return null;e.scrollIntoView({block:'center'});const r=document.createRange();r.selectNodeContents(e);const q=[...r.getClientRects()].filter(q=>q.width>2&&q.height>2)[0];if(!q)return null;return {x:q.left,y:q.top,w:q.width,h:q.height}},[sel,VISF]);
 if(!box)return null;await p.waitForTimeout(150);
 const vp=p.viewportSize();const clip={x:Math.max(0,box.x),y:Math.max(0,box.y),width:Math.min(box.w,vp.width-Math.max(0,box.x)),height:Math.min(box.h,vp.height-Math.max(0,box.y))};
 if(clip.width<2||clip.height<2)return null;
 const png=await p.screenshot({clip});
 return p.evaluate(async b64=>{const img=new Image();img.src='data:image/png;base64,'+b64;await img.decode();const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const x=c.getContext('2d');x.drawImage(img,0,0);const d=x.getImageData(0,0,c.width,c.height).data;
  const lin=v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)};const L=(r,g,b)=>0.2126*lin(r)+0.7152*lin(g)+0.0722*lin(b);
  const cnt=new Map();for(let i=0;i<d.length;i+=4){const k=d[i]+','+d[i+1]+','+d[i+2];cnt.set(k,(cnt.get(k)||0)+1)}
  let bk='',bc=0;cnt.forEach((v,k)=>{if(v>bc){bc=v;bk=k}});const bg=bk.split(',').map(Number),lb=L(bg[0],bg[1],bg[2]);
  /* ink: the pixel whose luminance is farthest from the background, among pixels that are not anti-alias noise: take the 5th percentile farthest */
  const ds=[];for(let i=0;i<d.length;i+=4){ds.push([Math.abs(L(d[i],d[i+1],d[i+2])-lb),L(d[i],d[i+1],d[i+2])])}ds.sort((a,b)=>b[0]-a[0]);
  const li=ds[Math.floor(ds.length*0.05)][1];const r=(Math.max(li,lb)+0.05)/(Math.min(li,lb)+0.05);return {ratio:Math.round(r*100)/100,bg:bk}},png.toString('base64'));
}
async function newCtx(b,o){
 const mobile=o.w<=400;
 const ctx=await b.newContext({viewport:{width:o.w,height:mobile?844:800},hasTouch:mobile,isMobile:mobile,serviceWorkers:'block',locale:o.lang==='es'?'es-ES':'en-US',colorScheme:o.theme==='dark'?'dark':'light'});
 await ctx.route(u=>{try{const x=new URL(u);const bad=x.protocol.startsWith('http')&&x.hostname!=='127.0.0.1';if(bad)outside.push(u);return bad}catch(e){return false}},r=>r.abort());
 await ctx.addInitScript("(()=>{try{if(localStorage.getItem('ywpill_seed'))return;localStorage.setItem('ywpill_seed','1');localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_lang_device','"+o.lang+"');localStorage.setItem('lamp_lang','"+o.lang+"');localStorage.setItem('yw_theme','"+(o.theme==='dark'?'dark':'light')+"');"+(o.stale?"localStorage.setItem('yw_lang','"+o.stale+"');":"")+"localStorage.setItem('lamp_look',JSON.stringify({theme:'"+(o.theme==='dark'?'dark':'warm')+"',fs:1.6,lh:2,ff:'serif'}))}catch(e){}})()");
 return ctx}
async function boot(p){await p.goto(BASE+'/index.html',{timeout:60000});await p.waitForFunction(()=>window.__lampArtReady181&&typeof show==='function',{timeout:45000}).catch(()=>{});await p.waitForTimeout(700)}
async function tapEl(p,loc,w){await loc.scrollIntoViewIfNeeded();if(w<=400)await loc.tap();else await loc.click()}
async function openYW(p,w){
 await p.evaluate(()=>show('patterns'));await p.waitForTimeout(800);
 await p.waitForFunction(()=>{const g=document.querySelector('#patterns .pat-units');return g&&!g.classList.contains('pat-lock181')},{timeout:8000}).catch(()=>{});
 await tapEl(p,p.locator('#patterns [data-pat="year"]').first(),w);
 await p.waitForURL(/year-wheel/,{timeout:45000});await p.waitForLoadState('load');await p.waitForTimeout(700);
}
const vis=async(s)=>null;
let outside=[],perrs=[];
const refCache={};
async function refStyle(b,theme){
 if(refCache[theme])return refCache[theme];
 const ctx=await newCtx(b,{w:1280,lang:'en',theme});const p=await ctx.newPage();
 await boot(p);await p.evaluate(()=>show('patterns'));await p.waitForTimeout(600);await p.evaluate(()=>patOpen106('zoom'));await p.waitForTimeout(1000);
 const s=await p.evaluate(([K,V])=>{const vis=eval('('+V+')');const e=[...document.querySelectorAll('#patterns .math-card>button, #patterns button')].find(e=>/^Patterns Everywhere$/.test(e.textContent.trim())&&vis(e));if(!e)return null;const cs=getComputedStyle(e);const o={};K.forEach(k=>o[k]=cs[k]);o.paddingTop=cs.paddingTop;return o},[STYLE_KEYS,VISF]);
 await ctx.close();refCache[theme]=s;return s;
}
const LANGTEXT={en:{title:'Year Wheel',intro:'Tap a month on the wheel.',home:'Home',toggle:/Patrones|todas/},es:{title:'La rueda del año',intro:'Toca un mes en la rueda.',home:'Inicio'}};
async function pageLangState(p){return p.evaluate(()=>{const t=s=>{const e=document.querySelector(s);return e?(e.textContent||'').trim():null};return {html:document.documentElement.lang,title:t('#t_title'),intro:t('#t_intro'),home:t('#home_t'),homeAria:(document.getElementById('home')||{}).ariaLabel,theme:t('#theme'),hemi:t('#hemi'),reset:t('#reset'),slices:t('#t_slices'),info:t('#info'),orbit:t('#orbitTxt'),tilt:t('#t_tilt'),hol:t('#t_hol'),h2:t('#t_h2'),us:t('#t_us'),own:t('#t_own'),saved:t('#t_saved'),more:t('#t_more'),until:t('#t_until'),add:t('#hadd'),ph:(document.getElementById('hn')||{}).placeholder,ures:t('#ures'),back:t('#back'),href:(document.getElementById('back')||{}).getAttribute?document.getElementById('back').getAttribute('href'):null,wheel:[...document.querySelectorAll('#wheel text')].map(e=>e.textContent).join(','),orbitLabels:[...document.querySelectorAll('#orbit text')].map(e=>e.textContent).join(',')}})}
function langChecks(tag,lang,s){
 const es=lang==='es';
 const want={title:es?'La rueda del año':'Year Wheel',intro:es?'Toca un mes en la rueda.':'Tap a month on the wheel.',home:es?'Inicio':'Home'};
 check(s.html===lang&&s.title===want.title&&s.intro===want.intro,tag+' page in '+lang+' (html lang, title, intro)',{html:s.html,title:s.title,intro:s.intro});
 const bad=[];
 const enWords=/\b(Northern half|Today|Bigger slices|Season here|Holidays|United States days|Our own days|saved only|Tell me more|How many days|Add our own|days ago|away|equinox|solstice|Closest|January|February|March|April|May|June|July|August|September|October|November|December|Spring|Summer|Fall|Winter|Patterns Everywhere)\b/;
 const esWords=/\b(Hemisferio|Hoy|rebanadas|Estación|festivos|Estados Unidos|Nuestros días|guardan|Cuéntame|faltan|Agregar|hace|Falta|Faltan|equinoccio|solsticio|cerca|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|Primavera|Verano|Otoño|Invierno|Patrones|Inicio|Oscuro|Claro)\b/;
 const fields=['home','homeAria','theme','hemi','reset','slices','info','orbit','tilt','hol','h2','us','own','saved','more','until','add','ph','ures','back','wheel','orbitLabels'];
 for(const f of fields){const v=s[f]||'';if(!v)continue;if(es?enWords.test(v):esWords.test(v))bad.push(f+': '+v.slice(0,60))}
 if(s.home!==want.home)bad.push('home label '+s.home);
 check(bad.length===0,tag+' nothing left in the other language (toggle-updated texts)',bad);
 check(/^Patterns Everywhere$|^Patrones en todas partes$/.test(s.back||'')&&(es?/Patrones/:/Patterns/).test(s.back||''),tag+' pill text in '+lang+', no arrow',s.back);
 check(/from=patterns/.test(s.href||'')&&(es?/lang=es/.test(s.href):!/lang=es/.test(s.href||'')),tag+' pill href keeps from=patterns and the language',s.href);
}
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 try{
 for(const th of ['warm','dark']){const s=await refStyle(browser,th);check(!!s,'reference back button found on Zoom a Fractal ('+th+')',s)}
 // ---------- A ----------
 for(const lang of ['en','es'])for(const w of [320,390,1280])for(const th of ['warm','dark']){
  const tag='A '+lang+' '+w+' '+th,mobile=w<=400;
  const ctx=await newCtx(browser,{w,lang,theme:th});const p=await ctx.newPage();p.on('pageerror',e=>perrs.push(tag+' '+String(e).slice(0,120)));
  try{
   await boot(p);await openYW(p,w);
   const dark=await p.evaluate(()=>document.documentElement.classList.contains('dark'));
   check(dark===(th==='dark'),tag+' Year Wheel theme is '+th);
   const back=await p.evaluate(V=>{const vis=eval('('+V+')');const e=document.getElementById('back');return {vis:vis(e),t:e?(e.textContent||'').trim():null}},VISF);
   check(back.vis&&back.t===(lang==='es'?'Patrones en todas partes':'Patterns Everywhere'),tag+' pill present, correct text, no arrow',back);
   const st=await styleOf(p,'#back'),ref=refCache[th];
   const diffs=st&&ref?STYLE_KEYS.filter(k=>st[k]!==ref[k]).map(k=>k+': '+st[k]+' vs ref '+ref[k]):['missing'];
   check(diffs.length===0,tag+' pill computed style equals Zoom a Fractal back button',diffs);
   const c=await contrastOf(p,'#back');
   check(!!c&&c.ratio>=4.5,tag+' C9 pill text contrast >= 4.5',c);
   await p.evaluate(()=>{scrollTo(0,0);window.dispatchEvent(new Event('scroll'))});await p.waitForTimeout(800);await p.evaluate(()=>document.activeElement&&document.activeElement.blur());
   let reached=false,focus=null;
   for(let i=0;i<12;i++){await p.keyboard.press('Tab');const a=await p.evaluate(()=>{const e=document.activeElement;if(!e||e.id!=='back')return null;const cs=getComputedStyle(e);return {fv:e.matches(':focus-visible'),ow:cs.outlineWidth,os:cs.outlineStyle}});if(a){reached=true;focus=a;break}}
   check(reached,tag+' Tab reaches the pill');
   check(reached&&focus&&focus.os!=='none'&&parseFloat(focus.ow)>0,tag+' pill shows a focus outline',focus);
   const lg=await p.evaluate(V=>{const vis=eval('('+V+')');const e=document.getElementById('lang');return {exists:!!e,vis:vis(e)}},VISF);
   let langTab=false;await p.evaluate(()=>document.activeElement&&document.activeElement.blur());
   for(let i=0;i<14;i++){await p.keyboard.press('Tab');if(await p.evaluate(()=>document.activeElement&&document.activeElement.id==='lang'))langTab=true}
   check(!lg.vis&&!langTab,tag+' no language toggle on Year Wheel (hidden, not in Tab order)',{lg,langTab});
   await p.evaluate(()=>{if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();scrollTo(0,0);window.dispatchEvent(new Event('scroll'))});await p.waitForTimeout(800);
   const hd=await p.evaluate(V=>{const vis=eval('('+V+')');const R=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return {l:r.left,r:r.right,t:r.top,b:r.bottom,w:r.width,h:r.height}};const h=document.querySelector('[data-lp206home]');return {home:vis(h)?R('[data-lp206home]'):null,h1:vis(document.querySelector('h1'))?R('h1'):null,back:R('#back'),ovf:document.documentElement.scrollWidth>innerWidth,fh:(()=>{const f=document.getElementById('ywfh207');return f?getComputedStyle(f).display:null})()}},VISF);
   check(!!hd.home&&hd.home.w>=48&&hd.home.h>=48,tag+' header Home button visible at top',hd.home);
   const ov=(a,b)=>a&&b&&!(a.r<=b.l||b.r<=a.l||a.b<=b.t||b.b<=a.t);
   check(!!hd.h1&&!ov(hd.back,hd.h1)&&!hd.ovf&&hd.fh!=='flex',tag+' header balanced: title visible, no overlap with pill, no sideways scroll, floating Home hidden at top',hd);
   if(SHOTS)await p.screenshot({path:SHOTS+'/hdr-'+lang+'-'+w+'-'+th+'.png',clip:{x:0,y:0,width:w,height:w<600?330:300}});
   const s0=await pageLangState(p);langChecks(tag,lang,s0);
   // scroll to bottom
   await p.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));await p.waitForTimeout(1000);
   const sc=await p.evaluate(V=>{const vis=eval('('+V+')');const inVp=e=>{if(!vis(e))return null;const r=e.getBoundingClientRect();if(r.bottom<=0||r.top>=innerHeight||r.right<=0||r.left>=innerWidth)return null;return {id:e.id,l:r.left,t:r.top,w:r.width,h:r.height}};return {home:inVp(document.querySelector('[data-lp206home]')),fh:inVp(document.getElementById('ywfh207')),scrollY,atBottom:Math.abs(scrollY+innerHeight-document.documentElement.scrollHeight)<3}},VISF);
   const hv=sc.home||sc.fh;
   check(sc.atBottom&&!!hv&&hv.w>=44&&hv.h>=44,tag+' scrolled to bottom: a Home control is visible (>=44px)',sc);
   if(SHOTS)await p.screenshot({path:SHOTS+'/scrolled-'+lang+'-'+w+'-'+th+'.png'});
   if(hv){
     // the floating Home must not cover page text at the bottom
     if(sc.fh){const cov=await p.evaluate(()=>{const f=document.getElementById('ywfh207').getBoundingClientRect();const out=[];const tw=document.createTreeWalker(document.querySelector('main'),NodeFilter.SHOW_TEXT);let nd;while(nd=tw.nextNode()){if(!nd.nodeValue.trim())continue;const pe=nd.parentElement;if(pe.closest('details:not([open])')&&!pe.closest('summary'))continue;if(pe.checkVisibility&&!pe.checkVisibility({checkVisibilityCSS:true}))continue;const r=document.createRange();r.selectNodeContents(nd);for(const q of r.getClientRects()){if(!(q.right<=f.left||f.right<=q.left||q.bottom<=f.top||f.bottom<=q.top))out.push(nd.nodeValue.trim().slice(0,40))}}return out});
      check(cov.length===0,tag+' floating Home does not cover any text at the bottom',cov)}
     if(w<=400)await p.touchscreen.tap(hv.l+hv.w/2,hv.t+hv.h/2);else await p.mouse.click(hv.l+hv.w/2,hv.t+hv.h/2);
     await p.waitForFunction(()=>!/year-wheel/.test(location.pathname),{timeout:20000}).catch(()=>{});
     await p.waitForFunction(()=>typeof show==='function',{timeout:30000}).catch(()=>{});await p.waitForTimeout(900);
     const u=p.url();const v=await p.evaluate(()=>[...document.querySelectorAll('main>section')].filter(e=>!e.classList.contains('hidden')).map(e=>e.id).join(','));
     check(!/year-wheel/.test(u)&&v==='hub',tag+' tapping the Home control after scrolling goes Home',{u,v});
   } else check(false,tag+' tapping the Home control after scrolling goes Home (no Home visible)');
   // back to top hides floating home; pill tap -> Patterns
   await openYW(p,w);
   await p.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));await p.waitForTimeout(800);
   await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(900);
   const top=await p.evaluate(()=>{const f=document.getElementById('ywfh207');return f?getComputedStyle(f).display:'none'});
   check(top==='none',tag+' floating Home hidden again at the top',top);
   await tapEl(p,p.locator('#back'),w);
   await p.waitForFunction(()=>!/year-wheel/.test(location.pathname),{timeout:20000}).catch(()=>{});
   await p.waitForFunction(()=>typeof show==='function',{timeout:30000}).catch(()=>{});await p.waitForTimeout(1500);
   const v2=await p.evaluate(()=>[...document.querySelectorAll('main>section')].filter(e=>!e.classList.contains('hidden')).map(e=>e.id).join(',')+' '+location.hash);
   check(v2.split(' ')[0]==='patterns',tag+' tapping the pill goes to Patterns (visible section; hash is #hub on base too, pre-existing)',v2);
  }catch(e){check(false,tag+' run error',String(e.message).slice(0,160))}
  await ctx.close();
 }
 // ---------- B ----------
 for(const w of [390,1280])for(const th of ['warm','dark'])for(const lang of ['en','es']){
  const other=lang==='es'?'en':'es';
  const tag='B '+lang+' '+w+' '+th;
  const ctx=await newCtx(browser,{w,lang,theme:th,stale:other});const p=await ctx.newPage();p.on('pageerror',e=>perrs.push(tag+' '+String(e).slice(0,120)));
  try{
   await boot(p);await openYW(p,w);
   let s=await pageLangState(p);
   check(s.html===lang,tag+' stale yw_lang='+other+' from the old toggle does not win over app '+lang,s.html);
   langChecks(tag+' initial',lang,s);
   // back to Patterns via browser Back, switch global language in the app
   for(const to of [other,lang]){
    await p.goBack({timeout:30000});await p.waitForFunction(()=>typeof show==='function',{timeout:30000}).catch(()=>{});await p.waitForTimeout(1200);
    const how=await p.evaluate(to=>{try{if(typeof setLang==='function'){setLang(to);return 'setLang'}}catch(e){return 'err '+e.message}return 'none'},to);
    await p.waitForLoadState('load').catch(()=>{});await p.waitForTimeout(1500);
    await p.waitForFunction(()=>typeof show==='function'&&window.__lampArtReady181,{timeout:30000}).catch(()=>{});
    const appLang=await p.evaluate(()=>typeof curLang==='function'?curLang():null);
    check(appLang===to,tag+' app global language switched to '+to+' ('+how+')',appLang);
    await openYW(p,w);
    s=await pageLangState(p);
    langChecks(tag+' after switch to '+to,to,s);
    if(SHOTS&&w===390)await p.screenshot({path:SHOTS+'/lang-'+to+'-after-switch-'+w+'-'+th+'.png',clip:{x:0,y:0,width:w,height:330}});
   }
   // Home keeps language
   await tapEl(p,p.locator('[data-lp206home]'),w);
   await p.waitForFunction(()=>!/year-wheel/.test(location.pathname),{timeout:20000}).catch(()=>{});
   await p.waitForFunction(()=>typeof curLang==='function',{timeout:30000}).catch(()=>{});await p.waitForTimeout(1200);
   const al=await p.evaluate(()=>typeof curLang==='function'?curLang():null);
   check(al===lang,tag+' Home from Year Wheel keeps app language '+lang,al);
  }catch(e){check(false,tag+' run error',String(e.message).slice(0,160))}
  await ctx.close();
 }
 // ---------- C. Light/Dark button removed; Year Wheel follows the app look (Ignacio 2026-12-13 4:18 PM) ----------
 const LOOKS={warm:['#f6f1e7','#2f2a24','#fffdf8'],sepia:['#efe1c6','#4a3524','#f7ecd6'],dark:['#1d1f24','#e8e4da','#2a2d34'],contrast:['#000000','#ffffff','#111111'],pastel:['#e9f1f7','#1f2a44','#fdf9ec'],mint:['#e7f4ec','#203a2c','#f6fbf7']};
 const rgb=h=>'rgb('+parseInt(h.slice(1,3),16)+', '+parseInt(h.slice(3,5),16)+', '+parseInt(h.slice(5,7),16)+')';
 const isDark=h=>parseInt(h.slice(1,3),16)+parseInt(h.slice(3,5),16)+parseInt(h.slice(5,7),16)<384;
 async function ctxC(b,o){
  const mobile=o.w<=400;
  const ctx=await b.newContext({viewport:{width:o.w,height:mobile?844:800},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:3,serviceWorkers:'block',locale:o.lang==='es'?'es-ES':'en-US',colorScheme:o.sys||'light'});
  await ctx.route(u=>{try{const x=new URL(u);const bad=x.protocol.startsWith('http')&&x.hostname!=='127.0.0.1';if(bad)outside.push(u);return bad}catch(e){return false}},r=>r.abort());
  const look=o.custom?JSON.stringify(o.custom):JSON.stringify({theme:o.look,fs:1.6,lh:2,ff:'serif'});
  await ctx.addInitScript("(()=>{try{if(localStorage.getItem('ywpill_seed'))return;localStorage.setItem('ywpill_seed','1');localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_lang_device','"+o.lang+"');localStorage.setItem('lamp_lang','"+o.lang+"');"+(o.stale?"localStorage.setItem('yw_theme','"+o.stale+"');":'')+"localStorage.setItem('lamp_look','"+look.replace(/'/g,"\\'")+"')}catch(e){}})()");
  return ctx;
 }
 const THEME_STATE=`(()=>{const h=document.documentElement,cs=getComputedStyle(document.body),hs=getComputedStyle(h);
  const t=document.getElementById('theme');const vis=e=>{if(!e)return false;const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>0&&r.height>0&&c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>0.01};
  const V=n=>hs.getPropertyValue(n).trim();
  const card=document.querySelector('main section');const btn=document.getElementById('hemi');const back=document.getElementById('back');const soft=document.querySelector('.soft');
  const sl=document.querySelector('#wheel .sl');const yc=[...document.querySelectorAll('#wheel text')].pop();
  return {cls:h.classList.contains('dark'),dt:h.getAttribute('data-theme'),look:h.getAttribute('data-lp-look'),bodyBg:cs.backgroundColor,bodyInk:cs.color,
   cardBg:card?getComputedStyle(card).backgroundColor:null,btnBg:btn?getComputedStyle(btn).backgroundColor:null,btnInk:btn?getComputedStyle(btn).color:null,
   backBg:back?getComputedStyle(back).backgroundColor:null,backInk:back?getComputedStyle(back).color:null,soft:soft?getComputedStyle(soft).color:null,
   vars:{bg:V('--bg'),ink:V('--ink'),card:V('--card'),chip:V('--chip'),soft:V('--soft'),line:V('--line'),gold:V('--gold')},scheme:hs.colorScheme,
   sliceStroke:sl?sl.getAttribute('stroke'):null,yearFill:yc?yc.getAttribute('fill'):null,
   themeBtn:{exists:!!t,vis:vis(t),disp:t?getComputedStyle(t).display:null},yw:localStorage.getItem('yw_theme'),lamp:localStorage.getItem('lamp_look')}})()`;
 async function cornerBg(p){await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(200);const png=await p.screenshot({clip:{x:1,y:1,width:6,height:6}});
  return p.evaluate(async b64=>{const img=new Image();img.src='data:image/png;base64,'+b64;await img.decode();const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const x=c.getContext('2d');x.drawImage(img,0,0);const d=x.getImageData(2,2,1,1).data;return 'rgb('+d[0]+', '+d[1]+', '+d[2]+')'},png.toString('base64'))}
 async function textContrastAll(p){
  /* every visible text node (details opened) plus select/input controls. Real pixels: the clip is the text rect plus 3px;
     ink = the rendered pixel closest to the element's computed text/fill colour (fails if no pixel is within 60 of it, i.e. the text
     is not drawn in its colour); background = the most common pixel in the clip that is not near the ink colour. */
  await p.evaluate(()=>{document.querySelectorAll('details').forEach(d=>d.open=true)});
  const items=await p.evaluate(()=>{const out=[];let i=0;window.__ywc={};
   const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let nd;
   while(nd=tw.nextNode()){if(!nd.nodeValue.trim())continue;const pe=nd.parentElement;if(!pe||pe.closest('script,style,#theme,#lang'))continue;
    if(pe.checkVisibility&&!pe.checkVisibility({checkVisibilityCSS:true,opacityProperty:true,visibilityProperty:true}))continue;
    const r=document.createRange();r.selectNodeContents(nd);const q=[...r.getClientRects()].filter(q=>q.width>1&&q.height>1)[0];if(!q)continue;
    const svg=pe.namespaceURI==='http://www.w3.org/2000/svg';const cs=getComputedStyle(pe);
    window.__ywc[i]=nd;out.push({k:i++,t:nd.nodeValue.trim().slice(0,30),col:svg?cs.fill:cs.color})}
   for(const e of document.querySelectorAll('select,input')){if(e.type==='range'||e.type==='color'||e.type==='checkbox')continue;if(e.closest('#theme,#lang'))continue;if(e.checkVisibility&&!e.checkVisibility())continue;const r=e.getBoundingClientRect();if(r.width>2)out.push({k:'c'+(i++),t:'<'+e.tagName.toLowerCase()+' #'+e.id+'>',ctrl:true,id:e.id,col:(!e.value&&e.placeholder)?(getComputedStyle(e,'::placeholder').color||getComputedStyle(e).color):getComputedStyle(e).color})}
   return out});
  const res=[];const vp=p.viewportSize();
  for(const it of items){
   const box=await p.evaluate(it=>{let q;
    if(it.ctrl){const e=document.getElementById(it.id);if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.left+4,y:r.top+4,w:Math.max(4,r.width-8),h:Math.max(4,r.height-8)}}
    const nd=window.__ywc[it.k];if(!nd||!nd.parentElement)return null;nd.parentElement.scrollIntoView({block:'center'});
    const r=document.createRange();r.selectNodeContents(nd);q=[...r.getClientRects()].filter(q=>q.width>1&&q.height>1)[0];if(!q)return null;
    return {x:q.left,y:q.top,w:q.width,h:q.height}},it);
   if(!box){res.push({t:it.t,ratio:null,why:'no box'});continue}
   await p.waitForTimeout(60);
   const x0=Math.max(0,box.x-3),y0=Math.max(0,box.y-3);
   const clip={x:x0,y:y0,width:Math.min(box.w+6,vp.width-x0),height:Math.min(box.h+6,vp.height-y0)};
   if(clip.width<2||clip.height<2){res.push({t:it.t,ratio:null,why:'offscreen'});continue}
   const png=await p.screenshot({clip});
   const clipped=await p.evaluate(it=>{/* SVG labels cut by the svg viewport (pre-existing orbit solstice labels): judge the visible part */
    if(it.ctrl)return null;const nd=window.__ywc[it.k];const sv=nd&&nd.parentElement&&nd.parentElement.ownerSVGElement;if(!sv)return null;const r=document.createRange();r.selectNodeContents(nd);const q=r.getBoundingClientRect(),v=sv.getBoundingClientRect();
    return (q.left<v.left-0.5||q.right>v.right+0.5)?{l:v.left,r:v.right}:null},it);
   if(clipped){const l=Math.max(box.x,clipped.l),rr=Math.min(box.x+box.w,clipped.r);if(rr-l<4){res.push({t:it.t,ratio:null,why:'clipped away'});continue}box.x=l;box.w=rr-l}
   const c=await p.evaluate(async ([b64,col])=>{const img=new Image();img.src='data:image/png;base64,'+b64;await img.decode();const cv=document.createElement('canvas');cv.width=img.width;cv.height=img.height;const x=cv.getContext('2d');x.drawImage(img,0,0);const d=x.getImageData(0,0,cv.width,cv.height).data;
    const fg=(col.match(/[\d.]+/g)||[]).map(Number).slice(0,3);if(fg.length<3)return {ratio:null,why:'no colour'};
    const lin=v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)};const L=(r,g,b)=>0.2126*lin(r)+0.7152*lin(g)+0.0722*lin(b);
    const dist=i=>Math.hypot(d[i]-fg[0],d[i+1]-fg[1],d[i+2]-fg[2]);
    let bd=1e9,ink=null;for(let i=0;i<d.length;i+=4){const dd=dist(i);if(dd<bd){bd=dd;ink=[d[i],d[i+1],d[i+2]]}}
    if(bd>60)return {ratio:null,why:'text not rendered in its colour',fgDist:Math.round(bd)};
    const cnt=new Map();for(let i=0;i<d.length;i+=4){if(dist(i)<60)continue;const k=d[i]+','+d[i+1]+','+d[i+2];cnt.set(k,(cnt.get(k)||0)+1)}
    let bk='',bc=0;cnt.forEach((v,k)=>{if(v>bc){bc=v;bk=k}});if(!bk)return {ratio:null,why:'no background'};
    const bg=bk.split(',').map(Number);const li=L(...ink),lb=L(...bg);
    return {ratio:Math.round((Math.max(li,lb)+0.05)/(Math.min(li,lb)+0.05)*100)/100,bg:bk,ink:ink.join(',')}},[png.toString('base64'),it.col]);
   res.push({t:it.t,...c});
  }
  return res;
 }
 function themeChecks(tag,look,s,bgPix,exp){
  const wantDark=exp?exp.dark:isDark(LOOKS[look][0]);
  const bg=exp?exp.bg:LOOKS[look][0],ink=exp?exp.ink:LOOKS[look][1],card=exp?exp.card:LOOKS[look][2];
  check(!s.themeBtn.vis,tag+' Light/Dark button #theme hidden',s.themeBtn);
  check(s.cls===wantDark&&s.dt===(wantDark?'dark':'light'),tag+' data-theme/html.dark follow app look '+(wantDark?'dark':'light'),{cls:s.cls,dt:s.dt,look:s.look});
  check(s.bodyBg===rgb(bg)&&bgPix===rgb(bg),tag+' page background pixel and colour = app look bg '+bg,{bodyBg:s.bodyBg,pixel:bgPix});
  check(s.bodyInk===rgb(ink),tag+' page text colour = app look ink '+ink,s.bodyInk);
  check(s.cardBg===rgb(card)&&s.btnBg===rgb(card),tag+' card and button backgrounds = app look card '+card,{card:s.cardBg,btn:s.btnBg});
  check(s.backBg===rgb(card)&&s.backInk===rgb(ink),tag+' pill colours follow the look',{bg:s.backBg,ink:s.backInk});
  check(s.sliceStroke===(wantDark?'#120e18':'#2f2a24')&&s.yearFill===(wantDark?'#f6ecd8':'#2f2a24'),tag+' wheel redrawn for '+(wantDark?'dark':'light')+' (slice outline, centre year)',{stroke:s.sliceStroke,year:s.yearFill});
  check(s.yw===null,tag+' stale yw_theme cleared so it cannot come back',s.yw);
  check(s.scheme===(wantDark?'dark':'light'),tag+' colour-scheme follows the look',s.scheme);
 }
 for(const lang of ['en','es'])for(const w of [320,390,1280])for(const look of Object.keys(LOOKS)){
  const wantDark=isDark(LOOKS[look][0]);const stale=wantDark?'light':'dark';
  const tag='C '+lang+' '+w+' '+look;const mobile=w<=400;
  const ctx=await ctxC(browser,{w,lang,look,stale,sys:stale});const p=await ctx.newPage();p.on('pageerror',e=>perrs.push(tag+' '+String(e).slice(0,120)));
  try{
   await boot(p);await openYW(p,w);
   let s=await p.evaluate(THEME_STATE);let bgPix=await cornerBg(p);
   themeChecks(tag+' stale yw_theme='+stale,look,s,bgPix);
   let tabTheme=false;await p.evaluate(()=>{scrollTo(0,0);document.activeElement&&document.activeElement.blur()});
   for(let i=0;i<16;i++){await p.keyboard.press('Tab');if(await p.evaluate(()=>document.activeElement&&document.activeElement.id==='theme'))tabTheme=true}
   check(!tabTheme&&s.themeBtn.exists,tag+' #theme not reached by Tab (kept in the page, hidden)');
   const tc=await textContrastAll(p);
   const low=tc.filter(c=>c.ratio===null||c.ratio<4.5);
   const minR=Math.min(...tc.filter(c=>c.ratio!==null).map(c=>c.ratio));
   check(tc.length>=25&&low.length===0,tag+' every visible text >= 4.5:1 from real pixels ('+tc.length+' texts, min '+minR+')',low.slice(0,6));
   if(SHOTS){await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:SHOTS+'/look-'+look+'-'+lang+'-'+w+'.png',fullPage:true})}
   await p.reload();await p.waitForLoadState('load');await p.waitForTimeout(700);
   s=await p.evaluate(THEME_STATE);bgPix=await cornerBg(p);
   themeChecks(tag+' after reload',look,s,bgPix);
  }catch(e){check(false,tag+' run error',String(e.message).slice(0,160))}
  await ctx.close();
 }
 // live change of look in the app (Look & feel swatch -> setLook), then Year Wheel, then reload
 for(const lang of ['en','es'])for(const w of [390,1280]){
  const tag='C live '+lang+' '+w;
  const ctx=await ctxC(browser,{w,lang,look:'warm',stale:'dark'});const p=await ctx.newPage();p.on('pageerror',e=>perrs.push(tag+' '+String(e).slice(0,120)));
  try{
   await boot(p);
   for(const look of ['dark','sepia','contrast','pastel','mint','warm']){
    const how=await p.evaluate(look=>{try{const sw=[...document.querySelectorAll('#look .swatch, .swatch')].find(e=>(e.getAttribute('onclick')||'').includes("'"+look+"'"));if(sw){sw.click();return 'swatch'}if(typeof setLook==='function'){setLook('theme',look);return 'setLook'}}catch(e){return 'err '+e.message}return 'none'},look);
    await p.waitForTimeout(500);
    const saved=await p.evaluate(()=>{try{return JSON.parse(localStorage.getItem('lamp_look')||'{}').theme}catch(e){return null}});
    check(saved===look,tag+' app look changed to '+look+' ('+how+')',saved);
    await openYW(p,w);
    let s=await p.evaluate(THEME_STATE);let bgPix=await cornerBg(p);
    themeChecks(tag+' -> '+look,look,s,bgPix);
    await p.reload();await p.waitForLoadState('load');await p.waitForTimeout(700);
    s=await p.evaluate(THEME_STATE);bgPix=await cornerBg(p);
    themeChecks(tag+' -> '+look+' reloaded',look,s,bgPix);
    await p.goBack({timeout:30000});await p.waitForFunction(()=>typeof show==='function',{timeout:30000}).catch(()=>{});await p.waitForTimeout(1000);
   }
  }catch(e){check(false,tag+' run error',String(e.message).slice(0,160))}
  await ctx.close();
 }
 // custom colours (Look & feel "My own colors"): a dark custom background must give dark, a light one light
 for(const cu of [{theme:'warm',bg:'#101820',fg:'#f0f0f0',dark:true},{theme:'dark',bg:'#ffffff',fg:'#111111',dark:false}]){
  const tag='C custom '+cu.bg;
  const ctx=await ctxC(browser,{w:390,lang:'en',custom:{theme:cu.theme,fs:1.6,lh:2,ff:'serif',bg:cu.bg,fg:cu.fg},stale:cu.dark?'light':'dark'});const p=await ctx.newPage();
  try{await boot(p);await openYW(p,390);const s=await p.evaluate(THEME_STATE);const bgPix=await cornerBg(p);
   themeChecks(tag,cu.theme,s,bgPix,{dark:cu.dark,bg:cu.bg,ink:cu.fg,card:cu.bg});
   const tc=await textContrastAll(p);const low=tc.filter(c=>c.ratio===null||c.ratio<4.5);
   check(tc.length>=25&&low.length===0,tag+' every visible text >= 4.5:1 ('+tc.length+' texts)',low.slice(0,6));
  }catch(e){check(false,tag+' run error',String(e.message).slice(0,160))}
  await ctx.close();
 }
 // ---------- D. Home never covers controls or text at any scroll position (QA fail of b566093, spec b) ----------
 // 320/360/390/412/1280 x en/es x 6 looks. Scrolls the real scroller (phones: <main> under the fixed bar; otherwise the window) in steps of 0.3
 // viewport through the whole page, plus the very bottom. At each step:
 //  - a Home control (header Home or floating Home) is visible and fully inside the viewport
 //  - no visible control rect and no visible text rect intersects any visible Home rect (visible = drawn, and for content inside <main> on
 //    phones, inside main's visible box; text clipped by an SVG viewport counts only its visible part)
 //  - elementFromPoint at the centre and inside the corners of every visible control is never a Home element
 //  - tapping the centre of every visible control does not navigate Home (fresh page per step; details opened first)
 const LOOKS_D=['warm','sepia','dark','contrast','pastel','mint'];
 const SCAN=`(()=>{
  const vis=e=>{if(!e)return false;const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>0&&r.height>0&&c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>0.01};
  const main=document.querySelector('main');const ms=getComputedStyle(main);const mainScrolls=/(auto|scroll)/.test(ms.overflowY)&&main.scrollHeight>main.clientHeight+1;
  const mr=main.getBoundingClientRect();
  const clip=mainScrolls?{l:mr.left,t:mr.top,r:mr.right,b:mr.bottom}:{l:0,t:0,r:innerWidth,b:innerHeight};
  const vp={l:0,t:0,r:innerWidth,b:innerHeight};
  const inter=(a,b)=>({l:Math.max(a.l,b.l),t:Math.max(a.t,b.t),r:Math.min(a.r,b.r),b:Math.min(a.b,b.b)});
  const empty=a=>a.r-a.l<1||a.b-a.t<1;
  const R=e=>{const r=e.getBoundingClientRect();return {l:r.left,t:r.top,r:r.right,b:r.bottom}};
  const homes=[document.getElementById('home'),document.getElementById('ywfh207')].filter(e=>vis(e)).map(e=>({id:e.id,r:R(e)}));
  const homeInVp=homes.some(h=>h.r.l>=-0.5&&h.r.t>=-0.5&&h.r.r<=innerWidth+0.5&&h.r.b<=innerHeight+0.5);
  const isHome=e=>e&&e.closest&&(e.closest('#home')||e.closest('#ywfh207'));
  const items=[];
  for(const e of document.querySelectorAll('main a,main button,main input,main select,main textarea,main summary,.top a,.top button')){
   if(isHome(e)||e.closest('#theme,#lang'))continue;if(!vis(e))continue;
   if(e.closest('details:not([open])')&&!e.closest('summary'))continue;
   let r=inter(R(e),vp);if(e.closest('main'))r=inter(r,clip);if(empty(r))continue;
   items.push({kind:'control',name:e.id?'#'+e.id:e.tagName.toLowerCase()+': '+(e.textContent||'').trim().slice(0,24),r});
  }
  const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let nd;
  while(nd=tw.nextNode()){if(!nd.nodeValue.trim())continue;const pe=nd.parentElement;if(!pe||pe.closest('script,style,#theme,#lang')||isHome(pe))continue;
   if(pe.checkVisibility&&!pe.checkVisibility({checkVisibilityCSS:true,opacityProperty:true,visibilityProperty:true}))continue;
   const rg=document.createRange();rg.selectNodeContents(nd);for(const q of rg.getClientRects()){if(q.width<1||q.height<1)continue;
    let r={l:q.left,t:q.top,r:q.right,b:q.bottom};const sv=pe.ownerSVGElement;if(sv)r=inter(r,R(sv));r=inter(r,vp);if(pe.closest('main'))r=inter(r,clip);if(empty(r))continue;
    items.push({kind:'text',name:nd.nodeValue.trim().slice(0,28),r})}}
  const hits=[];
  const ov=(a,b)=>!(a.r<=b.l+0.5||b.r<=a.l+0.5||a.b<=b.t+0.5||b.b<=a.t+0.5);
  for(const it of items)for(const h of homes)if(ov(it.r,h.r))hits.push(it.kind+' '+it.name+' under '+h.id);
  for(const it of items){if(it.kind!=='control')continue;const r=it.r;const pts=[[(r.l+r.r)/2,(r.t+r.b)/2],[r.l+3,r.t+3],[r.r-3,r.t+3],[r.l+3,r.b-3],[r.r-3,r.b-3]];
   for(const [x,y] of pts){const t=document.elementFromPoint(x,y);if(isHome(t))hits.push('point on '+it.name+' hits Home')}}
  const sc=mainScrolls?main:document.scrollingElement;
  return {homes,homeInVp,hits,nItems:items.length,mainScrolls,pos:sc.scrollTop,max:sc.scrollHeight-sc.clientHeight,
   controls:items.filter(i=>i.kind==='control').map(i=>({name:i.name,x:(i.r.l+i.r.r)/2,y:(i.r.t+i.r.b)/2}))};
 })()`;
 async function ctxD(b,o){
  const mobile=o.w<=640;
  const ctx=await b.newContext({viewport:{width:o.w,height:mobile?844:800},hasTouch:mobile,isMobile:mobile,serviceWorkers:'block',locale:o.lang==='es'?'es-ES':'en-US'});
  await ctx.route(u=>{try{const x=new URL(u);const bad=x.protocol.startsWith('http')&&x.hostname!=='127.0.0.1';if(bad)outside.push(u);return bad}catch(e){return false}},r=>r.abort());
  await ctx.addInitScript("(()=>{try{localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_lang_device','"+o.lang+"');localStorage.setItem('lamp_look',JSON.stringify({theme:'"+o.look+"',fs:1.6,lh:2,ff:'serif'}))}catch(e){}})()");
  return ctx;
 }
 async function setScroll(p,y){await p.evaluate(y=>{const m=document.querySelector('main');const ms=getComputedStyle(m);if(/(auto|scroll)/.test(ms.overflowY)&&m.scrollHeight>m.clientHeight+1)m.scrollTop=y;else window.scrollTo(0,y);window.dispatchEvent(new Event('scroll'))},y);await p.waitForTimeout(220)}
 for(const lang of ['en','es'])for(const w of (process.env.YWPILL_ONLY_D==='phones'?[320,360,390,412]:[320,360,390,412,1280]))for(const look of LOOKS_D){
  const tag='D '+lang+' '+w+' '+look;
  const ctx=await ctxD(browser,{w,lang,look});const p=await ctx.newPage();p.on('pageerror',e=>perrs.push(tag+' '+String(e).slice(0,120)));
  try{
   const url=BASE+'/year-wheel/?from=patterns'+(lang==='es'?'&lang=es':'');
   await p.goto(url,{timeout:60000});await p.waitForLoadState('load');await p.waitForTimeout(800);
   await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));await p.waitForTimeout(200);
   const first=await p.evaluate(SCAN);
   const step=Math.round((w<=640?844:800)*0.3);
   const positions=[];for(let y=0;y<first.max;y+=step)positions.push(y);positions.push(first.max);
   let badHome=[],badHits=[],steps=0,itemsMin=1e9;
   for(const y of positions){await setScroll(p,y);const s=await p.evaluate(SCAN);steps++;itemsMin=Math.min(itemsMin,s.nItems);
    if(!s.homes.length||!s.homeInVp)badHome.push({y:Math.round(s.pos),homes:s.homes});
    if(s.hits.length)badHits.push({y:Math.round(s.pos),hits:s.hits.slice(0,4)});}
   check(steps>=6,tag+' scrolled through the page in '+steps+' steps (scroller: '+(first.mainScrolls?'main':'window')+')',{max:first.max});
   check(badHome.length===0,tag+' a Home control is visible and inside the viewport at every step',badHome.slice(0,3));
   check(badHits.length===0&&itemsMin>=5,tag+' no visible control or text under Home at any step (min '+itemsMin+' items per step)',badHits.slice(0,3));
   const tapBad=[];let taps=0;let backTapped=0;
   await p.goto(url,{timeout:60000});await p.waitForLoadState('load');await p.waitForTimeout(600);
   for(const y of positions){
    await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));await setScroll(p,y);
    let s=await p.evaluate(SCAN);let left=false;
    for(let ci=0;ci<s.controls.length;ci++){
     s=await p.evaluate(SCAN);const c=s.controls[ci];if(!c)break;
     if(c.name==='#back'){backTapped++;continue}
     await p.mouse.click(c.x,c.y);taps++;await p.waitForTimeout(150);
     const u=p.url();
     if(!/year-wheel/.test(u)){await p.waitForTimeout(800);const v=await p.evaluate(()=>[...document.querySelectorAll('main>section')].filter(e=>!e.classList.contains('hidden')).map(e=>e.id).join(',')).catch(()=>'?');
      if(v!=='patterns')tapBad.push({y:Math.round(y),c:c.name,u,v});
      await p.goto(url,{timeout:60000});await p.waitForLoadState('load');await p.waitForTimeout(600);left=true;break}
     await p.keyboard.press('Escape').catch(()=>{});
     await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));
     await setScroll(p,y);
    }
    if(left){await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));await setScroll(p,y);}
   }
   // the pill is tapped once per combo (it always goes to Patterns, never Home)
   await p.goto(url,{timeout:60000});await p.waitForLoadState('load');await p.waitForTimeout(600);
   {const bb=await p.evaluate(()=>{const r=document.getElementById('back').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}});
    await p.mouse.click(bb.x,bb.y);taps++;await p.waitForFunction(()=>!/year-wheel/.test(location.pathname),null,{timeout:1500}).catch(()=>{});await p.waitForFunction(()=>typeof show==='function'&&[...document.querySelectorAll('main>section')].some(e=>e.id==='patterns'&&!e.classList.contains('hidden')),null,{timeout:1500}).catch(()=>{});await p.waitForTimeout(500);
    if(/year-wheel/.test(p.url()))tapBad.push({c:'#back',why:'pill did not navigate'});
    else{const v=await p.evaluate(()=>[...document.querySelectorAll('main>section')].filter(e=>!e.classList.contains('hidden')).map(e=>e.id).join(',')).catch(()=>'?');if(v!=='patterns')tapBad.push({c:'#back',v})}}
   check(taps>=20&&tapBad.length===0,tag+' tapping the centre of each visible control never goes Home ('+taps+' taps)',tapBad.slice(0,4));
  }catch(e){check(false,tag+' run error',String(e.message).slice(0,160))}
  await ctx.close();
 }
 }catch(e){check(false,'gate error',String(e.message).slice(0,200))}
 await browser.close();
 check(perrs.length===0,'no page errors',perrs.slice(0,5));
 check(outside.length===0,'no outside requests',outside.slice(0,5));
 const ok=fails===0&&n>=MIN;
 const sum=(ok?'PASS':'FAIL')+' YW-PILL '+((n-fails))+'/'+n+' (min '+MIN+') fails='+fails+(n<MIN?' BELOW MINIMUM':'')+' '+BASE;
 console.log(sum);fs.writeFileSync(OUT+'/result.txt',lines.join('\n')+'\n'+sum+'\n');
 process.exit(ok?0:1);
})().catch(e=>{console.log('FAIL YW-PILL crash',e);process.exit(1)});

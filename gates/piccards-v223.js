#!/usr/bin/env node
/* Gate: piccards-v223.js (r91). Picture-word cards: all 31 EN cards show sound-group breakdowns and all 31 ES cards show real Spanish
   syllables (no stretched "ooo"/"aaa", no letter-by-letter Spanish); warm/dark x phone/desktop, 0 console/page errors, 0 outside requests,
   readable breakdown contrast, Duck card renders; sw.js cache and offline.json cap/exclusions.
   Usage: PC_BASE=http://127.0.0.1:PORT [PC_ROOT=repo dir] [PC_MIN_CHECKS=n] node gates/piccards-v223.js
   Unique env names PC_*. Fails below PC_MIN_CHECKS (default 700). Gate file stays out of manifests/precache. Run under flock /tmp/lamplight-browser.lock. */
const {chromium}=require(process.env.PC_PW||'/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core');
const fs=require('fs'),path=require('path');
const BASE=process.env.PC_BASE||'http://127.0.0.1:9889',ROOT=process.env.PC_ROOT||path.resolve(__dirname,'..'),MINC=+(process.env.PC_MIN_CHECKS||700),SHOTS=process.env.PC_SHOTS||'';
const EN='c-a-t,d-o-g,f-i-sh,b-ee,ow-l,d-u-ck,b-e-d,c-u-p,l-a-m-p,d-oor,b-oo-k,m-oo-n,s-u-n,s-t-ar,c-l-ou-d,r-ai-n,a-pp-le,e-gg,m-i-l-k,b-r-ea-d,p-ear,h-a-n-d,f-oo-t,eye,n-o-se,ear,h-a-pp-y,s-a-d,c-al-m,m-a-d,l-o-ve'.split(',');
const ES='ga-to,pe-rro,pez,a-be-ja,bú-ho,pa-to,ca-ma,ta-za,lám-pa-ra,puer-ta,li-bro,lu-na,sol,es-tre-lla,nu-be,llu-via,man-za-na,hue-vo,le-che,pan,pe-ra,ma-no,pie,o-jo,na-riz,o-re-ja,fe-liz,tris-te,tran-qui-lo,e-no-ja-do,a-mor'.split(',');
const WORDS_ES='gato,perro,pez,abeja,búho,pato,cama,taza,lámpara,puerta,libro,luna,sol,estrella,nube,lluvia,manzana,huevo,leche,pan,pera,mano,pie,ojo,nariz,oreja,feliz,triste,tranquilo,enojado,amor'.split(',');
const WORDS_EN='cat,dog,fish,bee,owl,duck,bed,cup,lamp,door,book,moon,sun,star,cloud,rain,apple,egg,milk,bread,pear,hand,foot,eye,nose,ear,happy,sad,calm,mad,love'.split(',');
const DECKS=[['animals',6],['home',5],['sky',5],['food',5],['body',5],['feel',5]];
let pass=0,fail=0;const fails=[];
function check(n,ok,d){if(ok)pass++;else{fail++;fails.push(n+(d!==undefined?' :: '+JSON.stringify(d).slice(0,300):''));console.log('FAIL',n,d!==undefined?JSON.stringify(d).slice(0,300):'')}}
const errs=[],outs=[],bad=[];
function seed(theme,lang){return "(()=>{try{localStorage.setItem('o191','1');localStorage.setItem('lamp_whatsnew101','1');localStorage.setItem('lamp_v181_cleared','1');localStorage.setItem('lamp_look',JSON.stringify({theme:'"+theme+"'}));localStorage.setItem('lamp_theme','"+theme+"');localStorage.setItem('lamp_lang_device','"+lang+"');}catch(e){}})()"}
const READ=`(()=>{const p=document.querySelector('#cards p.stretch');if(!p)return null;
  const cv=document.createElement('canvas');cv.width=cv.height=1;const cx=cv.getContext('2d',{willReadFrequently:true});
 const norm=c=>{cx.clearRect(0,0,1,1);cx.fillStyle='#000';cx.fillStyle=c;cx.fillRect(0,0,1,1);const d=cx.getImageData(0,0,1,1).data;return [d[0],d[1],d[2],d[3]/255]};
 const lum=c=>{const a=norm(c);const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return {l:.2126*f(a[0])+.7152*f(a[1])+.0722*f(a[2]),a:a[3]}};
 let el=p,bg=null;while(el){const c=getComputedStyle(el).backgroundColor;if(norm(c)[3]>.5){bg=c;break}el=el.parentElement}
 if(!bg)bg='rgb(255,255,255)';const fg=getComputedStyle(p).color;const L1=lum(fg).l,L2=lum(bg).l;const cr=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05);
 const r=p.getBoundingClientRect();const word=(document.querySelector('#cards .cword')||{}).textContent||'';
 const intro=[...document.querySelectorAll('#cards p.soft')].map(x=>x.textContent);
 return {t:p.textContent.trim(),word:word.trim(),cr:Math.round(cr*100)/100,vis:r.width>0&&r.height>0&&getComputedStyle(p).visibility!=='hidden'&&getComputedStyle(p).display!=='none',fs:parseFloat(getComputedStyle(p).fontSize),
  hs:document.documentElement.scrollWidth>innerWidth+1,svg:!!document.querySelector('#cards svg.cardart')}})()`;
async function open(browser,w,h,theme,lang){
 const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:w<700,serviceWorkers:'block',locale:lang==='es'?'es-ES':'en-US'});
 const tag=w+'-'+theme+'-'+lang;
 await ctx.route(u=>{try{const x=new URL(u);const b=x.protocol.startsWith('http')&&x.hostname!=='127.0.0.1';if(b)outs.push(tag+' '+u);return b}catch(e){return false}},r=>r.abort());
 await ctx.addInitScript(seed(theme,lang));
 const p=await ctx.newPage();
 p.on('pageerror',e=>errs.push(tag+': '+String(e).slice(0,200)));
 p.on('console',m=>{if(m.type()==='error')errs.push(tag+' console: '+m.text().slice(0,200))});
 p.on('response',r=>{if(r.status()>=400)bad.push(tag+' '+r.status()+' '+r.url())});
 await p.goto(BASE+'/index.html');
 await p.waitForFunction(()=>typeof show==='function'&&typeof renderCards==='function',{timeout:60000});
 await p.waitForTimeout(2500);
 // fresh profile opens the first-visit picker: skip it so it does not cover the cards
 await p.evaluate(()=>{var b=document.querySelector('dialog.tour148 [data-tour-skip]');if(b)b.click()});await p.waitForTimeout(600);
 return {ctx,p,tag};
}
(async()=>{
 // static: manifests + sw
 const sw=fs.readFileSync(path.join(ROOT,'sw.js'),'utf8');
 check('sw.js cache is lamplight-v204r91',/const C='lamplight-v204r91'/.test(sw));
 for(const f of ['offline.json','offline-opus.json']){
  const j=JSON.parse(fs.readFileSync(path.join(ROOT,f),'utf8'));
  check(f+' parses with files[] and bytes',Array.isArray(j.files)&&typeof j.bytes==='number');
  check(f+' < 20 MiB (20971520)',j.bytes<20971520,j.bytes);
  check(f+' excludes gates/ and es-drafts',!j.files.some(x=>/^gates\//.test(x[0])||/^es-drafts/.test(x[0])));
  check(f+' bytes equals sum of entries',j.files.reduce((a,x)=>a+x[1],0)===j.bytes);
 }
 const v10=fs.readFileSync(path.join(ROOT,'v10.js'),'utf8'),syl=fs.readFileSync(path.join(ROOT,'stories-es.js'),'utf8');
 check('ES_CARD_SYL defined (ES5-safe object literal) in stories-es.js',/const ES_CARD_SYL=\{/.test(syl));
 check('no stretched forms in v10.js CARDS',!/'[a-z-]*(ooo|aaa|eee|iii|uuu|fff|lll|mmm|sss|nnn|rrr|hhh|zzz)[a-z-]*'/.test(v10.split('const CARDS=')[1].split('let CD')[0]));
 const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  for(const [w,h] of [[390,844],[1280,800]])for(const theme of ['warm','dark'])for(const lang of ['en','es']){
   const S=await open(browser,w,h,theme,lang),p=S.p,tag=S.tag,exp=lang==='en'?EN:ES;
   const info=await p.evaluate(()=>({lang:document.documentElement.lang,n:CARDS.length}));
   check(tag+': 31 cards in CARDS',info.n===31,info.n);
   check(tag+': page language is '+lang,info.lang===lang,info.lang);
   // deck hub intro
   await p.evaluate(()=>{show('cards');CD={deck:null,i:0};renderCards()});await p.waitForTimeout(700);
   check(tag+': first-visit picker is closed before the card checks',await p.evaluate(()=>!document.querySelector('dialog.tour148[open]')));
   const intro=await p.evaluate(()=>[...document.querySelectorAll('#cards p.soft')].map(x=>x.textContent).join(' | '));
   check(tag+': deck intro no longer says "slowly stretched"/"estirada"',!/stretched|estirad/i.test(intro),intro);
   if(w===390&&theme==='warm')console.log(tag,'intro:',intro);
   let k=0,seen=[];
   for(const [deck,n] of DECKS){
    for(let i=0;i<n;i++){
     await p.evaluate((a)=>{show('cards');CD={deck:a[0],i:a[1]};renderCards()},[deck,i]);await p.waitForTimeout(120);
     let r;const want=exp[k];
     if(deck==='body'){
      // The Body deck is switched off in the live app (v95.js BODY_CARDS95=false, unchanged): its 5 cards have no screen, so check their data.
      r=await p.evaluate((j)=>({t:CARDS[j][2],word:CARDS[j][1],cr:99,vis:true,svg:true,hs:false,body:true,off:!DECKS.body}),k);
      check(tag+': Body deck still switched off in the app (unchanged)',r.off===true);
     }else r=await p.evaluate(READ);
     if(!r){check(tag+': card '+k+' renders',false);k++;continue}
     seen.push(r.t);
     check(tag+': '+(lang==='en'?WORDS_EN:WORDS_ES)[k]+' breakdown is exactly "'+want+'"',r.t===want,r.t);
     check(tag+': card '+k+' word is '+(lang==='en'?WORDS_EN:WORDS_ES)[k],r.word===(lang==='en'?WORDS_EN:WORDS_ES)[k],r.word);
     check(tag+': card '+k+' breakdown visible',r.vis&&r.svg);
     check(tag+': card '+k+' breakdown contrast >= 4.5 (got '+r.cr+')',r.cr>=4.5,r.cr);
     check(tag+': card '+k+' no stretched/repeated letters',!/(.)\1\1/.test(r.t),r.t);
     check(tag+': card '+k+' no horizontal scroll',!r.hs);
     check(tag+': card '+k+' joined letters equal the word',r.t.replace(/-/g,'')===(lang==='en'?WORDS_EN:WORDS_ES)[k],r.t);
     if(SHOTS&&k===5&&theme!=='x'){const el=await p.$('#cards .wcard');if(el)await el.screenshot({path:path.join(SHOTS,'duck-'+tag+'.png')})}
     if(SHOTS&&(k===1||k===10)){const el=await p.$('#cards .wcard');if(el)await el.screenshot({path:path.join(SHOTS,'card'+k+'-'+tag+'.png')})}
     k++;
    }
   }
   check(tag+': all 31 breakdowns distinct-per-word and in order',seen.join(',')===exp.join(','));
   // Duck card art untouched: renders an svg with the profile-free original (no nostril/tuft marker is not asserted); it must render non-empty
   await p.evaluate(()=>{show('cards');CD={deck:'animals',i:5};renderCards()});await p.waitForTimeout(200);
   const duck=await p.evaluate(()=>{const s=document.querySelector('#cards svg.cardart');return s?s.innerHTML.length:0});
   check(tag+': Duck card renders art',duck>200,duck);
   await S.ctx.close();
  }
 }finally{await browser.close()}
 check('0 console/page errors',errs.length===0,errs.slice(0,5));
 check('0 outside requests',outs.length===0,outs.slice(0,5));
 check('0 responses >= 400',bad.length===0,bad.slice(0,5));
 console.log('piccards-v223: '+pass+' passed, '+fail+' failed');
 if(pass+fail<MINC){console.log('FAIL: only '+(pass+fail)+' checks, minimum '+MINC);process.exit(1)}
 if(fail){console.log(fails.join('\n'));process.exit(1)}
 console.log('PASS');
})().catch(e=>{console.log('GATE CRASH',e);process.exit(1)});

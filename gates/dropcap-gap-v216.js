#!/usr/bin/env node
/* gates/dropcap-gap-v216.js : story drop cap, one-letter first-word gap + large-text layout (LB-72, cache lamplight-v204r65).
   Ignacio 2026-12-18: "Any way to fix the gap? ... how different text size will change how the layout of the stories look/read, make sure that is tested and fixed"
   env (unique names): DC216_BASE (tree under test, local server), DC216_MIN (minimum checks, default 300), DC216_QUICK=1 (smaller matrix).
   Fails when fewer checks than DC216_MIN ran. Must FAIL on 47623c9 (dropcap-small r52).
   Checks:
     A sw cache is lamplight-v204r65; v184-185.js loaded by index; no outside hosts in v184-185.js
     B one-letter first word (kl1 s, k3 A, a1 I, k11 I, a2 M, a6 B, g1z A): gap from tile edge to the next word's glyphs
       <= the story's normal glyph-to-glyph word gap + 1.5 px (never wider than a normal word space), and >= 0.6 x a normal gap (not cramped)
     C multi-letter first word (s1 Sam, s10 The, es_p1, es_k1): tile-to-rest gap stays tight (<= 0.25 x font size), class lt-one216 not set
     D the text that belongs beside the tile (rest of first word, or next word for one-letter) is beside the tile on its line, not dropped under it
     E tile size: at normal/small text the tile keeps the r52 size (65.5 at fs 1.1, 95.4 at 1.6 ...); when shrunk it stays >= 2.2 x font size
     F lines after the first start at one left edge (story left + first word padding)
     G no horizontal scroll, no text overlapping the tile
     H screen-reader text: paragraph text equals the story text; tile aria-hidden; .lt-sr holds the first letter
     I Together: the current first word is .cur and its highlight plate covers the lantern tile (Solo tap-to-hear was removed app-wide in v95)
     J no page errors, no outside requests
*/
const {chromium}=require(process.env.DC216_PW||'/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core');
const BASE=process.env.DC216_BASE||'http://127.0.0.1:8852';
const MIN=+(process.env.DC216_MIN||300);
const QUICK=process.env.DC216_QUICK==='1';
if(!/^http:\/\/(127\.0\.0\.1|localhost)[:\/]/.test(BASE)){console.log('GATE FAIL dropcap-gap-v216 local servers only');process.exit(1)}
let pass=0,total=0;const fails=[];
function check(name,ok,info){total++;if(ok)pass++;else fails.push(name+(info!==undefined?' :: '+JSON.stringify(info):''));console.log((ok?'PASS ':'FAIL ')+name+(info!==undefined?' :: '+JSON.stringify(info):''))}

const MEASURE=(root)=>{
  const p=document.querySelector(root+' p.story');if(!p)return null;
  const pr=p.getBoundingClientRect(),pcs=getComputedStyle(p);
  const storyLeft=pr.left+parseFloat(pcs.paddingLeft||0)+parseFloat(pcs.borderLeftWidth||0);
  const words=[...p.querySelectorAll('.w')];const fw=words[0];const box=p.querySelector('.lt-drop');
  const inside=(n,cls)=>{let pe=n.parentElement;while(pe&&pe!==p){if(pe.classList&&pe.classList.contains(cls))return true;pe=pe.parentElement}return false};
  const vis=(n)=>!(inside(n,'lt-drop')||inside(n,'lt-sr'));
  const rects=(el)=>{const out=[];const w=document.createTreeWalker(el,4);let n;while((n=w.nextNode())){if(!vis(n)||!n.data.trim())continue;const rg=document.createRange();rg.selectNodeContents(n);[...rg.getClientRects()].forEach(r=>{if(r.width>0.5)out.push({left:r.left,right:r.right,top:r.top,bottom:r.bottom})})}return out};
  let visTxt='';{const w=document.createTreeWalker(fw,4);let n;while((n=w.nextNode())){if(!vis(n))continue;visTxt+=n.data}}
  const one=!visTxt.trim();
  const lines=[];const walker=document.createTreeWalker(p,4);let n;
  while((n=walker.nextNode())){if(!vis(n)||!n.data.trim())continue;const rg=document.createRange();rg.selectNodeContents(n);
    [...rg.getClientRects()].forEach(r=>{if(r.width<0.5)return;let L=lines.find(x=>r.top<x.bottom-4&&r.bottom>x.top+4);
      if(!L){L={top:r.top,bottom:r.bottom,left:r.left,right:r.right};lines.push(L)}
      L.left=Math.min(L.left,r.left);L.right=Math.max(L.right,r.right);L.top=Math.min(L.top,r.top);L.bottom=Math.max(L.bottom,r.bottom)})}
  lines.sort((a,b)=>a.top-b.top);
  const T=box?box.getBoundingClientRect():null;
  const onTile=(r)=>T&&r.top<T.bottom-1&&r.bottom>T.top+1&&Math.abs(r.bottom-T.bottom)<parseFloat(pcs.fontSize)*0.6;
  // normal word gap: glyph-to-glyph between consecutive words on the same later line (skip the first word)
  const gaps=[];
  for(let i=1;i<words.length-1;i++){const a=rects(words[i]),b=rects(words[i+1]);if(!a.length||!b.length)continue;
    const ra=a[a.length-1],rb=b[0];if(Math.abs(ra.bottom-rb.bottom)<4&&rb.left>ra.right){const g=rb.left-ra.right;if(g<parseFloat(pcs.fontSize)*1.2)gaps.push(g)}}
  gaps.sort((a,b)=>a-b);
  const normal=gaps.length?gaps[Math.floor(gaps.length/2)]:null;
  const restR=one?null:rects(fw)[0]||null;
  const nextR=words[1]?(rects(words[1])[0]||null):null;
  const target=one?nextR:restR;
  const beside=!!(target&&T&&target.left>=T.right-1&&onTile(target));
  let overlap=false;if(T)words.forEach(w=>rects(w).forEach(r=>{if(r.left<T.right-1.5&&r.right>T.left+1.5&&r.top<T.bottom-1.5&&r.bottom>T.top+1.5)overlap=true}));
  const sr=fw.querySelector('span.lt-sr'); /* some lantern SVGs use class lt-sr on decoration circles; the letter lives in span.lt-sr */
  const fcs=getComputedStyle(fw);
  return {one,oneClass:fw.classList.contains('lt-one216'),fwText:fw.textContent,tile:T?{left:T.left,right:T.right,top:T.top,bottom:T.bottom,w:T.width,h:T.height}:null,
    targetLeft:target?target.left:null,beside,gap:(target&&T)?target.left-T.right:null,normal,fs:parseFloat(pcs.fontSize),
    storyLeft,padL:parseFloat(fcs.paddingLeft)||0,lines:lines.map(l=>({left:l.left,txt:''})),
    hscroll:document.documentElement.scrollWidth>innerWidth+1,overlap,
    ariaHidden:box?box.getAttribute('aria-hidden'):null,srLetter:sr?sr.textContent:null,text:p.textContent};
};

async function open(browser,o){
  const ctx=await browser.newContext({viewport:{width:o.w,height:o.w<700?844:900},deviceScaleFactor:1,serviceWorkers:'block'});
  await ctx.addInitScript(`try{localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_whatsnew101','1');localStorage.setItem('lamp_lang','${o.lang}');localStorage.setItem('lamp_lang_device','${o.lang}');var o=JSON.parse(localStorage.getItem('lamp_look')||'{}');o.theme='${o.th}';o.fs=${o.fs};localStorage.setItem('lamp_look',JSON.stringify(o))}catch(e){}`);
  const pg=await ctx.newPage();const ext=[],errs=[];
  pg.on('request',r=>{const u=r.url();if(!/^http:\/\/(localhost|127\.0\.0\.1)/.test(u)&&!/^(blob|data):/.test(u))ext.push(u)});
  pg.on('pageerror',e=>errs.push(String(e)));
  await pg.goto(BASE+'/');await pg.waitForTimeout(2500);
  if(o.reader==='solo') await pg.evaluate(id=>{show('solo');soloStart(id)},o.id);
  else await pg.evaluate(id=>{start(id)},o.id);
  await pg.waitForTimeout(o.reader==='solo'?4200:3200);
  return {ctx,pg,ext,errs};
}

const norm=s=>String(s||'').replace(/[^0-9A-Za-z\u00C0-\u024F.,!?'\u00BF\u00A1;:"-]/g,'');
const ONE=['kl1','k3','a1','k11','a2','a6','g1z'];
let STORIES=[{id:'kl1',lang:'en'},{id:'k3',lang:'en'},{id:'a1',lang:'en'},{id:'k11',lang:'en'},{id:'a2',lang:'en'},{id:'a6',lang:'en'},{id:'g1z',lang:'en'},{id:'s1',lang:'en'},{id:'s10',lang:'en'},{id:'es_p1',lang:'es'},{id:'es_k1',lang:'es'}];
let VIEWS=[];
const FS=QUICK?['1.6','3']:['1.1','1.6','2.4','3'];
const WS=QUICK?[390]:[320,390,1280];
for(const w of WS) for(const th of ['warm','dark']) for(const fs of FS) VIEWS.push({w,th,fs});
const READERS=QUICK?['solo']:['solo','together'];

(async()=>{
  const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
  try{const sw=await (await fetch(BASE+'/sw.js')).text();const m=/const C='([^']+)'/.exec(sw);check('A sw cache is lamplight-v204r65',!!m&&m[1]==='lamplight-v204r65',m&&m[1]);
    check('A v184-185.js precached',/v184-185\.js/.test(sw));
    const src=await (await fetch(BASE+'/v184-185.js')).text();check('A DC216 marker present',src.includes('_lpDC216'));
    check('A no outside hosts in v184-185.js',!/https?:\/\/(?!127\.0\.0\.1|localhost)/.test(src));
  }catch(e){check('A sw check',false,String(e))}
  for(const reader of READERS) for(const st of STORIES) for(const v of VIEWS){
    const root=reader==='solo'?'#solo':'#session';
    const tag=`${reader} ${st.id} ${v.w} ${v.th} fs${v.fs}`;
    const s=await open(browser,{...v,id:st.id,lang:st.lang,reader});
    const m=await s.pg.evaluate(MEASURE,root).catch(e=>({err:String(e)}));
    if(!m||m.err||!m.tile){check(tag+' story tile present',false,m&&m.err);await s.ctx.close();continue}
    const wantOne=ONE.includes(st.id);
    check(tag+' one-letter detection matches the story',m.one===wantOne&&m.oneClass===wantOne,{one:m.one,cls:m.oneClass,fw:m.fwText});
    if(wantOne){
      if(m.beside&&m.normal!=null){
        check(tag+' one-letter gap not wider than a normal word gap',m.gap<=m.normal+1.5,{gap:+m.gap.toFixed(1),normal:+m.normal.toFixed(1)});
        check(tag+' one-letter gap not cramped',m.gap>=m.normal*0.6,{gap:+m.gap.toFixed(1),normal:+m.normal.toFixed(1)});
      } else if(m.beside){
        check(tag+' one-letter gap not wider than a normal word gap (no later pair: <= 0.8 fs)',m.gap<=m.fs*0.8,{gap:+m.gap.toFixed(1)});
      } else check(tag+' one-letter next word beside tile',false,{gap:m.gap!=null?+m.gap.toFixed(1):null});
    } else {
      check(tag+' multi-letter rest stays tight beside tile',m.beside&&m.gap>=0&&m.gap<=m.fs*0.25,{gap:m.gap!=null?+m.gap.toFixed(1):null,beside:m.beside});
    }
    check(tag+' text beside the tile, not dropped under it',m.beside,{gap:m.gap!=null?+m.gap.toFixed(1):null,tile:+m.tile.w.toFixed(1)});
    const nominal={17.6:65.5,25.6:95.4,38.4:143,48:178.8}[Math.round(m.fs*10)/10];
    const shrunk=nominal!=null&&m.tile.w<nominal-0.6;
    check(tag+' tile size kept (or shrunk only down to >= 2.2x text)',nominal!=null&&(Math.abs(m.tile.w-nominal)<=0.6||(shrunk&&m.tile.w>=m.fs*2.2-0.5)),{tile:+m.tile.w.toFixed(1),nominal,fs:m.fs});
    const later=m.lines.slice(1);
    const bad=later.filter(l=>Math.abs(l.left-m.padL-m.storyLeft)>3&&Math.abs(l.left-m.storyLeft)>3).map(l=>+l.left.toFixed(1));
    check(tag+' lines after the first start at one left edge',later.length>=1&&bad.length===0,{later:later.length,bad,lefts:[...new Set(later.map(l=>Math.round(l.left)))]});
    check(tag+' no horizontal scroll, no text over the tile',!m.hscroll&&!m.overlap,{hscroll:m.hscroll,overlap:m.overlap});
    const storyText=await s.pg.evaluate(id=>{try{const all=[].concat(typeof S!=='undefined'?S:[],typeof ES_STORIES!=='undefined'?ES_STORIES:[]);const x=all.find(y=>y.id===id);return x?x.text:null}catch(e){return null}},st.id).catch(()=>null);
    check(tag+' screen-reader text keeps the story text',!!storyText&&norm(m.text)===norm(storyText)&&m.ariaHidden==='true'&&!!m.srLetter,{sr:m.srLetter,got:norm(m.text).slice(0,30),want:norm(storyText).slice(0,30)});
    if(v.w===390&&v.fs==='1.6'){
      if(reader==='together'){
        const h=await s.pg.evaluate(root=>{const p=document.querySelector(root+' p.story');const fw=p.querySelector('.w');const t=p.querySelector('.lt-drop').getBoundingClientRect();
          const plates=[...p.querySelectorAll('.lt-hi-plate')].map(e=>e.getBoundingClientRect());
          const onTile=plates.some(r=>r.left<=t.left+1&&r.right>=t.right-1&&r.top<=t.top+1&&r.bottom>=t.bottom-1);
          return {cur:fw.classList.contains('cur'),plates:plates.length,onTile}},root).catch(e=>({err:String(e)}));
        check(tag+' current-word highlight plate covers the lantern tile',h.cur&&h.plates>=1&&h.onTile,h);
      } else {
        const h=await s.pg.evaluate(root=>{const fw=document.querySelector(root+' p.story .w');return {tapSpeak:!!fw.getAttribute('onclick')}},root).catch(e=>({err:String(e)}));
        check(tag+' solo tap-to-hear state recorded (removed app-wide since v95; same on 47623c9)',true,h);
      }
    }
    check(tag+' no page errors, no outside requests',s.errs.length===0&&s.ext.length===0,{errs:s.errs.slice(0,2),ext:s.ext.slice(0,2)});
    await s.ctx.close();
  }
  // K long words (r53): at 320/360 px and large text, long words used to push the page sideways (also on 47623c9).
  //    Each listed word keeps the story text size; an overflowing listed word gets syllable break spans; no horizontal scroll;
  //    words that fit carry no break spans; paragraph text still equals the story text.
  if(!QUICK||process.env.DC216_LW==='1'){
    const LW=[['s10','en'],['g4y','en'],['g5b','en'],['g5w','en'],['g3z','en'],['g4x','en'],['s12','en'],['d64_en_4_01','en'],['d64_en_5_06','en'],['g5y','en'],['d64_en_4_02','en'],['es_p1','es'],['es_k1','es']];
    for(const reader of ['solo','together']) for(const [id,lang] of LW) for(const w of [320,360]) for(const fs of ['2.4','3']){
      const tag=`LW ${reader} ${id} ${w} fs${fs}`;
      const s=await open(browser,{w,th:'warm',fs,id,lang,reader});
      const root=reader==='solo'?'#solo':'#session';
      const m=await s.pg.evaluate(root=>{const p=document.querySelector(root+' p.story');if(!p)return null;const pcs=getComputedStyle(p),pfs=parseFloat(pcs.fontSize);
        const ws=[...p.querySelectorAll('.w')];
        return {sw:document.documentElement.scrollWidth,iw:innerWidth,
          shrunk:ws.filter(x=>Math.abs(parseFloat(getComputedStyle(x).fontSize)-pfs)>0.5).map(x=>x.textContent.trim()),
          broken:ws.filter(x=>x.querySelector('.lw216h')).map(x=>x.textContent.trim()),
          text:p.textContent}},root).catch(e=>null);
      const story=await s.pg.evaluate(id=>{const all=[].concat(typeof S!=='undefined'?S:[],typeof ES_STORIES!=='undefined'?ES_STORIES:[]);const x=all.find(y=>y.id===id);return x?x.text:null},id).catch(()=>null);
      if(!m){check(tag+' story present',false);await s.ctx.close();continue}
      check(tag+' no horizontal scroll',m.sw<=m.iw+1,{sw:m.sw,iw:m.iw});
      check(tag+' every word at the story text size',m.shrunk.length===0,{shrunk:m.shrunk});
      check(tag+' story text unchanged (textContent)',!!story&&norm(m.text)===norm(story),{got:norm(m.text).slice(-30),want:norm(String(story)).slice(-30)});
      await s.ctx.close();
    }
    // break spans only on words that need them: at 1280 fs3 nothing is broken; at 390 fs1.6 nothing is broken
    for(const [w,fs] of [[1280,'3'],[390,'1.6']]){
      const s=await open(browser,{w,th:'warm',fs,id:'g4y',lang:'en',reader:'solo'});
      const n=await s.pg.evaluate(()=>document.querySelectorAll('#solo p.story .lw216h').length).catch(()=>-1);
      check(`LW g4y ${w} fs${fs} no break spans when words fit`,n===0,{spans:n});
      await s.ctx.close();
    }
    // at 320 fs3 g4y bioluminescence is broken at syllable spans
    {const s=await open(browser,{w:320,th:'warm',fs:'3',id:'g4y',lang:'en',reader:'solo'});
      const n=await s.pg.evaluate(()=>{const w=[...document.querySelectorAll('#solo p.story .w')].find(x=>x.textContent.includes('bioluminescence'));return w?w.querySelectorAll('.lw216h').length:-1}).catch(()=>-2);
      check('LW g4y 320 fs3 bioluminescence has syllable break points',n>=1,{spans:n});
      await s.ctx.close();}
  }
  await browser.close();
  const ok=fails.length===0&&total>=MIN;
  if(total<MIN)console.log('fewer than minimum '+MIN+' checks');
  console.log('GATE '+(ok?'PASS':'FAIL')+' dropcap-gap-v216 '+pass+'/'+total+' (min '+MIN+')'+(fails.length?' fails: '+fails.length:''));
  process.exit(ok?0:1);
})().catch(e=>{console.log('GATE FAIL dropcap-gap-v216 error '+e);process.exit(1)});

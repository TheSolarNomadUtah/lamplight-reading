/* gates/dropcap-v215.js : smaller inline lantern drop cap (LB-72, cache lamplight-v204r65).
   Ignacio 2026-12-17: "I like it being the first letter of the stroy so lets just scale it down a little".
   env (unique names): DC215_BASE (tree under test, local server), DC215_REF (base tree for the size comparison, default http://127.0.0.1:8842),
                       DC215_MIN (minimum checks, default 150), DC215_STORIES (optional subset, e.g. kl1).
   Fails when fewer checks than DC215_MIN ran. Must FAIL on base ade6055 (r51) and live 58f52d0 (r43).
   Per story / reader / view:
     1 tile is the first letter: .lt-drop is the first child of the first .w, at the story's left edge, aria-hidden, letter kept in .lt-sr, SVG art present
     2 tile is smaller than on the reference tree (ratio 0.72..0.90)
     3 tile is inline (not floated)
     4 rest of the first word sits right beside the tile on the same line; if the first word is one letter, the next word does
     5 that gap is within normal spacing: <= one space + the word paddings + tile margin allowance
     6 line layout: every line after the first starts at the story's left edge (no indented block, no jump back)
     7 first text bottom is within 6 px of the tile bottom (same baseline area)
     8 screen-reader text: paragraph text content equals the story text (letters not lost)
     9 contrast from rendered pixels: tile letter vs tile field >= 3:1, story text vs its background >= 4.5:1
    10 no page errors, no outside requests
*/
const {chromium}=require(process.env.DC215_PW||'/usr/local/lib/pnpm/5/.pnpm/playwright-core@1.59.1/node_modules/playwright-core');
const fs=require('fs'),zlib=require('zlib');
const BASE=process.env.DC215_BASE||'http://127.0.0.1:8841';
const REF=process.env.DC215_REF||'http://127.0.0.1:8842';
const MIN=+(process.env.DC215_MIN||150);
for(const u of [BASE,REF]) if(!/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(u)){console.log('GATE FAIL dropcap-v215 local servers only');process.exit(1)}
let pass=0,total=0;const fails=[];
function check(name,ok,info){total++;if(ok)pass++;else fails.push(name+(info!==undefined?' :: '+JSON.stringify(info):''));console.log((ok?'PASS ':'FAIL ')+name+(info!==undefined?' :: '+JSON.stringify(info):''))}

function png(buf){
  let p=8,w,h,ct,idat=[];
  while(p<buf.length){const len=buf.readUInt32BE(p),type=buf.toString('ascii',p+4,p+8),d=buf.slice(p+8,p+8+len);
    if(type==='IHDR'){w=d.readUInt32BE(0);h=d.readUInt32BE(4);ct=d[9];if(d[8]!==8||d[12]!==0)throw new Error('png format '+d[8]+' '+d[12])}
    if(type==='IDAT')idat.push(d);p+=12+len;}
  const raw=zlib.inflateSync(Buffer.concat(idat)),bpp=ct===6?4:3,stride=w*bpp,out=Buffer.alloc(h*stride);
  for(let y=0;y<h;y++){const f=raw[y*(stride+1)],src=y*(stride+1)+1;
    for(let x=0;x<stride;x++){const v=raw[src+x],a=x>=bpp?out[y*stride+x-bpp]:0,b=y>0?out[(y-1)*stride+x]:0,c=(x>=bpp&&y>0)?out[(y-1)*stride+x-bpp]:0;
      let r;if(f===0)r=v;else if(f===1)r=v+a;else if(f===2)r=v+b;else if(f===3)r=v+((a+b)>>1);else{const pp=a+b-c,pa=Math.abs(pp-a),pb=Math.abs(pp-b),pc=Math.abs(pp-c);r=v+(pa<=pb&&pa<=pc?a:pb<=pc?b:c)}
      out[y*stride+x]=r&255}}
  return {w,h,px(x,y){const i=y*stride+x*bpp;return [out[i],out[i+1],out[i+2]]}};
}
function lum(c){const f=c.map(v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)});return 0.2126*f[0]+0.7152*f[1]+0.0722*f[2]}
function ratio(a,b){const x=lum(a),y=lum(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05)}
function med(list){if(!list.length)return null;list.sort((a,b)=>lum(a)-lum(b));return list[Math.floor(list.length/2)]}

const MEASURE=(root)=>{
  const p=document.querySelector(root+' p.story');
  if(!p) return null;
  const pr=p.getBoundingClientRect(),pcs=getComputedStyle(p);
  const storyLeft=pr.left+parseFloat(pcs.paddingLeft||0)+parseFloat(pcs.borderLeftWidth||0);
  const words=[...p.querySelectorAll('.w')];const fw=words[0];
  const box=p.querySelector('.lt-drop');
  const vis=(n)=>!(n.parentElement&&n.parentElement.closest('.lt-drop,.lt-sr'));
  const rectOfText=(n)=>{const rg=document.createRange();rg.selectNodeContents(n);return rg.getBoundingClientRect()};
  let rest=null,restTxt='';
  {const w=document.createTreeWalker(fw,4);let n;while((n=w.nextNode())){if(!vis(n)||!n.data.trim())continue;rest=rectOfText(n);restTxt=n.data;break}}
  const second=words[1]||null;
  let secondR=null;if(second){const w=document.createTreeWalker(second,4);let n;while((n=w.nextNode())){if(!n.data.trim())continue;secondR=rectOfText(n);break}}
  const lines=[];const walker=document.createTreeWalker(p,4);let n;
  while((n=walker.nextNode())){if(!vis(n)||!n.data.trim())continue;const rg=document.createRange();rg.selectNodeContents(n);
    [...rg.getClientRects()].forEach(r=>{if(r.width<0.5)return;let L=lines.find(x=>r.top<x.bottom-4&&r.bottom>x.top+4);
      if(!L){L={top:r.top,bottom:r.bottom,left:r.left,right:r.right};lines.push(L)}
      L.left=Math.min(L.left,r.left);L.right=Math.max(L.right,r.right);L.top=Math.min(L.top,r.top);L.bottom=Math.max(L.bottom,r.bottom)})}
  lines.sort((a,b)=>a.top-b.top);
  const spaceW=(()=>{const s=document.createElement('span');s.style.whiteSpace='pre';s.textContent=' ';p.appendChild(s);const w=s.getBoundingClientRect().width;s.remove();return w})();
  const fcs=getComputedStyle(fw);
  const bcs=box?getComputedStyle(box):null;
  const sr=fw.querySelector('.lt-sr');
  // story text from data for SR comparison
  let storyText=null;
  try{const st=S.find(x=>x.id===window.__dcId);storyText=st?st.text:null}catch(e){}
  const srCs=sr?getComputedStyle(sr):null;
  return {storyLeft,pRect:pr.toJSON(),tile:box?box.getBoundingClientRect().toJSON():null,float:bcs?bcs.float:null,display:bcs?bcs.display:null,
    firstChildIsTile:!!(fw.firstElementChild&&fw.firstElementChild.classList.contains('lt-drop')),
    ariaHidden:box?box.getAttribute('aria-hidden'):null,
    srLetter:sr?sr.textContent:null,srShown:srCs?(srCs.display!=='none'&&srCs.visibility!=='hidden'):false,ch:fw.dataset.ch||null,firstWord:fw.textContent,rest:rest?rest.toJSON():null,restTxt,
    second:secondR?secondR.toJSON():null,secondText:second?second.textContent:null,
    lines:lines.map(l=>({top:l.top,bottom:l.bottom,left:l.left,right:l.right})),spaceW,
    padL:parseFloat(fcs.paddingLeft)||0,padR:parseFloat(fcs.paddingRight)||0,mr:bcs?parseFloat(bcs.marginRight)||0:0,
    fs:parseFloat(pcs.fontSize),text:p.textContent,storyText,svg:!!(box&&box.querySelector('svg')),svgHTML:box?(box.querySelector('svg')||{outerHTML:''}).outerHTML.length:0};
};

async function open(browser,base,o){
  const ctx=await browser.newContext({viewport:{width:o.w,height:o.w===390?844:900},deviceScaleFactor:2,serviceWorkers:'block'});
  await ctx.addInitScript(`try{localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_whatsnew101','1');var o=JSON.parse(localStorage.getItem('lamp_look')||'{}');o.theme='${o.th}';localStorage.setItem('lamp_look',JSON.stringify(o));${o.lang!=='en'?`localStorage.setItem('lamp_lang','${o.lang}');localStorage.setItem('lamp_lang_device','${o.lang}');`:''}}catch(e){}`);
  const pg=await ctx.newPage();const ext=[],errs=[];
  pg.on('request',r=>{const u=r.url();if(!/^http:\/\/(localhost|127\.0\.0\.1)/.test(u)&&!/^(blob|data):/.test(u))ext.push(u)});
  pg.on('pageerror',e=>errs.push(String(e)));
  await pg.addInitScript(`window.__dcId=${JSON.stringify(o.id)}`);
  await pg.goto(base+'/');await pg.waitForTimeout(2500);
  if(o.reader==='solo') await pg.evaluate(id=>{show('solo');soloStart(id)},o.id);
  else await pg.evaluate(id=>{start(id)},o.id);
  await pg.waitForTimeout(5500);
  return {ctx,pg,ext,errs};
}

const VIEWS=[{w:390,th:'warm'},{w:390,th:'dark'},{w:1280,th:'warm'},{w:1280,th:'dark'}];
let STORIES=[{id:'kl1',lang:'en'},{id:'s1',lang:'en'},{id:'s10',lang:'en'},{id:'es_p1',lang:'es'}];
if(process.env.DC215_STORIES) STORIES=STORIES.filter(s=>process.env.DC215_STORIES.split(',').includes(s.id));
const norm=s=>String(s||'').replace(/[^0-9A-Za-z\u00C0-\u024F\u00F1\u00D1.,!?'¿¡;:"-]/g,''); /* letters, digits, punctuation only: story emoji are drawn as art */

(async()=>{
  const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
  const refSize={};
  for(const v of VIEWS){
    const s=await open(browser,REF,{...v,id:'s1',lang:'en',reader:'solo'});
    const m=await s.pg.evaluate(MEASURE,'#solo').catch(e=>null);
    refSize[v.w+' '+v.th]=m&&m.tile?m.tile.height:null;
    await s.ctx.close();
  }
  check('reference tile sizes measured',Object.values(refSize).every(x=>x>50),refSize);
  try{const sw=await (await fetch(BASE+'/sw.js')).text();const m=/const C='([^']+)'/.exec(sw);check('sw cache is lamplight-v204r65',!!m&&m[1]==='lamplight-v204r65',m&&m[1])}catch(e){check('sw check',false,String(e))}
  try{const html=await (await fetch(BASE+'/index.html')).text();const src=await (await fetch(BASE+'/v184-185.js')).text();
    check('no mockup dcx.js loaded by index',!/dcx\.js/.test(html));
    check('v184-185.js edited directly (DC215 marker)',src.includes('_lpDC215'))}catch(e){check('marker check',false,String(e))}
  const svgSeen={};
  for(const reader of ['solo','session']) for(const st of STORIES) for(const v of VIEWS){
    const root=reader==='solo'?'#solo':'#session';
    const tag=`${reader} ${st.id} ${v.w} ${v.th}`;
    const s=await open(browser,BASE,{...v,id:st.id,lang:st.lang,reader});
    const m=await s.pg.evaluate(MEASURE,root).catch(e=>({err:String(e)}));
    if(!m||m.err||!m.tile){check(tag+' story tile present',false,m&&m.err);await s.ctx.close();continue}
    const T=m.tile;
    // 1 first letter
    const letter=(m.ch||'').toUpperCase();
    check(tag+' tile is first letter of first word',m.firstChildIsTile&&m.ariaHidden==='true'&&!!m.srLetter&&m.srLetter.toUpperCase().indexOf(letter)>=0&&m.srShown&&Math.abs(T.left-m.padL-m.storyLeft)<=8&&m.svg,
      {firstChildIsTile:m.firstChildIsTile,sr:m.srLetter,ch:m.ch,tileLeft:T.left,storyLeft:m.storyLeft,padL:m.padL,svg:m.svgHTML});
    // 2 size
    const ref=refSize[v.w+' '+v.th];const rr=T.height/ref;
    check(tag+' tile smaller than base',rr>=0.72&&rr<=0.90,{h:+T.height.toFixed(1),ref:+ref.toFixed(1),ratio:+rr.toFixed(3)});
    // 3 inline
    check(tag+' tile inline, not floated',m.float==='none'&&m.display==='inline-block',{float:m.float,display:m.display});
    // 4/5 adjacency
    const hasRest=!!m.rest;
    const nb=hasRest?m.rest:m.second;
    const fromRight=hasRest?T.right:(T.right+m.mr+m.padR);
    const gap=nb?nb.left-fromRight:null;
    const sameLine=nb?Math.abs(nb.bottom-T.bottom)<T.height*0.35:false;
    check(tag+' rest of word beside tile'+(hasRest?'':' (first word is one letter: next word)'),!!nb&&sameLine&&nb.left>=T.right-2,{rest:m.restTxt,next:hasRest?null:m.secondText,gap:gap!=null?+gap.toFixed(1):null,nbBottom:nb&&+nb.bottom.toFixed(1),tileBottom:+T.bottom.toFixed(1)});
    const allow=m.spaceW+m.padL+m.padR+m.fs*0.15+4;
    check(tag+' gap within normal spacing',gap!=null&&gap>=-2&&gap<=allow,{gap:gap!=null?+gap.toFixed(1):null,allow:+allow.toFixed(1),space:+m.spaceW.toFixed(1)});
    // 6 lines
    const later=m.lines.slice(1);
    const bad=later.filter(l=>Math.abs(l.left-m.padL-m.storyLeft)>3).map(l=>+l.left.toFixed(1));
    check(tag+' lines after the first start at the left edge',later.length>=1&&bad.length===0,{later:later.length,bad,storyLeft:+(m.storyLeft+m.padL).toFixed(1)});
    // 7 baseline
    const fb=m.lines.length?m.lines[0].bottom:null;
    check(tag+' first text in tile baseline area',fb!=null&&Math.abs(fb-T.bottom)<=6,{textBottom:fb&&+fb.toFixed(1),tileBottom:+T.bottom.toFixed(1)});
    // 8 SR text
    const okText=m.storyText?norm(m.text)===norm(m.storyText):false;
    check(tag+' screen-reader text keeps the story text',okText,{got:norm(m.text).slice(0,40),want:norm(m.storyText).slice(0,40),sr:m.srLetter});
    // 9 contrast
    try{
      const shot=png(await s.pg.screenshot({fullPage:true}));
      const sx=shot.w/v.w;
      const X=(x)=>Math.round(x*sx),Y=(y)=>Math.round(y*sx);
      // tile: field = median of inner area pixels; letter = median of pixels far in luminance from field
      const inner=[];for(let y=Y(T.top+T.height*0.2);y<Y(T.bottom-T.height*0.2);y++)for(let x=X(T.left+T.width*0.2);x<X(T.right-T.width*0.2);x++)inner.push(shot.px(x,y));
      const field=med(inner.slice());
      const letterPx=inner.filter(c=>Math.abs(lum(c)-lum(field))>0.08);
      const lc=med(letterPx);
      const tr=lc?ratio(lc,field):0;
      check(tag+' tile letter contrast >= 3:1',tr>=3&&letterPx.length>inner.length*0.03,{ratio:+tr.toFixed(2),letterShare:+(letterPx.length/inner.length).toFixed(3)});
      // story text on a later line
      const L=m.lines[Math.min(2,m.lines.length-1)];
      const tp=[];for(let y=Y(L.top);y<Y(L.bottom);y++)for(let x=X(L.left);x<X(Math.min(L.right,L.left+260));x++)tp.push(shot.px(x,y));
      const bg=med(tp.slice());
      const sorted=tp.slice().sort((a,b)=>lum(a)-lum(b));
      const darkBg=lum(bg)<0.3;
      const ink=darkBg?sorted[Math.floor(sorted.length*0.95)]:sorted[Math.floor(sorted.length*0.05)];
      const sr2=ratio(ink,bg);
      check(tag+' story text contrast >= 4.5:1',sr2>=4.5,{ratio:+sr2.toFixed(2)});
    }catch(e){check(tag+' contrast measured',false,String(e))}
    // 10
    check(tag+' no page errors, no outside requests',s.errs.length===0&&s.ext.length===0,{errs:s.errs.slice(0,2),ext:s.ext.slice(0,2)});
    if(reader==='solo') svgSeen[st.id]=m.srLetter;
    await s.ctx.close();
  }
  await browser.close();
  const ok=fails.length===0&&total>=MIN;
  if(total<MIN)console.log('fewer than minimum '+MIN+' checks');
  console.log('GATE '+(ok?'PASS':'FAIL')+' dropcap-v215 '+pass+'/'+total+(fails.length?' fails: '+fails.length:''));
  process.exit(ok?0:1);
})().catch(e=>{console.log('GATE FAIL dropcap-v215 error '+e);process.exit(1)});

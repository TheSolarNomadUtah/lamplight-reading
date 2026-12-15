#!/usr/bin/env node
/* C9 contrast from real pixels on the Grown-ups page, including the new privacy note (v211).
   Adapted from gates/c9-draw-song-v209.js (same collector and sampler /workspace/audit-v187/c9-sample.py).
   Every visible text node on #adults, WCAG 4.5:1 from rendered pixels, plus the note's own text box.
   6 looks (warm, sepia, pastel, mint = light; dark, contrast = dark), 320/390/1280, en and es.
   Unique env: CPG_BASE, CPG_OUT, CPG_MIN_CHECKS (default 100), CPG_THEMES, CPG_WIDTHS, CPG_LANGS, CPG_SAMPLE. */
const {chromium}=require('playwright-core');
const fs=require('fs'), path=require('path');
const {spawnSync}=require('child_process');
const BASE=process.env.CPG_BASE||'http://127.0.0.1:9861';
const OUT=process.env.CPG_OUT||'/workspace/privacy-gate/out/c9-privacy';
const SAMPLE=process.env.CPG_SAMPLE||'/workspace/audit-v187/c9-sample.py';
const THEMES=(process.env.CPG_THEMES||'warm,sepia,dark,contrast,pastel,mint').split(',');
const WIDTHS=(process.env.CPG_WIDTHS||'320,390,1280').split(',').map(Number);
const LANGS=(process.env.CPG_LANGS||'en,es').split(',');
const MIN=+(process.env.CPG_MIN_CHECKS||100);
const NEED=4.5;
fs.mkdirSync(OUT,{recursive:true});
const report={checks:[],fails:[]};
function check(ok,name,detail){
  report.checks.push({ok:!!ok,name,detail:detail||null});
  if(!ok)report.fails.push({name,detail});
  const extra=detail&&detail.ratio!=null?(' ratio='+detail.ratio+' bg='+(detail.bg||'')+' "'+String(detail.text||'').slice(0,40)+'"'):'';
  process.stdout.write((ok?'PASS':'FAIL')+' '+name+extra+'\n');
}
async function collectBoxes(p, meta, sel){
  return p.evaluate(({meta,sel})=>{
    const boxes=[];
    let i=0;
    function hidden(el){
      if(!el)return true;
      if(el.closest('[hidden], .hidden, [aria-hidden="true"]'))return true;
      let n=el;
      while(n&&n.nodeType===1){
        const cs=getComputedStyle(n);
        if(!cs||cs.display==='none'||cs.visibility==='hidden'||parseFloat(cs.opacity)===0)return true;
        n=n.parentElement;
      }
      return false;
    }
    function addBox(text,el,rect,color,fs){
      const t=String(text||'').replace(/\s+/g,' ').trim();
      if(!t||!rect||rect.width<2||rect.height<2)return;
      {let L=Math.max(rect.left,0),R=Math.min(rect.right,innerWidth),T=rect.top,B=rect.bottom;
       for(let a=el.parentElement;a&&a!==document.body;a=a.parentElement){const cs=getComputedStyle(a);
         if(cs.overflowX!=='visible'||cs.overflowY!=='visible'){const ar=a.getBoundingClientRect();
           if(cs.overflowX!=='visible'){L=Math.max(L,ar.left);R=Math.min(R,ar.right)}
           if(cs.overflowY!=='visible'&&cs.overflowY!=='auto'&&cs.overflowY!=='scroll'){T=Math.max(T,ar.top);B=Math.min(B,ar.bottom)}}}
       if((R-L)<rect.width*0.9||(B-T)<rect.height*0.5)return}
      const sx=window.scrollX||0, sy=window.scrollY||0;
      boxes.push({
        id:meta.screen+':'+meta.theme+':'+meta.w+':'+i++,
        text:t.slice(0,80), color, fs,
        x:rect.left+sx, y:rect.top+sy, w:rect.width, h:rect.height,
        screen:meta.screen, theme:meta.theme, look:meta.look||'inner', vw:meta.w, state:meta.state||'default'
      });
    }
    const roots=[...document.querySelectorAll(sel)];
    for(const root of roots){
      if(!root||hidden(root))continue;
      const walker=document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
      let node;
      while((node=walker.nextNode())){
        const text=String(node.nodeValue||'').replace(/\s+/g,' ').trim();
        if(!text)continue;
        const el=node.parentElement;
        if(!el)continue;
        if(['SCRIPT','STYLE','NOSCRIPT','TEMPLATE'].includes(el.tagName))continue;
        if(el.tagName==='OPTION'||el.closest('option, datalist'))continue;
        if(hidden(el))continue;
        const cs=getComputedStyle(el);
        const range=document.createRange();
        range.selectNodeContents(node);
        const rects=[...range.getClientRects()];
        for(const r of rects) addBox(text, el, r, cs.color, parseFloat(cs.fontSize)||16);
      }
    }
    return boxes;
  },{meta,sel});
}

async function hideText(p,on){
  await p.evaluate((on)=>{
    let s=document.getElementById('c9hidecss');
    if(on){
      if(!s){s=document.createElement('style');s.id='c9hidecss';
        s.textContent='html.c9hide,html.c9hide *{-webkit-text-fill-color:transparent !important;color:transparent !important;text-shadow:none !important}';
        document.head.appendChild(s)}
      document.documentElement.classList.add('c9hide');
    }else{
      document.documentElement.classList.remove('c9hide');
      if(s)s.remove();
    }
  },on);
}

function sample(png,boxes,dpr){
  const r=spawnSync('python3',[SAMPLE],{input:JSON.stringify({png,dpr,boxes}),encoding:'utf8',maxBuffer:20*1024*1024});
  if(r.status!==0)throw new Error('c9-sample failed: '+(r.stderr||r.stdout||r.status));
  return JSON.parse(r.stdout);
}


(async()=>{
  if(!fs.existsSync(SAMPLE)){console.error('missing c9-sample.py at',SAMPLE);process.exit(1)}
  const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
  const tmp=path.join(OUT,'_scan.png');
  for(const lang of LANGS)for(const w of WIDTHS){
    const h=w<=400?844:900;
    for(const theme of THEMES){
      const combo=lang+' '+theme+' '+w+'px';
      const ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,locale:'en-US',serviceWorkers:'block'});
      await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());
      await ctx.addInitScript(({theme,lang})=>{
        localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_whatsnew101','1');
        localStorage.setItem('lamp_lang_device',lang);localStorage.setItem('lamp_lang',lang);
        localStorage.setItem('lamp_look',JSON.stringify({theme,fs:1,lh:1.6,ff:'serif'}));
      },{theme,lang});
      const p=await ctx.newPage();
      try{
        await p.goto(BASE+'/index.html',{waitUntil:'domcontentloaded',timeout:60000});
        await p.waitForFunction(()=>typeof show==='function'&&typeof setLook==='function',{timeout:30000});
        await p.evaluate(th=>setLook('theme',th),theme);
        await p.evaluate(()=>show('adults'));await p.waitForTimeout(1200);
        await p.evaluate(()=>{const n=document.querySelector('[data-privacy211]');if(n)n.scrollIntoView({block:'center'})});await p.waitForTimeout(300);
        const noteN=await p.locator('#adults [data-privacy211]').count();
        check(noteN===1,'C9 '+combo+' privacy note present',{n:noteN});
        const boxes=await collectBoxes(p,{screen:'grown-ups',theme,w,state:'default'},'#adults');
        check(boxes.length>0,'C9 '+combo+' Grown-ups found text',{n:boxes.length});
        const noteBoxes=boxes.filter(b=>/Nothing about your child|No se recopila/.test(b.text));
        check(noteBoxes.length>0,'C9 '+combo+' note text box collected',{n:noteBoxes.length});
        if(boxes.length){
          await hideText(p,true);await p.waitForTimeout(40);await p.screenshot({path:tmp,fullPage:true,animations:'disabled'});await hideText(p,false);
          const results=(sample(tmp,boxes,1).results)||[];
          const fails=results.filter(r=>!r.ok||(r.ratio!=null&&r.ratio<NEED));
          check(fails.length===0,'C9 '+combo+' Grown-ups all text ('+boxes.length+' texts)',{n:boxes.length,fails:fails.length,worst:fails[0]||results.slice().sort((a,b)=>(a.ratio||99)-(b.ratio||99))[0]});
          for(const f of fails)check(false,'  text "'+String(f.text||'').slice(0,50)+'" [grown-ups '+combo+']',f);
          const ids=new Set(noteBoxes.map(b=>b.id));
          const nr=results.filter(r=>ids.has(r.id));
          const nfail=nr.filter(r=>!r.ok||(r.ratio!=null&&r.ratio<NEED));
          check(nr.length>0&&nfail.length===0,'C9 '+combo+' privacy note contrast >= 4.5:1',{ratio:nr.length?Math.min.apply(null,nr.map(r=>r.ratio)):null,text:nr.length?nr[0].text:''});
          if(fails.length)fs.copyFileSync(tmp,path.join(OUT,'fail-'+lang+'-'+theme+'-'+w+'.png'));
        }
      }catch(e){check(false,'C9 '+combo+' ran',{error:String(e)})}
      await ctx.close();
    }
  }
  try{fs.unlinkSync(tmp)}catch(e){}
  await browser.close();
  if(report.checks.length<MIN) check(false,'ran at least '+MIN+' checks (got '+report.checks.length+')',{n:report.checks.length,min:MIN});
  const ok=report.fails.length===0 && report.checks.length>=MIN;
  fs.writeFileSync(path.join(OUT,'c9-privacy.json'),JSON.stringify({base:BASE,total:report.checks.length,fail:report.fails.length,min:MIN,need:NEED,pass:ok,checks:report.checks},null,1));
  console.log((ok?'PASS':'FAIL')+' C9-PRIVACY '+(report.checks.length-report.fails.length)+'/'+report.checks.length+' (min '+MIN+') '+BASE);
  process.exit(ok?0:1);
})().catch(e=>{console.error(e);process.exit(1)});

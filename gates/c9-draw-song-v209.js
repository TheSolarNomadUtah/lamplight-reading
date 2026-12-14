#!/usr/bin/env node
/* C9 contrast from real pixels on Draw a song (adapted from audit-endless c9-endless.js; screens changed):
   the Music Box list with the new tile, the Draw screen empty, while playing, ready (Play again / Draw again), and the short-line hint.
   Real mouse drag. Light (warm) and dark themes, 390 and 1280. Every visible text node, WCAG 4.5:1 from rendered pixels.
   Unique env: CDS_BASE, CDS_OUT, CDS_MIN_CHECKS (default 36), CDS_THEMES, CDS_WIDTHS, CDS_SAMPLE, CDS_LANG. */
const {chromium}=require('playwright-core');
const LANG=process.env.CDS_LANG||'en';
const fs=require('fs'), path=require('path');
const {spawnSync}=require('child_process');
const BASE=process.env.CDS_BASE||'http://127.0.0.1:9209';
const OUT=process.env.CDS_OUT||'/workspace/ds209/c9';
const SAMPLE=process.env.CDS_SAMPLE||'/workspace/audit-v187/c9-sample.py';
const THEMES=(process.env.CDS_THEMES||'warm,dark').split(',');
const WIDTHS=(process.env.CDS_WIDTHS||'390,1280').split(',').map(Number);
const MIN=+(process.env.CDS_MIN_CHECKS||36);
const NEED=4.5;
fs.mkdirSync(OUT,{recursive:true});
const report={checks:[],fails:[]};
function check(ok,name,detail){
  report.checks.push({ok:!!ok,name,detail:detail||null});
  if(!ok)report.fails.push({name,detail});
  const extra=detail&&detail.ratio!=null
    ?(' ratio='+detail.ratio+' bg='+(detail.bg||'')+' "'+String(detail.text||'').slice(0,40)+'"')
    :'';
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
  for(const w of WIDTHS){
    const h=w<=400?844:900;
    for(const theme of THEMES){
      const combo=`${theme} ${w}px`;
      const ctx=await browser.newContext({
        viewport:{width:w,height:h},deviceScaleFactor:1,locale:'en-US',
        serviceWorkers:'block',colorScheme:(theme==='dark'||theme==='contrast')?'dark':'light'
      });
      await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());
      await ctx.addInitScript(({theme,lang})=>{
        localStorage.setItem('o191','1');
        localStorage.setItem('lamp_tour148','1');
        localStorage.setItem('lamp_whatsnew101','1');
        localStorage.setItem('lamp_lang_device',lang);
        localStorage.setItem('lamp_lang',lang);
        localStorage.setItem('lamp_profiles',JSON.stringify({cur:'p1',list:[{id:'p1',name:'Reader 1',band:'k',av:'🦊'}]}));
        localStorage.setItem('lamp_look',JSON.stringify({theme,fs:1.6,lh:2,ff:'serif'}));
      },{theme,lang:LANG});
      const p=await ctx.newPage();
      try{
        await p.goto(BASE+'/index.html',{waitUntil:'domcontentloaded',timeout:60000});
        await p.waitForFunction(()=>typeof show==='function'&&typeof setLook==='function',{timeout:30000});
        await p.evaluate(th=>setLook('theme',th),theme);
        await p.waitForTimeout(400);

        const touch=w<=400;
        const tap=async(l)=>{await l.scrollIntoViewIfNeeded();await l.click()};
        async function scan(label,sel){
          const boxes=await collectBoxes(p,{screen:label,theme,w,state:label},sel);
          check(boxes.length>0,'C9 '+combo+' '+label+' found text',{n:boxes.length});
          if(!boxes.length)return;
          await hideText(p,true);await p.waitForTimeout(40);await p.screenshot({path:tmp,fullPage:true,animations:'disabled'});await hideText(p,false);
          const results=(sample(tmp,boxes,1).results)||[];const fails=results.filter(r=>!r.ok||(r.ratio!=null&&r.ratio<NEED));
          check(fails.length===0,'C9 '+combo+' '+label+' ('+boxes.length+' texts)',{n:boxes.length,fails:fails.length,worst:fails[0]||results.slice().sort((a,b)=>(a.ratio||99)-(b.ratio||99))[0]});
          for(const f of fails)check(false,'  text "'+String(f.text||'').slice(0,50)+'" ['+label+' '+combo+']',f);
          if(fails.length)fs.copyFileSync(tmp,path.join(OUT,'fail-'+label.replace(/\W+/g,'_')+'-'+theme+'-'+w+'.png'));
        }
        await p.evaluate(()=>show('patterns'));await p.waitForTimeout(900);
        await p.evaluate(()=>patOpen106('mbox'));await p.waitForTimeout(1600);
        const tile=p.locator('[data-lp209tile]');
        check(await tile.count()===1,'C9 '+combo+' tile present');
        if(await tile.count()===1){
          await tile.scrollIntoViewIfNeeded();await scan('music box list (with the tile)','#mb186');
          await tile.click();await p.waitForTimeout(900);
          await p.evaluate(()=>scrollTo(0,0));await scan('draw screen empty','#lp209ds');
          const cv=await p.locator('#lp209cv').boundingBox();
          await p.mouse.move(cv.x+cv.width*.3,cv.y+cv.height*.5);await p.mouse.down();
          for(let i=1;i<=50;i++){const a=i/50*Math.PI*2;await p.mouse.move(cv.x+cv.width*(.5-.2*Math.cos(a)),cv.y+cv.height*(.5-.28*Math.sin(a)))}
          await p.mouse.up();await p.waitForTimeout(2600);
          await p.evaluate(()=>scrollTo(0,0));await scan('draw screen playing','#lp209ds');
          await p.waitForFunction(()=>LP209.state().mode==='ready',{timeout:40000});await p.waitForTimeout(400);
          await p.evaluate(()=>scrollTo(0,0));await scan('draw screen ready (Play again, Draw again)','#lp209ds');
          const tooShort=await p.evaluate(()=>{const b=document.getElementById('lp209redo');b.click();return LP209.state().mode});
          check(tooShort==='idle','C9 '+combo+' Draw again returned to idle',{mode:tooShort});
          await p.mouse.move(cv.x+30,cv.y+30);await p.mouse.down();await p.mouse.move(cv.x+50,cv.y+40);await p.mouse.up();await p.waitForTimeout(300);
          await p.evaluate(()=>scrollTo(0,0));await scan('draw screen short-line hint','#lp209ds');
        }
      }catch(e){
        check(false,'C9 '+combo+' ran',{error:String(e)});
      }
      await ctx.close();
    }
  }
  try{fs.unlinkSync(tmp)}catch(e){}
  await browser.close();
  if(report.checks.length<MIN) check(false,'ran at least '+MIN+' checks (got '+report.checks.length+')',{n:report.checks.length,min:MIN});
  const ok=report.fails.length===0 && report.checks.length>=MIN;
  fs.writeFileSync(path.join(OUT,'c9.json'),JSON.stringify({base:BASE,total:report.checks.length,fail:report.fails.length,min:MIN,need:NEED,pass:ok,checks:report.checks},null,1));
  console.log((ok?'PASS':'FAIL')+' C9-DRAW-SONG '+(report.checks.length-report.fails.length)+'/'+report.checks.length+' (min '+MIN+') '+BASE);
  process.exit(ok?0:1);
})().catch(e=>{console.error(e);process.exit(1)});

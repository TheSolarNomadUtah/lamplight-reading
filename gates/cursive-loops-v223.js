#!/usr/bin/env node
/* GATE cursive-loops-v223: cursive descender loops (z Z g j y J Y fixed clockwise; f q already clockwise).
   math   : SPEC from cursive-hints.js -> dense centreline (the module's own runsOf/hermite). For each of the 9 descender-loop
            letters: (a) direction = mean slanted x of the descending half of the loop below y=13.5 vs the ascending half
                     (clockwise = pen goes DOWN the RIGHT side, so down-side x > up-side x);
            (b) total turning angle of the descender (baseline entry -> bottom -> exit) must be positive for clockwise
                (screen coords, y down) and |turn| > 180 deg;
            (c) signed area (shoelace) of the closed descender loop when the path crosses itself near the baseline:
                positive = clockwise (checked only when such a crossing exists);
            (d) upper body unchanged vs live base d288678, stroke counts unchanged, j keeps its dot as stroke 2,
                '!' pen reversals kept, f and q identical to base, and exactly the 7 letters changed.
   browser: headless Chromium, warm & dark x phone 390x844 & desktop 1280x800 x EN & ES, Cursive tracing opened for the 7
            letters: TR.cursive path non-empty and matches LAMP_CURSIVE.build, j has 2 strokes (body + dot), 0 console/page
            errors, 0 outside requests, 0 HTTP >= 400.
   static : sw.js cache lamplight-v204r92, offline.json < 20 MiB and no gates/ or es-drafts, gate not precached,
            protected files md5 unchanged, node --check, ES5-only syntax in cursive-hints.js, tools/preship.sh PASS.
   Env (prefix CL_): CL_ROOT (tree under test, default repo root), CL_BASE (URL of a running server; otherwise an ephemeral
   local server on CL_ROOT is started and stopped), CL_BASE_REF (default d288678), CL_OUT, CL_MIN_CHECKS (default 150),
   CL_PARTS (default math,browser,static), CL_SKIP_PRESHIP=1 to skip preship. */
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),http=require('http'),crypto=require('crypto');
const {execFileSync,spawn}=require('child_process');
const ROOT=path.resolve(process.env.CL_ROOT||path.join(__dirname,'..'));
const BASE_REF=process.env.CL_BASE_REF||'d288678';
const OUT=process.env.CL_OUT||'/tmp/cursive-loops-v223-out';
const MIN=+(process.env.CL_MIN_CHECKS||150);
const PARTS=(process.env.CL_PARTS||'math,browser,static').split(',');
fs.mkdirSync(OUT,{recursive:true});
const R=[];
function rec(ok,name,d){R.push({ok:!!ok,name});console.log((ok?'PASS ':'FAIL ')+name+(ok?'':(' '+JSON.stringify(d===undefined?{}:d).slice(0,300))))}
const md5=b=>crypto.createHash('md5').update(b).digest('hex');

function loadCursive(src){
  const ctx={document:{addEventListener(){},getElementById(){return null}},addEventListener(){},console};
  ctx.globalThis=ctx;vm.createContext(ctx);
  const cut=src.lastIndexOf('root.LAMP_CURSIVE=');
  vm.runInContext(src.slice(0,cut)+'root.__SPEC=SPEC;root.__runsOf=runsOf;root.__hermite=hermite;\n})(globalThis);',ctx);
  return ctx;
}
function dense(ctx,L){
  const spec=ctx.__SPEC[L];const strokes=[];
  spec.forEach(s=>{const r=ctx.__runsOf(s);if(r.dot){strokes.push({dot:r.dot});return}
    let pts=[];r.runs.forEach(run=>{let h=ctx.__hermite(run,.05);if(pts.length)h=h.slice(1);pts=pts.concat(h)});
    strokes.push({dense:pts.map(q=>[+q[0],+q[1]])});});
  return {spec,strokes};
}
const SH=.24;
const slant=p=>p.map(q=>[q[0]+SH*(12-q[1]),q[1]]);
function resample(p,ds){const out=[p[0]];for(const q of p.slice(1)){if(Math.hypot(q[0]-out[out.length-1][0],q[1]-out[out.length-1][1])>=ds)out.push(q)}return out}
function loopMeasure(body){
  const p=resample(slant(body),.08);
  let bot=0;p.forEach((q,i)=>{if(q[1]>p[bot][1])bot=i});
  let ent=0;for(let i=0;i<bot;i++)if(p[i][1]<=12.0)ent=i;
  let ex=p.length-1;for(let i=bot;i<p.length;i++){if(p[i][1]<=11.9){ex=i;break}}
  let turn=0;
  for(let i=ent+2;i<ex-1;i++){
    const a=Math.atan2(p[i][1]-p[i-2][1],p[i][0]-p[i-2][0]),b=Math.atan2(p[i+2][1]-p[i][1],p[i+2][0]-p[i][0]);
    let d=b-a;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;turn+=d;}
  const dn=p.slice(ent,bot).filter(q=>q[1]>13.5),up=p.slice(bot,ex+1).filter(q=>q[1]>13.5);
  const mean=a=>a.reduce((s,q)=>s+q[0],0)/a.length;
  const raw=slant(body);let hit=null;
  const cr=(o,u,v)=>(u[0]-o[0])*(v[1]-o[1])-(u[1]-o[1])*(v[0]-o[0]);
  for(let i=0;i<raw.length-1&&!hit;i++)for(let j=i+8;j<raw.length-1;j++){
    const a=raw[i],b=raw[i+1],c=raw[j],d=raw[j+1];
    const d1=cr(c,d,a),d2=cr(c,d,b),d3=cr(a,b,c),d4=cr(a,b,d);
    if(((d1>0)!==(d2>0))&&((d3>0)!==(d4>0))&&d1&&d2){const t=d1/(d1-d2);const q=[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
      if(q[1]>10.5){hit={i,j,q};break}}}
  let area=null;
  if(hit){/* closed loop = the crossing + the stretch between the two crossings; for J the stroke STARTS inside the
       descender (below the baseline), so the loop is the LAST crossing's enclosed stretch */
    const hits=[];
    for(let i=0;i<raw.length-1;i++)for(let j=i+8;j<raw.length-1;j++){
      const a=raw[i],b=raw[i+1],c=raw[j],d=raw[j+1];
      const d1=cr(c,d,a),d2=cr(c,d,b),d3=cr(a,b,c),d4=cr(a,b,d);
      if(((d1>0)!==(d2>0))&&((d3>0)!==(d4>0))&&d1&&d2){const t=d1/(d1-d2);const q=[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
        if(q[1]>10.5)hits.push({i,j,q})}}
    const hh=hits[hits.length-1];
    const loop=[hh.q].concat(raw.slice(hh.i+1,hh.j+1),[hh.q]);area=0;
    for(let k=0;k<loop.length-1;k++)area+=loop[k][0]*loop[k+1][1]-loop[k+1][0]*loop[k][1];area/=2;}
  return {turn:turn*180/Math.PI,downX:dn.length?mean(dn):NaN,upX:up.length?mean(up):NaN,area};
}

async function mathPart(){
  const cur=loadCursive(fs.readFileSync(path.join(ROOT,'cursive-hints.js'),'utf8'));
  const baseSrc=execFileSync('git',['-C',ROOT,'show',BASE_REF+':cursive-hints.js'],{encoding:'utf8',maxBuffer:1e8});
  const base=loadCursive(baseSrc);
  const FIX=['z','Z','g','j','y','J','Y'],KEEP=['f','q'];
  for(const L of FIX.concat(KEEP)){
    const c=dense(cur,L),b=dense(base,L);
    const cb=c.strokes.filter(s=>s.dense)[0].dense, bb=b.strokes.filter(s=>s.dense)[0].dense;
    const m=loopMeasure(cb), mb=loopMeasure(bb);
    rec(m.downX>m.upX+0.3,'math '+L+': descender goes DOWN the right side (down-side x '+m.downX.toFixed(2)+' > up-side x '+m.upX.toFixed(2)+')',m);
    rec(m.turn>180,'math '+L+': descender turning angle positive (clockwise) '+m.turn.toFixed(1)+' deg',m);
    if(m.area!==null)rec(m.area>0,'math '+L+': signed area of closed descender loop positive (clockwise) '+m.area.toFixed(2),m);
    if(FIX.includes(L)){
      rec(mb.downX<mb.upX&&mb.turn<0,'math '+L+': base '+BASE_REF+' was counter-clockwise (gate discriminates)',mb);
      let k=0;while(k<bb.length&&k<cb.length&&Math.hypot(bb[k][0]-cb[k][0],bb[k][1]-cb[k][1])<0.02)k++;
      let firstBelow=-1;for(let i=1;i<bb.length;i++){if(bb[i][1]>12.0&&bb[i-1][1]<=12.0&&i>bb.length*0.15){firstBelow=i;break}}
      if(L==='z'||L==='Z'){
        const dist=(q,poly)=>{let best=9;for(let i=0;i<poly.length-1;i++){const a=poly[i],b2=poly[i+1],dx=b2[0]-a[0],dy=b2[1]-a[1],l2=dx*dx+dy*dy;
            const t=l2?Math.max(0,Math.min(1,((q[0]-a[0])*dx+(q[1]-a[1])*dy)/l2)):0;best=Math.min(best,Math.hypot(q[0]-a[0]-t*dx,q[1]-a[1]-t*dy))}return best};
        let waist=-1;for(let i=1;i<cb.length;i++){if(cb[i][1]>10.2&&cb[i-1][1]<=10.2){waist=i;break}}
        const up=cb.slice(0,waist>0?waist:cb.length);const dev=Math.max(...up.map(q=>dist(q,bb)));
        rec(dev<0.25&&Math.hypot(cb[0][0]-bb[0][0],cb[0][1]-bb[0][1])<0.02,'math '+L+': upper body unchanged (same start, on live centreline, max dev '+dev.toFixed(3)+')',{dev});
      }else{
        rec(firstBelow>0&&k>=firstBelow-3,'math '+L+': upper body unchanged (identical for '+k+' pts, baseline entry at '+firstBelow+')',{k,firstBelow});
      }
    }
    rec(c.strokes.length===b.strokes.length,'math '+L+': stroke count unchanged ('+c.strokes.length+')');
    rec(c.spec.filter(s=>s.includes('!')).length===b.spec.filter(s=>s.includes('!')).length,'math '+L+': pen-reversal (!) count unchanged');
    if(KEEP.includes(L))rec(JSON.stringify(c.spec)===JSON.stringify(b.spec),'math '+L+': untouched vs '+BASE_REF);
  }
  const cj=dense(cur,'j'),bj=dense(base,'j');
  rec(cj.strokes.length===2&&!!cj.strokes[0].dense&&!!cj.strokes[1].dot&&cj.spec[1]===bj.spec[1],'math j: 2 strokes, dot stays stroke 2 and unchanged',cj.spec);
  const changed=[];for(const L of Object.keys(base.__SPEC)){if(JSON.stringify(base.__SPEC[L])!==JSON.stringify(cur.__SPEC[L]))changed.push(L)}
  rec(changed.slice().sort().join('')===FIX.slice().sort().join(''),'math: exactly z Z g j y J Y changed in SPEC',changed);
}

async function browserPart(){
  const {chromium}=require('playwright-core');
  let server=null,base=process.env.CL_BASE;
  if(!base){
    const port=await new Promise(res=>{const s=http.createServer().listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>res(p))})});
    server=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1'],{cwd:ROOT,stdio:'ignore'});
    base='http://127.0.0.1:'+port;
    for(let i=0;i<50;i++){try{await new Promise((res,rej)=>http.get(base+'/index.html',r=>{r.resume();res()}).on('error',rej));break}catch(e){await new Promise(r=>setTimeout(r,200))}}
  }
  const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
  try{
    for(const theme of ['warm','dark'])for(const vp of [[390,844],[1280,800]])for(const lang of ['en','es']){
      const w=vp[0],h=vp[1];
      const tag=theme+' '+w+'x'+h+' '+lang;
      const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:w<=400,isMobile:w<=400,serviceWorkers:'block',colorScheme:theme==='dark'?'dark':'light'});
      const outside=[];
      await ctx.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/,r=>{outside.push(r.request().url());r.abort()});
      await ctx.addInitScript("(()=>{try{localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_whatsnew101','1');"+
        "localStorage.setItem('lamp_profiles',JSON.stringify({cur:'p1',list:[{id:'p1',name:'Reader 1',band:'k',av:'fox'}]}));"+
        "localStorage.setItem('lamp_look',JSON.stringify({theme:'"+theme+"'}));localStorage.setItem('lamp_theme','"+theme+"');"+
        "localStorage.setItem('lamp_lang_device','"+lang+"');localStorage.setItem('lamp_lang','"+lang+"');}catch(e){}})()");
      const p=await ctx.newPage();const errs=[],bad=[];
      p.on('pageerror',e=>errs.push(String(e)));
      p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text())});
      p.on('response',r=>{if(r.status()>=400)bad.push(r.status()+' '+r.url())});
      await p.goto(base+'/index.html');
      await p.waitForFunction(()=>typeof show==='function'&&typeof renderTrace==='function'&&window.LAMP_CURSIVE,{timeout:30000});
      await p.waitForTimeout(1200);
      await p.evaluate(t=>{try{setLook('theme',t)}catch(e){}},theme);
      await p.locator('#hub [onclick="show(\'trace\')"]').first().click();await p.waitForTimeout(700);
      for(const L of ['z','Z','g','j','y','J','Y']){
        const low=L===L.toLowerCase();
        await p.locator('#trace button[onclick*="TR.cur=true;TR.low='+(low?'true':'false')+'"]').first().click();await p.waitForTimeout(400);
        await p.locator('#trace .trrow .pchip').filter({hasText:new RegExp('^'+L+'(?!\\w)','i')}).first().click();await p.waitForTimeout(450);
        const st=await p.evaluate(L=>{const g=TR.cursive;const built=LAMP_CURSIVE.build(L);
          const S=(g&&g.S)||[];const pts=S.reduce((n,o)=>n+(o.p?o.p.length:(o.dot?1:0)),0);
          const sig=X=>JSON.stringify(X.map(o=>o.dot?['d',o.dot]:o.p.length));
          const same=!!(g&&built)&&sig(g.S)===sig(built.S);
          const c=document.getElementById('trc');let painted=0;
          if(c){const x=c.getContext('2d');const d=x.getImageData(0,0,c.width,c.height).data;for(let i=3;i<d.length;i+=16)if(d[i]>0)painted++;}
          return {cur:!!TR.cur,n:S.length,dots:S.map(o=>!!o.dot),pts,same,painted};
        },L);
        const okPath=st.cur&&st.n>=1&&st.pts>20&&st.same&&st.painted>50;
        const okJ=L!=='j'||(st.n===2&&!st.dots[0]&&st.dots[1]);
        rec(okPath&&okJ,'browser '+tag+' '+L+': cursive tracing path renders non-empty'+(L==='j'?' and j has 2 strokes (body + dot)':''),st);
      }
      const gotLang=await p.evaluate(()=>(document.documentElement.lang||'')+'|'+(typeof LANG!=='undefined'?LANG:''));
      rec(gotLang.toLowerCase().split('|').some(s=>s.indexOf(lang)===0),'browser '+tag+': page language is '+lang,gotLang);
      rec(errs.length===0,'browser '+tag+': 0 console/page errors',errs);
      rec(outside.length===0,'browser '+tag+': 0 outside requests',outside);
      rec(bad.length===0,'browser '+tag+': 0 HTTP >= 400',bad);
      await ctx.close();
    }
  } finally { await b.close(); if(server)server.kill(); }
}

async function staticPart(){
  const sw=fs.readFileSync(path.join(ROOT,'sw.js'),'utf8');
  rec(/const C='lamplight-v204r92';/.test(sw),'static sw.js cache is lamplight-v204r92');
  rec(/^\/\/ yw-overlay r89:/m.test(sw)&&/^\/\/ cursive-loops r92:/m.test(sw),'static sw.js keeps r89 comment and adds r92 comment');
  rec(!/gates\//.test(sw),'static sw.js does not precache gates/');
  const off=JSON.parse(fs.readFileSync(path.join(ROOT,'offline.json'),'utf8'));
  rec(off.bytes<20971520,'static offline.json payload '+off.bytes+' B < 20,971,520 B');
  const names=off.files.map(f=>Array.isArray(f)?f[0]:f);
  rec(!names.some(f=>/(^|\/)gates\//.test(f)),'static offline.json excludes gates/');
  rec(!names.some(f=>/es-drafts/.test(f)),'static offline.json excludes es-drafts*');
  const prot={'lang/es.json':'11ff9789','counting-lamp.js':'e710a9b9','paint-menu-v204.js':'ed499eed','tile-icons-v11.js':'b0c87bc3'};
  for(const f of Object.keys(prot)){const h=md5(fs.readFileSync(path.join(ROOT,f))).slice(0,8);rec(h===prot[f],'static '+f+' md5 '+h+' unchanged ('+prot[f]+')');}
  for(const f of ['cursive-hints.js','sw.js']){let ok=true;try{execFileSync('node',['--check',path.join(ROOT,f)])}catch(e){ok=false}rec(ok,'static node --check '+f);}
  const src=fs.readFileSync(path.join(ROOT,'cursive-hints.js'),'utf8');
  const ch=src.replace(/\/\*[\s\S]*?\*\//g,'').replace(/^\s*\/\/.*$/gm,'');
  rec(!/\b(let|const)\s+[A-Za-z_$]|=>|\basync\b|\bclass\s+[A-Za-z_$]/.test(ch),'static cursive-hints.js is ES5 (no let/const/arrow/class)');
  if(process.env.CL_SKIP_PRESHIP!=='1'){
    /* calm meter inside preship needs the app at CALM_APP (default http://127.0.0.1:8765); serve ROOT there if nothing is listening */
    let calmSrv=null;const env=Object.assign({},process.env);
    if(!env.CALM_APP){
      const up=await new Promise(res=>{const q=http.get('http://127.0.0.1:8765/',r=>{r.resume();res(true)}).on('error',()=>res(false));q.setTimeout(1500,()=>{q.destroy();res(false)})});
      if(!up){calmSrv=spawn('python3',['-m','http.server','8765','--bind','127.0.0.1'],{cwd:ROOT,stdio:'ignore'});
        for(let i=0;i<50;i++){const ok2=await new Promise(res=>http.get('http://127.0.0.1:8765/',r=>{r.resume();res(true)}).on('error',()=>res(false)));if(ok2)break;await new Promise(r=>setTimeout(r,200))}}
      env.CALM_APP='http://127.0.0.1:8765';
    }
    let ok=true,out='';try{out=execFileSync('bash',['tools/preship.sh'],{cwd:ROOT,encoding:'utf8',stdio:['ignore','pipe','pipe'],env})}catch(e){ok=false;out=String(e.stdout||'')+String(e.stderr||'')}
    if(calmSrv)calmSrv.kill();
    fs.writeFileSync(path.join(OUT,'preship.txt'),out);
    rec(ok&&!/^FAIL/m.test(out),'static tools/preship.sh PASS',out.split('\n').filter(l=>/FAIL/.test(l)));
  }
}

(async()=>{
  try{
    if(PARTS.includes('math'))await mathPart();
    if(PARTS.includes('browser'))await browserPart();
    if(PARTS.includes('static'))await staticPart();
  }catch(e){rec(false,'gate crashed',String(e&&e.stack||e))}
  const pass=R.filter(r=>r.ok).length,fail=R.length-pass;
  const enough=R.length>=MIN;
  console.log('TOTAL '+pass+'/'+R.length+' passed, '+fail+' failed; minimum checks '+MIN+': '+(enough?'met':'NOT MET'));
  fs.writeFileSync(path.join(OUT,'results.json'),JSON.stringify({root:ROOT,pass,total:R.length,fail,min:MIN,results:R},null,1));
  process.exit(fail===0&&enough?0:1);
})();

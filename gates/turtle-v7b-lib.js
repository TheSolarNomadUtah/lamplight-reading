// shared helpers for the turtle-v7 gate, fixtures and screenshots (Node, playwright-core). Unique env names: TV7_*.
const {chromium}=require('playwright-core');
const SEED=(theme,av,lang)=>"(()=>{if(localStorage.getItem('tv7_seed'))return;localStorage.setItem('tv7_seed','1');localStorage.setItem('o191','1');localStorage.setItem('lamp_tour148','1');localStorage.setItem('lamp_whatsnew101','1');localStorage.setItem('lamp_move_seen','1');"+(lang?"localStorage.setItem('lamp_lang','"+lang+"');localStorage.setItem('lamp_lang_device','"+lang+"');":"")+"localStorage.setItem('lamp_profiles',JSON.stringify({cur:'p1',list:[{id:'p1',name:'Reader 1',band:'k',av:'"+(av||'fox')+"'}]}));localStorage.setItem('lamp_look',JSON.stringify({theme:'"+theme+"'}));})()";
async function launch(){return chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']})}
async function open(browser,base,o){
 o=o||{};const w=o.w||390,theme=o.theme||'warm';
 const ctx=await browser.newContext({viewport:{width:w,height:w<=400?844:800},serviceWorkers:'block',hasTouch:w<=400,deviceScaleFactor:o.dpr||1,colorScheme:theme==='dark'?'dark':'light'});
 const errs=[],outside=[];
 await ctx.route(u=>{try{const x=new URL(u);const bad=x.protocol.startsWith('http')&&x.hostname!=='127.0.0.1';if(bad)outside.push(u);return bad}catch(e){return false}},r=>r.abort());
 await ctx.addInitScript(SEED(theme,o.av,o.lang));
 const p=await ctx.newPage();p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 await p.goto(base+(o.path||'/index.html'));
 await p.waitForFunction(()=>typeof show==='function'&&window.__lampArtReady181,{timeout:45000});
 await p.waitForTimeout(500);
 return {ctx,p,errs,outside};
}
/* ---- surface drivers (real functions, no patching) ---- */
async function count(p,n,kind,tapped){
 await p.evaluate(()=>show('math'));await p.waitForTimeout(500);
 await p.evaluate(([n,kind,tapped])=>{MATH.n=n;MATH.tapped=tapped;MATH.countKind=kind;MATH.missed=false;MATH.credited=false;mathCountDraw()},[n,kind,tapped]);
 await p.waitForTimeout(500);
}
async function sky(p){
 await p.evaluate(()=>{show('lookup');skyOpen112()});
 await p.waitForFunction(()=>{const c=document.querySelector('.skyTurtleCorner112');return c&&c.getBoundingClientRect().width>0&&document.querySelector('#skyCanvas112')},{timeout:20000});
 await p.waitForTimeout(800);
}
async function zoomTurtle(p,kind){
 await p.evaluate(()=>{show('patterns');patOpen106('zoom')});await p.waitForTimeout(900);
 await p.evaluate(k=>patExSetKind106(k),kind);await p.waitForTimeout(500);
 const r=await p.evaluate(()=>{const ex=PAT106.ex;const home=patExKindHome106(ex.kind);const span=home.span/200;const z=patExZoomOf106(span);const qz=Math.round(Math.log10(z)*10);
  for(let i=0;i<4000;i++){const cx=home.cx+i*span*0.01,cy=home.cy;const s=patExHash106((ex.kind||'mandel')+'|'+cx.toFixed(8)+'|'+cy.toFixed(8)+'|'+qz);if(s%15===0){ex.cx=cx;ex.cy=cy;ex.span=span;patExDraw106();return {cx,cy,z}}}return null});
 await p.waitForTimeout(2500);
 return r&&await p.evaluate(()=>PAT106.ex.turtle?{x:PAT106.ex.turtle.x,y:PAT106.ex.turtle.y}:null);
}
async function paintStamp(p,col,size){
 await p.evaluate(([col,size])=>{show('paint');PT.tool='stamp';PT.stampId='turtle';PT.col=col;if(size)PT.size=size;if(typeof renderPaintBar==='function')renderPaintBar();else paintBar101()},[col,size||0]);
 await p.waitForTimeout(900);
}
module.exports={launch,open,SEED,count,sky,zoomTurtle,paintStamp};

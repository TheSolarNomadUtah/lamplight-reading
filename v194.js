/* Lamplight v194 — Music Box plate follows the sound, plus Loop and Full screen.
   Last-wins over v186.js (frozen). The player (music-box-v2.js) is unchanged:
   MusicBox.play(id,{dest}) already routes through an AnalyserNode we own, and
   loop:true is already in repeatsOf(). Wind down and bedtime still win over Loop.
   - One batch of sand, sprinkled once. Grains walk down |z| to the nodal lines
     and hop where the plate moves most (hop = loudness x |z|).
   - The bass note of each beat picks a square-plate mode (both families),
     held at least 1.5 s, blended over about 1 s.
   - Square plate. FPS and grains capped on small screens; paused when hidden.
   - Full screen: Fullscreen API, else a fixed full-window overlay (iPhone/iPod).
     Wake Lock only while a song plays in full screen.
   No outside requests. No voices or songs changed. Drawn icons only. */
(function(root){
'use strict';
var VER=194, UNIT='mbox';
var loopOn=false, fsOn=false, overlay=false, wake=null, loopStart=0, LOOP_CAP_MS=20*60*1000;
var an=null, anCtx=null, buf=null, grains=null, N=0, raf=0, lastT=0, idleSince=0;
var cur={n:1,m:2,s:-1}, nxt=null, blend=1, heldAt=0, pending=null, shake=0, range={lo:48,hi:84};
var cv=null, cx=null, W=0, H=0, dpr=1;

function $$(id){return document.getElementById(id)}
function t(s,o){return typeof patT==='function'?patT(s,o):(typeof gT==='function'?gT(s,o):s)}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]})}
function reduced(){try{return !!(typeof patReduced==='function'&&patReduced())||(root.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}catch(e){return false}}
function night(){try{return !!(typeof patNight==='function'&&patNight())}catch(e){return false}}
function bedtime(){try{var b=document.body;return !!(b&&(b.classList.contains('bedtime')||b.classList.contains('candle')))}catch(e){return false}}
function M(){return root.MusicBox}
function playing(){try{return M()&&M().isPlaying()}catch(e){return null}}
function active(){try{return !!(root.IL186&&IL186.isActive&&IL186.isActive())}catch(e){return false}}
function small(){var w=Math.min(root.innerWidth||800,root.innerHeight||800);var mem=+(navigator.deviceMemory||4);return w<=480||mem<=2}

/* ---- modes: square plate, sorted by n^2+m^2, both families ---- */
var MODES=(function(){
  var out=[],n,m;
  for(n=1;n<=7;n++)for(m=n+1;m<=8;m++){out.push({n:n,m:m,s:-1});out.push({n:n,m:m,s:1})}
  out.sort(function(a,b){return (a.n*a.n+a.m*a.m)-(b.n*b.n+b.m*b.m)||a.s-b.s});
  return out.slice(0,24);
})();
function z(md,x,y){
  var P=Math.PI;
  return Math.cos(md.n*P*x)*Math.cos(md.m*P*y)+md.s*Math.cos(md.m*P*x)*Math.cos(md.n*P*y);
}
function grad(md,x,y,o){
  var P=Math.PI,n=md.n*P,m=md.m*P,s=md.s;
  o.x=-n*Math.sin(n*x)*Math.cos(m*y)-s*m*Math.sin(m*x)*Math.cos(n*y);
  o.y=-m*Math.cos(n*x)*Math.sin(m*y)-s*n*Math.cos(m*x)*Math.sin(n*y);
}
function pickMode(batch){
  if(!batch||!batch.length)return null;
  var lo=999;batch.forEach(function(e){if(e.n<lo)lo=e.n});
  var span=Math.max(5,range.hi-range.lo), k=(lo-range.lo)/span;
  k=Math.max(0,Math.min(0.999,k));
  return MODES[Math.floor(k*MODES.length)];
}
function setRange(id){
  /* Range of the beat's lowest note (the bass line), 10th to 90th percentile,
     so the whole mode list gets used by an ordinary song. */
  try{
    var p=M().get(id),ev=M().events(p),low={},k,arr=[];
    ev.forEach(function(e){k=String(e.t);if(low[k]==null||e.n<low[k])low[k]=e.n});
    for(k in low)arr.push(low[k]);
    arr.sort(function(a,b){return a-b});
    if(arr.length){
      var lo=arr[Math.floor(arr.length*0.1)],hi=arr[Math.min(arr.length-1,Math.floor(arr.length*0.9))];
      if(hi-lo<5){lo-=3;hi+=3}
      range={lo:lo,hi:hi};
    }
  }catch(e){}
}

/* ---- listening: our analyser between the Music Box and the speakers ---- */
function ctxNow(){
  try{if(typeof root.ac==='function'){var c=root.ac();if(c)return c}}catch(e){}
  try{if(root.AC)return root.AC}catch(e){}
  return null;
}
function analyser(c){
  if(!c||!$$('mb194plate'))return null; /* v198: no plate, so no AnalyserNode tap */
  if(an&&anCtx===c)return an;
  try{
    an=c.createAnalyser();an.fftSize=512;an.smoothingTimeConstant=0.6;
    an.connect(c.destination);anCtx=c;buf=new Float32Array(an.fftSize);
  }catch(e){an=null;anCtx=null}
  return an;
}
function loud(){
  if(!an||!buf)return 0;
  try{
    if(an.getFloatTimeDomainData)an.getFloatTimeDomainData(buf);
    else{var b8=new Uint8Array(an.fftSize);an.getByteTimeDomainData(b8);for(var j=0;j<b8.length;j++)buf[j]=(b8[j]-128)/128}
    var s=0;for(var i=0;i<buf.length;i++)s+=buf[i]*buf[i];
    return Math.sqrt(s/buf.length);
  }catch(e){return 0}
}

/* ---- the player hook: add our analyser, Loop, and note feed ---- */
function hookPlayer(){
  var B=M();if(!B||B.play._v194)return;
  var prev=B.play;
  B.play=function(id,o){
    o=o||{};
    var host=o.host||null;
    if(host&&host.id==='mb186'){
      var c=ctxNow(),a=analyser(c);
      if(a&&!o.dest)o.dest=a;
      if(loopOn&&!o.windDown&&!o.bedtime){o.loop=true;loopStart=Date.now()}
      var on=o.onNotes;
      o.onNotes=function(batch,bt,spb){try{if(on)on.apply(this,arguments)}catch(e){}try{feed(batch)}catch(e){}};
      var rep=o.onRepeat;
      o.onRepeat=function(k,gk,R){
        try{if(rep)rep.apply(this,arguments)}catch(e){}
        try{
          if(R===Infinity&&loopStart&&Date.now()-loopStart>LOOP_CAP_MS){
            loopStart=0;var w=$$('mb186wind');
            if(w&&w.getAttribute('aria-pressed')!=='true')setTimeout(function(){w.click()},0);
          }
        }catch(e){}
      };
      var stp=o.onStop,end=o.onEnd;
      o.onStop=function(r){try{if(stp)stp.apply(this,arguments)}catch(e){}if(r!=='switch')releaseWake()};
      o.onEnd=function(){try{if(end)end.apply(this,arguments)}catch(e){}releaseWake()};
      setRange(id);
      var ok=prev.call(this,id,o);
      if(ok){wakeIfFs();kick()}
      return ok;
    }
    return prev.apply(this,arguments);
  };
  B.play._v194=1;
}
function feed(batch){
  if(!$$('mb194plate'))return; /* v198: no plate, so no shape-change timer */
  var v=0;batch.forEach(function(e){v=Math.max(v,e.v||0.6)});
  var md=pickMode(batch);
  /* Notes are queued up to 0.3 s before they sound. */
  setTimeout(function(){
    shake=Math.min(1.2,shake+0.35*v);
    if(md)pending=md;
    kick();
  },260);
}

/* ---- sand ---- */
function sprinkle(){
  var n=reduced()?260:(small()?800:1800);
  if(grains&&N===n)return;
  N=n;grains=new Float32Array(N*2);
  for(var i=0;i<N;i++){grains[i*2]=0.03+0.94*Math.random();grains[i*2+1]=0.03+0.94*Math.random()}
}
function settleNow(steps){
  for(var s=0;s<steps;s++)step(0,1/30);
}
var G={x:0,y:0},G2={x:0,y:0};
function step(amp,dt){
  var k=blend<1?blend:1, a=cur, b=nxt||cur, red=reduced(), i, x, y, zz, gx, gy, len, sg, hop;
  var walk=(red?0.10:0.16)*dt, jitter=red?0:Math.min(0.16,amp*0.11);
  for(i=0;i<N;i++){
    x=grains[i*2];y=grains[i*2+1];
    if(k<1){
      zz=(1-k)*z(a,x,y)+k*z(b,x,y);
      grad(a,x,y,G);grad(b,x,y,G2);gx=(1-k)*G.x+k*G2.x;gy=(1-k)*G.y+k*G2.y;
    }else{zz=z(b,x,y);grad(b,x,y,G);gx=G.x;gy=G.y}
    sg=zz>0?1:-1;len=Math.hypot(gx,gy)||1;
    var az=Math.abs(zz);
    if(az>0.02){x-=sg*gx/len*walk*Math.min(1,az*3);y-=sg*gy/len*walk*Math.min(1,az*3)}
    hop=jitter*az;
    if(hop>0){x+=(Math.random()-0.5)*hop;y+=(Math.random()-0.5)*hop}
    grains[i*2]=x<0.01?0.01:x>0.99?0.99:x;
    grains[i*2+1]=y<0.01?0.01:y>0.99?0.99:y;
  }
}
function size(){
  cv=$$('mb194plate');if(!cv){cx=null;return false}
  var r=cv.getBoundingClientRect(), side=Math.max(120,Math.floor(Math.min(r.width,r.height||r.width)));
  dpr=Math.min(small()?1:2,root.devicePixelRatio||1);
  var px=Math.floor(side*dpr);
  if(cv.width!==px||cv.height!==px){cv.width=px;cv.height=px}
  W=cv.width;H=cv.height;cx=cv.getContext('2d');
  return !!cx;
}
function paint(){
  if(!cx)return;
  var dark=night()||bedtime()||fsOn, dim=document.getElementById('patterns');
  var soft=dim&&dim.classList.contains('pat-wind-dim');
  cx.fillStyle=dark?'#0d0f1a':'#e8c894';cx.fillRect(0,0,W,H);
  cx.fillStyle=dark?(soft?'rgba(230,180,84,.62)':'rgba(240,214,150,.92)'):'#5a4632';
  var r=Math.max(1,Math.round(1.6*dpr*(W/(320*dpr)))), h=r/2;
  for(var i=0;i<N;i++)cx.fillRect(grains[i*2]*W-h,grains[i*2+1]*H-h,r,r);
}
function frame(ts){
  raf=0;
  if(document.hidden||!$$('mb194plate'))return;
  var cap=small()?33:16;
  if(ts-lastT<cap){raf=requestAnimationFrame(frame);return}
  var dt=Math.min(0.05,(ts-lastT)/1000||1/30);lastT=ts;
  if(!cx&&!size())return;
  var on=!!playing(), amp=0;
  if(on){amp=Math.min(1.5,loud()*9)+shake}
  shake*=0.9;
  if(pending&&(!nxt||blend>=1)&&ts-heldAt>1500&&(pending.n!==(nxt||cur).n||pending.m!==(nxt||cur).m||pending.s!==(nxt||cur).s)){
    cur=nxt||cur;nxt=pending;pending=null;blend=0;heldAt=ts;
  }
  if(nxt&&blend<1){blend=Math.min(1,blend+dt/1.0);if(blend>=1){cur=nxt;nxt=null}}
  step(reduced()?Math.min(amp,0.2):amp,dt);
  paint();
  if(on||amp>0.02||blend<1||nxt)idleSince=ts;
  if(ts-idleSince<3000)raf=requestAnimationFrame(frame);
}
function kick(){if(!raf&&!document.hidden&&$$('mb194plate'))raf=requestAnimationFrame(frame)}

/* ---- full screen ---- */
function fsEl(){return document.fullscreenElement||document.webkitFullscreenElement||null}
function enterFs(){
  var w=$$('mb194wrap');if(!w)return;
  var can=document.fullscreenEnabled||document.webkitFullscreenEnabled;
  fsOn=true;w.classList.add('mb194-on');
  if(can&&w.requestFullscreen){w.requestFullscreen().catch(function(){overlayOn(w)})}
  else if(can&&w.webkitRequestFullscreen){try{w.webkitRequestFullscreen()}catch(e){overlayOn(w)}}
  else overlayOn(w);
  paintFsBtn();setTimeout(function(){size();paint();kick()},60);wakeIfFs();
}
function overlayOn(w){overlay=true;w.classList.add('mb194-fs');document.documentElement.classList.add('mb194-lock')}
function exitFs(){
  var w=$$('mb194wrap');
  if(fsEl()){try{(document.exitFullscreen||document.webkitExitFullscreen).call(document)}catch(e){}}
  if(w){w.classList.remove('mb194-fs');w.classList.remove('mb194-on')}
  document.documentElement.classList.remove('mb194-lock');
  overlay=false;fsOn=false;releaseWake();paintFsBtn();
  setTimeout(function(){if(size()){paint()}},60);
}
function onFsChange(){if(!fsEl()&&fsOn&&!overlay)exitFs()}
function paintFsBtn(){
  var b=$$('mb194fs');if(b){b.setAttribute('aria-pressed',fsOn?'true':'false');b.lastChild.textContent=fsOn?t('Exit full screen'):t('Full screen')}
}
function wakeIfFs(){
  if(!fsOn||!playing()||wake)return;
  try{if(navigator.wakeLock&&navigator.wakeLock.request)navigator.wakeLock.request('screen').then(function(l){wake=l;l.addEventListener&&l.addEventListener('release',function(){if(wake===l)wake=null})}).catch(function(){})}catch(e){}
}
function releaseWake(){try{if(wake)wake.release()}catch(e){}wake=null}

/* ---- screen ---- */
function css(){
  if($$('v194css'))return;
  var s=document.createElement('style');s.id='v194css';
  s.textContent=
    '#mb194wrap{position:relative;display:flex;align-items:center;justify-content:center;background:#e8c894;border-radius:16px;overflow:hidden;min-height:180px}'+
    'body.night #mb194wrap,html[data-look-theme="dark"] #mb194wrap,body.bedtime #mb194wrap{background:#0d0f1a}'+
    '#mb194plate{display:block;width:min(100%,320px);aspect-ratio:1/1;height:auto;margin:0 auto;touch-action:manipulation}'+
    '#mb194wrap.mb194-on{background:#0d0f1a;border-radius:0}'+
    '#mb194wrap:-webkit-full-screen{background:#0d0f1a;width:100%;height:100%}'+
    '#mb194wrap.mb194-on #mb194plate{width:min(100vw,100vh);width:min(100vw,100dvh);max-width:none}'+
    '#mb194wrap.mb194-fs{position:fixed;inset:0;z-index:2147483000;height:100vh;height:100dvh;margin:0}'+
    'html.mb194-lock,html.mb194-lock body{overflow:hidden}'+
    '#mb194exit{display:none;position:absolute;top:max(10px,env(safe-area-inset-top));right:max(10px,env(safe-area-inset-right));min-width:48px;min-height:48px;border-radius:24px;border:2px solid #E6B454;background:#1C1624;color:#f6efe0;font:inherit;padding:6px 14px;align-items:center;gap:6px}'+
    '#mb194wrap.mb194-on #mb194exit{display:inline-flex}'+
    '.mb194-ico{width:20px;height:20px;display:inline-block;vertical-align:-4px;margin-right:6px}'+
    '#mb186 .mb186-row button[aria-pressed="true"]{box-shadow:inset 0 0 0 3px #E6B454}';
  document.head.appendChild(s);
}
function ico(k){
  var st='fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  if(k==='loop')return '<svg class="mb194-ico" viewBox="0 0 24 24" aria-hidden="true"><path '+st+' d="M4 12a7 7 0 0 1 12-5l2 2M20 12a7 7 0 0 1-12 5l-2-2"/><path '+st+' d="M18 4v5h-5M6 20v-5h5"/></svg>';
  if(k==='fs')return '<svg class="mb194-ico" viewBox="0 0 24 24" aria-hidden="true"><path '+st+' d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
  return '<svg class="mb194-ico" viewBox="0 0 24 24" aria-hidden="true"><path '+st+' d="M6 6l12 12M18 6L6 18"/></svg>';
}
function loopLabel(){
  var w=$$('mb186wind'),soft=bedtime()||(w&&w.getAttribute('aria-pressed')==='true');
  return soft?t('Loop, then wind down'):t('Loop');
}
function paintLoop(){var b=$$('mb194loop');if(b){b.setAttribute('aria-pressed',loopOn?'true':'false');b.lastChild.textContent=loopLabel()}}
function enhance(){
  var card=$$('mb186');if(!card||card.getAttribute('data-v194'))return;
  card.setAttribute('data-v194','1');css();hookPlayer();
  var old=$$('mb186plate'), wrap=old&&old.parentNode;
  if(wrap){
    /* v186 drawPlate looks up #mb186plate; renaming retires its re-sprinkle. */
    var el=document.createElement('div');el.id='mb194wrap';
    /* v198: the sand plate is removed (Ignacio); #mb194wrap stays as the Full screen frame, v198.js moves the drum into it */
    el.innerHTML='<button type="button" id="mb194exit">'+ico('x')+'<span>'+esc(t('Exit full screen'))+'</span></button>';
    wrap.parentNode.replaceChild(el,wrap);
  }
  var row=card.querySelector('.mb186-row');
  if(row){
    var lb=document.createElement('button');lb.type='button';lb.id='mb194loop';lb.setAttribute('aria-pressed',loopOn?'true':'false');
    lb.innerHTML=ico('loop')+'<span></span>';row.appendChild(lb);
    var fb=document.createElement('button');fb.type='button';fb.id='mb194fs';fb.setAttribute('aria-pressed','false');
    fb.innerHTML=ico('fs')+'<span></span>';row.appendChild(fb);
    lb.addEventListener('click',function(){
      loopOn=!loopOn;paintLoop();
      var id=playing();
      if(id&&root.IL186){IL186.stop('switch');IL186.start(id)}
    });
    fb.addEventListener('click',function(){if(fsOn)exitFs();else enterFs()});
    var wb=$$('mb186wind');if(wb)wb.addEventListener('click',function(){setTimeout(paintLoop,0)});
  }
  var ex=$$('mb194exit');if(ex)ex.addEventListener('click',exitFs);
  paintLoop();paintFsBtn();
  if($$('mb194plate'))sprinkle();cur=MODES[1];nxt=null;blend=1;heldAt=0;
  if(size()){settleNow(reduced()?40:90);paint()}
  var wasFs=fsOn;fsOn=false;overlay=false;document.documentElement.classList.remove('mb194-lock');
  if(wasFs)setTimeout(enterFs,0);
}
function leaveCheck(){
  if((fsOn||overlay)&&!active())exitFs();
}
function hookNav(){
  if(typeof root.patOpen106==='function'&&!root.patOpen106._v194){
    var po=root.patOpen106;
    root.patOpen106=function(u){
      if(u!==UNIT&&(fsOn||overlay))exitFs();
      var r=po.apply(this,arguments);
      try{if(u===UNIT)enhance()}catch(e){}
      return r;
    };
    root.patOpen106._v194=1;
  }
  if(typeof root.afterShow95==='function'&&!root.afterShow95._v194){
    var as=root.afterShow95;
    root.afterShow95=function(id){
      var r=as.apply(this,arguments);
      try{if(id!=='patterns'&&(fsOn||overlay))exitFs();else if($$('mb186'))enhance()}catch(e){}
      return r;
    };
    root.afterShow95._v194=1;
  }
}
var mo=null;
function watch(){
  /* v186 open() re-renders #mb186 on every song pick and Wind down; re-enhance. */
  var el=$$('patterns');if(!el||mo||typeof MutationObserver!=='function')return;
  mo=new MutationObserver(function(){var c=$$('mb186');if(c&&!c.getAttribute('data-v194'))try{enhance()}catch(e){}});
  mo.observe(el,{childList:true});
}
function boot(){
  css();hookPlayer();hookNav();watch();
  try{if($$('mb186'))enhance()}catch(e){}
}
document.addEventListener('keydown',function(e){if((e.key==='Escape'||e.key==='Esc')&&(fsOn||overlay))exitFs()});
document.addEventListener('fullscreenchange',onFsChange);
document.addEventListener('webkitfullscreenchange',onFsChange);
document.addEventListener('visibilitychange',function(){if(document.hidden){releaseWake();if(raf){cancelAnimationFrame(raf);raf=0}}else{wakeIfFs();kick()}});
root.addEventListener('pagehide',function(){releaseWake();if(fsOn||overlay)exitFs()});
root.addEventListener('resize',function(){if($$('mb194plate')){size();paint()}});
setInterval(leaveCheck,500);
boot();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);
root.addEventListener('load',boot);
root.IL194={version:VER,modes:MODES,state:function(){return{loop:loopOn,fs:fsOn,overlay:overlay,wake:!!wake,mode:nxt||cur,blend:blend,N:N,an:!!an,raf:!!raf}},enterFs:enterFs,exitFs:exitFs,pick:pickMode};
})(typeof window!=='undefined'?window:globalThis);

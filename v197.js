/* Lamplight v197 — Music Box shows the music for real. Last-wins over v186.js and v194.js (both frozen).
   Plate: a physical Chladni rule. Every grain hops in proportion to how hard the plate moves under it
   (|z|, plus a small floor so sand on a line stays alive), a weaker drift sharpens the lines, grains
   bounce off the rim, and 35% of the sand is re-sown at each shape change, so sand never clumps into a
   few specks. Each bass note's scale step picks one of 7 readable shapes (same note, same shape),
   held at least 4 s, blended over 1.2 s. 2500 grains on small screens, 4000 on large, soft glow.
   Drum: a real pinned cylinder. One comb tooth per pitch the song uses; each note's time is its angle.
   The drum turns on the song's own audio clock (AudioContext time, repeats and the bedtime slow-down
   included), only the pin being plucked lights (by note, not by pitch), and back pins are hidden.
   iPod touch: 30 fps cap on small screens, pauses when the page is hidden, stops when idle.
   No new words, no outside requests, no voices or songs changed, drawn art only. */
(function(root){
'use strict';
var VER=197, UNIT='mbox';
function $$(id){return document.getElementById(id)}
function night(){try{return !!(typeof patNight==='function'&&patNight())}catch(e){return false}}
function bedtime(){try{var b=document.body;return !!(b&&(b.classList.contains('bedtime')||b.classList.contains('candle')))}catch(e){return false}}
function reduced(){try{return !!(typeof patReduced==='function'&&patReduced())||!!(root.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}catch(e){return false}}
function small(){var w=Math.min(root.innerWidth||800,root.innerHeight||800);var mem=+(navigator.deviceMemory||4);return w<=480||mem<=2}
function M(){return root.MusicBox}
function playing(){try{return M()&&M().isPlaying()}catch(e){return null}}
function now(){return (typeof performance!=='undefined'?performance.now():Date.now())}
function ctxOf(o){
  if(o&&o.ctx)return o.ctx;
  try{if(typeof root.ac==='function'){var c=root.ac();if(c)return c}}catch(e){}
  try{if(root.AC)return root.AC}catch(e){}
  return null;
}
function fsOn(){var w=$$('mb194wrap');return !!(w&&w.classList.contains('mb194-on'))}
function dark(){return night()||bedtime()||fsOn()}

/* ================= song clock (shared by drum and plate) ================= */
/* Mirrors MusicBox.play: t0 = currentTime + 0.08; each pass lasts len beats, then a 2-beat gap;
   bedtime plays at 0.85 tempo and each wind-down repeat is 0.92x slower. spb is checked against
   the spb the player hands to onNotes and corrected if they ever differ. */
var S={on:false,id:null,c:null,t0:0,spb:0.75,k:0,len:1,gap:2,bpm:80,o:null,ev:null,seen:0};
function planSpb(bpm,o,k){
  var bed=!!(o.bedtime||o.windDown),tempo=o.tempo||(bed?0.85:1);
  if(o.windDown!==false&&bed)tempo*=Math.pow(0.92,k);
  return 60/((bpm||80)*tempo);
}
function songBeat(){
  /* beat position inside the current pass (can run past len during the gap) */
  if(!S.on||!S.c)return null;
  return (S.c.currentTime-S.t0)/S.spb;
}

/* ================= plate ================= */
var NICE=[{n:1,m:2,s:1},{n:1,m:3,s:-1},{n:2,m:3,s:1},{n:1,m:4,s:1},{n:2,m:4,s:-1},{n:3,m:4,s:1},{n:2,m:5,s:-1}];
/* scale step above the song's home bass note -> shape index (semitones 0..11) */
var DEG=[0,1,1,2,2,3,3,4,5,5,6,6];
var PAR={hop:0.012,hopAmp:0.02,ampCap:0.8,walk:0.08,floor:0.14,resow:0.35,hold:4000,blendS:1.2};
var shapeLog=[],g=null,N=0,cur=NICE[0],nxt=null,blend=1,heldAt=-1e9,pending=null,shake=0,tonic=0,curIdx=0,pendIdx=-1;
var pcv=null,pcx=null,acc=null,accCv=null,accCx=null,accImg=null,AR=0,PW=0,dpr=1,praf=0,plast=0,pidle=0,pdirty=true;
var an=null,anCtx=null,abuf=null,pms=0,dms=0,pfr=0,dfr=0;
var seed=(Date.now()>>>0)||1;function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
function z(md,x,y){var P=Math.PI;return Math.cos(md.n*P*x)*Math.cos(md.m*P*y)+md.s*Math.cos(md.m*P*x)*Math.cos(md.n*P*y)}
function gradz(md,x,y,o){var P=Math.PI,n=md.n*P,m=md.m*P,s=md.s;
  o.x=-n*Math.sin(n*x)*Math.cos(m*y)-s*m*Math.sin(m*x)*Math.cos(n*y);
  o.y=-m*Math.cos(n*x)*Math.sin(m*y)-s*n*Math.cos(m*x)*Math.sin(n*y)}
function grainCount(){return small()?2500:4000}
function sow(){
  var n=grainCount();
  if(g&&N===n)return;
  N=n;g=new Float32Array(N*2);
  for(var i=0;i<N*2;i++)g[i]=0.02+0.96*rnd();
}
var G1={x:0,y:0},G2={x:0,y:0};
function step(amp,dt){
  var k=blend,a=cur,b=nxt||cur,hop=(PAR.hop+PAR.hopAmp*(amp<PAR.ampCap?amp:PAR.ampCap))*(dt*30),walk=PAR.walk*dt,i,x,y,zz,gx,gy,az,sg,len,h,w;
  for(i=0;i<N;i++){
    x=g[i*2];y=g[i*2+1];
    if(k<1){zz=(1-k)*z(a,x,y)+k*z(b,x,y);gradz(a,x,y,G1);gradz(b,x,y,G2);gx=(1-k)*G1.x+k*G2.x;gy=(1-k)*G1.y+k*G2.y}
    else{zz=z(b,x,y);gradz(b,x,y,G1);gx=G1.x;gy=G1.y}
    az=zz<0?-zz:zz;sg=zz>0?1:-1;len=Math.sqrt(gx*gx+gy*gy)||1;
    h=hop*(PAR.floor+(az<1?az:1));w=walk*(az*3<1?az*3:1);
    x+=(rnd()-0.5)*2*h-sg*gx/len*w;
    y+=(rnd()-0.5)*2*h-sg*gy/len*w;
    if(x<0.01)x=0.02-x;else if(x>0.99)x=1.98-x;
    if(y<0.01)y=0.02-y;else if(y>0.99)y=1.98-y;
    g[i*2]=x;g[i*2+1]=y;
  }
}
function settle(steps){for(var s=0;s<steps;s++)step(0.3,1/30)}
function setShape(idx,animate){
  var md=NICE[idx];curIdx=idx;
  for(var i=0;i<N;i++)if(rnd()<PAR.resow){g[i*2]=0.02+0.96*rnd();g[i*2+1]=0.02+0.96*rnd()}
  if(animate){cur=nxt||cur;nxt=md;blend=0}else{cur=md;nxt=null;blend=1}
  heldAt=now();shapeLog.push([Math.round(heldAt),idx,animate?1:0]);if(shapeLog.length>80)shapeLog.shift();
}
function homeNote(id){
  /* the song's home: the commonest pitch class among each beat's lowest note */
  try{
    var ev=M().events(M().get(id)),low={},k,cnt={},best=0,bc=-1;
    ev.forEach(function(e){k=String(e.t);if(low[k]==null||e.n<low[k])low[k]=e.n});
    for(k in low){var pc=low[k]%12;cnt[pc]=(cnt[pc]||0)+1}
    for(k in cnt)if(cnt[k]>bc){bc=cnt[k];best=+k}
    return best;
  }catch(e){return 0}
}
function shapeFor(batch){
  var lo=999;batch.forEach(function(e){if(e.n<lo)lo=e.n});
  return DEG[((lo-tonic)%12+12)%12];
}
function analyser(c){
  if(!c||!$$('mb197plate'))return null; /* v198: no plate, so no AnalyserNode tap */
  if(an&&anCtx===c)return an;
  try{an=c.createAnalyser();an.fftSize=512;an.smoothingTimeConstant=0.6;an.connect(c.destination);anCtx=c;abuf=new Float32Array(an.fftSize)}
  catch(e){an=null;anCtx=null}
  return an;
}
function loud(){
  if(!an||!abuf)return 0;
  try{
    if(an.getFloatTimeDomainData)an.getFloatTimeDomainData(abuf);
    else{var b8=new Uint8Array(an.fftSize);an.getByteTimeDomainData(b8);for(var j=0;j<b8.length;j++)abuf[j]=(b8[j]-128)/128}
    var s=0;for(var i=0;i<abuf.length;i++)s+=abuf[i]*abuf[i];
    return Math.sqrt(s/abuf.length);
  }catch(e){return 0}
}
function psize(){
  pcv=$$('mb197plate');if(!pcv){pcx=null;return false}
  var r=pcv.getBoundingClientRect(),side=Math.max(120,Math.floor(Math.min(r.width,r.height||r.width)));
  dpr=Math.min(small()?1:2,root.devicePixelRatio||1);
  var px=Math.floor(side*dpr);
  if(pcv.width!==px||pcv.height!==px){pcv.width=px;pcv.height=px}
  PW=px;pcx=pcv.getContext('2d');
  var ar=Math.min(side,small()?320:400);
  if(ar!==AR||!accCv){AR=ar;accCv=document.createElement('canvas');accCv.width=accCv.height=AR;accCx=accCv.getContext('2d');accImg=accCx.createImageData(AR,AR);acc=new Float32Array(AR*AR)}
  pdirty=true;
  return !!pcx;
}
function ppaint(){
  if(!pcx||!acc)return;
  var W=AR,i,ix,iy,j,d=accImg.data,v;
  acc.fill(0);
  for(i=0;i<N;i++){
    ix=(g[i*2]*W)|0;iy=(g[i*2+1]*W)|0;
    if(ix<1||iy<1||ix>=W-1||iy>=W-1)continue;
    j=iy*W+ix;acc[j]+=1;acc[j+1]+=0.35;acc[j-1]+=0.35;acc[j+W]+=0.35;acc[j-W]+=0.35;
  }
  var dk=dark(),host=$$('patterns'),soft=host&&host.classList.contains('pat-wind-dim');
  var bg=dk?[13,15,26]:[232,200,148], fg=dk?(soft?[230,180,84]:[240,214,150]):[90,70,50], gain=dk&&soft?0.4:0.55;
  for(j=0;j<W*W;j++){
    v=acc[j]*gain;if(v>1)v=1;
    d[j*4]=bg[0]+(fg[0]-bg[0])*v;d[j*4+1]=bg[1]+(fg[1]-bg[1])*v;d[j*4+2]=bg[2]+(fg[2]-bg[2])*v;d[j*4+3]=255;
  }
  accCx.putImageData(accImg,0,0);
  pcx.imageSmoothingEnabled=true;
  pcx.drawImage(accCv,0,0,PW,PW);
  pdirty=false;
}
function pframe(ts){
  praf=0;
  if(document.hidden||!$$('mb197plate'))return;
  var cap=small()?33:16;
  if(ts-plast<cap){praf=requestAnimationFrame(pframe);return}
  var dt=Math.min(0.05,(ts-plast)/1000||1/30);plast=ts;
  if(!pcx&&!psize())return;
  var on=!!playing(),amp=0,red=reduced();
  if(on)amp=Math.min(1.5,loud()*9)+shake;
  shake*=0.9;
  var w0=now();
  if(pendIdx>=0&&blend>=1&&now()-heldAt>=PAR.hold&&pendIdx!==curIdx){
    setShape(pendIdx,!red);pendIdx=-1;
  }
  if(!red){
    if(nxt&&blend<1){blend=Math.min(1,blend+dt/PAR.blendS);if(blend>=1){cur=nxt;nxt=null}}
    step(amp,dt);pdirty=true;
  }else if(now()-heldAt<2500){
    /* reduced motion: no bouncing with the music; the sand just drifts calmly into the new shape, then rests */
    step(0,dt);pdirty=true;
  }
  if(pdirty)ppaint();
  pms=pms*0.9+(now()-w0)*0.1;pfr++;
  if(on||amp>0.02||blend<1||nxt)pidle=ts;
  if(ts-pidle<3000)praf=requestAnimationFrame(pframe);
}
function pkick(){if(!praf&&!document.hidden&&$$('mb197plate'))praf=requestAnimationFrame(pframe)}
function feedPlate(batch){
  if(!$$('mb197plate'))return; /* v198: no plate, so no shape-change timer */
  var v=0;batch.forEach(function(e){v=Math.max(v,e.v||0.6)});
  var idx=shapeFor(batch);
  /* the player queues notes up to 0.3 s early; act when the note sounds */
  var dly=260;
  try{if(S.on&&S.c){var bt=batch[0].t,at=S.t0+bt*S.spb;dly=Math.max(0,Math.min(400,(at-S.c.currentTime)*1000))}}catch(e){}
  setTimeout(function(){shake=Math.min(1.2,shake+0.35*v);pendIdx=idx;pkick()},dly);
}

/* ================= drum ================= */
var DR={ev:null,id:null,keys:null,lo:0,hi:0,raf:0,last:0,idle:0,log:[],lit:{},pass:0,beatIdle:0};
var TURN=8; /* beats on the front half of the drum */
function selId(){var b=document.querySelector('#mb186 .mb186-song.on,#mb186 .mb186-song[aria-pressed="true"]');return (S.on&&S.id)||(b&&b.getAttribute('data-mb'))||null}
function drumSong(id){
  if(!id||id===DR.id)return;
  try{
    var ev=M().events(M().get(id)),keys=[],k,has={};
    ev.forEach(function(e){has[e.n]=1});
    for(k in has)keys.push(+k);keys.sort(function(a,b){return a-b});
    DR.ev=ev;DR.keys=keys;DR.id=id;DR.lit={};
  }catch(e){DR.ev=null;DR.keys=null;DR.id=null}
}
function drawDrum(){
  var cv=$$('mb197drum');if(!cv)return;
  var x=cv.getContext('2d'),W=cv.width,H=cv.height,dk=dark();
  drumSong(selId());
  x.fillStyle=dk?'#1C1624':'#fff6e4';x.fillRect(0,0,W,H);
  var L=W*0.09,R=W*0.74,cy=H*0.54,Rad=H*0.30; /* right end stays clear of the Lamp badge */
  /* body with soft cylindrical shading */
  var gr=x.createLinearGradient(0,cy-Rad,0,cy+Rad);
  gr.addColorStop(0,dk?'#2a2118':'#d9a447');gr.addColorStop(0.45,dk?'#5a4630':'#f3d48a');gr.addColorStop(1,dk?'#211a12':'#c6913a');
  x.fillStyle=gr;x.fillRect(L,cy-Rad,R-L,2*Rad);
  x.strokeStyle=dk?'rgba(232,228,218,.55)':'#72583f';x.lineWidth=1.5;
  x.beginPath();x.ellipse(L,cy,Rad*0.28,Rad,0,0,Math.PI*2);x.fillStyle=dk?'#3a2f1a':'#E6B454';x.fill();x.stroke();
  x.beginPath();x.ellipse(R,cy,Rad*0.28,Rad,0,-Math.PI/2,Math.PI/2);x.stroke();
  x.beginPath();x.moveTo(L,cy-Rad);x.lineTo(R,cy-Rad);x.moveTo(L,cy+Rad);x.lineTo(R,cy+Rad);x.stroke();
  /* axle stub */
  x.beginPath();x.moveTo(L-Rad*0.28-10,cy);x.lineTo(L-Rad*0.28,cy);x.lineWidth=4;x.stroke();x.lineWidth=1.5;
  var ev=DR.ev,keys=DR.keys;if(!ev||!keys||!keys.length)return;
  var nk=keys.length,pos={};keys.forEach(function(n,i){pos[n]=L+(R-L)*((i+0.5)/nk)});
  var combY=cy-Rad*0.80,combA=Math.asin(0.80),beat=songBeat(),spb=S.on?S.spb:0.75,lit={},litNow=[];
  var len=S.on?S.len:(ev.len||1),gap=S.gap;
  if(beat==null)beat=-0.001;
  var ct=S.on&&S.c?S.c.currentTime:0;
  /* this pass, plus the start of the next pass coming round (in this pass's beats) */
  function pin(e,off){
    var bt=e.t+off,db=bt-beat,a=combA-db*(Math.PI/TURN);
    if(a<-Math.PI/2||a>Math.PI/2+0.25)return; /* behind the drum */
    var y=cy-Math.sin(a)*Rad,sh=Math.cos(a);
    var age=S.on?(beat-bt)*spb:-1,glow=(age>=0&&age<0.7)?1-age/0.7:0;
    if(glow>0){lit[e.n]=Math.max(lit[e.n]||0,glow);litNow.push([e,off])}
    var r=(1.7+1.5*sh)*(glow?1.4:1);
    x.globalAlpha=0.35+0.65*Math.max(0,sh);
    x.beginPath();x.ellipse(pos[e.n],y,r,r*Math.max(0.35,sh),0,0,Math.PI*2);
    x.fillStyle=glow?(dk?'#fff3c4':'#fffaf0'):(dk?'#E6B454':'#72583f');x.fill();
    if(glow){x.beginPath();x.arc(pos[e.n],y,r+5*glow,0,Math.PI*2);x.strokeStyle=dk?'rgba(230,180,84,'+(0.85*glow)+')':'rgba(114,88,63,'+(0.9*glow)+')';x.lineWidth=2;x.stroke()}
    x.globalAlpha=1;
  }
  for(var i=0;i<ev.length;i++){pin(ev[i],0);if(S.on&&ev[i].t<TURN)pin(ev[i],len+gap)}
  /* comb: one tooth per pitch, hanging to the pluck line; a plucked tooth glows */
  x.fillStyle=dk?'#3b3346':'#cbb48a';x.fillRect(L-6,combY-46,R-L+12,12);
  var T0=dk?[150,132,98]:[168,141,99],T1=dk?[255,243,196]:[90,61,34];
  keys.forEach(function(n){var X=pos[n],w=Math.max(2,(R-L)/nk*0.55),gl=lit[n]||0;
    x.fillStyle='rgb('+Math.round(T0[0]+(T1[0]-T0[0])*gl)+','+Math.round(T0[1]+(T1[1]-T0[1])*gl)+','+Math.round(T0[2]+(T1[2]-T0[2])*gl)+')';
    x.fillRect(X-w/2,combY-36,w,34);
  });
  DR.geom={W:W,H:H,combY:combY,toothY:combY-19,keys:keys.slice(),xs:keys.map(function(n){return pos[n]}),unlit:T0,lit:T1,t:ct,beat:beat};
  /* timing log for the ±50 ms gate: first frame each note shows lit, in audio-clock time */
  litNow.forEach(function(p){var e=p[0],key=S.k+':'+(p[1]?1:0)+':'+e.t+':'+e.n;
    if(!DR.lit[key]){DR.lit[key]=1;DR.log.push({n:e.n,beat:e.t,pass:S.k,litAt:ct,id:S.id});if(DR.log.length>600)DR.log.shift()}});
}
function dframe(ts){
  DR.raf=0;
  if(document.hidden||!$$('mb197drum'))return;
  if(!$$('mb197drum').getClientRects().length)return; /* v198: off screen (Home, Back) the drum stops at once */
  var cap=small()?33:16;
  if(ts-DR.last<cap){DR.raf=requestAnimationFrame(dframe);return}
  DR.last=ts;
  var w0=now();drawDrum();dms=dms*0.9+(now()-w0)*0.1;dfr++;
  if(S.on||playing())DR.idle=ts;
  if(ts-DR.idle<900)DR.raf=requestAnimationFrame(dframe);
}
function dkick(){if(!DR.raf&&!document.hidden)DR.raf=requestAnimationFrame(dframe)}

/* ================= player hook (outermost, last wins) ================= */
function hookPlayer(){
  var B=M();if(!B||B.play._v197)return;
  var prev=B.play;
  B.play=function(id,o){
    o=o||{};
    var host=o.host||null;
    if(!(host&&host.id==='mb186'))return prev.apply(this,arguments);
    var c=ctxOf(o),a=analyser(c);
    if(a&&!o.dest)o.dest=a; /* v194 then sees a dest and keeps out; its retired plate never reads it */
    var piece=null;try{piece=B.get(id)}catch(e){}
    var on=o.onNotes,rep=o.onRepeat,stp=o.onStop,end=o.onEnd;
    o.onNotes=function(batch,bt,spb){
      try{if(on)on.apply(this,arguments)}catch(e){}
      try{if(spb&&Math.abs(spb-S.spb)>1e-6&&S.on){S.spb=spb}}catch(e){}
      try{feedPlate(batch)}catch(e){}
      dkick();
    };
    o.onRepeat=function(k,gk,R){
      /* the player sets t0 = end of the pass + gap (old tempo), then the new tempo */
      try{if(S.on){S.t0=S.t0+(S.len+S.gap)*S.spb;S.k=k;S.spb=planSpb(S.bpm,S.o,k);DR.lit={}}}catch(e){}
      try{if(rep)rep.apply(this,arguments)}catch(e){}
    };
    o.onStop=function(r){if(r!=='switch')S.on=false;try{if(stp)stp.apply(this,arguments)}catch(e){}dkick()};
    o.onEnd=function(){S.on=false;try{if(end)end.apply(this,arguments)}catch(e){}dkick()};
    /* The player sets t0 = (its own read of currentTime) + 0.08 as the last step of play(), after it has
       built the voice (reverb and all, which can take tens of ms). So read the clock right after it returns. */
    var ok=prev.call(this,id,o),after=c?c.currentTime:0;
    if(ok&&c&&piece){
      var ev=B.events(piece);
      S.on=true;S.id=id;S.c=c;S.o=o;S.k=0;S.bpm=piece.bpm||80;S.len=ev.len||1;S.gap=(o.gap==null?2:o.gap);
      S.spb=planSpb(S.bpm,o,0);S.t0=after+0.08;
      tonic=homeNote(id);DR.id=null;drumSong(id);DR.lit={};
      dkick();pkick();
    }else if(!ok){S.on=false}
    return ok;
  };
  /* v194 re-runs its hookPlayer on every card re-render and only skips a play() marked _v194, so mark ours
     too: otherwise each song pick would stack another v194 and v197 layer (and advance the clock twice). */
  B.play._v197=1;B.play._v194=1;
}

/* ================= screen ================= */
function css(){
  if($$('v197css'))return;
  var s=document.createElement('style');s.id='v197css';
  s.textContent=
    '#mb197plate{display:block;width:min(100%,320px);aspect-ratio:1/1;height:auto;margin:0 auto;touch-action:manipulation}'+
    '#mb194wrap.mb194-on #mb197plate{width:min(100vw,100vh);width:min(100vw,100dvh);max-width:none}';
  document.head.appendChild(s);
}
function enhance(){
  var card=$$('mb186');if(!card)return;
  css();hookPlayer();
  var old=$$('mb194plate');
  if(old){
    /* v194's frame() and paint() look up #mb194plate; renaming retires them (same move v194 made on v186). */
    var cv=document.createElement('canvas');cv.id='mb197plate';cv.width=320;cv.height=320;
    cv.setAttribute('role','img');cv.setAttribute('aria-label',old.getAttribute('aria-label')||'');
    old.parentNode.replaceChild(cv,old);
    sow();
    if(!pcur0){pcur0=1;cur=NICE[curIdx];nxt=null;blend=1;settle(small()?60:90)}
    if(psize())ppaint();
    if(typeof ResizeObserver==='function'){try{var ro=new ResizeObserver(function(){if(psize())ppaint()});ro.observe(cv)}catch(e){}}
  }
  var od=$$('mb186drum');
  if(od){
    /* v186 drawDrum() looks up #mb186drum and returns when it is gone; its loop just idles. */
    var dc=document.createElement('canvas');dc.id='mb197drum';dc.width=od.width||560;dc.height=od.height||280;
    dc.setAttribute('aria-label',od.getAttribute('aria-label')||'');
    od.parentNode.replaceChild(dc,od);
    DR.id=null;drawDrum();
    if(S.on)dkick();
  }
}
var pcur0=0;
function hookNav(){
  if(typeof root.patOpen106==='function'&&!root.patOpen106._v197){
    var po=root.patOpen106;
    root.patOpen106=function(u){var r=po.apply(this,arguments);try{if(u===UNIT)enhance()}catch(e){}return r};
    root.patOpen106._v197=1;
  }
  if(typeof root.afterShow95==='function'&&!root.afterShow95._v197){
    var as=root.afterShow95;
    root.afterShow95=function(id){var r=as.apply(this,arguments);try{if($$('mb186'))enhance()}catch(e){}return r};
    root.afterShow95._v197=1;
  }
}
var mo=null;
function watch(){
  var el=$$('patterns');if(!el||mo||typeof MutationObserver!=='function')return;
  /* v186 open() re-renders #mb186 on every song pick; v194 re-enhances it; we follow. */
  mo=new MutationObserver(function(){if($$('mb194plate')||$$('mb186drum'))try{enhance()}catch(e){}});
  mo.observe(el,{childList:true,subtree:true});
}
function boot(){css();hookPlayer();hookNav();watch();try{if($$('mb186'))enhance()}catch(e){}}
document.addEventListener('visibilitychange',function(){
  if(document.hidden){if(praf){cancelAnimationFrame(praf);praf=0}if(DR.raf){cancelAnimationFrame(DR.raf);DR.raf=0}}
  else{pkick();dkick()}
});
root.addEventListener('resize',function(){if($$('mb197plate')&&psize())ppaint();if($$('mb197drum'))drawDrum()});
document.addEventListener('fullscreenchange',function(){setTimeout(function(){if(psize())ppaint()},80)});
document.addEventListener('webkitfullscreenchange',function(){setTimeout(function(){if(psize())ppaint()},80)});
document.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('#mb194fs,#mb194exit');if(b)setTimeout(function(){if(psize())ppaint()},120)},true);
boot();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);
root.addEventListener('load',boot);
root.IL197={version:VER,shapes:NICE,
  shapeLog:function(){return shapeLog.slice()},
  state:function(){return{t0:S.t0,N:N,shape:curIdx,blend:blend,pending:pendIdx,on:S.on,id:S.id,k:S.k,spb:S.spb,beat:songBeat(),tonic:tonic,plateRaf:!!praf,drumRaf:!!DR.raf,an:!!an,plateMs:+pms.toFixed(2),drumMs:+dms.toFixed(2),heldMs:Math.round(now()-heldAt),plateFrames:pfr,drumFrames:dfr,reduced:reduced()}},
  audit:function(){var c={},q=0;for(var i=0;i<N;i++){var k=Math.round(g[i*2]*640)+','+Math.round(g[i*2+1]*640);if(!c[k]){c[k]=1;q++}}return{N:N,distinct:q}},
  drumLog:function(){return DR.log.slice()},drumGeom:function(){return DR.geom||null},clearDrumLog:function(){DR.log=[];DR.lit={}}};
})(typeof window!=='undefined'?window:globalThis);

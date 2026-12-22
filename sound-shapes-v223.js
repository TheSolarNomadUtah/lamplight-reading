/* sound-shapes-v223.js (r94): Sound Draws Shapes goes live (Ignacio, 2026-12-20; Curator's research pack, CC0 originals live-plate.js / live-tone.js).
   One slider with 16 stops (the same 16 shapes and kid labels as before, in pitch order) drives a gentle steady tone (196-880 Hz) and a
   4,000-grain (2,500 on small screens) sand plate that scatters between resonances and settles into crisp lines on each one.
   Plate maths adapted from v106 patChladni106 (same sign, so the kid labels still match) and the v197 Music Box plate engine.
   ES5 only (iOS 15), no network, no storage writes, one OscillatorNode through the app's own ac() bus (limiter and -6 dB ceiling).
   Installs after v181/v182/v183 have hooked the Sound screen (window load), wrapping patSoundDraw106, patSoundRun106, patSoundTone106,
   patSoundMode106, patOpen106, showCore10_97, afterShow95 and lampSfxSet73 with its own mark (_ss223). The tone stops softly on every leave
   path (Back, Home, other screens, hide, pagehide, Soft sounds off, a Pause tap, a 25 s idle fade) and a watchdog stops it if the canvas is
   gone. Spanish strings live in this file (lang/es.json is untouched). Idempotent (mark _lpSoundShapes223).
   r96 (Ignacio t884u, Option A of Curator's up-down dial pack, CC0 up-down-dials-v223.js): a vertical ribbed pitch wheel with up/down steppers sits beside the plate and drives the
   same slider through its own events (UpDownDials.bindRange), so the tone, snap and Bedtime Glow gain are the r94 code. The slider stays, in step with the wheel. The wheel is
   destroyed on every leave path. */
(function(root){
'use strict';
var MARK='_lpSoundShapes223';
if(root[MARK])return;root[MARK]=1;
var doc=root.document;
var MODES=[[1,2],[1,3],[2,3],[1,4],[2,4],[3,4],[1,5],[2,5],[3,5],[1,6],[2,6],[4,5],[3,6],[4,6],[2,7],[3,7]]; /* sorted by n*n+m*m = pitch order */
var K=MODES.length,F_LO=196,F_HI=880,SIGMA=.22,FLOOR=.08,PI=Math.PI,HOLD=7000,IDLE_MS=25000;
var SQ=[],FREQ=[],i;
for(i=0;i<K;i++)SQ[i]=MODES[i][0]*MODES[i][0]+MODES[i][1]*MODES[i][1];
for(i=0;i<K;i++)FREQ[i]=F_LO+(F_HI-F_LO)*(SQ[i]-SQ[0])/(SQ[K-1]-SQ[0]);
var ES={
  'Slide the tone':'Desliza el tono',
  'Pitch wheel':'Rueda de tono',
  'Higher':'Más agudo',
  'Lower':'Más grave',
  'Slide to change the tone and the shape':'Desliza para cambiar el tono y la forma',
  'Play the tone':'Oír el tono',
  'Pause the tone':'Pausar el tono',
  'Tap to hear again':'Toca para oír otra vez',
  'Soft sounds are off':'Los sonidos suaves están apagados',
  'Cannot hear it? Check that the silent switch is off and the volume is up.':'¿No lo oyes? Revisa que el interruptor de silencio esté apagado y que el volumen esté alto.'
};
var Z={mounting:false,dl:null,cv:null,raf:0,guard:0,frames:0,moveT:0,last:0,u:0,tgt:0,tone:null,idleT:0,idle:false,installed:false};
var TN={osc:null,gain:null};
function $(id){return doc.getElementById(id)}
function esLang(){try{return (typeof LANG==='string'&&LANG==='es')||(typeof curLang==='function'&&curLang()==='es')}catch(e){return false}}
function t(s){return (esLang()&&ES[s])?ES[s]:s}
function kid(n,m){var a=root.IL181&&root.IL181.soundModes,j;
  if(a)for(j=0;j<a.length;j++)if(a[j][0]===n&&a[j][1]===m)return typeof root.IL181.t==='function'?root.IL181.t(a[j][2]):a[j][2];
  return n+' \u00b7 '+m}
function night(){try{return typeof patNight==='function'&&!!patNight()}catch(e){return false}}
function sfxOn(){try{return typeof lampSfxOn73==='function'?!!lampSfxOn73():true}catch(e){return true}}
function reducedNow(){try{return (typeof patReduced==='function'&&!!patReduced())||!!(root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)').matches)}catch(e){return false}}
function small(){var w=Math.min(root.innerWidth||800,root.innerHeight||800),mem=+((root.navigator&&root.navigator.deviceMemory)||4);return w<=480||mem<=2}
function plateCircle(){try{return !(typeof PAT106==='object'&&PAT106.ch&&PAT106.ch.plate==='square')}catch(e){return true}}
function findStop(n,m){var j;for(j=0;j<K;j++)if(MODES[j][0]===n&&MODES[j][1]===m)return j;return -1}

/* ---- plate maths (Curator live-plate.js, CC0) ---- */
function drive(u,out){
  var A=0,j,a,sum=0,f,d;
  for(j=0;j<K;j++){a=(1/(1+((u-j)/SIGMA)*((u-j)/SIGMA))-FLOOR)/(1-FLOOR);out.w[j]=a>0?a:0;sum+=out.w[j]} /* FLOOR: on a stop the neighbours' weight is exactly 0, so a resonance draws its pure shape */
  for(j=0;j<K;j++)out.w[j]/=(sum||1);
  j=Math.min(K-2,Math.floor(u));if(j<0)j=0;f=u-j;
  f=f<.5?.5*Math.pow(2*f,2):1-.5*Math.pow(2*(1-f),2);
  out.hz=FREQ[j]+(FREQ[j+1]-FREQ[j])*f;
  d=Math.abs(u-Math.round(u));out.A=1/(1+(d/SIGMA)*(d/SIGMA));
  return out;
}
var TT={z:0,gx:0,gy:0};
function plate(w,x,y,o){
  var z=0,gx=0,gy=0,j,n,m,cnx,cmx,cny,cmy,snx,smx,sny,smy;
  for(j=0;j<K;j++){if(!w[j])continue;
    n=MODES[j][0]*PI;m=MODES[j][1]*PI;
    cnx=Math.cos(n*x);cmx=Math.cos(m*x);cny=Math.cos(n*y);cmy=Math.cos(m*y);
    snx=Math.sin(n*x);smx=Math.sin(m*x);sny=Math.sin(n*y);smy=Math.sin(m*y);
    z+=w[j]*(cnx*cmy-cmx*cny);
    gx+=w[j]*(-n*snx*cmy+m*smx*cny);
    gy+=w[j]*(-m*cnx*smy+n*cmx*sny);
  }
  o.z=z;o.gx=gx;o.gy=gy;
}
function step(g,w,A,dt){
  var N=g.length>>1,k=dt*30,j,x,y,az,len,h,v,sg,hop=.012*k,walk=.08*dt,scatter=.03+.05*(1-A),tp=.02*(1-A)*k;
  for(j=0;j<N;j++){
    if(tp>0&&Math.random()<tp){g[2*j]=.02+.96*Math.random();g[2*j+1]=.02+.96*Math.random();continue} /* between resonances some sand is thrown up, so no old line keeps hogging it (x=y is nodal in every mode) */
    x=g[2*j];y=g[2*j+1];
    plate(w,x,y,TT);az=TT.z<0?-TT.z:TT.z;if(az>1)az=1;sg=TT.z>0?1:-1;
    len=Math.sqrt(TT.gx*TT.gx+TT.gy*TT.gy)||1;
    h=hop*(.14+az*(.5+1.5*A))+scatter*k*.2*(1-A);
    v=walk*A*(az*3<1?az*3:1);
    x+=(Math.random()-.5)*2*h-sg*TT.gx/len*v;
    y+=(Math.random()-.5)*2*h-sg*TT.gy/len*v;
    if(x<.01)x=.02-x;else if(x>.99)x=1.98-x;
    if(y<.01)y=.02-y;else if(y>.99)y=1.98-y;
    g[2*j]=x;g[2*j+1]=y;
  }
}

/* ---- tone (Curator live-tone.js, CC0): one sine + faint octave, gain eased, never a click ---- */
function audioCtx(){try{return typeof ac==='function'?ac():null}catch(e){return null}}
function toneStart(hz){
  if(TN.osc)return true;
  if(!sfxOn())return false;
  var c=audioCtx();if(!c)return false;
  try{
    var o=c.createOscillator(),g=c.createGain(),now=c.currentTime,vol=night()?.035:.07;
    try{o.setPeriodicWave(c.createPeriodicWave(new Float32Array([0,0,0]),new Float32Array([0,1,.12])))}catch(e0){o.type='sine'}
    o.frequency.value=hz;g.gain.value=0;
    o.connect(g);g.connect(c.destination);
    g.gain.setTargetAtTime(vol,now,.12);
    o.start();TN.osc=o;TN.gain=g;
    return true;
  }catch(e){TN.osc=null;TN.gain=null;return false}
}
function toneHz(hz){var c=audioCtx();if(!c||!TN.osc)return;try{TN.osc.frequency.setTargetAtTime(hz,c.currentTime,.05)}catch(e){}}
function toneStop(quick){
  clearTimeout(Z.idleT);Z.idleT=0;
  var o=TN.osc,g=TN.gain;TN.osc=null;TN.gain=null;
  if(!o)return;
  var c=audioCtx();
  try{
    var now=c.currentTime;
    g.gain.cancelScheduledValues(now);g.gain.setValueAtTime(g.gain.value,now);
    g.gain.setTargetAtTime(0,now,quick?.02:.3);
    o.stop(now+(quick?.12:2));
  }catch(e){try{o.stop()}catch(e2){}}
  setTimeout(function(){try{o.disconnect()}catch(e3){}try{g.disconnect()}catch(e4){}},quick?400:2300);
}
function idleReset(){
  clearTimeout(Z.idleT);Z.idleT=0;
  if(!TN.osc)return;
  Z.idleT=setTimeout(function(){Z.idleT=0;toneStop(false);Z.idle=true;refreshBtn()},IDLE_MS);
}

/* ---- r96 pitch wheel ---- */
function syncDial(v){var d=Z.dl;if(d&&Math.abs(d.get()-v)>.01)d.set(v,'bind')}
function dialOff(){var d=Z.dl;Z.dl=null;if(d){try{d.destroy()}catch(e){}}}
function leave(q){stopAll(q);dialOff()}
function gone(){var c=$('patChCv');return !(c&&c===Z.cv&&doc.documentElement.contains(c))}

/* ---- loop / guard ---- */
function alive(){
  var cv=$('patChCv');
  return !!(cv&&cv===Z.cv&&doc.documentElement.contains(cv)&&!doc.hidden&&cv.getClientRects().length>0);
}
function ensureGuard(){if(!Z.guard)Z.guard=setInterval(function(){if(!alive()){stopAll(true);if(gone())dialOff()}else if(!Z.raf&&!TN.osc){clearInterval(Z.guard);Z.guard=0}},300)}
function stopLoop(){if(Z.raf){try{root.cancelAnimationFrame(Z.raf)}catch(e){}Z.raf=0}}
function stopAll(quick){
  stopLoop();
  toneStop(quick!==false);
  if(Z.guard){clearInterval(Z.guard);Z.guard=0}
  refreshBtn();
}
function startLoop(){
  if(Z.raf||!Z.cv||!alive())return;
  Z.last=0;Z.raf=root.requestAnimationFrame(frame);ensureGuard();
}
function poke(){
  Z.moveT=root.performance.now();
  if(!Z.cv)return;
  if(Z.reduced)return;
  startLoop();
}
function frame(ts){
  Z.raf=0;
  if(!alive()){stopAll(true);if(gone())dialOff();return}
  var z=Z,dt=z.last?Math.min(.05,(ts-z.last)/1000):.033;
  if(z.last&&ts-z.last<z.cap-2){Z.raf=root.requestAnimationFrame(frame);return}
  z.last=ts;z.frames++;
  z.u+=(z.tgt-z.u)*Math.min(1,dt*10);if(Math.abs(z.tgt-z.u)<.0005)z.u=z.tgt;
  drive(z.u,z.dr);step(z.g,z.dr.w,z.dr.A,dt);paint();info();
  if(ts-z.moveT<HOLD||z.u!==z.tgt)Z.raf=root.requestAnimationFrame(frame);
  else if(!TN.osc&&Z.guard){clearInterval(Z.guard);Z.guard=0}
}
function settleNow(){
  var z=Z,j,moved=Math.abs(z.u-z.tgt)>.3;if(!z.cv)return;
  z.u=z.tgt;drive(z.u,z.dr);
  if(moved){for(j=0;j<24;j++)step(z.g,z.dr.w,.15,1/30);drive(z.u,z.dr)} /* a jump passes between resonances first */
  for(j=0;j<160;j++)step(z.g,z.dr.w,z.dr.A,1/30);
  paint();info();
}

/* ---- paint: one ImageData density map (v197 method) in the plate's own sand colours ---- */
var BGD=[232,200,148],INKD=[90,70,50],BGN=[13,15,26],INKN=[216,200,164];
function paint(){
  var z=Z,W=z.W,N=z.N,g=z.g,acc=z.acc,d=z.d,nt=night(),bg=nt?BGN:BGD,ink=nt?INKN:INKD,circ=plateCircle(),mask=z.mask,j,ix,iy,v,r0,r1,r2,tot=W*W;
  acc.fill(0);
  for(j=0;j<N;j++){ix=(g[2*j]*W)|0;iy=(g[2*j+1]*W)|0;var q=iy*W+ix;acc[q]+=1;
    if(ix>0&&iy>0&&ix<W-1&&iy<W-1){acc[q+1]+=.4;acc[q-1]+=.4;acc[q+W]+=.4;acc[q-W]+=.4}}
  r0=ink[0]-bg[0];r1=ink[1]-bg[1];r2=ink[2]-bg[2];
  for(j=0;j<tot;j++){
    v=(circ&&!mask[j])?0:acc[j]*.75;if(v>1)v=1;
    d[4*j]=bg[0]+r0*v;d[4*j+1]=bg[1]+r1*v;d[4*j+2]=bg[2]+r2*v;d[4*j+3]=255;
  }
  z.cx.putImageData(z.img,0,0);
}
function info(){
  var z=Z;if(!z.nameEl)return;
  var r=Math.round(z.u),on=z.dr.A>.8,nm=on?kid(MODES[r][0],MODES[r][1]):'\u2026',hz=Math.round(z.dr.hz)+' Hz',j;
  if(z.nameTxt!==nm){z.nameTxt=nm;z.nameEl.textContent=nm}
  if(z.hzTxt!==hz){z.hzTxt=hz;z.hzEl.textContent=hz}
  var cur=on?r:-1;
  if(z.curStop!==cur){z.curStop=cur;
    for(j=0;j<z.btns.length;j++)if(z.btns[j])z.btns[j].classList.toggle('on',j===cur)}
}

/* ---- tone button ---- */
function iconSvg(playing){
  return '<svg class="ss223-ic" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="'+(playing?'M2 12 Q5 3 8 12 T14 12 T20 12':'M2 12 L22 12')+'" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
}
function refreshBtn(){
  var b=Z.btn;if(!b)return;
  var off=!sfxOn(),playing=!!TN.osc,label=off?t('Soft sounds are off'):(playing?t('Pause the tone'):(Z.idle?t('Tap to hear again'):t('Play the tone')));
  if(Z.btnTxt===label&&Z.btnPlay===playing)return;
  Z.btnTxt=label;Z.btnPlay=playing;
  b.innerHTML=iconSvg(playing)+'<span>'+label+'</span>';
  b.setAttribute('aria-pressed',playing?'true':'false');
  b.setAttribute('aria-disabled',off?'true':'false');
  b.classList.toggle('ss223-off',off);
}
function gesture(){
  if(!Z.cv||$('patChCv')!==Z.cv)return;
  if(!TN.osc&&sfxOn()){drive(Z.tgt,Z.tr);if(toneStart(Z.tr.hz)){Z.idle=false;ensureGuard()}}
  idleReset();refreshBtn();
}
function resow(){
  /* r94 (Professor Pi): x=y is nodal in all 16 modes, so sand that lands there never leaves. When the stop changes, re-sow 70% of the grains
     near the diagonal plus 15% of the rest at random, so the diagonal cannot hoard the sand over many jumps. */
  var g=Z.g,N=g.length>>1,j,d,x,y;
  for(j=0;j<N;j++){
    x=g[2*j];y=g[2*j+1];d=x-y;if(d<0)d=-d;
    if(Math.random()<(d<.03?.7:.15)){g[2*j]=.02+.96*Math.random();g[2*j+1]=.02+.96*Math.random()}
  }
}
function setTarget(v){
  var r=Math.round(v);
  Z.tgt=Math.abs(v-r)<.15?r:v;
  if(Z.tgt===r&&Z.sl&&+Z.sl.value!==r)Z.sl.value=r;
  drive(Z.tgt,Z.tr);toneHz(Z.tr.hz);idleReset();
  var s=Math.round(Z.tgt);
  Z.jumped=false;
  if(Z.g&&Z.rs!==undefined&&Math.abs(s-Z.rs)>=1){resow();Z.jumped=true}
  Z.rs=s;
  try{if(typeof PAT106==='object'&&PAT106.ch){PAT106.ch.n=MODES[s][0];PAT106.ch.m=MODES[s][1]}}catch(e){}
  if(Z.sl)Z.sl.setAttribute('aria-valuetext',(Z.tr.A>.8?kid(MODES[s][0],MODES[s][1])+', ':'')+Math.round(Z.tr.hz)+' Hz');
  poke();
}

/* ---- mount on the Sound Draws Shapes screen ---- */
function css(){
  if($('ss223-css'))return;
  var s=doc.createElement('style');s.id='ss223-css';
  s.textContent=
   '#patterns .ss223{max-width:420px;margin:4px auto 0;text-align:center}'+
   '#patterns .ss223-info{margin:4px 0 0;min-height:1.7em;font-weight:600;color:var(--ink,#2f2a24);overflow-wrap:anywhere}'+
   '#patterns .ss223-hz{font-weight:400;color:var(--soft,#7a6f60);white-space:nowrap}'+
   '#patterns .ss223 input.ss223-sl{-webkit-appearance:none;appearance:none;display:block;width:100%;height:48px;margin:2px 0;padding:0;border:0;background:transparent;cursor:pointer;touch-action:pan-y;color:var(--acc,#4e6b5c)}'+
   '#patterns .ss223 input.ss223-sl::-webkit-slider-runnable-track{height:12px;border-radius:8px;background:var(--card,#fffdf8);border:2px solid var(--ink,#2f2a24)}'+
   '#patterns .ss223 input.ss223-sl::-moz-range-track{height:8px;border-radius:8px;background:var(--card,#fffdf8);border:2px solid var(--ink,#2f2a24)}'+
   '#patterns .ss223 input.ss223-sl::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:40px;height:40px;margin-top:-14px;border-radius:50%;background:var(--acc,#4e6b5c);border:3px solid var(--card,#fffdf8);box-shadow:0 0 0 2px var(--ink,#2f2a24)}'+
   '#patterns .ss223 input.ss223-sl::-moz-range-thumb{width:34px;height:34px;border-radius:50%;background:var(--acc,#4e6b5c);border:3px solid var(--card,#fffdf8);box-shadow:0 0 0 2px var(--ink,#2f2a24)}'+
   '#patterns .ss223 input.ss223-sl:focus-visible{outline:3px solid var(--hi,#c28500);outline-offset:2px;border-radius:12px}'+
   '#patterns .ss223-tone{display:inline-flex;align-items:center;gap:8px;min-height:48px;min-width:48px;margin:2px 0 4px}'+
   '#patterns .ss223-tone.ss223-off{opacity:.8}'+
   '#patterns .ss223-hint{margin:2px 0 8px}'+
   '#patterns .ss223-row{display:flex;align-items:center;justify-content:center;gap:10px;max-width:520px;margin:12px auto;box-sizing:border-box}'+
   '#patterns .ss223-pl{flex:1 1 0;min-width:0;max-width:420px}'+
   '#patterns .ss223-pl canvas.pat-cv{margin:0}'+
   '#patterns .ss223-side{flex:0 0 auto;--udd-h:132px}'+
   '#patterns .ss223-side .udd{gap:4px}'+
   '#patterns .ss223-side .udd-trk{width:52px}'+
   '#patterns .ss223-side .udd-b{min-width:52px;min-height:48px;touch-action:manipulation}'+
   '#patterns .ss223-side .udd-trk,#patterns .ss223-side .udd-b{background:var(--card,#fffdf8);border-color:var(--ink,#2f2a24)}'+
   '#patterns .ss223-side .udd-b{color:var(--ink,#2f2a24)}'+
   '#patterns .ss223 input.ss223-sl[hidden]{display:none!important}'+ /* r100: out of layout, tab order and the accessibility tree */
   '@media (min-width:600px){#patterns .ss223-side{--udd-h:196px}}';
  doc.head.appendChild(s);
}
function mount(){
  var cv=$('patChCv');if(!cv||!cv.parentNode)return;
  css();stopAll(true);
  dialOff();
  var pp=cv.parentNode;
  if(pp.classList&&pp.classList.contains('ss223-pl')){var oldRow=pp.parentNode,gp=oldRow.parentNode;gp.insertBefore(cv,oldRow);gp.removeChild(oldRow)}
  var old=cv.parentNode.querySelector('[data-ss223]');if(old&&old.parentNode)old.parentNode.removeChild(old);
  var W=cv.width||360,N=small()?2500:4000,rd=reducedNow(),j;
  if(rd)N=1500;
  var box=doc.createElement('div');box.className='ss223';box.setAttribute('data-ss223','1');
  box.innerHTML='<p class="ss223-info" data-ss223-info><span data-ss223-name></span> <span class="ss223-hz" data-ss223-hz></span></p>'+
    '<input type="range" class="ss223-sl" data-ss223-sl min="0" max="'+(K-1)+'" step="0.01" value="0" hidden aria-hidden="true" tabindex="-1">'+ /* r100 (Ignacio): the duplicate horizontal slider is hidden; it stays in the DOM only as the engine the vertical wheel drives through bindRange */
    '<button type="button" class="ss223-tone" data-ss223-tone></button>'+
    '<p class="soft ss223-hint">'+t('Cannot hear it? Check that the silent switch is off and the volume is up.')+'</p>';
  var row=doc.createElement('div');row.className='ss223-row';row.setAttribute('data-ss223-row','1');
  var pl=doc.createElement('div');pl.className='ss223-pl';var side=doc.createElement('div');side.className='ss223-side';side.setAttribute('data-ss223-side','1');
  cv.parentNode.insertBefore(row,cv);pl.appendChild(cv);row.appendChild(pl);row.appendChild(side);
  row.parentNode.insertBefore(box,row.nextSibling);
  var st0=0;try{var ch=PAT106.ch;if(ch&&ch.n!=null){st0=findStop(ch.n,ch.m);if(st0<0)st0=0}}catch(e){}
  Z.cv=cv;Z.cx=cv.getContext('2d');Z.W=W;Z.N=N;Z.reduced=rd;Z.cap=small()?33:16;
  Z.g=new Float32Array(N*2);for(j=0;j<N*2;j++)Z.g[j]=.02+.96*Math.random();
  Z.img=Z.cx.createImageData(W,W);Z.d=Z.img.data;Z.acc=new Float32Array(W*W);
  Z.mask=new Uint8Array(W*W);var rr=(W/2-2)*(W/2-2),mx,my;
  for(my=0;my<W;my++)for(mx=0;mx<W;mx++){var dx=mx+.5-W/2,dy=my+.5-W/2;Z.mask[my*W+mx]=(dx*dx+dy*dy<=rr)?1:0}
  Z.dr={w:new Float32Array(K),hz:0,A:1};Z.tr={w:new Float32Array(K),hz:0,A:1};
  Z.u=st0;Z.tgt=st0;Z.rs=st0;Z.jumped=false;drive(Z.u,Z.dr);drive(Z.tgt,Z.tr);
  Z.sl=box.querySelector('[data-ss223-sl]');Z.btn=box.querySelector('[data-ss223-tone]');
  Z.nameEl=box.querySelector('[data-ss223-name]');Z.hzEl=box.querySelector('[data-ss223-hz]');
  Z.nameTxt=null;Z.hzTxt=null;Z.curStop=-2;Z.btnTxt=null;Z.btnPlay=null;Z.idle=false;Z.frames=0;
  Z.sl.value=st0;
  Z.btns=[];
  var host=$('patterns'),bs=host?host.querySelectorAll('.pat-row button[onclick*="patSoundMode106"]'):[],mm,b;
  for(j=0;j<bs.length;j++){b=bs[j];mm=/patSoundMode106\((\d+),(\d+)\)/.exec(b.getAttribute('onclick')||'');if(mm){var ix=findStop(+mm[1],+mm[2]);if(ix>=0)Z.btns[ix]=b}}
  /* the Square/Circle plate button redraws the sand */
  var pb=host?host.querySelector('[data-sound181-plate]'):null;
  if(pb){var po=pb.onclick;pb.onclick=function(){var r=po?po.apply(this,arguments):undefined;if(Z.reduced){paint()}else poke();return r}}
  var sl=Z.sl;
  sl.addEventListener('pointerdown',gesture);
  sl.addEventListener('touchstart',gesture,{passive:true});
  sl.addEventListener('mousedown',gesture);
  sl.addEventListener('keydown',function(e){
    var k=e.key,r=Math.round(Z.tgt),to=null;
    if(k==='ArrowRight'||k==='ArrowUp')to=Math.min(K-1,r+1);
    else if(k==='ArrowLeft'||k==='ArrowDown')to=Math.max(0,r-1);
    if(to!==null){e.preventDefault();gesture();sl.value=to;setTarget(to);syncDial(to);if(Z.reduced)settleNow()}
    else if(k==='Home'||k==='End'||k==='PageUp'||k==='PageDown')gesture();
  });
  sl.addEventListener('input',function(){setTarget(+sl.value);if(Z.reduced){if(Z.jumped)settleNow();else{paint();info()}}}); /* r94: reduced motion repaints while dragging, one settle per new stop */
  sl.addEventListener('change',function(){var q=Math.round(+sl.value);if(q<0)q=0;if(q>K-1)q=K-1;sl.value=q;setTarget(q);if(Z.reduced)settleNow()}); /* r94: letting go snaps to the nearest stop */
  /* r96 Option A: the wheel drives the slider above through its own events; its taps count as the gesture that starts the tone */
  var UD=root.UpDownDials;
  if(UD&&UD.dial){
    var dl=UD.dial(side,{kind:'wheel',min:0,max:K-1,stops:K,pull:.18,release:'snap',steppers:true,value:+sl.value||0,label:t('Pitch wheel'),
      text:function(v){var q=Math.max(0,Math.min(K-1,Math.round(v)));return kid(MODES[q][0],MODES[q][1])+', '+Math.round(FREQ[q])+' Hz'}});
    UD.bindRange(sl,dl);Z.dl=dl;
    if(dl.up){dl.up.setAttribute('aria-label',t('Higher'));dl.down.setAttribute('aria-label',t('Lower'));
      [dl.up,dl.down].forEach(function(bt){bt.addEventListener('pointerdown',gesture);bt.addEventListener('touchstart',gesture,{passive:true});bt.addEventListener('mousedown',gesture);bt.addEventListener('click',gesture)})}
    dl.el.addEventListener('keydown',gesture);
    dl.redraw();
  }
  Z.btn.addEventListener('click',function(){
    if(!sfxOn()){refreshBtn();return}
    if(TN.osc){toneStop(false);Z.idle=false;refreshBtn()}
    else{drive(Z.tgt,Z.tr);if(toneStart(Z.tr.hz)){Z.idle=false;idleReset();ensureGuard()}refreshBtn()}
  });
  refreshBtn();
  if(rd)settleNow();
  else{paint();info();poke()}
}

/* ---- hooks ---- */
function wrap(name,fn){
  var prev=root[name];if(typeof prev!=='function')return false;
  if(prev._ss223)return true;
  var nx=fn(prev);nx._ss223=1;root[name]=nx;return true;
}
function onScreen(){return !!(Z.cv&&$('patChCv')===Z.cv)}
function install(tries){
  if(Z.installed)return;
  if(typeof root.patSoundDraw106==='function'&&!root.patSoundDraw106._v181&&tries<30){setTimeout(function(){install(tries+1)},200);return}
  Z.installed=true;
  wrap('patSoundDraw106',function(prev){return function(){
    leave(true);Z.mounting=true;var r;
    try{r=prev.apply(this,arguments)}finally{Z.mounting=false}
    try{mount()}catch(e){}
    return r;
  }});
  wrap('patSoundRun106',function(prev){return function(){if(Z.mounting)return;return prev.apply(this,arguments)}});
  wrap('patSoundTone106',function(prev){return function(){if(Z.mounting||onScreen())return;return prev.apply(this,arguments)}});
  wrap('patSoundMode106',function(prev){return function(n,m){
    var ix=findStop(n,m);
    if(ix<0||!onScreen()||!Z.sl)return prev.apply(this,arguments);
    gesture();Z.sl.value=ix;setTarget(ix);syncDial(ix);if(Z.reduced)settleNow();
  }});
  wrap('patOpen106',function(prev){return function(u){if(u!=='sound')leave(true);return prev.apply(this,arguments)}});
  wrap('showCore10_97',function(prev){return function(id){if(id!=='patterns')leave(true);return prev.apply(this,arguments)}});
  wrap('afterShow95',function(prev){return function(id){if(id!=='patterns')leave(true);return prev.apply(this,arguments)}});
  wrap('lampSfxSet73',function(prev){return function(on){var r=prev.apply(this,arguments);if(!on)stopAll(true);Z.idle=false;refreshBtn();return r}});
  doc.addEventListener('visibilitychange',function(){if(doc.hidden)stopAll(true);else if(onScreen())poke()});
  root.addEventListener('pagehide',function(){stopAll(true)});
  root.addEventListener('resize',function(){if(Z.dl)Z.dl.redraw()});
  root.soundLive223Stop=function(q){stopAll(q!==false)};
}
function simFrames(sec,fps){ /* test hook: the frame() maths without painting, for the diagonal pile-up gate */
  var n=Math.round(sec*fps),dt=Math.min(.05,1/fps),k;
  for(k=0;k<n;k++){Z.u+=(Z.tgt-Z.u)*Math.min(1,dt*10);if(Math.abs(Z.tgt-Z.u)<.0005)Z.u=Z.tgt;drive(Z.u,Z.dr);step(Z.g,Z.dr.w,Z.dr.A,dt)}
}
root.SS223={leave:leave,state:Z,sim:simFrames,tone:TN,modes:MODES,freq:FREQ,drive:drive,stopAll:stopAll,settle:settleNow,plate:plate,version:223};
if(doc.readyState==='complete')setTimeout(function(){install(0)},0);
else root.addEventListener('load',function(){setTimeout(function(){install(0)},0)});
})(typeof window!=='undefined'?window:this);

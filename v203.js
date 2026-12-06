// v203 (test copy): Trace a letter voice off behind a flag, and a calmer Color drift with Sparkle.
// Wrap-only, loads last (after council-fixes.js). Every wrap keeps a _lpPrev link and looks for its own mark
// through the whole chain (LESSONS 40). No voice files, clips or voice code removed. No lang/*.json edits:
// the one new English line has its Spanish in /workspace/audit-v203/es-drafts-v203.json (draft only).
(function(root){
'use strict';
var MARK='_lp203';
function hasMark(f,m){for(var i=0;f&&i<64;i++){if(f[m])return true;f=f._lpPrev}return false}
function wrapG(obj,name,make){var prev=obj&&obj[name];if(typeof prev!=='function'||hasMark(prev,MARK))return false;
 var next=make(prev);next[MARK]=1;next._lpPrev=prev;obj[name]=next;return true}
function $(id){return document.getElementById(id)}
function open(id){var e=$(id);return !!(e&&!e.classList.contains('hidden'))}

/* ---------- 1. Trace a letter: voice off ----------
   LAMP_TRACE_VOICE=false (default) turns off the two voice lines Trace plays: the speaker button (v10
   speak(L)) and "Yes! L!" when a letter is finished (v16 traceCheck). speak() is skipped only while the Trace
   screen is open; the speaker button is hidden under the same flag so no dead button is left. The stroke bells
   (instrument notes, not a voice) stay. Set window.LAMP_TRACE_VOICE=true to bring the voice back. */
if(typeof root.LAMP_TRACE_VOICE==='undefined')root.LAMP_TRACE_VOICE=false;
function traceVoiceOn(){return root.LAMP_TRACE_VOICE===true}
function traceMuteClass(){document.documentElement.classList.toggle('lp203-trace-mute',!traceVoiceOn())}

/* ---------- 2. Color drift with Sparkle ----------
   Color drift itself is unchanged: v16's #pstudio.trip #pcv, filter hue-rotate 0 -> 360deg over 9 s, linear,
   and v16's prefers-reduced-motion rule still turns it off. While drift is on, Sparkle stars are rationed so a
   Mandala 24 scribble cannot fill the screen: at most RATE stars a second (short bursts up to BURST). Stars
   keep their colour. On night paper the glow under them is brightness-capped so a heavy stroke stays the
   chosen colour (Color drift can move it) instead of climbing to a white disc. Drift off: Sparkle is exactly as before. */
var RATE=90,BURST=12,DENSE=150,HALF=2.5,GLOW_N=24;
var tok=BURST,lastT=0,dens=0,densT=0,glowSeg=0,inSp=0;
function driftOn(){return !!(typeof PT==='object'&&PT&&PT.trip&&open('paint'))}
function now(){return (root.performance&&performance.now)?performance.now():Date.now()}
function decay(t){if(densT){dens*=Math.pow(.5,(t-densT)/1000/HALF)}densT=t}
function take(){var t=now();if(lastT)tok=Math.min(BURST,tok+(t-lastT)/1000*RATE);lastT=t;decay(t);if(tok<1)return false;tok-=1;dens+=1;return true}
function parseCol(c){var m;c=String(c||'');
 if((m=/^#([0-9a-f]{6})$/i.exec(c)))return[parseInt(m[1].slice(0,2),16),parseInt(m[1].slice(2,4),16),parseInt(m[1].slice(4,6),16),1];
 if((m=/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/i.exec(c)))return[+m[1],+m[2],+m[3],m[4]==null?1:+m[4]];
 return null}
/* Keep the star's hue and saturation (no wash toward grey). Night glow under Sparkle+drift is
   capped: after a few additive passes the stroke is source-over in the chosen color, so the disc
   stays that color (and Color drift can move it) instead of climbing to white. Light strokes
   (glowSeg low) still use the original lighter glow, so a quiet scribble looks as before. */
function tintA(c,w,a){var p=parseCol(c);if(!p)return c;
 return 'rgba('+Math.round(p[0]+(255-p[0])*w)+','+Math.round(p[1]+(255-p[1])*w)+','+Math.round(p[2]+(255-p[2])*w)+','+a+')'}
function hookSparkle(){
 wrapG(root,'paintSparkleSeg101',function(prev){return function(x,a,b){
  if(!driftOn()||!x)return prev.apply(this,arguments);
  if(!take())return;
  return prev.apply(this,arguments);
 }});
 wrapG(root,'brushStyle',function(prev){return function(x){
  prev.apply(this,arguments);
  if(!inSp||!x||!(typeof PT==='object'&&PT&&PT.dark&&PT.tool==='glow'))return;
  var k=Math.min(1,glowSeg/GLOW_N);
  if(k<.25)return; /* first few moves: the original lighter glow, so a light scribble is unchanged */
  /* Then source-over a bright tint for the rest of the stroke: new areas still get coloured,
     already-painted areas stay that colour instead of climbing to white. */
  x.globalCompositeOperation='source-over';
  x.strokeStyle=tintA(PT.col,.72,.55);x.shadowColor=tintA(PT.col,.4,.7);
 }});
 wrapG(root,'paintSeg',function(prev){return function(){
  if(!driftOn()||!(typeof PT==='object'&&PT&&PT.tool==='sparkle'))return prev.apply(this,arguments);
  inSp++;glowSeg++;
  try{return prev.apply(this,arguments)}finally{inSp--}
 }});
}
document.addEventListener('pointerdown',function(){if(open('paint'))glowSeg=0},true);

/* While drift is on, v192's session copy (a full-canvas drawImage of #pcv into its off-screen master after EVERY
   paint segment) is the main cost of a stroke: 3.4-4.0 s of a 6 s heavy-sparkle run at 4x CPU. v192 also copies on
   pointerup and before every rebuild/refit, so during a drift-on stroke the in-between copies are rationed to one
   pass every COPY_MS, and a pass is never one big task: the canvas is copied in NBANDS horizontal bands, one band per
   timer task (about 3 ms each at 4x CPU on a 1280 canvas; a one-piece copy was 25-35 ms and, on top of the paint
   segment, reached 84 ms). Nothing is lost: pointerup/cancel start a pass at once (and any full copy v192 makes
   there simply replaces it); leaving the screen, hiding the page or a rebuild (show/visibilitychange/pagehide)
   finish whatever is pending in one piece, right then. Only the copy of #pcv into a detached canvas, only inside a
   drift-on paintSeg; every other drawImage is untouched. */
var COPY_MS=200,NBANDS=10,inSeg=0,lastCopy=0,pend=null,pendT=0,DI=null,pass=null,penUp=1;
function stopPass(){if(pass){clearTimeout(pass.t);pass=null}}
function flushCopy(){clearTimeout(pendT);pendT=0;var c=pend||(pass&&pass.c);pend=null;stopPass();if(!c||!DI)return;var cv=$('pcv');
 if(cv&&c.canvas&&c.canvas.width===cv.width&&c.canvas.height===cv.height){try{DI.call(c,cv,0,0);lastCopy=now()}catch(e){}}}
function startPass(){
 pendT=0;var c=pend;if(!c||!DI||pass)return;var cv=$('pcv');
 if(!cv||!c.canvas||c.canvas.width!==cv.width||c.canvas.height!==cv.height){pend=null;return}
 pend=null;var h=cv.height,w=cv.width,bh=Math.ceil(h/NBANDS),y=0,p=pass={c:c,t:0};
 (function step(){
  if(pass!==p)return;var cv2=$('pcv');
  if(!cv2||cv2.width!==w||cv2.height!==h){pass=null;pend=null;return}
  try{DI.call(c,cv2,0,y,w,Math.min(bh,h-y),0,y,w,Math.min(bh,h-y))}catch(e){}
  y+=bh;
  if(y<h){p.t=setTimeout(step,0);return}
  pass=null;lastCopy=now();
  if(pend&&!pendT)pendT=setTimeout(startPass,penUp?0:COPY_MS);
 })();
}
function schedule(delay){if(!pendT&&!pass)pendT=setTimeout(startPass,Math.max(0,delay))}
function hookCopy(){
 var P=root.CanvasRenderingContext2D&&CanvasRenderingContext2D.prototype;if(!P||hasMark(P.drawImage,MARK))return;
 DI=P.drawImage;var next=function(img){
  if(img&&img.id==='pcv'&&arguments.length===3&&this.canvas&&!this.canvas.isConnected){
   if(inSeg){var t=now();pend=this;schedule(COPY_MS-(t-lastCopy));return}
   /* a whole-canvas copy made by someone else (v192 on pointerup, refit...) is newer than anything pending */
   if(pend===this){pend=null;clearTimeout(pendT);pendT=0}
   if(pass&&pass.c===this)stopPass();
  }
  return DI.apply(this,arguments)};
 next[MARK]=1;next._lpPrev=DI;P.drawImage=next;
}
function hookSeg(){wrapG(root,'paintSeg',function(prev){return function(){if(!driftOn())return prev.apply(this,arguments);inSeg++;try{return prev.apply(this,arguments)}finally{inSeg--}}})}
document.addEventListener('pointerdown',function(){penUp=0},true);
['pointerup','pointercancel'].forEach(function(ev){document.addEventListener(ev,function(){penUp=1;if(pend){clearTimeout(pendT);pendT=0;schedule(0)}},true)});
document.addEventListener('visibilitychange',function(){if(pend||pass)flushCopy()});
root.addEventListener('pagehide',function(){if(pend||pass)flushCopy()});

root.LampDrift203={rate:RATE,burst:BURST,dense:DENSE,glowN:GLOW_N,copyMs:COPY_MS,bands:NBANDS,density:function(){decay(now());return dens},pending:function(){return !!(pend||pass)}};

/* tiny teach note when drift is turned on (English; other languages skip it until a reviewed translation exists) */
var NOTE='Color drift: every color slowly travels around the color wheel, one trip every 9 seconds.';
var noteT=0;
function langEn(){try{var l=(typeof LANG!=='undefined'&&LANG)||document.documentElement.lang||'en';return /^en/i.test(l)}catch(e){return true}}
function noteText(){var t=(typeof gT==='function')?gT(NOTE):NOTE;if(t===NOTE&&!langEn())return '';return t}
function dropNote(){clearTimeout(noteT);document.querySelectorAll('[data-drift-note203]').forEach(function(n){n.remove()})}
function showNote(){
 dropNote();var st=$('pstudio');if(!st||!driftOn())return;var t=noteText();if(!t)return;
 var n=document.createElement('div');n.setAttribute('data-drift-note203','');n.setAttribute('role','status');n.textContent=t;
 st.appendChild(n);
 noteT=setTimeout(function(){n.classList.add('out203');noteT=setTimeout(dropNote,900)},8000);
}
function driftClick(){setTimeout(function(){if(driftOn())showNote();else dropNote()},0)}

var CSS='html.lp203-trace-mute #trace button[onclick^="speak("]{display:none!important}'+
 '#pstudio [data-drift-note203]{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);z-index:5;max-width:min(92%,30em);'+
 'box-sizing:border-box;padding:6px 12px;border-radius:12px;background:rgba(26,29,43,.94);color:#f4f0e6;font-size:.9rem;line-height:1.3;'+
 'text-align:center;pointer-events:none;opacity:1;transition:opacity .8s ease}'+
 '#pstudio [data-drift-note203].out203{opacity:0}'+
 '@media (prefers-reduced-motion:reduce){#pstudio [data-drift-note203]{transition:none}}';

function boot(){
 if(!$('lp203-css')){var s=document.createElement('style');s.id='lp203-css';s.textContent=CSS;document.head.appendChild(s)}
 traceMuteClass();
 wrapG(root,'speak',function(prev){return function(){if(!traceVoiceOn()&&open('trace'))return null;return prev.apply(this,arguments)}});
 wrapG(root,'show',function(prev){return function(id){if(pend||pass)try{flushCopy()}catch(e){}var r=prev.apply(this,arguments);try{traceMuteClass();if(id!=='paint')dropNote()}catch(e){}return r}});
 hookSparkle();hookCopy();hookSeg();
}
boot();
document.addEventListener('click',function(e){var t=e.target&&e.target.closest&&e.target.closest('#pstudio button[onclick^="PT.trip=!PT.trip"]');if(t)driftClick()},false);
root.addEventListener('load',boot);
setTimeout(boot,1500);
})(typeof window!=='undefined'?window:this);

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
   Mandala 24 scribble cannot fill the screen: at most RATE stars a second (short bursts up to BURST), and as
   they pile up the new stars get a little softer and less saturated. Drift off: Sparkle is exactly as before. */
var RATE=90,BURST=12,DENSE=150,HALF=2.5;
var tok=BURST,lastT=0,dens=0,densT=0;
function driftOn(){return !!(typeof PT==='object'&&PT&&PT.trip&&open('paint'))}
function now(){return (root.performance&&performance.now)?performance.now():Date.now()}
function decay(t){if(densT){dens*=Math.pow(.5,(t-densT)/1000/HALF)}densT=t}
function take(){var t=now();if(lastT)tok=Math.min(BURST,tok+(t-lastT)/1000*RATE);lastT=t;decay(t);if(tok<1)return false;tok-=1;dens+=1;return true}
function parseCol(c){var m;c=String(c||'');
 if((m=/^#([0-9a-f]{6})$/i.exec(c)))return[parseInt(m[1].slice(0,2),16),parseInt(m[1].slice(2,4),16),parseInt(m[1].slice(4,6),16),1];
 if((m=/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/i.exec(c)))return[+m[1],+m[2],+m[3],m[4]==null?1:+m[4]];
 return null}
function softCol(c,k){var p=parseCol(c);if(!p)return c;var g=.299*p[0]+.587*p[1]+.114*p[2],d=.35*k;
 var r=Math.round(p[0]+(g-p[0])*d),gg=Math.round(p[1]+(g-p[1])*d),b=Math.round(p[2]+(g-p[2])*d);
 return 'rgba('+r+','+gg+','+b+','+(p[3]*(1-.4*k)).toFixed(3)+')'}
function hookSparkle(){
 wrapG(root,'paintSparkleSeg101',function(prev){return function(x,a,b){
  if(!driftOn()||!x)return prev.apply(this,arguments);
  if(!take())return;
  var k=Math.min(1,dens/DENSE);
  if(k<.05)return prev.apply(this,arguments);
  var s=x.strokeStyle,f=x.fillStyle;
  try{x.strokeStyle=softCol(s,k);return prev.apply(this,arguments)}finally{x.strokeStyle=s;x.fillStyle=f}
 }});
}
/* While drift is on, v192's session copy (a full-canvas drawImage of #pcv into its off-screen master after EVERY
   paint segment) is the main cost of a stroke: 3.4-4.0 s of a 6 s heavy-sparkle run at 4x CPU. v192 also copies on
   pointerup and before every rebuild/refit, so during a drift-on stroke the in-between copies are rationed to one
   every COPY_MS (the latest one always lands, at the latest COPY_MS later, on pointerup, leave or hide). Only
   the copy of #pcv into a detached canvas, only inside a drift-on paintSeg; every other drawImage is untouched. */
var COPY_MS=200,inSeg=0,lastCopy=0,pend=null,pendT=0,DI=null;
function flushCopy(){clearTimeout(pendT);pendT=0;var c=pend;pend=null;if(!c||!DI)return;var cv=$('pcv');
 if(cv&&c.canvas&&c.canvas.width===cv.width&&c.canvas.height===cv.height){try{DI.call(c,cv,0,0);lastCopy=now()}catch(e){}}}
function hookCopy(){
 var P=root.CanvasRenderingContext2D&&CanvasRenderingContext2D.prototype;if(!P||hasMark(P.drawImage,MARK))return;
 DI=P.drawImage;var next=function(img){
  if(inSeg&&img&&img.id==='pcv'&&arguments.length===3&&this.canvas&&!this.canvas.isConnected){
   var t=now();if(t-lastCopy<COPY_MS){pend=this;if(!pendT)pendT=setTimeout(flushCopy,Math.max(0,COPY_MS-(t-lastCopy)));return}
   lastCopy=t;pend=null;
  }
  return DI.apply(this,arguments)};
 next[MARK]=1;next._lpPrev=DI;P.drawImage=next;
}
function hookSeg(){wrapG(root,'paintSeg',function(prev){return function(){if(!driftOn())return prev.apply(this,arguments);inSeg++;try{return prev.apply(this,arguments)}finally{inSeg--}}})}
['pointerup','pointercancel'].forEach(function(ev){document.addEventListener(ev,function(){if(pend)flushCopy()},true)});
document.addEventListener('visibilitychange',function(){if(pend)flushCopy()});
root.addEventListener('pagehide',function(){if(pend)flushCopy()});

root.LampDrift203={rate:RATE,burst:BURST,dense:DENSE,copyMs:COPY_MS,density:function(){decay(now());return dens},pending:function(){return !!pend}};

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
 wrapG(root,'show',function(prev){return function(id){if(pend)try{flushCopy()}catch(e){}var r=prev.apply(this,arguments);try{traceMuteClass();if(id!=='paint')dropNote()}catch(e){}return r}});
 hookSparkle();hookCopy();hookSeg();
}
boot();
document.addEventListener('click',function(e){var t=e.target&&e.target.closest&&e.target.closest('#pstudio button[onclick^="PT.trip=!PT.trip"]');if(t)driftClick()},false);
root.addEventListener('load',boot);
setTimeout(boot,1500);
})(typeof window!=='undefined'?window:this);

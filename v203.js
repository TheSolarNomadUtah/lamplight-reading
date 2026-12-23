(function(root){
'use strict';
var MARK='_lp203';
function hasMark(f,m){for(var i=0;f&&i<64;i++){if(f[m])return true;f=f._lpPrev}return false}
function wrapG(obj,name,make){var prev=obj&&obj[name];if(typeof prev!=='function'||hasMark(prev,MARK))return false;
var next=make(prev);next[MARK]=1;next._lpPrev=prev;obj[name]=next;return true}
function $(id){return document.getElementById(id)}
function open(id){var e=$(id);return !!(e&&!e.classList.contains('hidden'))}
if(typeof root.LAMP_TRACE_VOICE==='undefined')root.LAMP_TRACE_VOICE=false;
function traceVoiceOn(){return root.LAMP_TRACE_VOICE===true}
function traceMuteClass(){document.documentElement.classList.toggle('lp203-trace-mute',!traceVoiceOn())}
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
x.globalCompositeOperation='source-over';
x.strokeStyle=tintA(PT.col,.72,.55);x.shadowColor=tintA(PT.col,.4,.7);
}});
}
document.addEventListener('pointerdown',function(){if(open('paint'))glowSeg=0},true);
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
if(pend===this){pend=null;clearTimeout(pendT);pendT=0}
if(pass&&pass.c===this)stopPass();
}
return DI.apply(this,arguments)};
next[MARK]=1;next._lpPrev=DI;P.drawImage=next;
}
function hookSeg(){wrapG(root,'paintSeg',function(prev){return function(){
if(!driftOn())return prev.apply(this,arguments);
var sparkle=typeof PT==='object'&&PT&&PT.tool==='sparkle';
if(sparkle){inSp++;glowSeg++}
inSeg++;
try{return prev.apply(this,arguments)}finally{inSeg--;if(sparkle)inSp--}
}})}
document.addEventListener('pointerdown',function(){penUp=0},true);
['pointerup','pointercancel'].forEach(function(ev){document.addEventListener(ev,function(){penUp=1;if(pend){clearTimeout(pendT);pendT=0;schedule(0)}},true)});
document.addEventListener('visibilitychange',function(){if(pend||pass)flushCopy()});
root.addEventListener('pagehide',function(){if(pend||pass)flushCopy()});
root.LampDrift203={rate:RATE,burst:BURST,dense:DENSE,glowN:GLOW_N,copyMs:COPY_MS,bands:NBANDS,density:function(){decay(now());return dens},pending:function(){return !!(pend||pass)}};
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

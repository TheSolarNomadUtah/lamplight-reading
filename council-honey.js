/* council-honey.js (Council plan step 6, test copy; NOT for ship).
   Endless Honeycomb: one smooth zoom per step (Pi 2.4 option a). The 7-group stays (1, 7, 49, 343 = powers of 7).
   When the six groups are full, the picture zooms out by the real size ratio of the two drawings (about the square root
   of 7) and turns by atan(sqrt(3)/5) = 19.1066 degrees, both together, one continuous ease over 4.5 s, so the new picture
   starts exactly where the old one was (no jump, no snap, no flash). Each step adds one more 19.1066 turn, so the group of
   seven always sits the same way up as the first flower: that is the loop. Reduced motion: a 1.2 s crossfade instead.
   Re-root (after 343): crossfade. No new words; never "a bigger hexagon". No storage, no timers shown, no outside requests.
   Wrap-only on root.ehDraw181 (mark _lpC2honeyDraw); CSS neutralises the old snap transform.
   Also: the first zoom now really earns the honeycomb square (the old earn124 call could not reach its function). */
(function(root){
'use strict';
function hasMark(f,m){for(var i=0;f&&i<64;i++){if(f[m])return true;f=f._lpPrev}return false}
function wrapG(obj,name,mark,make){var prev=obj&&obj[name];if(typeof prev!=='function'||hasMark(prev,mark))return false;
 var next=make(prev);next[mark]=1;next._lpPrev=prev;obj[name]=next;return true}
var TURN=Math.atan(Math.sqrt(3)/5)*180/Math.PI; /* 19.106605... */
var DUR=4500,FADE=1200,C=200;
var H={last:null,anim:null,TURN:TURN,DUR:DUR,log:[]};
root.C2HONEY=H;
function reduced(){try{return !!(root.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}catch(e){return false}}
function css(){if(document.getElementById('c2honeycss'))return;var s=document.createElement('style');s.id='c2honeycss';
 s.textContent='#eh181stage svg{transform:none!important;opacity:1!important;transition:none!important}'+
  '#eh181stage svg [data-c2eh-old]{pointer-events:none}'+
  '#eh181stage.c2eh-moving button{visibility:hidden}'+
  /* QA 2026-12-10 (council2 5cd33b4, Low): at 320-390 the six fill buttons are held at 56x56 by min-width/min-height, but the group
     centres are only 32-42 px apart, so the squares overlap. On phones the stage grows to the screen width (centres >= 44 px apart)
     and each button becomes a circle just under the centre spacing, never under 44 px. Wider screens are unchanged. */
  '@media (max-width:480px){#eh181stage{width:calc(100vw - 2px);max-width:none;left:50%;margin-left:calc(1px - 50vw)}'+
  '#eh181stage button{width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important;border-radius:50%;clip-path:circle(50%)}';
 document.head.appendChild(s)}
function E(){return root.EH181||{}}
function exp(){var e=E();return (e.roots||0)*3+(e.level||0)}
function measure(svg){ /* drawn hex size from the centre cell's path: distance centre->vertex, in SVG units */
 var p=svg.querySelector('path.eh181-on');if(!p)return null;var m=(p.getAttribute('d')||'').match(/M([-\d.]+) ([-\d.]+)/);if(!m)return null;
 return Math.hypot(+m[1]-C,+m[2]-C)}
function tf(s,a){return 'translate('+C+' '+C+') rotate('+a.toFixed(4)+') scale('+s.toFixed(5)+') translate('+(-C)+' '+(-C)+')'}
function ease(t){return .5-.5*Math.cos(Math.PI*t)} /* sine in-out: peak turn speed = pi/2 x 19.1066/4.5 s = 6.7 deg/s */
function placeButtons(stage,a){
 var bs=stage.querySelectorAll('button'),r=a*Math.PI/180,c=Math.cos(r),s=Math.sin(r);
 for(var i=0;i<bs.length;i++){var b=bs[i];if(!b.dataset.c2x){var L=parseFloat(b.style.left),T=parseFloat(b.style.top);if(isNaN(L)||isNaN(T))continue;b.dataset.c2x=L;b.dataset.c2y=T}
  var x=(+b.dataset.c2x)*4-C,y=(+b.dataset.c2y)*4-C;b.style.left=((C+x*c-y*s)/4)+'%';b.style.top=((C+x*s+y*c)/4)+'%'}}
function wrapView(svg){
 var g=svg.querySelector('g[data-c2eh-view]');if(g)return g;
 g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('data-c2eh-view','1');
 while(svg.firstChild)g.appendChild(svg.firstChild);svg.appendChild(g);return g}
function stop(){var a=H.anim;if(!a)return;H.anim=null;try{cancelAnimationFrame(a.raf)}catch(e){}
 try{if(a.stage)a.stage.classList.remove('c2eh-moving')}catch(e){}
 if(a.ownBusy){try{E().busy=false}catch(e){}}}
function after(prevState,src){
 css();
 var stage=document.getElementById('eh181stage'),svg=stage&&stage.querySelector('svg');if(!svg)return;
 var g=wrapView(svg),e=E(),n=exp(),ang=n*TURN,cur={exp:n,roots:e.roots||0,level:e.level||0,size:measure(svg),full:(e.filled||[]).filter(Boolean).length===6};
 var was=H.last;H.last=cur;H.calls=(H.calls||[]).slice(-40);
 var kind=null;
 if(was&&prevState&&prevState.svgLive){
  if(n===was.exp+1&&cur.roots===was.roots&&cur.level===was.level+1&&was.full)kind='zoom';
  else if(n===was.exp&&cur.roots===was.roots+1&&cur.level===0&&was.level===3)kind='root';
 }
 H.calls.push({t:Math.round(performance.now()),src:src||'wrap',exp:n,kind:kind});
 placeButtons(stage,ang);
 if(!kind){g.setAttribute('transform',tf(1,ang));return}
 stop();
 var red=reduced();
 var A={stage:stage,svg:svg,g:g,kind:kind,red:red,t0:performance.now(),from:{s:(was.size&&cur.size)?was.size/cur.size:Math.sqrt(7),a:(n-1)*TURN},to:{s:1,a:ang},ownBusy:true};
 H.anim=A;H.log.push({kind:kind,red:red,exp:n,fromS:+A.from.s.toFixed(4),fromA:+A.from.a.toFixed(4),toA:+ang.toFixed(4)});
 e.busy=true;stage.classList.add('c2eh-moving');
 /* the old code meant the first zoom to earn the honeycomb square (earn124('hex')), but earn124 is private to its file, so it never ran.
    IL124.earn merges into the child's own earn record (keys it does not own are kept). */
 if(kind==='zoom'&&!H.earned){H.earned=1;try{if(typeof root.earn124!=='function'&&root.IL124&&typeof IL124.earn==='function'&&!(IL124.earned()||{}).hex)IL124.earn('hex')}catch(x){}}
 var ghosts=[].slice.call(g.querySelectorAll('path.eh181-ghost'));
 var old=null;
 if(kind==='root'||red){ /* crossfade: old picture on top, fading out; new picture already in its final place */
  old=prevState.clone;if(old){old.setAttribute('data-c2eh-old','1');svg.appendChild(old)}
  g.setAttribute('transform',tf(1,ang));
 }else{
  g.setAttribute('transform',tf(A.from.s,A.from.a));ghosts.forEach(function(p){p.style.opacity='0'});
 }
 var dur=(kind==='root'||red)?FADE:DUR;
 function frame(now){
  if(H.anim!==A)return;
  if(!document.contains(svg)||!svg.getClientRects().length){ /* left the screen: finish at rest, quietly */
   if(old&&old.parentNode)old.parentNode.removeChild(old);try{g.setAttribute('transform',tf(1,ang))}catch(x){}ghosts.forEach(function(q){q.style.opacity=''});
   if(A.heldRoot)e._pendingRoot=0;stop();return}
  var t=Math.min(1,(now-A.t0)/dur),k=ease(t);
  if(old)old.setAttribute('opacity',(1-k).toFixed(3));
  else{g.setAttribute('transform',tf(A.from.s+(A.to.s-A.from.s)*k,A.from.a+(A.to.a-A.from.a)*k));
   var gt=Math.max(0,(t-.6)/.4);ghosts.forEach(function(p){p.style.opacity=gt>=1?'':(.45*gt).toFixed(3)})}
  if(t<1){A.raf=requestAnimationFrame(frame);return}
  if(old&&old.parentNode)old.parentNode.removeChild(old);
  g.setAttribute('transform',tf(1,ang));
  H.anim=null;stage.classList.remove('c2eh-moving');e.busy=false;
  if(cur.level>=3&&A.heldRoot){e._pendingRoot=0;try{root.ehDraw181()}catch(x){}}
 }
 if(cur.level>=3&&!(kind==='root')){A.heldRoot=1}
 A.raf=requestAnimationFrame(frame);
}
function install(){
 wrapG(root,'ehDraw181','_lpC2honeyDraw',function(prev){return function(){
  /* other hookers (v181 hookDeep) can re-wrap this wrap without _lpPrev, so it may sit twice in the chain: only the outermost acts */
  if(H.depth)return prev.apply(this,arguments);
  H.depth=1;try{return drawOnce.call(this,prev,arguments)}finally{H.depth=0}}});
 function drawOnce(prev,args){
  var stage=document.getElementById('eh181stage'),svg=stage&&stage.querySelector('svg'),st={svgLive:!!svg,clone:null};
  if(svg){var gv=svg.querySelector('g[data-c2eh-view]');if(gv){st.clone=gv.cloneNode(true);st.clone.removeAttribute('data-c2eh-view')}}
  var e=E(),before=exp(),goingTo3=H.last&&e.level===3&&H.last.level===2&&before===H.last.exp+1&&!H.anim;
  if(H.anim&&H.anim.svg!==svg)stop();
  if(goingTo3)e._pendingRoot=1; /* hold the re-root until the zoom has finished */
  var r=prev.apply(this,args);
  try{after(st)}catch(x){if(goingTo3)e._pendingRoot=0}
  return r}
 wrapG(root,'ehOpen181','_lpC2honeyOpen',function(prev){return function(){stop();H.last=null;var r=prev.apply(this,arguments);try{fresh()}catch(x){}return r}});
 watch();
}
/* draws made by the old code's own local calls (open, palette) never pass the wrap: catch them before paint */
function fresh(){var st=document.getElementById('eh181stage'),sv=st&&st.querySelector('svg');if(sv&&!sv.querySelector('g[data-c2eh-view]'))after({svgLive:false},'fresh')}
function watch(){var pt=document.getElementById('patterns');if(!pt||pt._c2honey||typeof MutationObserver!=='function')return;pt._c2honey=1;
 new MutationObserver(function(){try{if(!H.anim)fresh()}catch(x){}}).observe(pt,{childList:true,subtree:true})}
install();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);
root.addEventListener('load',install);
document.addEventListener('visibilitychange',function(){if(document.hidden&&H.anim){var a=H.anim;stop();try{a.g.setAttribute('transform',tf(1,exp()*TURN));if(a.stage)placeButtons(a.stage,exp()*TURN)}catch(e){}
 if(E().level>=3)try{E()._pendingRoot=0;root.ehDraw181()}catch(e){}}});
})(typeof window!=='undefined'?window:this);

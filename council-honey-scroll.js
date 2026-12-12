/* council-honey-scroll.js (QA council2 ddee752 issue 2, 2026-12-11; test copy, NOT for ship).
   Endless Honeycomb is the last tile of the Patterns list, so opening it kept the list's scroll and at 320-390 the top of
   the picture sat above the screen. When it opens from the list and the top of the stage (#eh181stage) is above the visible
   area, the page scrolls so the top of the picture (or its heading, if that fits too) is on screen.
   "Start again" inside Endless Honeycomb also calls ehOpen181; that redraw is left alone, so a child who scrolled down is not moved.
   Wrap-only on root.ehOpen181 with its own mark _lpC2honeyScroll and a _lpPrev link. No storage, no network, no new words. */
(function(root){
'use strict';
var MARK='_lpC2honeyScroll';
function hasMark(f,m){for(var i=0;f&&i<64;i++){if(f[m])return true;f=f._lpPrev}return false}
function wrapG(obj,name,make){var prev=obj&&obj[name];if(typeof prev!=='function'||hasMark(prev,MARK))return false;
 var next=make(prev);next[MARK]=1;next._lpPrev=prev;obj[name]=next;return true}
var S={runs:0,last:null};
root.C2HONEYSCROLL=S;
function unit(){try{return typeof PAT106==='object'&&PAT106?PAT106.unit:null}catch(e){return null}}
function scrollStageIn(){
 var stage=document.getElementById('eh181stage');if(!stage||!stage.getClientRects().length)return;
 var r=stage.getBoundingClientRect();
 if(r.top>=0){S.last={top:Math.round(r.top),moved:false};return}
 /* include the heading above the picture when both fit on screen */
 var host=document.getElementById('patterns'),top=r.top;
 if(host){var hs=host.querySelectorAll('h1,h2,h3');for(var i=0;i<hs.length;i++){var hr=hs[i].getBoundingClientRect();
   if(hr.height>0&&hr.top<r.top&&(r.bottom-hr.top)<=root.innerHeight-8){top=hr.top;break}}}
 var y=Math.max(0,Math.round(root.scrollY+top-8));
 try{root.scrollTo({top:y,left:0,behavior:'instant'})}catch(e){root.scrollTo(0,y)}
 S.runs++;S.last={top:Math.round(r.top),moved:true,to:y};
}
function schedule(){
 var run=function(){try{scrollStageIn()}catch(e){}};
 run();
 try{requestAnimationFrame(function(){requestAnimationFrame(run)})}catch(e){}
 setTimeout(run,120);setTimeout(run,400);
}
function install(){
 wrapG(root,'ehOpen181',function(prev){return function(){
  var wasEndless=unit()==='endless'&&!!document.getElementById('eh181stage');
  var r=prev.apply(this,arguments);
  if(!wasEndless)schedule();
  return r}});
}
install();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);
root.addEventListener('load',install);
})(typeof window!=='undefined'?window:this);

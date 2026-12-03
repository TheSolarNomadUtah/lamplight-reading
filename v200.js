/* v200: fixes from QA's live v199 pass. Wrap only: nothing older is edited, no clip, voice or string changes.

   1. The Spiral ring sat above the friend's centre (Owl hatchling 11 px, Fox 5-7 px; v198 was fine).
      Cause: v199's lamp_magatama.min.js hands the Spiral and Ember layers to LampKeep (lamp_keep.min.js), which cuts
      every line of text out of the layer. The hub puts the friend's name and two lines right under the picture, and the
      Spiral's ring is as tall as the picture, so its lower beads fell on those lines and were cut away. The layer and
      the ring are still centred on the body (v179), but the beads you can see were not: the drawn ring was missing its
      bottom and read as high. Fix: shrink the ring around its own centre (the .fx2-spin group, via the `scale`
      property, so the layer, its cut-outs and the v179 move stay exactly where they were) just enough that it clears
      the nearest text, so no bead is cut and the ring stays round and centred. Rooms with nothing near the ring keep
      the full size. */
(function(){
'use strict';
if(typeof document==='undefined'||window.IL200)return;
var PAD=16,MIN=.45,BEAD=1.2,LAMPDY=3,ALLDY=0;   /* PAD: LampKeep cuts each text line with a 10 px soft mask (blur 3.2), so a bead needs ~16 px of air */
var st=document.createElement('style');st.id='v200css';
st.textContent='svg.fx2-spiral .fx2-spin{scale:var(--v200s,1)}svg.fx2-spiral .fx2-ctr{translate:0 var(--v200y,0px)}';
(document.head||document.documentElement).appendChild(st);

function textRects(box){
 var out=[],w=document.createTreeWalker(box,4),rg=document.createRange(),n;
 while(n=w.nextNode()){
  var p=n.parentElement;
  if(!p||!/\S/.test(n.data)||p.closest('svg,style,script,.fx89-layer,.lcx-layer'))continue;
  rg.selectNodeContents(n);
  var rs=rg.getClientRects();
  for(var i=0;i<rs.length;i++){var r=rs[i];if(r.width&&r.height)out.push(r)}
 }
 return out;
}
function fit(layer,texts,dyU){
 var svg=layer.querySelector('svg.fx2-spiral'),ctr=svg&&svg.querySelector('.fx2-ctr'),spin=ctr&&ctr.querySelector('.fx2-spin');
 if(!spin)return 1;
 var bb;try{bb=spin.getBBox()}catch(e){return 1}
 if(!bb||!bb.width)return 1;
 var Ru=Math.max(Math.abs(bb.x),Math.abs(bb.x+bb.width),Math.abs(bb.y),Math.abs(bb.y+bb.height))+BEAD;
 var m=ctr.getScreenCTM();if(!m)return 1;
 var k=Math.hypot(m.a,m.b),R=Ru*k,cx=m.e,cy=m.f;
 if(!(R>0))return 1;
 var s=1;
 for(var i=0;i<texts.length;i++){
  var r=texts[i],dx=Math.max(r.left-cx,0,cx-r.right),dy=Math.max(r.top-cy,0,cy-r.bottom),d=Math.hypot(dx,dy);
  if(d<R*.3)continue;                 /* text on the body itself is not in the ring's way */
  s=Math.min(s,(d-PAD)/R);
 }
 return Math.max(MIN,Math.min(1,Math.round(s*100)/100));
}
var tm=0;
function run(){
 tm=0;
 try{
  var layers=document.querySelectorAll('.fx89-layer.fx89-spiral');
  var cache=new Map();
  layers.forEach(function(L){
   if(!L.offsetParent&&!L.getClientRects().length)return;
   var shell=L.closest('.lamp73-shell');
   var lamp=!!(shell&&shell.querySelector('[data-il-kind="lamp"]'));
   var dyU=lamp?LAMPDY:ALLDY;
   if(dyU)L.style.setProperty('--v200y',dyU+'px');else L.style.removeProperty('--v200y');
   var box=L.closest('#hub,dialog,.lamp73-dialog')||document.body;
   var t=cache.get(box);if(!t){t=textRects(box);cache.set(box,t)}
   var s=fit(L,t,dyU),cur=parseFloat(L.style.getPropertyValue('--v200s'));
   if(isNaN(cur))cur=1;
   if(Math.abs(cur-s)>.004){if(s>=.999)L.style.removeProperty('--v200s');else L.style.setProperty('--v200s',String(s))}
  });
 }catch(e){}
}
function soon(){if(tm)return;tm=setTimeout(function(){requestAnimationFrame(run)},160)}
try{new MutationObserver(soon).observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','style']})}catch(e){}
window.addEventListener('resize',soon);window.addEventListener('load',soon);
try{if(document.fonts&&document.fonts.ready)document.fonts.ready.then(soon)}catch(e){}
setInterval(function(){if(!document.hidden)soon()},2500);
soon();
window.IL200={version:200,fitSpiral:run};
})();

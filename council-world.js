/* council-world.js (Council plan step 8, test copy; NOT for ship).
   A. "Patterns in the world" (Ignacio 15 Nov: nature pairs to their own tile; Pi 2.5 wording). The nature-pair families
      (spirals, branching, hexagons, waves, symmetry) open from a tile named "Patterns in the world"; same data, art and
      credits. Pi's EN fixes: river, cochlea, ocean waves, tree, and no "Fibonacci" in kid text. Pi's U7 rooms for
      "Same Shape, Big and Small" (Shadow match, Nesting, Grow it) are NOT built here, so that name is not shown for now.
   B. Recommended ages on every Numbers tile (Pi U9): Counting 3+, Shapes 3+, Fireflies Make Ten 4+, Star Count 4+,
      Polygon to circle 5+, in the Games "Ages N+" badge style. Numbers subtitle "Count, shapes, and make ten."
   English only (Spanish frozen: drafts in es-drafts.json; the Spanish app is unchanged). No storage, no outside requests.
   Wraps gT (mark _lpC2worldGT); a MutationObserver on #math adds the badges before paint. The step-4 Fireflies .mt-age tag is kept and restyled
   as the same badge (removing it makes council-numbers.js add it back, an observer ping-pong). */
(function(root){
'use strict';
function hasMark(f,m){for(var i=0;f&&i<64;i++){if(f[m])return true;f=f._lpPrev}return false}
function wrapG(obj,name,mark,make){var prev=obj&&obj[name];if(typeof prev!=='function'||hasMark(prev,mark))return false;
 var next=make(prev);next[mark]=1;next._lpPrev=prev;obj[name]=next;return true}
function en(){try{return typeof LANG!=='string'||LANG==='en'}catch(e){return true}}
var FIX={ /* Pi, council_plan_math_review_2026-12-06.md 2.5 */
 river:'Small streams join into bigger ones, like tree branches meeting in the trunk.',
 cochlea:"The inner ear's cochlea is coiled like a snail shell. Different parts hear high and low sounds.",
 ocean:'Wind blowing over the ocean makes waves.',
 treeb:'A tree branches so its leaves spread out to catch light.',
 sunflower:'Many sunflower heads show two families of spirals, with counts like 34 and 55.'
};
var STR={
 'Same Shape, Big and Small':'Patterns in the world',
 'One pattern at two scales.':'Spirals, branches, hexagons, waves and mirror pairs.',
 'Count, shapes, and adding to 10.':'Count, shapes, and make ten.',
 'You can share, fill, and fold. The words are half and quarter. There are no fraction marks.':'Shade a half and split it into two quarters. Or share a pie, or fold a paper. The words are half and quarter.',
 'Share, fill, and fold, with pictures.':'Halves and quarters, with pictures.'
};
var AGES={count:3,shapes:3,fireflies:4,stars:4,polygon:5};
root.C2WORLD={FIX:FIX,STR:STR,AGES:AGES};
function fixPairs(){
 try{if(typeof PAT_PAIRS106!=='object')return;Object.keys(PAT_PAIRS106).forEach(function(k){PAT_PAIRS106[k].items.forEach(function(it){if(FIX[it.id]&&it.en){it.en._c2was=it.en._c2was||it.en.c;it.en.c=FIX[it.id]}})})}catch(e){}
}
function badges(){
 var g=document.querySelector('#math .math-units')||document.getElementById('math');if(!g)return;
 Object.keys(AGES).forEach(function(id){var t=g.querySelector('.hubtile[data-math="'+id+'"]');if(!t)return;
  var mine=t.querySelector('b.agebadge[data-c2age]');if(mine&&t.querySelector('.mt-age')){mine.remove();return}
  if(mine||t.querySelector('.mt-age'))return; /* step 4 already labels Fireflies; restyled below */
  var txt;try{txt=typeof gT==='function'?gT('Ages {n}+',{n:typeof gNum==='function'?gNum(AGES[id]):AGES[id]}):'Ages '+AGES[id]+'+'}catch(e){txt='Ages '+AGES[id]+'+'}
  var b=document.createElement('b');b.className='agebadge';b.setAttribute('data-c2age',String(AGES[id]));b.textContent=txt;
  var sm=t.querySelector('small');if(sm)sm.insertAdjacentElement('afterend',b);else t.appendChild(b)});
}
function css(){if(document.getElementById('c2worldcss'))return;var s=document.createElement('style');s.id='c2worldcss';
 s.textContent='#math .hubtile b.agebadge[data-c2age]{display:table;margin:6px auto 0}#math .hubtile .mt-age{display:table!important;margin:6px auto 0!important;font-family:inherit!important;font-size:.72rem!important;font-weight:700!important;line-height:1.4!important;padding:2px 8px;border-radius:999px;background:#ffd54f;color:#2a1f12;opacity:1!important}';document.head.appendChild(s)}
function install(){
 fixPairs();
 if(typeof gT==='function')wrapG(root,'gT','_lpC2worldGT',function(prev){return function(s){if(en()&&Object.prototype.hasOwnProperty.call(STR,s))return STR[s];return prev.apply(this,arguments)}});
 var m=document.getElementById('math');
 if(m&&!m._c2world&&typeof MutationObserver==='function'){m._c2world=1;new MutationObserver(function(){try{css();badges()}catch(e){}}).observe(m,{childList:true,subtree:true})}
 try{css();badges()}catch(e){}
 try{if(en()){var sm=document.querySelector('#hub [data-math102] small');if(sm&&sm.textContent==='Count, shapes, and adding to 10.')sm.textContent=STR[sm.textContent]}}catch(e){}
}
install();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);
root.addEventListener('load',install);
})(typeof window!=='undefined'?window:this);

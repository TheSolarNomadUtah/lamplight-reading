/* council-drop.js (Council b9, test copy; NOT for ship).
   Ignacio, 2026-12-07 7:06 PM (APPROVALS.md line 119): "Drop the Sunflower square" (My Patterns) and
   "Remove the jar, keep only the new picture" (Half and Quarter).
   A. My Patterns: the Sunflower square (Sunflower Garden was removed, so it cannot be earned any more) leaves the quilt, the fact list
      under it and the earn tables (ORDER138 / PatternQuilt.ids / MAP130 / GROW138). The saved flag lamp_earn124@pid {sunflower|spiral}
      is NOT touched: it stays in storage, it just no longer renders. Every other earned square is kept.
   B. Half and Quarter: the "Fill a jar" tile and the jar screen go. The shared "A half is two quarters" picture (council-shelf.js b5) stays,
      and so do the other two toys (Share a pie, Fold a paper). Any call that would draw the jar (patJarNew106 / patJarDraw106, old state
      PAT106.frac.fill) lands on the Half and Quarter home with the shared picture, with no error.
   Wrap-only on the _lpPrev chain, unique marks. Old shipped files are not edited. No storage writes, no network, English only. */
(function(root){
'use strict';
function hasMark(f,m){for(var i=0;f&&i<64;i++){if(f[m])return true;f=f._lpPrev}return false}
function wrapG(obj,name,mark,make){var prev=obj&&obj[name];if(typeof prev!=='function'||hasMark(prev,mark))return false;
 var next=make(prev);next[mark]=1;next._lpPrev=prev;obj[name]=next;return true}
var SUN={sunflower:1,spiral:1,'golden-spiral':1};
function isSun(id){return !!SUN[String(id==null?'':id).toLowerCase()]}

/* ---------- A. Sunflower square ---------- */
function dropEntries(list){if(!Array.isArray(list))return list;return list.filter(function(e){return !(e&&isSun(e.id!=null?e.id:e[0]))})}
function dropFromArray(a){if(!a||!a.splice)return;for(var i=a.length-1;i>=0;i--)if(isSun(a[i]))a.splice(i,1)}
function dropTables(){
 try{dropFromArray(root.PatternQuilt&&root.PatternQuilt.ids)}catch(e){}
 try{var il=root.IL138;if(il){dropFromArray(il.order);if(il.grow)Object.keys(il.grow).forEach(function(k){if(isSun(il.grow[k]))delete il.grow[k]})}}catch(e){}
}
function fixFacts(){ /* belt and braces: a fact line named Sunflower under the quilt */
 var ul=document.querySelector('#patterns .quilt-facts138');if(!ul)return;
 ul.querySelectorAll('li').forEach(function(li){var s=li.querySelector('strong');if(s&&/^sunflower$/i.test(s.textContent.trim()))li.remove()});
}
function redrawQuilt(){ /* v137 draws the quilt svg and its fact list from a closure-held entries function, so a later wrap cannot reach it.
   Fix after the draw: drop the Sunflower fact line, and if the svg holds more squares than the filtered entries, redraw the svg from them. */
 var el=document.getElementById('patterns');
 if(!el||typeof PAT106!=='object'||PAT106.unit!=='quilt')return;
 fixFacts();
 var host=el.querySelector('.quilt130');if(!host)return;
 var ent;try{ent=root.PatternQuilt130&&typeof PatternQuilt130.entries==='function'?PatternQuilt130.entries():null}catch(e){return}
 if(!Array.isArray(ent))return;
 var svg=host.querySelector('svg');
 var n=svg?[...svg.querySelectorAll('g[transform]')].filter(function(g){return /^translate/.test(g.getAttribute('transform'))}).length:-1;
 if(n!==ent.length&&root.PatternQuilt&&typeof PatternQuilt.quilt==='function'){try{host.innerHTML=PatternQuilt.quilt(ent)}catch(e){}}
}
function installQuilt(){
 var pq=root.PatternQuilt130;
 if(pq)wrapG(pq,'entries','_lpC2dropEntries',function(prev){return function(){var r=prev.apply(this,arguments);try{return dropEntries(r)}catch(e){return r}}});
 if(typeof root.quiltEntries130==='function'&&pq&&root.quiltEntries130!==pq.entries)
  wrapG(root,'quiltEntries130','_lpC2dropEntries2',function(prev){return function(){var r=prev.apply(this,arguments);try{return dropEntries(r)}catch(e){return r}}});
 else if(pq&&typeof pq.entries==='function')root.quiltEntries130=pq.entries;
 dropTables();
}

/* ---------- B. Jar ---------- */
function fracHome(){
 try{if(typeof PAT106==='object'&&PAT106){PAT106.unit='frac';if(PAT106.frac&&PAT106.frac.fill!=null){var pal=PAT106.frac.pal181;PAT106.frac={};if(pal!=null)PAT106.frac.pal181=pal}}}catch(e){}
 var r;try{r=typeof root.patFracHome106==='function'?root.patFracHome106():undefined}catch(e){}
 try{tidyHQ()}catch(e){}
 return r}
function tidyHQ(){
 var el=document.getElementById('patterns');if(!el||typeof PAT106!=='object'||PAT106.unit!=='frac')return;
 /* the jar tile on the Half and Quarter home */
 el.querySelectorAll('.pat-units .hubtile[onclick*="patJarNew106"]').forEach(function(b){b.remove()});
 /* a jar screen that somehow got drawn: replace it with the home */
 if(el.querySelector('svg.pat-jar, [onclick*="patJarPour106"]')){try{root.patFracHome106()}catch(e){}el.querySelectorAll('.pat-units .hubtile[onclick*="patJarNew106"]').forEach(function(b){b.remove()})}
}
function installJar(){
 wrapG(root,'patJarNew106','_lpC2dropJarNew',function(){return function(){return fracHome()}});
 wrapG(root,'patJarDraw106','_lpC2dropJarDraw',function(){return function(){return fracHome()}});
 wrapG(root,'patJarPour106','_lpC2dropJarPour',function(){return function(){return fracHome()}});
}

function pass(){try{dropTables();redrawQuilt()}catch(e){}try{tidyHQ()}catch(e){}}
function install(){installQuilt();installJar();pass()}
function watch(){var p=document.getElementById('patterns');if(!p||p._c2drop||typeof MutationObserver!=='function')return;p._c2drop=1;
 new MutationObserver(function(){pass()}).observe(p,{childList:true,subtree:true})}
install();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){install();watch()});else watch();
root.addEventListener('load',function(){install();watch()});
root.C2DROP={dropped:['sunflower'],isSun:isSun};
})(typeof window!=='undefined'?window:this);
